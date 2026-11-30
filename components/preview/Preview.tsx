'use client';

import { useMemo } from 'react';
import type { Config, DataCache, SectionDef } from '@/lib/types';
import { SECTION_META } from '@/lib/defaults';
import { AVATAR, backToTopColor, headingOf, navTargets, splitLines } from '@/lib/markdown';
import {
  activitySvg,
  bannerSvg,
  dividerSvg,
  languagesSvg,
  repoCardSvg,
  sampleActivity,
  statsSvg,
  svgDataUri,
  toStatsData,
  trophiesSvg,
  typingSvg,
  socialIconSvg,
  visitorsSvg,
} from '@/lib/svg';
import { platformOf, sanitizeUrl, isEmail } from '@/lib/socials';
import { SKILL_CATEGORIES, readableOn, skillInfo, skilliconsRow } from '@/lib/skills';
import { sampleRepo, sampleUser } from '@/lib/sample';
import { resolveTheme } from '@/lib/themes';

function SvgImg({ svg, alt, maxWidth }: { svg: string; alt: string; maxWidth?: number }) {
  // Data-URI <img> keeps generated SVG sandboxed: no script execution, no DOM access.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={svgDataUri(svg)} alt={alt} style={maxWidth ? { maxWidth } : undefined} />;
}

function H2({ s }: { s: SectionDef }) {
  const t = headingOf(s);
  return t ? <h2>{t}</h2> : null;
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div style={{ textAlign: 'center' }}>{children}</div>;
}

/** Renders skill names as shields-like badges (used for skills without a skillicons.dev icon). */
function MiniBadges({ names }: { names: string[] }) {
  return (
    <>
      {names.map((n) => {
        const k = skillInfo(n);
        return (
          <span key={n} className="gh-badge square" style={{ background: `#${k.color}`, color: `#${readableOn(k.color)}` }}>
            {k.name}
          </span>
        );
      })}
    </>
  );
}

/** Minimal Markdown renderer for the custom section preview. Plain text only — never injects HTML. */
function MiniMarkdown({ source }: { source: string }) {
  const blocks = source.split(/\n{2,}/);
  const inline = (t: string) =>
    t.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith('**') && part.endsWith('**') && part.length > 4 ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>,
    );
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*[-*]\s+/, ''))}</li>
              ))}
            </ul>
          );
        }
        const h = /^(#{1,3})\s+(.*)$/.exec(b);
        if (h) return h[1].length === 1 ? <h1 key={i}>{h[2]}</h1> : h[1].length === 2 ? <h2 key={i}>{h[2]}</h2> : <h3 key={i}>{h[2]}</h3>;
        return <p key={i}>{inline(b)}</p>;
      })}
    </>
  );
}

