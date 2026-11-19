/**
 * Config sanitising. Anything that comes from a share link, localStorage or (later)
 * the backend is untrusted: we rebuild a clean Config instead of trusting its shape.
 */
import type { Config, ExperienceItem, SectionDef, SectionType, SocialLink } from './types';
import { SECTION_META, defaultConfig, uid } from './defaults';
import { COLOR_KEYS, DEFAULT_THEME, PRESETS, clamp, normHex } from './themes';
import { PLATFORMS, sanitizeUrl } from './socials';
import { isValidLogin, isValidRepoPart } from './github-input';
import type { Colors, ThemeSettings } from './types';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number, fallback = ''): string =>
  typeof v === 'string' ? v.replace(/\u0000/g, '').slice(0, max) : fallback;

export function sanitizeTheme(raw: unknown): ThemeSettings {
  if (!isObj(raw)) return { ...DEFAULT_THEME, overrides: {} };
  const preset = PRESETS.find((p) => p.id === raw.preset)?.id ?? DEFAULT_THEME.preset;
  const overrides: Partial<Colors> = {};
  if (isObj(raw.overrides)) {
    for (const k of COLOR_KEYS) {
      const h = normHex(raw.overrides[k]);
      if (h) overrides[k] = h;
    }
  }
  const font = raw.font === 'serif' || raw.font === 'mono' ? raw.font : 'sans';
  return {
    preset,
    overrides,
    gradient: typeof raw.gradient === 'boolean' ? raw.gradient : DEFAULT_THEME.gradient,
    font,
    radius: clamp(Number(raw.radius ?? DEFAULT_THEME.radius), 0, 32),
    borderWidth: clamp(Number(raw.borderWidth ?? DEFAULT_THEME.borderWidth), 0, 6),
  };
}

export function sanitizeConfig(raw: unknown): Config {
  const base = defaultConfig();
  if (!isObj(raw)) return base;

  const p = isObj(raw.profile) ? raw.profile : {};
  const username = str(p.username, 39);
  const profile = {
    username: isValidLogin(username) ? username : '',
    name: str(p.name, 80),
    tagline: str(p.tagline, 160),
    bio: str(p.bio, 1200),
    location: str(p.location, 80),
    company: str(p.company, 80),
    email: str(p.email, 120),
    website: str(p.website, 200),
    working: str(p.working, 120),
    learning: str(p.learning, 120),
    askMe: str(p.askMe, 120),
    funFact: str(p.funFact, 160),
  };

  const platformIds = new Set(PLATFORMS.map((x) => x.id));
  const socials: SocialLink[] = (Array.isArray(raw.socials) ? raw.socials : [])
    .filter(isObj)
    .slice(0, 20)
    .map((s) => ({
      id: str(s.id, 16) || uid(),
      platform: platformIds.has(str(s.platform, 20)) ? str(s.platform, 20) : 'portfolio',
      url: str(s.url, 300),
    }));

  const skills = (Array.isArray(raw.skills) ? raw.skills : [])
    .map((s) => str(s, 40).trim())
    .filter(Boolean)
    .slice(0, 40);

  const repos = (Array.isArray(raw.repos) ? raw.repos : [])
    .map((r) => str(r, 140).trim())
    .filter((r) => {
      const [o, n, ...rest] = r.split('/');
      return rest.length === 0 && !!o && !!n && isValidLogin(o) && isValidRepoPart(n);
    })
    .slice(0, 12);

  const experience: ExperienceItem[] = (Array.isArray(raw.experience) ? raw.experience : [])
    .filter(isObj)
    .slice(0, 20)
    .map((e) => ({
      id: str(e.id, 16) || uid(),
      kind: e.kind === 'education' ? 'education' : 'work',
      title: str(e.title, 100),
      org: str(e.org, 100),
      period: str(e.period, 40),
      description: str(e.description, 300),
    }));

  const sections: SectionDef[] = [];
  if (Array.isArray(raw.sections)) {
    for (const s of raw.sections.slice(0, 40)) {
      if (!isObj(s)) continue;
      const type = s.type as SectionType;
      if (!(type in SECTION_META)) continue;
      const templates = SECTION_META[type].templates.map((t) => t.id);
      const heading = str(s.heading, 80);
      sections.push({
        id: str(s.id, 16) || uid(),
        type,
        enabled: s.enabled !== false,
        template: templates.includes(str(s.template, 20)) ? str(s.template, 20) : templates[0],
        ...(heading ? { heading } : {}),
      });
    }
  }

  const b = isObj(raw.banner) ? raw.banner : {};
  const baseUrl = sanitizeUrl(str(raw.baseUrl, 200)).replace(/\/+$/, '');

  return {
    version: 1,
    profile,
    socials,
    skills,
    repos,
    experience,
    banner: { title: str(b.title, 80), subtitle: str(b.subtitle, 160) },
    customMarkdown: str(raw.customMarkdown, 6000),
    sections: sections.length ? sections : base.sections,
    theme: sanitizeTheme(raw.theme),
    baseUrl,
  };
}
