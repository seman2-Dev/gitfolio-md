'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Logo } from './Logo';
import { ProfilePanel } from './panels/ProfilePanel';
import { SectionsPanel } from './panels/SectionsPanel';
import { ThemePanel } from './panels/ThemePanel';
import { ContentPanel } from './panels/ContentPanel';
import { Preview } from './preview/Preview';
import { MarkdownView } from './preview/MarkdownView';
import { ShareDialog } from './ShareDialog';
import type { PanelProps } from './panels/types';
import type { Config, DataCache, RepoInfo, UserData } from '@/lib/types';
import { defaultConfig } from '@/lib/defaults';
import { sanitizeConfig } from '@/lib/config';
import { decodeConfig, parseHash } from '@/lib/share';
import { ApiError, fetchRepo, fetchUser, loadShortLink } from '@/lib/api';
import { isValidLogin, parseGithubInput } from '@/lib/github-input';
import { sanitizeUrl } from '@/lib/socials';
import { generateReadme } from '@/lib/markdown';
import { copyText, downloadText } from '@/lib/clipboard';
import { resolveTheme } from '@/lib/themes';
import { PageThemeToggle } from './PageTheme';

const LS_CFG = 'gitfolio:cfg:v1';
const LS_DATA = 'gitfolio:data:v1';

/** Reads a storage key, migrating once from its pre-rebrand (profilecraft) name. */
function readLS(key: string, legacyKey: string): string | null {
  const v = localStorage.getItem(key);
  if (v !== null) return v;
  const old = localStorage.getItem(legacyKey);
  if (old !== null) {
    try {
      localStorage.setItem(key, old);
      localStorage.removeItem(legacyKey);
    } catch {
      /* value is still usable even if the write-back fails */
    }
  }
  return old;
}

type Tab = 'profile' | 'sections' | 'theme' | 'content';
const TABS: { id: Tab; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'sections', label: 'Sections' },
  { id: 'theme', label: 'Theme' },
  { id: 'content', label: 'Content' },
];

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const s = (v: unknown, max = 500): string => (typeof v === 'string' ? v.slice(0, max) : '');

/** localStorage is user-writable, so even our own cache is validated before use. */
function sanitizeData(raw: unknown): DataCache {
  const empty: DataCache = { user: null, repos: {} };
  if (typeof raw !== 'object' || raw === null) return empty;
  const r = raw as Record<string, unknown>;
  let user: UserData | null = null;
  const u = r.user as Record<string, unknown> | null;
  if (u && typeof u === 'object' && isValidLogin(s(u.login, 39))) {
    user = {
      login: s(u.login, 39),
      name: s(u.name, 80),
      bio: s(u.bio, 400),
      avatar: s(u.avatar, 300),
      location: s(u.location, 80),
      company: s(u.company, 80),
      blog: s(u.blog, 200),
      email: s(u.email, 120),
      followers: num(u.followers),
      following: num(u.following),
      publicRepos: num(u.publicRepos),
      stars: num(u.stars),
      languages: (Array.isArray(u.languages) ? u.languages : [])
        .slice(0, 8)
        .map((l) => ({ name: s((l as Record<string, unknown>)?.name, 40), percent: num((l as Record<string, unknown>)?.percent) }))
        .filter((l) => l.name),
      createdAt: s(u.createdAt, 40),
    };
  }
  const repos: Record<string, RepoInfo> = {};
  if (r.repos && typeof r.repos === 'object') {
    for (const [k, v] of Object.entries(r.repos as Record<string, unknown>).slice(0, 60)) {
      const o = v as Record<string, unknown>;
      if (!o || typeof o !== 'object') continue;
      repos[k.toLowerCase()] = {
        fullName: s(o.fullName, 140),
        name: s(o.name, 100),
        owner: s(o.owner, 39),
        description: s(o.description, 300),
        language: o.language ? s(o.language, 40) : null,
        stars: num(o.stars),
        forks: num(o.forks),
        issues: num(o.issues),
        url: s(o.url, 200),
        license: s(o.license, 40),
        topics: (Array.isArray(o.topics) ? o.topics : []).slice(0, 6).map((t) => s(t, 40)).filter(Boolean),
        pushedAt: s(o.pushedAt, 40),
        archived: o.archived === true,
      };
    }
  }
  return { user, repos };
}