export function Preview({
  cfg,
  data,
  ghTheme,
  device,
}: {
  cfg: Config;
  data: DataCache;
  ghTheme: 'light' | 'dark';
  device: 'desktop' | 'mobile';
}) {
  const p = cfg.profile;
  const user = data.user && data.user.login.toLowerCase() === p.username.toLowerCase() ? data.user : sampleUser(p.username);
  const stats = useMemo(() => toStatsData(user), [user]);
  const activity = useMemo(() => sampleActivity(p.username), [p.username]);
  const mode = resolveTheme(cfg.theme).mode;
  void mode;
  // Callout text/borders use GitHub's light palette by default; switch to the dark
  // palette when the preview is toggled to dark so the alerts stay readable.
  const ghDark = ghTheme === 'dark';

  const name = p.name || p.username || 'Your Name';

  const render = (s: SectionDef) => {
    switch (s.type) {
      case 'banner':
        return (
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <SvgImg
              alt={`${name} banner`}
              svg={bannerSvg({ title: cfg.banner.title || name, subtitle: cfg.banner.subtitle || p.tagline, template: s.template }, cfg.theme)}
            />
          </div>
        );
      case 'intro': {
        const site = sanitizeUrl(p.website);
        const siteText = site.replace(/^https?:\/\//, '').replace(/\/$/, '');
        const siteLink = site ? (
          <a href={site} target="_blank" rel="noopener noreferrer nofollow">{siteText}</a>
        ) : null;
        if (s.template === 'hello') {
          const meta = [p.location && `📍 ${p.location}`, p.company && `🏢 ${p.company}`].filter(Boolean).join(' · ');
          return (
            <Centered>
              <h1 style={{ border: 0, fontSize: '2em', margin: '16px 0 8px' }}>Hi 👋, I&apos;m {name}</h1>
              {p.tagline ? <h3 style={{ fontWeight: 500, margin: '0 0 8px' }}>{p.tagline}</h3> : null}
              {meta ? <p>{meta}</p> : null}
            </Centered>
          );
        }
        if (s.template === 'typing') {
          const lines = splitLines(p.tagline);
          return (
            <Centered>
              <h1 style={{ border: 0, fontSize: '2em', margin: '16px 0 4px' }}>Hi 👋, I&apos;m {name}</h1>
              <SvgImg alt={p.tagline || 'Typing animation'} svg={typingSvg(lines.length ? lines : [name], 24, cfg.theme)} />
            </Centered>
          );
        }
        if (s.template === 'card') {
          return (
            <table style={{ marginBottom: 16 }}>
              <tbody>
                <tr>
                  <td style={{ width: 150, textAlign: 'center' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={AVATAR(p.username || 'octocat')} width={120} height={120} alt={name} style={{ borderRadius: 8 }} />
                  </td>
                  <td>
                    <h3 style={{ margin: '0 0 6px' }}>Hi, I&apos;m {name} 👋</h3>
                    {p.tagline ? <p style={{ margin: '0 0 8px' }}>{p.tagline}</p> : null}
                    <p style={{ margin: 0 }}>
                      {p.location ? <>📍 {p.location}<br /></> : null}
                      {p.company ? <>🏢 {p.company}<br /></> : null}
                      {siteLink ? <>🌐 {siteLink}</> : null}
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          );
        }
        if (s.template === 'hero') {
          const meta = [p.location && `📍 ${p.location}`, p.company && `🏢 ${p.company}`, site && `🌐 ${siteText}`]
            .filter(Boolean)
            .join(' · ');
          return (
            <Centered>
              <h3 style={{ border: 0, fontSize: '1.6em', margin: '16px 0 8px', paddingBottom: 0 }}>
                Hi 👋, I&apos;m <b>{name}</b>
              </h3>
              {p.tagline ? <p>{p.tagline}</p> : null}
              {meta ? <p>{meta}</p> : null}
            </Centered>
          );
        }
        if (s.template === 'meta') {
          const cells = [
            p.location && <td key="loc">📍 {p.location}</td>,
            p.company && <td key="co">🏢 {p.company}</td>,
            siteLink && <td key="web">🌐 {siteLink}</td>,
          ].filter(Boolean) as React.ReactNode[];
          return (
            <>
              <h3>Hi there, I&apos;m {name} 👋</h3>
              {p.tagline ? <p>{p.tagline}</p> : null}
              {cells.length ? (
                <table style={{ margin: '0 auto 16px' }}>
                  <tbody>
                    <tr>{cells}</tr>
                  </tbody>
                </table>
              ) : null}
            </>
          );
        }
        if (s.template === 'split') {
          const rows = [
            p.location && `📍 ${p.location}`,
            p.company && `🏢 ${p.company}`,
            site && `🌐 ${siteText}`,
          ].filter(Boolean);
          return (
            <table style={{ marginBottom: 16 }}>
              <tbody>
                <tr>
                  <td style={{ width: 160, textAlign: 'center' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={AVATAR(p.username || 'octocat')} width={130} height={130} alt={name} style={{ borderRadius: '50%' }} />
                  </td>
                  <td>
                    <h2 style={{ margin: '0 0 6px', border: 0, paddingBottom: 0, fontSize: '1.5em' }}>{name} 👋</h2>
                    {p.tagline ? (
                      <p style={{ margin: '0 0 8px' }}>
                        <b>{p.tagline}</b>
                      </p>
                    ) : null}
                    <p style={{ margin: '0 0 10px' }}>
                      {rows.map((r, i) => (
                        <span key={i}>
                          {i ? <br /> : null}
                          {r}
                        </span>
                      ))}
                    </p>
                    <span className="gh-badge" style={{ background: '#181717', color: '#fff' }}>
                      GitHub
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          );
        }
        if (s.template === 'terminal') {
          const loc = p.location || 'Somewhere on Earth';
          const role = p.tagline || 'Developer';
          const code = `const dev = {\n  name: "${name}",\n  role: "${role}",\n  location: "${loc}",\n  status: "open to work",\n};`;
          return (
            <>
              <h3>Hi 👋, I&apos;m {name}</h3>
              <pre style={{ margin: '0 0 16px' }}>
                <code>{code}</code>
              </pre>
            </>
          );
        }
        if (s.template === 'badges') {
          const items = [
            p.location && { label: p.location, color: '2D3748' },
            p.company && { label: p.company, color: '6E40C9' },
            site && siteText && { label: siteText, color: '0969DA' },
          ].filter(Boolean) as { label: string; color: string }[];
          return (
            <>
              <h3>Hi there, I&apos;m {name} 👋</h3>
              {p.tagline ? <p>{p.tagline}</p> : null}
              <p>
                {items.map((it) => (
                  <span key={it.label} className="gh-badge" style={{ background: `#${it.color}`, color: '#fff' }}>
                    {it.label}
                  </span>
                ))}
              </p>
            </>
          );
        }
        return (
          <>
            <h3>Hi there, I&apos;m {name} 👋</h3>
            {p.tagline ? <p>{p.tagline}</p> : null}
            {s.template === 'list' ? (
              <ul>
                {p.location ? <li>📍 Based in {p.location}</li> : null}
                {p.company ? <li>🏢 Working at {p.company}</li> : null}
                {siteLink ? <li>🌐 {siteLink}</li> : null}
              </ul>
            ) : null}
          </>
        );
      }
      case 'about': {
        const bio = p.bio.trim() || 'Tell people a bit about yourself.';
        const para = <p style={{ whiteSpace: 'pre-wrap' }}>{bio}</p>;
        if (s.template === 'quote') return <><H2 s={s} /><blockquote style={{ whiteSpace: 'pre-wrap' }}>{bio}</blockquote></>;
        if (s.template === 'centered') return <><H2 s={s} /><Centered>{para}</Centered></>;
        if (s.template === 'details') {
          return (
            <>
              <H2 s={s} />
              <details open style={{ marginBottom: 16 }}>
                <summary style={{ cursor: 'pointer' }}><b>Read more about me</b></summary>
                {para}
              </details>
            </>
          );
        }
        if (s.template === 'facts') {
          const facts = [
            p.working && <>🔭 I’m currently working on <strong>{p.working}</strong></>,
            p.learning && <>🌱 I’m currently learning <strong>{p.learning}</strong></>,
            p.askMe && <>💬 Ask me about <strong>{p.askMe}</strong></>,
            p.funFact && <>⚡ Fun fact: <strong>{p.funFact}</strong></>,
          ].filter(Boolean) as React.ReactNode[];
          return (
            <>
              <H2 s={s} />
              {para}
              {facts.length ? <ul style={{ listStyle: 'none', paddingLeft: 0 }}>{facts.map((f, i) => <li key={i}>{f}</li>)}</ul> : null}
            </>
          );
        }
        if (s.template === 'tip') {
          return (
            <>
              <H2 s={s} />
              <div
                style={{
                  borderLeft: `4px solid ${ghDark ? '#238636' : '#1a7f37'}`,
                  background: ghDark ? 'rgba(46,160,67,.15)' : 'rgba(31,136,61,.1)',
                  padding: '8px 16px',
                  borderRadius: 6,
                  marginBottom: 16,
                }}
              >
                <p style={{ color: ghDark ? '#3fb950' : '#1f883d', fontWeight: 600, margin: '0 0 6px' }}>💡 Tip</p>
                <div style={{ whiteSpace: 'pre-wrap' }}>{bio}</div>
              </div>
            </>
          );
        }
        if (s.template === 'card') {
          return (
            <>
              <H2 s={s} />
              <table style={{ marginBottom: 16 }}>
                <tbody>
                  <tr>
                    <td style={{ whiteSpace: 'pre-wrap' }}>{bio}</td>
                  </tr>
                </tbody>
              </table>
            </>
          );
        }
        if (s.template === 'duo') {
          const cells = [
            p.working && { e: '🔭', label: 'Working on', v: p.working },
            p.learning && { e: '🌱', label: 'Learning', v: p.learning },
            p.askMe && { e: '💬', label: 'Ask me about', v: p.askMe },
            p.funFact && { e: '⚡', label: 'Fun fact', v: p.funFact },
          ].filter(Boolean) as { e: string; label: string; v: string }[];
          const rows: (typeof cells)[] = [];
          for (let i = 0; i < cells.length; i += 2) rows.push(cells.slice(i, i + 2));
          return (
            <>
              <H2 s={s} />
              {para}
              {rows.length ? (
                <table style={{ marginBottom: 16 }}>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={i}>
                        {row.map((cell) => (
                          <td key={cell.label}>
                            {cell.e} {cell.label} <b>{cell.v}</b>
                          </td>
                        ))}
                        {row.length === 1 ? <td /> : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
            </>
          );
        }
        if (s.template === 'aside') {
          return (
            <>
              <H2 s={s} />
              <blockquote style={{ whiteSpace: 'pre-wrap', fontStyle: 'italic' }}>
                {bio}
                <br />
                <br />— <b>{name}</b>
              </blockquote>
            </>
          );
        }
        if (s.template === 'strip') {
          const facts = [
            p.working && `🔭 ${p.working}`,
            p.learning && `🌱 ${p.learning}`,
            p.askMe && `💬 ${p.askMe}`,
            p.funFact && `⚡ ${p.funFact}`,
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <>
              <H2 s={s} />
              {para}
              {facts ? (
                <>
                  <hr />
                  <p>{facts}</p>
                </>
              ) : null}
            </>
          );
        }
        return <><H2 s={s} />{para}</>;
      }
      case 'skills': {
        if (!cfg.skills.length) return null;
        if (s.template === 'icons') {
          const row = skilliconsRow(cfg.skills, mode);
          const rest = cfg.skills.filter((n) => !skillInfo(n).si);
          return (
            <>
              <H2 s={s} />
              {row ? <p>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={row} alt="Skills" /></p> : null}
              {rest.length ? <p><MiniBadges names={rest} /></p> : null}
            </>
          );
        }
        if (s.template === 'stack') {
          return (
            <>
              <H2 s={s} />
              <Centered>
                <table style={{ margin: '0 auto 16px' }}>
                  <tbody>
                    {SKILL_CATEGORIES.map((cat) => {
                      const names = cfg.skills.filter((n) => skillInfo(n).cat === cat.id);
                      if (!names.length) return null;
                      const icons = skilliconsRow(names, mode);
                      const rest = names.filter((n) => !skillInfo(n).si);
                      return (
                        <tr key={cat.id}>
                          <td style={{ textAlign: 'center', width: '32%' }}><b>{cat.emoji} {cat.id}</b></td>
                          <td style={{ textAlign: 'center' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {icons ? <img src={icons} alt={cat.id} /> : null}
                            {rest.length ? <div><MiniBadges names={rest} /></div> : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Centered>
            </>
          );
        }
        if (s.template === 'social' || s.template === 'centered' || s.template === 'grouped' || s.template === 'list' || s.template === 'grid') {
          const badgeEl = (n: string) => {
            const k = skillInfo(n);
            return (
              <span
                key={n}
                className="gh-badge"
                style={{
                  background: `#${k.color}`,
                  color: `#${readableOn(k.color)}`,
                  borderRadius: s.template === 'social' ? 6 : undefined,
                  marginRight: 6,
                }}
              >
                {k.name}
              </span>
            );
          };
          if (s.template === 'centered') {
            return (
              <>
                <H2 s={s} />
                <p style={{ textAlign: 'center' }}>{cfg.skills.map(badgeEl)}</p>
              </>
            );
          }
          if (s.template === 'grouped') {
            return (
              <>
                <H2 s={s} />
                {SKILL_CATEGORIES.map((cat) => {
                  const names = cfg.skills.filter((n) => skillInfo(n).cat === cat.id);
                  if (!names.length) return null;
                  return (
                    <div key={cat.id} style={{ marginBottom: 10 }}>
                      <p style={{ margin: '0 0 6px' }}>
                        <b>
                          {cat.emoji} {cat.id}
                        </b>
                      </p>
                      <p style={{ margin: 0 }}>{names.map(badgeEl)}</p>
                    </div>
                  );
                })}
              </>
            );
          }
          if (s.template === 'list') {
            return (
              <>
                <H2 s={s} />
                <ul>
                  {SKILL_CATEGORIES.map((cat) => {
                    const names = cfg.skills.filter((n) => skillInfo(n).cat === cat.id);
                    if (!names.length) return null;
                    return (
                      <li key={cat.id}>
                        {cat.emoji} <b>{cat.id}</b> — {names.map(badgeEl)}
                      </li>
                    );
                  })}
                </ul>
              </>
            );
          }
          if (s.template === 'grid') {
            const rows: string[][] = [];
            for (let i = 0; i < cfg.skills.length; i += 4) rows.push(cfg.skills.slice(i, i + 4));
            return (
              <>
                <H2 s={s} />
                <table style={{ margin: '0 auto 16px' }}>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={i}>
                        {[0, 1, 2, 3].map((j) => (
                          <td key={j} style={{ textAlign: 'center' }}>
                            {row[j] ? badgeEl(row[j]) : null}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            );
          }
          return (
            <>
              <H2 s={s} />
              <p>{cfg.skills.map(badgeEl)}</p>
            </>
          );
        }
        const cls = s.template === 'flat' ? 'flat' : s.template === 'square' ? 'square' : '';
        return (
          <>
            <H2 s={s} />
            <p>
              {cfg.skills.map((n) => {
                const k = skillInfo(n);
                return (
                  <span key={n} className={`gh-badge ${cls}`} style={{ background: `#${k.color}`, color: `#${readableOn(k.color)}` }}>
                    {k.name}
                  </span>
                );
              })}
            </p>
          </>
        );
      }
      case 'stats':
        return (
          <>
            <H2 s={s} />
            <p><SvgImg alt="GitHub stats" svg={statsSvg(stats, s.template, cfg.theme)} /></p>
          </>
        );
      case 'languages':
        return (
          <>
            <H2 s={s} />
            <p><SvgImg alt="Top languages" svg={languagesSvg(user.languages, s.template, cfg.theme)} /></p>
          </>
        );
      case 'repos': {
        if (!cfg.repos.length) return null;
        return (
          <>
            <H2 s={s} />
            <p>
              {cfg.repos.map((r) => (
                <span key={r} style={{ display: 'inline-block', marginRight: 8, marginBottom: 8 }}>
                  <SvgImg alt={r} svg={repoCardSvg(data.repos[r.toLowerCase()] ?? sampleRepo(r), s.template, cfg.theme)} maxWidth={180} />
                </span>
              ))}
            </p>
          </>
        );
      }
      case 'activity':
        return (
          <>
            <H2 s={s} />
            <p><SvgImg alt="Contribution activity" svg={activitySvg(activity, s.template, cfg.theme)} /></p>
            <p style={{ fontSize: 12, opacity: 0.6 }}>Preview uses sample activity; the hosted image shows real data.</p>
          </>
        );
      case 'trophies':
        return (
          <>
            <H2 s={s} />
            <p><SvgImg alt="GitHub trophies" svg={trophiesSvg(stats, s.template, cfg.theme)} /></p>
          </>
        );
      case 'social': {
        const links = cfg.socials.map((l) => ({ l, url: sanitizeUrl(l.url), pl: platformOf(l.platform) })).filter((x) => x.url);
        if (!links.length) return null;
        const open = { target: '_blank', rel: 'noopener noreferrer nofollow' } as const;
        if (s.template === 'text') {
          return (
            <>
              <H2 s={s} />
              <p>
                {links.map((x, i) => (
                  <span key={x.l.id}>{i ? ' · ' : ''}<a href={x.url} {...open}>{x.pl.label}</a></span>
                ))}
              </p>
            </>
          );
        }
        if (s.template === 'icons') {
          return (
            <>
              <H2 s={s} />
              <p style={{ textAlign: 'center' }}>
                {links.map((x) => (
                  <a key={x.l.id} href={x.url} {...open} style={{ margin: '0 3px' }}>
                    <SvgImg alt={x.pl.label} svg={socialIconSvg(x.l.platform)} maxWidth={52} />
                  </a>
                ))}
              </p>
            </>
          );
        }
        if (s.template === 'gloss') {
          return (
            <>
              <H2 s={s} />
              <table style={{ margin: '0 auto 16px' }}>
                <tbody>
                  <tr>
                    {links.map((x) => (
                      <td key={x.l.id} align="center" valign="top" style={{ width: 90, textAlign: 'center' }}>
                        <a href={x.url} {...open}>
                          <SvgImg alt={x.pl.label} svg={socialIconSvg(x.l.platform)} maxWidth={56} />
                        </a>
                        <br />
                        <sub>
                          <b>{x.pl.label}</b>
                        </sub>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </>
          );
        }
        if (s.template === 'list') {
          return (
            <>
              <H2 s={s} />
              <ul>
                {links.map((x) => (
                  <li key={x.l.id}>
                    <b>{x.pl.label}</b> →{' '}
                    <a href={x.url} {...open}>
                      {x.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          );
        }
        if (s.template === 'table') {
          return (
            <>
              <H2 s={s} />
              <table>
                <thead>
                  <tr>
                    <th>Platform</th>
                    <th>Link</th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((x) => (
                    <tr key={x.l.id}>
                      <td>{x.pl.label}</td>
                      <td>
                        <a href={x.url} {...open}>
                          {x.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          );
        }
        if (s.template === 'centered') {
          return (
            <>
              <H2 s={s} />
              <p style={{ textAlign: 'center' }}>
                {links.map((x) => (
                  <a key={x.l.id} href={x.url} {...open} style={{ textDecoration: 'none', margin: '0 3px' }}>
                    <span className="gh-badge" style={{ background: `#${x.pl.color}`, color: `#${readableOn(x.pl.color)}`, borderRadius: 6 }}>
                      {x.pl.label}
                    </span>
                  </a>
                ))}
              </p>
            </>
          );
        }
        if (s.template === 'social') {
          return (
            <>
              <H2 s={s} />
              <p>
                {links.map((x) => (
                  <a key={x.l.id} href={x.url} {...open} style={{ textDecoration: 'none' }}>
                    <span
                      className="gh-badge"
                      style={{ background: `#${x.pl.color}`, color: `#${readableOn(x.pl.color)}`, borderRadius: 6, marginRight: 6 }}
                    >
                      {x.pl.label}
                    </span>
                  </a>
                ))}
              </p>
            </>
          );
        }
        const cls = s.template === 'flat' ? 'flat' : s.template === 'square' ? 'square' : '';
        return (
          <>
            <H2 s={s} />
            <p>
              {links.map((x) => (
                <a key={x.l.id} href={x.url} {...open} style={{ textDecoration: 'none' }}>
                  <span className={`gh-badge ${cls}`} style={{ background: `#${x.pl.color}`, color: `#${readableOn(x.pl.color)}` }}>
                    {x.pl.label}
                  </span>
                </a>
              ))}
            </p>
          </>
        );
      }
      case 'experience': {
        const work = cfg.experience.filter((e) => e.kind === 'work');
        const edu = cfg.experience.filter((e) => e.kind === 'education');
        if (!work.length && !edu.length) return null;
        const groups = [['Experience', work], ['Education', edu]] as const;
        const body = (title: string, items: typeof work) => {
          if (!items.length) return null;
          if (s.template === 'table') {
            return (
              <div key={title}>
                <h3>{title}</h3>
                <table>
                  <thead><tr><th>Role</th><th>Organization</th><th>Period</th></tr></thead>
                  <tbody>{items.map((e) => <tr key={e.id}><td>{e.title}</td><td>{e.org}</td><td>{e.period}</td></tr>)}</tbody>
                </table>
              </div>
            );
          }
          if (s.template === 'cards') {
            return (
              <div key={title}>
                <h3>{title}</h3>
                <table>
                  <tbody>
                    {items.map((e) => (
                      <tr key={e.id}>
                        <td style={{ width: 170, verticalAlign: 'top' }}><b>{e.period || '—'}</b></td>
                        <td>
                          <b>{e.title || 'Untitled'}</b>{e.org ? ` · ${e.org}` : ''}
                          {e.description ? <><br /><small>{e.description}</small></> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          if (s.template === 'compact') {
            return (
              <ul key={title}>
                {items.map((e) => <li key={e.id}><strong>{e.title || 'Untitled'}</strong>{e.org ? ` @ ${e.org}` : ''}{e.period ? ` (${e.period})` : ''}</li>)}
              </ul>
            );
          }
          const list = (
            <ul>
              {items.map((e) => (
                <li key={e.id}>
                  <strong>{e.title || 'Untitled'}</strong>{e.org ? ` — ${e.org}` : ''}
                  {e.period ? <> · <em>{e.period}</em></> : null}
                  {e.description ? <><br />{e.description}</> : null}
                </li>
              ))}
            </ul>
          );
          if (s.template === 'details') {
            return (
              <details key={title} open style={{ marginBottom: 12 }}>
                <summary style={{ cursor: 'pointer' }}>
                  <b>{title}</b> ({items.length})
                </summary>
                {list}
              </details>
            );
          }
          if (s.template === 'grid') {
            const rows: (typeof items)[] = [];
            for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
            return (
              <div key={title}>
                <h3>{title}</h3>
                <table>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={i}>
                        {row.map((e) => (
                          <td key={e.id} style={{ width: '50%', verticalAlign: 'top' }}>
                            <b>{e.title || 'Untitled'}</b>
                            {e.org ? (
                              <>
                                <br />
                                <sub>{e.org}</sub>
                              </>
                            ) : null}
                            {e.period ? (
                              <>
                                <br />
                                <sub>🗓 {e.period}</sub>
                              </>
                            ) : null}
                            {e.description ? (
                              <>
                                <br />
                                <small>{e.description}</small>
                              </>
                            ) : null}
                          </td>
                        ))}
                        {row.length === 1 ? <td style={{ width: '50%' }} /> : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          if (s.template === 'quote') {
            return (
              <div key={title}>
                <h3>{title}</h3>
                {items.map((e) => (
                  <blockquote key={e.id} style={{ marginBottom: 12 }}>
                    <b>{e.title || 'Untitled'}</b>
                    {e.org ? <> · <em>{e.org}</em></> : null}
                    {e.period ? (
                      <>
                        <br />
                        <code>{e.period}</code>
                      </>
                    ) : null}
                    {e.description ? (
                      <>
                        <br />
                        {e.description}
                      </>
                    ) : null}
                  </blockquote>
                ))}
              </div>
            );
          }
          if (s.template === 'chips') {
            return (
              <div key={title}>
                <p>
                  <b>{title}</b>
                </p>
                <ul>
                  {items.map((e) => (
                    <li key={e.id} style={{ marginBottom: 6 }}>
                      <code>{e.period || '—'}</code> <b>{e.title || 'Untitled'}</b>
                      {e.org ? ` · ${e.org}` : ''}
                      {e.description ? (
                        <>
                          <br />
                          <small>{e.description}</small>
                        </>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            );
          }
          if (s.template === 'stacked') {
            return (
              <div key={title}>
                <h3>{title}</h3>
                {items.map((e) => (
                  <div key={e.id} style={{ marginBottom: 12 }}>
                    <p style={{ margin: '0 0 2px' }}>
                      <b>{e.title || 'Untitled'}</b>
                    </p>
                    <p style={{ margin: '0 0 4px', fontSize: 13 }}>
                      🗓 {e.period || '—'}
                      {e.org ? <> · 🏢 {e.org}</> : null}
                    </p>
                    {e.description ? <p style={{ margin: 0, fontSize: 14 }}>{e.description}</p> : null}
                    <hr style={{ margin: '10px 0', border: 0, borderTop: '1px solid var(--gh-border)' }} />
                  </div>
                ))}
              </div>
            );
          }
          if (s.template === 'rows') {
            return (
              <div key={title}>
                <h3>{title}</h3>
                <table>
                  <thead>
                    <tr>
                      <th />
                      <th>Role</th>
                      <th>Organization</th>
                      <th>Period</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((e) => (
                      <tr key={e.id}>
                        <td>{e.kind === 'work' ? '💼' : '🎓'}</td>
                        <td>
                          <b>{e.title || 'Untitled'}</b>
                        </td>
                        <td>{e.org}</td>
                        <td>{e.period}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          return <div key={title}><h3>{title}</h3>{list}</div>;
        };
        return <><H2 s={s} />{groups.map(([t, items]) => body(t, items as typeof work))}</>;
      }
      case 'contact': {
        const mail = isEmail(p.email) ? p.email.trim() : '';
        const site = sanitizeUrl(p.website);
        const siteText = site.replace(/^https?:\/\//, '').replace(/\/$/, '');
        if (!mail && !site && !p.location) return null;
        const open = { target: '_blank', rel: 'noopener noreferrer nofollow' } as const;
        if (s.template === 'badges') {
          const Badge = ({ label, color, href }: { label: string; color: string; href?: string }) => {
            const el = <span className="gh-badge square" style={{ background: `#${color}`, color: `#${readableOn(color)}` }}>{label}</span>;
            return href ? <a href={href} {...open} style={{ textDecoration: 'none' }}>{el}</a> : el;
          };
          return (
            <>
              <H2 s={s} />
              <p>
                {mail ? <Badge label="✉ Email" color="D14836" href={`mailto:${mail}`} /> : null}
                {site ? <Badge label="Website" color="4F46E5" href={site} /> : null}
                {p.location ? <Badge label={`📍 ${p.location}`} color="2D3748" /> : null}
              </p>
            </>
          );
        }
        if (s.template === 'table') {
          return (
            <>
              <H2 s={s} />
              <table>
                <thead><tr><th>Channel</th><th>Details</th></tr></thead>
                <tbody>
                  {mail ? <tr><td>📧 Email</td><td><a href={`mailto:${mail}`}>{mail}</a></td></tr> : null}
                  {site ? <tr><td>🌐 Website</td><td><a href={site} {...open}>{siteText}</a></td></tr> : null}
                  {p.location ? <tr><td>📍 Location</td><td>{p.location}</td></tr> : null}
                </tbody>
              </table>
            </>
          );
        }
        const items: React.ReactNode[] = [];
        if (mail) items.push(<>📧 <a href={`mailto:${mail}`}>{mail}</a></>);
        if (site) items.push(<>🌐 <a href={site} {...open}>{siteText}</a></>);
        if (p.location) items.push(<>📍 {p.location}</>);
        if (s.template === 'cards') {
          const cells = [
            mail && (
              <td key="mail" style={{ textAlign: 'center' }}>
                📧
                <br />
                <b>Email</b>
                <br />
                <a href={`mailto:${mail}`}>{mail.length > 34 ? `${mail.slice(0, 32)}…` : mail}</a>
              </td>
            ),
            site && (
              <td key="site" style={{ textAlign: 'center' }}>
                🌐
                <br />
                <b>Website</b>
                <br />
                <a href={site} {...open}>
                  {siteText || site}
                </a>
              </td>
            ),
            p.location && (
              <td key="loc" style={{ textAlign: 'center' }}>
                📍
                <br />
                <b>Location</b>
                <br />
                {p.location}
              </td>
            ),
          ].filter(Boolean) as React.ReactNode[];
          return (
            <>
              <H2 s={s} />
              <table style={{ margin: '0 auto 16px' }}>
                <tbody>
                  <tr>{cells}</tr>
                </tbody>
              </table>
            </>
          );
        }
        if (s.template === 'social') {
          const chips = [
            mail && { label: 'Email me', color: 'D14836', href: `mailto:${mail}` },
            site && { label: siteText || 'Website', color: '0969DA', href: site },
            p.location && { label: p.location, color: '2D3748', href: '' },
          ].filter(Boolean) as { label: string; color: string; href: string }[];
          return (
            <>
              <H2 s={s} />
              <p>
                {chips.map((it) => {
                  const el = (
                    <span className="gh-badge" style={{ background: `#${it.color}`, color: '#fff', borderRadius: 6, marginRight: 6 }}>
                      {it.label}
                    </span>
                  );
                  return it.href ? (
                    <a key={it.label} href={it.href} {...open} style={{ textDecoration: 'none' }}>
                      {el}
                    </a>
                  ) : (
                    <span key={it.label}>{el}</span>
                  );
                })}
              </p>
            </>
          );
        }
        if (s.template === 'cta') {
          return (
            <Centered>
              <h3 style={{ border: 0, paddingBottom: 0, margin: '16px 0 8px' }}>📬 Let’s build something together</h3>
              {p.tagline ? <p>{p.tagline}</p> : null}
              <p>
                {mail ? (
                  <a href={`mailto:${mail}`} {...open}>
                    <span className="gh-badge" style={{ background: '#D14836', color: '#fff' }}>
                      ✉ Email me
                    </span>
                  </a>
                ) : null}{' '}
                {site ? (
                  <a href={site} {...open}>
                    <span className="gh-badge" style={{ background: '#0969DA', color: '#fff' }}>
                      🌐 Visit website
                    </span>
                  </a>
                ) : null}
              </p>
            </Centered>
          );
        }
        if (s.template === 'grid') {
          const rows = [
            mail && { e: '📧', k: 'Email', v: <a href={`mailto:${mail}`}>{mail}</a> },
            site && { e: '🌐', k: 'Website', v: <a href={site} {...open}>{siteText}</a> },
            p.location && { e: '📍', k: 'Location', v: p.location },
          ].filter(Boolean) as { e: string; k: string; v: React.ReactNode }[];
          return (
            <>
              <H2 s={s} />
              <table>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.k}>
                      <td>
                        {r.e} <b>{r.k}</b>
                      </td>
                      <td>{r.v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          );
        }
        if (s.template === 'hero') {
          const links: React.ReactNode[] = [];
          if (mail) links.push(<a key="m" href={`mailto:${mail}`}>✉ <b>Email</b></a>);
          if (site) links.push(<a key="w" href={site} {...open}>🌐 <b>Website</b></a>);
          if (p.location) links.push(<span key="l">📍 <b>{p.location}</b></span>);
          return (
            <Centered>
              <h3 style={{ border: 0, paddingBottom: 0, margin: '16px 0 8px' }}>Get In Touch ✨</h3>
              <p>
                {links.map((l, i) => (
                  <span key={i}>
                    {i ? ' · ' : ''}
                    {l}
                  </span>
                ))}
              </p>
            </Centered>
          );
        }
        const inline = <p style={s.template === 'centered' ? { textAlign: 'center' } : undefined}>{items.map((it, i) => <span key={i}>{i ? ' · ' : ''}{it}</span>)}</p>;
        return <><H2 s={s} />{s.template === 'inline' || s.template === 'centered' ? inline : <ul>{items.map((it, i) => <li key={i}>{it}</li>)}</ul>}</>;
      }
      case 'footer': {
        const rule = (shape: string) => (
          <p style={{ textAlign: 'center' }}>
            <SvgImg alt="Divider" svg={dividerSvg(shape, cfg.theme)} />
          </p>
        );
        const back = (
          <p style={{ textAlign: 'center' }}>
            <span className="gh-badge" style={{ background: `#${backToTopColor(cfg)}`, color: '#fff' }}>
              Back to Top
            </span>
          </p>
        );
        if (s.template === 'line') return <>{rule('line')}{back}</>;
        if (s.template === 'wave') return <>{rule('wave')}<p style={{ textAlign: 'center' }}>Thanks for stopping by ✨</p>{back}</>;
        if (s.template === 'nav') {
          const t = navTargets(cfg);
          return (
            <>
              {rule('line')}
              {t.length ? (
                <p style={{ textAlign: 'center' }}>
                  {t.map((x, i) => (
                    <span key={x.type}>
                      {i ? ' · ' : ''}
                      <a href={`#pc-${x.type}`} onClick={(e) => e.preventDefault()}>{x.label}</a>
                    </span>
                  ))}
                </p>
              ) : null}
              {back}
            </>
          );
        }
        if (s.template === 'signature') {
          return (
            <>
              {rule('dots')}
              <p style={{ textAlign: 'center' }}>Made with ❤️ by <b>{p.name || p.username || 'Your Name'}</b></p>
              <p style={{ textAlign: 'center' }}><a href="#top" onClick={(e) => e.preventDefault()}>⬆ Back to top</a></p>
            </>
          );
        }
        if (s.template === 'columns') {
          const t = navTargets(cfg);
          return (
            <>
              {rule('line')}
              <table style={{ margin: '0 auto 16px' }}>
                <tbody>
                  <tr>
                    <td style={{ textAlign: 'left' }}>{back}</td>
                    <td style={{ textAlign: 'center' }}>
                      <sub>Thanks for stopping by ✨</sub>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {t.map((x, i) => (
                        <span key={x.type}>
                          {i ? ' · ' : ''}
                          <a href={`#pc-${x.type}`} onClick={(e) => e.preventDefault()}>
                            {x.label}
                          </a>
                        </span>
                      ))}
                    </td>
                  </tr>
                </tbody>
              </table>
            </>
          );
        }
        if (s.template === 'heart') {
          return (
            <>
              {rule('dots')}
              <p style={{ textAlign: 'center' }}>
                Made with ❤️ by <b>{p.name || p.username || 'Your Name'}</b>
              </p>
              {back}
            </>
          );
        }
        if (s.template === 'end') {
          return (
            <>
              <hr style={{ border: 0, borderTop: '1px solid var(--gh-border)', margin: '24px 0' }} />
              <p style={{ textAlign: 'center' }}>
                <a href="#top" onClick={(e) => e.preventDefault()}>
                  ⬆ Back to top
                </a>
              </p>
            </>
          );
        }
        if (s.template === 'badges') {
          const t = navTargets(cfg);
          const color = `#${backToTopColor(cfg)}`;
          return (
            <>
              {rule('dots')}
              <p style={{ textAlign: 'center' }}>
                {t.map((x) => (
                  <a key={x.type} href={`#pc-${x.type}`} onClick={(e) => e.preventDefault()} style={{ textDecoration: 'none', margin: '0 3px' }}>
                    <span className="gh-badge" style={{ background: color, color: '#fff', height: 20, fontSize: 11 }}>
                      {x.label}
                    </span>
                  </a>
                ))}
                <span className="gh-badge" style={{ background: color, color: '#fff', height: 20, fontSize: 11, margin: '0 3px' }}>
                  Back to Top
                </span>
              </p>
            </>
          );
        }
        if (s.template === 'copyright') {
          const year = new Date().getFullYear();
          const t = navTargets(cfg);
          return (
            <>
              {rule('line')}
              <p style={{ textAlign: 'center' }}>
                © {year} <b>{p.name || p.username || 'Your Name'}</b> ·{' '}
                <a href="#top" onClick={(e) => e.preventDefault()}>
                  Back to top
                </a>
              </p>
              {t.length ? (
                <p style={{ textAlign: 'center', fontSize: 12 }}>
                  <sub>
                    {t.map((x, i) => (
                      <span key={x.type}>
                        {i ? ' · ' : ''}
                        <a href={`#pc-${x.type}`} onClick={(e) => e.preventDefault()}>
                          {x.label}
                        </a>
                      </span>
                    ))}
                  </sub>
                </p>
              ) : null}
            </>
          );
        }
        return back;
      }
      case 'visitors':
        return (
          <div style={{ textAlign: 'center', margin: '16px 0' }}>
            <SvgImg alt="Profile views" svg={visitorsSvg(1234, s.template, cfg.theme)} />
          </div>
        );
      case 'custom': {
        const src = cfg.customMarkdown.trim();
        if (!src) return null;
        const md = <MiniMarkdown source={src} />;
        if (s.template === 'callout') {
          return (
            <>
              <H2 s={s} />
              <div
                style={{
                  borderLeft: '4px solid #1f6feb',
                  background: ghDark ? 'rgba(56,139,253,.15)' : 'rgba(31,111,235,.08)',
                  padding: '8px 16px',
                  borderRadius: 6,
                  marginBottom: 16,
                }}
              >
                <p style={{ color: ghDark ? '#58a6ff' : '#1f6feb', fontWeight: 600, margin: '0 0 6px' }}>ⓘ Note</p>
                {md}
              </div>
            </>
          );
        }
        if (s.template === 'centered') return <><H2 s={s} /><Centered>{md}</Centered></>;
        if (s.template === 'details') {
          return (
            <details open style={{ marginBottom: 16 }}>
              <summary style={{ cursor: 'pointer' }}><b>{headingOf(s) || 'More about me'}</b></summary>
              {md}
            </details>
          );
        }
        if (s.template === 'boxed') {
          return <><H2 s={s} /><table><tbody><tr><td>{md}</td></tr></tbody></table></>;
        }
        if (s.template === 'tip') {
          return (
            <>
              <H2 s={s} />
              <div
                style={{
                  borderLeft: `4px solid ${ghDark ? '#238636' : '#1a7f37'}`,
                  background: ghDark ? 'rgba(46,160,67,.15)' : 'rgba(31,136,61,.1)',
                  padding: '8px 16px',
                  borderRadius: 6,
                  marginBottom: 16,
                }}
              >
                <p style={{ color: ghDark ? '#3fb950' : '#1f883d', fontWeight: 600, margin: '0 0 6px' }}>💡 Tip</p>
                {md}
              </div>
            </>
          );
        }
        if (s.template === 'split') {
          return (
            <>
              <H2 s={s} />
              <table>
                <tbody>
                  <tr>
                    <td style={{ width: '38%', verticalAlign: 'top' }}>
                      <b>{headingOf(s) || 'More About Me'}</b>
                    </td>
                    <td style={{ verticalAlign: 'top' }}>{md}</td>
                  </tr>
                </tbody>
              </table>
            </>
          );
        }
        if (s.template === 'quote') {
          return (
            <>
              <H2 s={s} />
              <blockquote>{md}</blockquote>
            </>
          );
        }
        if (s.template === 'banner') {
          return (
            <>
              <H2 s={s} />
              <hr style={{ border: 0, borderTop: '1px solid var(--gh-border)', margin: '16px 0' }} />
              {md}
            </>
          );
        }
        if (s.template === 'spoiler') {
          return (
            <details open style={{ marginBottom: 16 }}>
              <summary style={{ cursor: 'pointer' }}>
                <b>👀 Tap to reveal — {headingOf(s) || 'More about me'}</b>
              </summary>
              {md}
            </details>
          );
        }
        return <><H2 s={s} />{md}</>;
      }
    }
  };

  const enabled = cfg.sections.filter((s) => s.enabled);

  return (
    <div
      className={`gh mx-auto overflow-hidden rounded-xl border border-ink/10 shadow-soft transition-all ${
        device === 'mobile' ? 'w-[390px] max-w-full' : 'w-full'
      }`}
      data-gh={ghTheme}
    >
      <div className="flex items-center gap-2 border-b px-4 py-2 text-xs" style={{ borderColor: 'var(--gh-border)', color: 'var(--gh-muted)' }}>
        <span>{p.username || 'username'}</span>
        <span>/</span>
        <strong style={{ color: 'var(--gh-fg)' }}>README.md</strong>
      </div>
      <div className="px-5 py-4 sm:px-8">
        {enabled.length === 0 ? (
          <p style={{ color: 'var(--gh-muted)' }}>No sections selected. Turn some on in the Sections tab.</p>
        ) : (
          enabled.map((s) => (
            <div key={s.id} data-section={SECTION_META[s.type].label}>
              {render(s)}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