export default function BuilderClient() {
  const [cfg, setCfg] = useState<Config>(() => defaultConfig());
  const [data, setData] = useState<DataCache>({ user: null, repos: {} });
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>('profile');
  const [view, setView] = useState<'preview' | 'markdown'>('preview');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [ghTheme, setGhTheme] = useState<'light' | 'dark'>('light');
  const [pane, setPane] = useState<'edit' | 'preview'>('edit');
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const failed = useRef<Set<string>>(new Set());
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  const flash = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  /* ---- load: share link → localStorage → defaults ---- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let loaded: Config | null = null;
      let fromShare = false;
      const h = parseHash(window.location.hash);
      if (h?.kind === 'config') {
        loaded = decodeConfig(h.value);
        fromShare = !!loaded;
      } else if (h?.kind === 'short') {
        loaded = await loadShortLink(h.value);
        fromShare = !!loaded;
      }
      if (!loaded) {
        try {
          const raw = readLS(LS_CFG, 'profilecraft:cfg:v1');
          if (raw) loaded = sanitizeConfig(JSON.parse(raw));
        } catch {
          /* ignore corrupt storage */
        }
      }
      let cache: DataCache = { user: null, repos: {} };
      try {
        const raw = readLS(LS_DATA, 'profilecraft:data:v1');
        if (raw) cache = sanitizeData(JSON.parse(raw));
      } catch {
        /* ignore */
      }
      if (cancelled) return;
      const base = loaded ?? defaultConfig();
      const origin = window.location.origin;
      if (!base.baseUrl && !/localhost|127\.0\.0\.1|\[::1\]/.test(origin)) base.baseUrl = origin;
      if (fromShare) window.history.replaceState(null, '', window.location.pathname);
      setCfg(base);
      setData(cache);
      setReady(true);
      if (fromShare) flash('Opened a shared design');
    })();
    return () => {
      cancelled = true;
    };
  }, [flash]);

  /* ---- persist (debounced) ---- */
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(LS_CFG, JSON.stringify(cfg));
      } catch {
        /* storage full or blocked */
      }
    }, 300);
    return () => clearTimeout(t);
  }, [cfg, ready]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(LS_DATA, JSON.stringify(data));
      } catch {
        /* ignore */
      }
    }, 300);
    return () => clearTimeout(t);
  }, [data, ready]);

  /* ---- data fetching ---- */
  const cacheRepos = (repos: RepoInfo[]) =>
    Object.fromEntries(repos.map((r) => [r.fullName.toLowerCase(), r] as const));

  const importUser = useCallback(
    async (input: string): Promise<string | null> => {
      const t = parseGithubInput(input);
      if (t.kind === 'invalid') return t.reason;
      const login = t.kind === 'user' ? t.login : t.owner;
      try {
        const { user, repos } = await fetchUser(login);
        const top = [...repos].sort((a, b) => b.stars - a.stars).slice(0, 4);
        failed.current.delete(`u:${login.toLowerCase()}`);
        setData((prev) => ({
          user,
          repos: { ...prev.repos, ...cacheRepos([...repos].sort((a, b) => b.stars - a.stars).slice(0, 30)) },
        }));
        setCfg((c) => {
          const site = sanitizeUrl(user.blog);
          const skills = [...c.skills];
          for (const l of user.languages.slice(0, 4)) {
            if (!skills.some((x) => x.toLowerCase() === l.name.toLowerCase())) skills.push(l.name);
          }
          const ghUrl = `https://github.com/${user.login}`;
          const socials = c.socials.some((x) => x.platform === 'github')
            ? c.socials.map((x) => (x.platform === 'github' ? { ...x, url: ghUrl } : x))
            : [{ id: Math.random().toString(36).slice(2, 10), platform: 'github', url: ghUrl }, ...c.socials];
          return {
            ...c,
            profile: {
              ...c.profile,
              username: user.login,
              name: user.name || user.login,
              bio: user.bio || c.profile.bio,
              location: user.location || c.profile.location,
              company: user.company || c.profile.company,
              email: user.email || c.profile.email,
              website: site || c.profile.website,
            },
            socials,
            skills: skills.slice(0, 40),
            repos: top.length ? top.map((r) => r.fullName) : c.repos,
          };
        });
        return null;
      } catch (e) {
        return e instanceof ApiError ? e.message : 'Something went wrong while contacting GitHub.';
      }
    },
    [],
  );

  const loadRepo = useCallback(async (fullName: string): Promise<string | null> => {
    try {
      const repo = await fetchRepo(fullName);
      setData((prev) => ({ ...prev, repos: { ...prev.repos, [fullName.toLowerCase()]: repo } }));
      return null;
    } catch (e) {
      return e instanceof ApiError ? e.message : 'Could not load repository.';
    }
  }, []);

  // Keep stats/language previews in sync with the username (debounced, silent).
  const username = cfg.profile.username;
  useEffect(() => {
    if (!ready || !isValidLogin(username)) return;
    const key = `u:${username.toLowerCase()}`;
    if (data.user?.login.toLowerCase() === username.toLowerCase() || failed.current.has(key)) return;
    const t = setTimeout(async () => {
      try {
        const { user, repos } = await fetchUser(username);
        setData((prev) => ({
          user,
          repos: { ...prev.repos, ...cacheRepos([...repos].sort((a, b) => b.stars - a.stars).slice(0, 30)) },
        }));
      } catch {
        failed.current.add(key);
      }
    }, 900);
    return () => clearTimeout(t);
  }, [ready, username, data.user]);

  // Fetch any featured repo we don't have data for yet.
  useEffect(() => {
    if (!ready) return;
    for (const r of cfg.repos) {
      const key = `r:${r.toLowerCase()}`;
      if (data.repos[r.toLowerCase()] || failed.current.has(key)) continue;
      failed.current.add(key); // one attempt per repo per session
      void loadRepo(r);
    }
  }, [ready, cfg.repos, data.repos, loadRepo]);

  /* ---- actions ---- */
  const readme = useMemo(() => generateReadme(cfg), [cfg]);

  const panelProps: PanelProps = { cfg, update: setCfg, data, importUser, loadRepo };
  const mode = resolveTheme(cfg.theme).mode;

  async function onCopy() {
    flash((await copyText(readme)) ? 'README copied to clipboard' : 'Copy failed — select the text manually');
  }
  function onDownload() {
    downloadText('README.md', readme);
    flash('README.md downloaded');
  }
  function onReset() {
    if (!window.confirm('Reset everything to the starter design? Your current changes will be lost.')) return;
    failed.current.clear();
    const fresh = defaultConfig();
    const origin = window.location.origin;
    if (!/localhost|127\.0\.0\.1|\[::1\]/.test(origin)) fresh.baseUrl = origin;
    setCfg(fresh);
    setData({ user: null, repos: {} });
    flash('Reset to the starter design');
  }

  return (
    <div className="flex h-dvh flex-col">
      <header className="builder-header flex items-center justify-between gap-3 border-b border-ink/10 bg-paper/90 px-4 py-2.5 backdrop-blur-xl">
        <Logo />
        <div className="flex items-center gap-2">
          <PageThemeToggle />
          <button type="button" className="btn-ghost hidden sm:inline-flex" onClick={onReset}>
            Reset
          </button>
          <button type="button" className="btn-ghost" onClick={() => setShareOpen(true)}>
            Share
          </button>
          <button type="button" className="btn-ghost hidden sm:inline-flex" onClick={onCopy}>
            Copy Markdown
          </button>
          <button type="button" className="btn-accent" onClick={onDownload}>
            Download README.md
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(380px,440px)_1fr]">
        {/* ---- editor ---- */}
        <aside className={`${pane === 'edit' ? 'flex' : 'hidden'} min-h-0 flex-col border-ink/10 bg-paper lg:flex lg:border-r`}>
          <nav className="grid grid-cols-4 gap-1 border-b border-ink/10 p-2" role="tablist" aria-label="Editor sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-2 py-1.5 text-sm font-medium transition ${
                  tab === t.id
                    ? 'bg-card text-accent shadow-sm ring-1 ring-ink/10'
                    : 'text-ink/65 hover:bg-accent-soft/50 hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-3 pb-24 lg:pb-6">
            {!ready ? (
              <p className="p-4 text-sm text-ink/50">Loading your design…</p>
            ) : tab === 'profile' ? (
              <ProfilePanel {...panelProps} />
            ) : tab === 'sections' ? (
              <SectionsPanel {...panelProps} />
            ) : tab === 'theme' ? (
              <ThemePanel {...panelProps} />
            ) : (
              <ContentPanel {...panelProps} />
            )}
          </div>
        </aside>

        {/* ---- preview ---- */}
        <main className={`${pane === 'preview' ? 'block' : 'hidden'} scroll-thin min-h-0 overflow-y-auto bg-ink/5 lg:block`}>
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-paper/95 px-4 py-2 backdrop-blur">
            <div className="inline-flex rounded-lg bg-ink/10 p-0.5 text-sm" role="tablist" aria-label="Preview mode">
              {(['preview', 'markdown'] as const).map((v) => (
                <button
                  key={v}
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={`rounded-md px-3 py-1 font-medium capitalize transition ${view === v ? 'bg-card shadow-sm' : 'text-ink/60 hover:text-ink'}`}
                >
                  {v}
                </button>
              ))}
            </div>
            {view === 'preview' ? (
              <div className="flex items-center gap-2 text-sm">
                <div className="inline-flex rounded-lg bg-ink/10 p-0.5" role="group" aria-label="Device">
                  {(['desktop', 'mobile'] as const).map((d) => (
                    <button key={d} aria-pressed={device === d} onClick={() => setDevice(d)} className={`rounded-md px-2.5 py-1 font-medium capitalize ${device === d ? 'bg-card shadow-sm' : 'text-ink/60 hover:text-ink'}`}>
                      {d}
                    </button>
                  ))}
                </div>
                <div className="inline-flex rounded-lg bg-ink/10 p-0.5" role="group" aria-label="GitHub appearance">
                  {(['light', 'dark'] as const).map((g) => (
                    <button key={g} aria-pressed={ghTheme === g} onClick={() => setGhTheme(g)} className={`rounded-md px-2.5 py-1 font-medium capitalize ${ghTheme === g ? 'bg-card shadow-sm' : 'text-ink/60 hover:text-ink'}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="p-4 pb-24 sm:p-6 lg:pb-8">
            {view === 'preview' ? (
              <>
                <Preview cfg={cfg} data={data} ghTheme={ghTheme} device={device} />
                {mode !== (ghTheme === 'dark' ? 'dark' : 'light') ? (
                  <p className="mx-auto mt-3 max-w-xl text-center text-xs text-ink/55">
                    Tip: your cards use a {mode} theme but the page is shown in {ghTheme} mode. Pick a theme that matches the way your visitors see GitHub, or use a transparent-friendly one.
                  </p>
                ) : null}
              </>
            ) : (
              <MarkdownView cfg={cfg} />
            )}
          </div>
        </main>
      </div>

      {/* mobile pane switcher */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-paper/95 p-2 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-sm grid-cols-2 gap-1 rounded-xl bg-ink/10 p-1">
          {(['edit', 'preview'] as const).map((p) => (
            <button key={p} onClick={() => setPane(p)} aria-pressed={pane === p} className={`rounded-lg py-2 text-sm font-medium capitalize ${pane === p ? 'bg-card shadow-sm' : 'text-ink/60'}`}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {toast ? (
        <div role="status" className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm text-paper shadow-lg lg:bottom-6">
          {toast}
        </div>
      ) : null}

      {shareOpen ? <ShareDialog cfg={cfg} onClose={() => setShareOpen(false)} /> : null}
    </div>
  );
}
