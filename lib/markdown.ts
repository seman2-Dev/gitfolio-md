/**
 * README Markdown generation. Image sections point at the hosted image endpoints
 * (`/api/banner`, `/api/card`, `/api/stats`, ...) of the host in `config.baseUrl`.
 */
import type { Config, ExperienceItem, SectionDef, SectionType } from './types';
import { SECTION_META } from './defaults';
import { themeToQuery } from './themes';
import { platformOf, sanitizeUrl, isEmail, shieldBadge } from './socials';
import { skillInfo, readableOn, skilliconsRow, SKILL_CATEGORIES } from './skills';
import { resolveTheme } from './themes';

export const PLACEHOLDER_HOST = 'https://your-domain.com';

const oneLine = (s: string): string => s.replace(/[\r\n]+/g, ' ').trim();

/** Shortens long email addresses so table cells stay readable. */
const shortMail = (m: string): string => (m.length > 36 ? `${m.slice(0, 34)}…` : m);

/** Escapes text that is placed inside HTML (not Markdown) so user input cannot break out of the tag. */
export const escHtml = (s: string): string =>
  oneLine(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const centered = (md: string): string => `<div align="center">\n\n${md}\n\n</div>`;

/** "A · B, C" → ["A", "B", "C"] (used for the typing animation). */
export function splitLines(s: string): string[] {
  return s.split(/\s*[·|•;,]\s*/).map((x) => x.trim()).filter(Boolean).slice(0, 5);
}

export const AVATAR = (user: string, size = 160): string => `https://github.com/${user}.png?size=${size}`;

export function hostOf(cfg: Config): string {
  return (cfg.baseUrl || PLACEHOLDER_HOST).replace(/\/+$/, '');
}

/** Builds `${host}/api/${endpoint}?params&theme…` */
export function imageUrl(cfg: Config, endpoint: string, params: Record<string, string | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  const theme = themeToQuery(cfg.theme);
  return `${hostOf(cfg)}/api/${endpoint}?${sp.toString()}&${theme}`;
}

export function headingOf(s: SectionDef): string {
  return s.heading?.trim() ? s.heading.trim() : SECTION_META[s.type].heading;
}

const h2 = (s: SectionDef): string => {
  const t = headingOf(s);
  return t ? `## ${oneLine(t)}\n\n` : '';
};

const userOf = (cfg: Config): string => cfg.profile.username || 'your-username';
const nameOf = (cfg: Config): string => oneLine(cfg.profile.name || cfg.profile.username || 'Your Name');

function experienceLine(e: ExperienceItem): string {
  const head = [`**${oneLine(e.title) || 'Untitled'}**`, e.org ? oneLine(e.org) : ''].filter(Boolean).join(' — ');
  const period = e.period ? ` · *${oneLine(e.period)}*` : '';
  const desc = e.description ? `  \n  ${oneLine(e.description)}` : '';
  return `- ${head}${period}${desc}`;
}

/** Sections the "Quick links" footer can jump to, with their link text. */
const NAV_LABEL: Partial<Record<SectionType, string>> = {
  about: 'About',
  skills: 'Skills',
  stats: 'Statistics',
  languages: 'Languages',
  repos: 'Projects',
  activity: 'Activity',
  trophies: 'Trophies',
  experience: 'Experience',
  social: 'Connect',
  contact: 'Contact',
  custom: 'More',
};

/** First enabled section of each linkable type, in README order. */
export function navTargets(cfg: Config): { id: string; type: SectionType; label: string }[] {
  const seen = new Set<SectionType>();
  const out: { id: string; type: SectionType; label: string }[] = [];
  for (const s of cfg.sections) {
    const label = NAV_LABEL[s.type];
    if (!s.enabled || !label || seen.has(s.type)) continue;
    seen.add(s.type);
    out.push({ id: s.id, type: s.type, label });
  }
  return out;
}

/** Accent colour for the "Back to Top" badge, darkened when the accent is too light for white text. */
export function backToTopColor(cfg: Config): string {
  const a = resolveTheme(cfg.theme).colors.accent;
  return readableOn(a) === '000000' ? '1f2328' : a;
}

/**
 * Markdown for one section. When a "Quick links" footer is on, linkable sections get an invisible
 * `<a name>` anchor first: GitHub rewrites those reliably, unlike heading slugs with emoji.
 */
export function sectionMarkdown(cfg: Config, s: SectionDef): string {
  const md = rawSectionMarkdown(cfg, s);
  if (!md.trim()) return md;
  const navOn = cfg.sections.some((x) => x.enabled && x.type === 'footer' && x.template === 'nav');
  if (navOn && navTargets(cfg).some((t) => t.id === s.id)) return `<a name="pc-${s.type}"></a>\n\n${md}`;
  return md;
}

function rawSectionMarkdown(cfg: Config, s: SectionDef): string {
  const p = cfg.profile;
  const user = userOf(cfg);
  const profileUrl = `https://github.com/${user}`;

  switch (s.type) {
    case 'banner': {
      const url = imageUrl(cfg, 'banner', {
        title: oneLine(cfg.banner.title || nameOf(cfg)),
        subtitle: oneLine(cfg.banner.subtitle || p.tagline),
        template: s.template,
      });
      return `<div align="center">\n\n![${nameOf(cfg)} banner](${url})\n\n</div>`;
    }

    case 'intro': {
      const site = sanitizeUrl(p.website);
      const siteText = site.replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (s.template === 'hello') {
        const meta = [p.location && `📍 ${escHtml(p.location)}`, p.company && `🏢 ${escHtml(p.company)}`].filter(Boolean).join(' · ');
        return [
          `<h1 align="center">Hi 👋, I'm ${escHtml(nameOf(cfg))}</h1>`,
          p.tagline ? `<h3 align="center">${escHtml(p.tagline)}</h3>` : '',
          meta ? `<p align="center">${meta}</p>` : '',
        ].filter(Boolean).join('\n\n');
      }
      if (s.template === 'typing') {
        const lines = splitLines(p.tagline);
        const url = imageUrl(cfg, 'typing', { lines: (lines.length ? lines : [nameOf(cfg)]).join('|'), size: '24' });
        return `<h1 align="center">Hi 👋, I'm ${escHtml(nameOf(cfg))}</h1>\n\n${centered(`![${escHtml(p.tagline || 'Typing animation')}](${url})`)}`;
      }
      if (s.template === 'card') {
        const rows = [
          p.location && `📍 ${escHtml(p.location)}`,
          p.company && `🏢 ${escHtml(p.company)}`,
          site && `🌐 <a href="${site}">${escHtml(siteText)}</a>`,
        ].filter(Boolean);
        return [
          '<table>',
          '  <tr>',
          `    <td width="150" align="center"><a href="${profileUrl}"><img src="${AVATAR(user)}" width="120" alt="${escHtml(nameOf(cfg))}"/></a></td>`,
          '    <td>',
          `      <h3>Hi, I'm ${escHtml(nameOf(cfg))} 👋</h3>`,
          p.tagline ? `      <p>${escHtml(p.tagline)}</p>` : '',
          rows.length ? `      <p>${rows.join('<br/>')}</p>` : '',
          '    </td>',
          '  </tr>',
          '</table>',
        ].filter(Boolean).join('\n');
      }
      if (s.template === 'hero') {
        const meta = [p.location && `📍 ${escHtml(p.location)}`, p.company && `🏢 ${escHtml(p.company)}`, site && `🌐 ${escHtml(siteText)}`]
          .filter(Boolean)
          .join(' &nbsp;·&nbsp; ');
        return [
          '<div align="center">',
          '',
          `### Hi 👋, I'm **${escHtml(nameOf(cfg))}**`,
          '',
          p.tagline ? `<p>${escHtml(p.tagline)}</p>` : '',
          meta ? `<p>${meta}</p>` : '',
          '',
          '</div>',
        ]
          .filter((l) => l !== '')
          .join('\n\n')
          .replace(/\n\n\n+/g, '\n\n');
      }
      if (s.template === 'meta') {
        const cells = [
          p.location && `<td>📍&nbsp;${escHtml(p.location)}</td>`,
          p.company && `<td>🏢&nbsp;${escHtml(p.company)}</td>`,
          site && `<td>🌐&nbsp;<a href="${site}">${escHtml(siteText)}</a></td>`,
        ].filter(Boolean);
        return [
          `### Hi there, I'm ${escHtml(nameOf(cfg))} 👋`,
          p.tagline ? escHtml(p.tagline) : '',
          cells.length ? `<table align="center">\n  <tr>\n    ${cells.join('\n    ')}\n  </tr>\n</table>` : '',
        ]
          .filter(Boolean)
          .join('\n\n');
      }
      if (s.template === 'split') {
        const rows = [
          p.location && `📍&nbsp;${escHtml(p.location)}`,
          p.company && `🏢&nbsp;${escHtml(p.company)}`,
          site && `🌐&nbsp;<a href="${site}">${escHtml(siteText)}</a>`,
        ].filter(Boolean);
        return [
          '<table>',
          '  <tr>',
          `    <td width="160" align="center"><a href="${profileUrl}"><img src="${AVATAR(user)}" width="130" alt="${escHtml(nameOf(cfg))}"/></a></td>`,
          '    <td>',
          `      <h2>${escHtml(nameOf(cfg))} <span>👋</span></h2>`,
          p.tagline ? `      <p><b>${escHtml(p.tagline)}</b></p>` : '',
          rows.length ? `      <p>${rows.join('<br/>')}</p>` : '',
          `      <p><a href="${profileUrl}"><img src="https://img.shields.io/badge/-GitHub-181717?style=for-the-badge" alt="GitHub"/></a></p>`,
          '    </td>',
          '  </tr>',
          '</table>',
        ]
          .filter(Boolean)
          .join('\n');
      }
      if (s.template === 'terminal') {
        const loc = p.location || 'Somewhere on Earth';
        const role = p.tagline || 'Developer';
        return [
          `### Hi 👋, I'm ${escHtml(nameOf(cfg))}`,
          '',
          '```ts',
          'const dev = {',
          `  name: "${oneLine(cfg.profile.name || cfg.profile.username || 'Your Name').replace(/"/g, "'")}",`,
          `  role: "${oneLine(role).replace(/"/g, "'")}",`,
          `  location: "${oneLine(loc).replace(/"/g, "'")}",`,
          '  status: "open to work",',
          '};',
          '```',
        ].join('\n');
      }
      if (s.template === 'badges') {
        const b: string[] = [];
        if (p.location) b.push(`![Location](${shieldBadge({ label: oneLine(p.location), color: '2D3748', logo: 'googlemaps', style: 'for-the-badge', logoColor: 'white' })})`);
        if (p.company) b.push(`![Company](${shieldBadge({ label: oneLine(p.company), color: '6E40C9', logo: 'github', style: 'for-the-badge', logoColor: 'white' })})`);
        if (site) b.push(`[![Website](${shieldBadge({ label: siteText || 'Website', color: '0969DA', logo: 'googlechrome', style: 'for-the-badge', logoColor: 'white' })})](${site})`);
        return [
          `### Hi there, I'm ${escHtml(nameOf(cfg))} 👋`,
          p.tagline ? escHtml(p.tagline) : '',
          b.length ? b.join(' ') : '',
        ]
          .filter(Boolean)
          .join('\n\n');
      }
      const lines = [`### Hi there, I'm ${nameOf(cfg)} 👋`];
      if (p.tagline) lines.push('', oneLine(p.tagline));
      if (s.template === 'list') {
        const items: string[] = [];
        if (p.location) items.push(`- 📍 Based in ${oneLine(p.location)}`);
        if (p.company) items.push(`- 🏢 Working at ${oneLine(p.company)}`);
        if (site) items.push(`- 🌐 [${siteText}](${site})`);
        if (items.length) lines.push('', ...items);
      }
      return lines.join('\n');
    }

    case 'about': {
      const bio = p.bio.trim() || 'Tell people a bit about yourself.';
      if (s.template === 'quote') return `${h2(s)}${bio.split(/\r?\n/).map((l) => `> ${l}`).join('\n')}`;
      if (s.template === 'centered') return `${h2(s)}${centered(bio)}`;
      if (s.template === 'details') return `${h2(s)}<details>\n<summary><b>Read more about me</b></summary>\n\n${bio}\n\n</details>`;
      if (s.template === 'facts') {
        const facts = [
          p.working && `- 🔭 I’m currently working on **${oneLine(p.working)}**`,
          p.learning && `- 🌱 I’m currently learning **${oneLine(p.learning)}**`,
          p.askMe && `- 💬 Ask me about **${oneLine(p.askMe)}**`,
          p.funFact && `- ⚡ Fun fact: **${oneLine(p.funFact)}**`,
        ].filter(Boolean);
        return `${h2(s)}${bio}${facts.length ? `\n\n${facts.join('\n')}` : ''}`;
      }
      if (s.template === 'tip') {
        return `${h2(s)}> [!TIP]\n${bio.split(/\r?\n/).map((l) => `> ${l}`).join('\n')}`;
      }
      if (s.template === 'card') {
        return `${h2(s)}<table>\n  <tr>\n    <td>\n\n${bio}\n\n</td>\n  </tr>\n</table>`;
      }
      if (s.template === 'duo') {
        const cells: string[] = [];
        if (p.working) cells.push(`    <td>🔭 Working on <b>${escHtml(oneLine(p.working))}</b></td>`);
        if (p.learning) cells.push(`    <td>🌱 Learning <b>${escHtml(oneLine(p.learning))}</b></td>`);
        if (p.askMe) cells.push(`    <td>💬 Ask me about <b>${escHtml(oneLine(p.askMe))}</b></td>`);
        if (p.funFact) cells.push(`    <td>⚡ Fun fact: <b>${escHtml(oneLine(p.funFact))}</b></td>`);
        const rows: string[] = [];
        for (let i = 0; i < cells.length; i += 2) rows.push(`  <tr>\n${cells.slice(i, i + 2).join('\n')}\n  </tr>`);
        const table = rows.length ? `\n\n<table>\n${rows.join('\n')}\n</table>` : '';
        return `${h2(s)}${bio}${table}`;
      }
      if (s.template === 'aside') {
        const lines = bio.split(/\r?\n/).map((l) => `> ${l}`).join('\n');
        return `${h2(s)}${lines}\n>\n> — **${escHtml(nameOf(cfg))}**`;
      }
      if (s.template === 'strip') {
        const facts = [
          p.working && `🔭 ${escHtml(oneLine(p.working))}`,
          p.learning && `🌱 ${escHtml(oneLine(p.learning))}`,
          p.askMe && `💬 ${escHtml(oneLine(p.askMe))}`,
          p.funFact && `⚡ ${escHtml(oneLine(p.funFact))}`,
        ].filter(Boolean);
        return `${h2(s)}${bio}${facts.length ? `\n\n---\n\n${facts.join(' &nbsp;·&nbsp; ')}` : ''}`;
      }
      return `${h2(s)}${bio}`;
    }

    case 'skills': {
      if (!cfg.skills.length) return '';
      const mode = resolveTheme(cfg.theme).mode;
      const badge = (name: string, style: 'flat' | 'flat-square' | 'for-the-badge' | 'plastic' = 'for-the-badge') => {
        const k = skillInfo(name);
        return `![${k.name}](${shieldBadge({ label: k.name, color: k.color, logo: k.logo, style, logoColor: readableOn(k.color) })})`;
      };
      if (s.template === 'social') {
        return `${h2(s)}${cfg.skills.map((n) => badge(n, 'plastic')).join(' ')}`;
      }
      if (s.template === 'centered') {
        return `${h2(s)}<p align="center">\n${cfg.skills.map((n) => badge(n)).join('\n')}\n</p>`;
      }
      if (s.template === 'grouped') {
        const groups = SKILL_CATEGORIES.map((cat) => {
          const names = cfg.skills.filter((n) => skillInfo(n).cat === cat.id);
          if (!names.length) return '';
          return `**${cat.emoji} ${escHtml(cat.id)}**\n\n${names.map((n) => badge(n)).join(' ')}`;
        }).filter(Boolean);
        return `${h2(s)}${groups.join('\n\n')}`;
      }
      if (s.template === 'list') {
        const lines = SKILL_CATEGORIES.map((cat) => {
          const names = cfg.skills.filter((n) => skillInfo(n).cat === cat.id);
          if (!names.length) return '';
          return `- ${cat.emoji} **${escHtml(cat.id)}** — ${names.map((n) => badge(n, 'flat-square')).join(' ')}`;
        }).filter(Boolean);
        return `${h2(s)}${lines.join('\n')}`;
      }
      if (s.template === 'grid') {
        const rows: string[] = [];
        for (let i = 0; i < cfg.skills.length; i += 4) {
          const cells = cfg.skills.slice(i, i + 4).map((n) => `    <td align="center">${badge(n, 'flat-square')}</td>`);
          while (cells.length < 4) cells.push('    <td></td>');
          rows.push(`  <tr>\n${cells.join('\n')}\n  </tr>`);
        }
        return `${h2(s)}<table align="center">\n${rows.join('\n')}\n</table>`;
      }
      if (s.template === 'icons') {
        const row = skilliconsRow(cfg.skills, mode);
        const rest = cfg.skills.filter((n) => !skillInfo(n).si).map((n) => badge(n, 'flat-square'));
        const parts = [row ? `<a href="https://skillicons.dev"><img src="${row}" alt="Skills"/></a>` : '', rest.join(' ')].filter(Boolean);
        return `${h2(s)}${parts.join('\n\n')}`;
      }
      if (s.template === 'stack') {
        const rows = SKILL_CATEGORIES.map((cat) => {
          const names = cfg.skills.filter((n) => skillInfo(n).cat === cat.id);
          if (!names.length) return '';
          const icons = skilliconsRow(names, mode);
          const rest = names.filter((n) => !skillInfo(n).si).map((n) => badge(n, 'flat-square'));
          const cell = [icons ? `<img src="${icons}" alt="${escHtml(cat.id)}"/>` : '', rest.join(' ')].filter(Boolean).join('<br/>');
          return `  <tr>\n    <td align="center" valign="middle" width="32%"><b>${cat.emoji} ${escHtml(cat.id)}</b></td>\n    <td align="center" valign="middle">${cell}</td>\n  </tr>`;
        }).filter(Boolean);
        return `${h2(s)}${centered(`<table>\n${rows.join('\n')}\n</table>`)}`;
      }
      const style = s.template === 'flat' ? 'flat' : s.template === 'square' ? 'flat-square' : 'for-the-badge';
      return `${h2(s)}${cfg.skills.map((n) => badge(n, style)).join(' ')}`;
    }

    case 'stats': {
      const url = imageUrl(cfg, 'stats', { user, template: s.template });
      return `${h2(s)}[![${nameOf(cfg)}'s GitHub stats](${url})](${profileUrl})`;
    }

    case 'languages': {
      const url = imageUrl(cfg, 'languages', { user, template: s.template });
      return `${h2(s)}[![Top languages](${url})](${profileUrl}?tab=repositories)`;
    }

    case 'repos': {
      if (!cfg.repos.length) return '';
      const cards = cfg.repos.map((full) => {
        const url = imageUrl(cfg, 'card', { repo: full, template: s.template });
        return `<td align="center"><a href="${escHtml(`https://github.com/${full}`)}"><img src="${escHtml(url)}" width="180" alt="${escHtml(full)}" /></a></td>`;
      });
      const rows: string[] = [];
      for (let i = 0; i < cards.length; i += 5) rows.push(`<tr>\n${cards.slice(i, i + 5).join('\n')}\n</tr>`);
      return `${h2(s)}<table>\n${rows.join('\n')}\n</table>`;
    }

    case 'activity': {
      const url = imageUrl(cfg, 'activity', { user, template: s.template });
      return `${h2(s)}[![Contribution activity](${url})](${profileUrl})`;
    }

    case 'trophies': {
      const url = imageUrl(cfg, 'trophies', { user, template: s.template });
      return `${h2(s)}[![GitHub trophies](${url})](${profileUrl})`;
    }

    case 'social': {
      const links = cfg.socials
        .map((l) => ({ l, url: sanitizeUrl(l.url), plat: platformOf(l.platform) }))
        .filter((x) => x.url);
      if (!links.length) return '';
      if (s.template === 'text') {
        return `${h2(s)}${links.map((x) => `[${x.plat.label}](${x.url})`).join(' · ')}`;
      }
      if (s.template === 'icons') {
        const imgs = links.map((x) => `  <a href="${x.url}"><img src="${hostOf(cfg)}/api/social?p=${x.l.platform}" width="52" alt="${escHtml(x.plat.label)}"/></a>`);
        return `${h2(s)}<p align="center">\n${imgs.join('\n')}\n</p>`;
      }
      if (s.template === 'social') {
        const badges = links.map(
          (x) =>
            `[![${x.plat.label}](${shieldBadge({ label: x.plat.label, color: x.plat.color, logo: x.plat.logo, style: 'plastic', logoColor: readableOn(x.plat.color) })})](${x.url})`,
        );
        return `${h2(s)}${badges.join(' ')}`;
      }
      if (s.template === 'gloss') {
        const cells = links.map(
          (x) =>
            `  <td align="center" valign="top" width="90">\n    <a href="${x.url}"><img src="${hostOf(cfg)}/api/social?p=${x.l.platform}" width="56" alt="${escHtml(x.plat.label)}"/></a>\n    <br/><sub><b>${escHtml(x.plat.label)}</b></sub>\n  </td>`,
        );
        return `${h2(s)}<table align="center">\n  <tr>\n${cells.join('\n')}\n  </tr>\n</table>`;
      }
      if (s.template === 'list') {
        return `${h2(s)}${links.map((x) => `- **${escHtml(x.plat.label)}** → [${escHtml(x.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}](${x.url})`).join('\n')}`;
      }
      if (s.template === 'table') {
        const rows = links.map((x) => `| ${escHtml(x.plat.label)} | [${escHtml(x.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}](${x.url}) |`);
        return `${h2(s)}| Platform | Link |\n| --- | --- |\n${rows.join('\n')}`;
      }
      if (s.template === 'centered') {
        const badges = links.map(
          (x) =>
            `[![${x.plat.label}](${shieldBadge({ label: x.plat.label, color: x.plat.color, logo: x.plat.logo, style: 'for-the-badge', logoColor: readableOn(x.plat.color) })})](${x.url})`,
        );
        return `${h2(s)}<p align="center">\n${badges.join('\n')}\n</p>`;
      }
      const style = s.template === 'flat' ? 'flat' : s.template === 'square' ? 'flat-square' : 'for-the-badge';
      const badges = links.map(
        (x) =>
          `[![${x.plat.label}](${shieldBadge({ label: x.plat.label, color: x.plat.color, logo: x.plat.logo, style, logoColor: readableOn(x.plat.color) })})](${x.url})`,
      );
      return `${h2(s)}${badges.join(' ')}`;
    }

    case 'experience': {
      const work = cfg.experience.filter((e) => e.kind === 'work');
      const edu = cfg.experience.filter((e) => e.kind === 'education');
      if (!work.length && !edu.length) return '';
      const groups: [string, ExperienceItem[]][] = [['Experience', work], ['Education', edu]];
      const nonEmpty = groups.filter(([, items]) => items.length);
      if (s.template === 'table') {
        const row = (e: ExperienceItem) => `| ${oneLine(e.title)} | ${oneLine(e.org)} | ${oneLine(e.period)} |`;
        return `${h2(s)}${nonEmpty.map(([t, items]) => `### ${t}\n\n| Role | Organization | Period |\n| --- | --- | --- |\n${items.map(row).join('\n')}`).join('\n\n')}`;
      }
      if (s.template === 'cards') {
        const rows = (items: ExperienceItem[]) =>
          items
            .map(
              (e) =>
                `  <tr>\n    <td width="170" valign="top"><b>${escHtml(e.period) || '—'}</b></td>\n    <td><b>${escHtml(e.title) || 'Untitled'}</b>${e.org ? ` · ${escHtml(e.org)}` : ''}${e.description ? `<br/><sub>${escHtml(e.description)}</sub>` : ''}</td>\n  </tr>`,
            )
            .join('\n');
        return `${h2(s)}${nonEmpty.map(([t, items]) => `### ${t}\n\n<table>\n${rows(items)}\n</table>`).join('\n\n')}`;
      }
      if (s.template === 'compact') {
        const line = (e: ExperienceItem) => `- **${oneLine(e.title) || 'Untitled'}**${e.org ? ` @ ${oneLine(e.org)}` : ''}${e.period ? ` (${oneLine(e.period)})` : ''}`;
        return `${h2(s)}${nonEmpty.map(([, items]) => items.map(line).join('\n')).join('\n')}`;
      }
      if (s.template === 'details') {
        return `${h2(s)}${nonEmpty
          .map(([t, items]) => `<details open>\n<summary><b>${t}</b> (${items.length})</summary>\n\n${items.map(experienceLine).join('\n')}\n\n</details>`)
          .join('\n\n')}`;
      }
      if (s.template === 'grid') {
        const cells = (items: ExperienceItem[]): string => {
          const out: string[] = [];
          for (let i = 0; i < items.length; i += 2) {
            const pair = items.slice(i, i + 2).map(
              (e) =>
                `    <td width="50%" valign="top">\n      <b>${escHtml(e.title) || 'Untitled'}</b>${e.org ? `<br/><sub>${escHtml(e.org)}</sub>` : ''}${e.period ? `<br/><sub>🗓 ${escHtml(e.period)}</sub>` : ''}${e.description ? `<br/><small>${escHtml(e.description)}</small>` : ''}\n    </td>`,
            );
            while (pair.length < 2) pair.push('    <td width="50%"></td>');
            out.push(`  <tr>\n${pair.join('\n')}\n  </tr>`);
          }
          return out.join('\n');
        };
        return `${h2(s)}${nonEmpty.map(([t, items]) => `### ${t}\n\n<table>\n${cells(items)}\n</table>`).join('\n\n')}`;
      }
      if (s.template === 'quote') {
        const block = (e: ExperienceItem) => {
          const head = [`**${oneLine(e.title) || 'Untitled'}**`, e.org ? `*${oneLine(e.org)}*` : ''].filter(Boolean).join(' · ');
          const period = e.period ? `  \n> \`${oneLine(e.period)}\`` : '';
          const desc = e.description ? `  \n> ${oneLine(e.description)}` : '';
          return `> ${head}${period}${desc}`;
        };
        return `${h2(s)}${nonEmpty.map(([t, items]) => `### ${t}\n\n${items.map(block).join('\n\n')}`).join('\n\n')}`;
      }
      if (s.template === 'chips') {
        const line = (e: ExperienceItem) =>
          `- \`${oneLine(e.period) || '—'}\` **${oneLine(e.title) || 'Untitled'}**${e.org ? ` · ${oneLine(e.org)}` : ''}${e.description ? `  \n  ${oneLine(e.description)}` : ''}`;
        return `${h2(s)}${nonEmpty.map(([t, items]) => `**${t}**\n\n${items.map(line).join('\n')}`).join('\n\n')}`;
      }
      if (s.template === 'stacked') {
        const block = (e: ExperienceItem) => {
          const lines = [
            `**${oneLine(e.title) || 'Untitled'}**`,
            [`🗓 ${oneLine(e.period) || '—'}`, e.org ? `🏢 ${oneLine(e.org)}` : ''].filter(Boolean).join(' &nbsp;·&nbsp; '),
            e.description ? oneLine(e.description) : '',
          ].filter(Boolean);
          return `${lines.join('\n')}\n\n---`;
        };
        return `${h2(s)}${nonEmpty.map(([t, items]) => `### ${t}\n\n${items.map(block).join('\n\n')}`).join('\n\n')}`;
      }
      if (s.template === 'rows') {
        const row = (e: ExperienceItem) =>
          `| ${e.kind === 'work' ? '💼' : '🎓'} | **${oneLine(e.title) || 'Untitled'}** | ${oneLine(e.org)} | ${oneLine(e.period)} |`;
        return `${h2(s)}${nonEmpty
          .map(([t, items]) => `### ${t}\n\n| | Role | Organization | Period |\n| --- | --- | --- | --- |\n${items.map(row).join('\n')}`)
          .join('\n\n')}`;
      }
      const group = (title: string, items: ExperienceItem[]) => `### ${title}\n\n${items.map(experienceLine).join('\n')}`;
      return `${h2(s)}${nonEmpty.map(([t, items]) => group(t, items)).join('\n\n')}`;
    }

    case 'contact': {
      const mail = isEmail(p.email.trim()) ? p.email.trim() : '';
      const site = sanitizeUrl(p.website);
      const siteText = site.replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (!mail && !site && !p.location) return '';
      if (s.template === 'badges') {
        const b: string[] = [];
        if (mail) b.push(`[![Email](${shieldBadge({ label: 'Email', color: 'D14836', logo: 'gmail', style: 'flat-square' })})](mailto:${mail})`);
        if (site) b.push(`[![Website](${shieldBadge({ label: 'Website', color: '4F46E5', logo: 'googlechrome', style: 'flat-square' })})](${site})`);
        if (p.location) b.push(`![Location](${shieldBadge({ label: oneLine(p.location), color: '2D3748', logo: 'googlemaps', style: 'flat-square' })})`);
        return `${h2(s)}${b.join(' ')}`;
      }
      if (s.template === 'table') {
        const rows = [
          mail && `| 📧 Email | [${mail}](mailto:${mail}) |`,
          site && `| 🌐 Website | [${siteText}](${site}) |`,
          p.location && `| 📍 Location | ${oneLine(p.location)} |`,
        ].filter(Boolean);
        return `${h2(s)}| Channel | Details |\n| --- | --- |\n${rows.join('\n')}`;
      }
      const items: string[] = [];
      if (mail) items.push(`📧 [${mail}](mailto:${mail})`);
      if (site) items.push(`🌐 [${siteText}](${site})`);
      if (p.location) items.push(`📍 ${oneLine(p.location)}`);
      if (s.template === 'centered') return `${h2(s)}${centered(items.join(' · '))}`;
      if (s.template === 'cards') {
        const cells: string[] = [];
        if (mail) cells.push(`    <td align="center">\n      📧<br/><b>Email</b><br/><a href="mailto:${mail}">${escHtml(shortMail(mail))}</a>\n    </td>`);
        if (site) cells.push(`    <td align="center">\n      🌐<br/><b>Website</b><br/><a href="${site}">${escHtml(siteText || site)}</a>\n    </td>`);
        if (p.location) cells.push(`    <td align="center">\n      📍<br/><b>Location</b><br/>${escHtml(oneLine(p.location))}\n    </td>`);
        return `${h2(s)}<table align="center">\n  <tr>\n${cells.join('\n')}\n  </tr>\n</table>`;
      }
      if (s.template === 'social') {
        const b: string[] = [];
        if (mail) b.push(`[![Email](${shieldBadge({ label: 'Email me', color: 'D14836', logo: 'gmail', style: 'plastic', logoColor: 'white' })})](mailto:${mail})`);
        if (site) b.push(`[![Website](${shieldBadge({ label: siteText || 'Website', color: '0969DA', logo: 'googlechrome', style: 'plastic', logoColor: 'white' })})](${site})`);
        if (p.location) b.push(`![Location](${shieldBadge({ label: oneLine(p.location), color: '2D3748', logo: 'googlemaps', style: 'plastic', logoColor: 'white' })})`);
        return `${h2(s)}${b.join(' ')}`;
      }
      if (s.template === 'cta') {
        const btns: string[] = [];
        if (mail) btns.push(`[![Email me](https://img.shields.io/badge/-Email%20me-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:${mail})`);
        if (site) btns.push(`[![Visit website](https://img.shields.io/badge/-Visit%20website-0969DA?style=for-the-badge&logo=googlechrome&logoColor=white)](${site})`);
        return [
          '<div align="center">',
          '### 📬 Let’s build something together',
          p.tagline || '',
          btns.join('\n'),
          '</div>',
        ]
          .filter(Boolean)
          .join('\n\n');
      }
      if (s.template === 'grid') {
        const rows: string[] = [];
        if (mail) rows.push(`| 📧 **Email** | [${mail}](mailto:${mail}) |`);
        if (site) rows.push(`| 🌐 **Website** | [${siteText}](${site}) |`);
        if (p.location) rows.push(`| 📍 **Location** | ${oneLine(p.location)} |`);
        return `${h2(s)}| | |\n| --- | --- |\n${rows.join('\n')}`;
      }
      if (s.template === 'hero') {
        const links: string[] = [];
        if (mail) links.push(`[**✉ Email**](mailto:${mail})`);
        if (site) links.push(`[**🌐 Website**](${site})`);
        if (p.location) links.push(`**📍 ${escHtml(oneLine(p.location))}**`);
        return [
          '<div align="center">',
          '',
          '### Get In Touch ✨',
          '',
          links.join(' &nbsp;·&nbsp; '),
          '',
          '</div>',
        ]
          .filter((l) => l !== '')
          .join('\n\n');
      }
      return `${h2(s)}${s.template === 'inline' ? items.join(' · ') : items.map((i) => `- ${i}`).join('\n')}`;
    }

    case 'visitors': {
      const url = imageUrl(cfg, 'visitors', { id: user, template: s.template });
      return `<div align="center">\n\n![Profile views](${url})\n\n</div>`;
    }

    case 'footer': {
      const back = `[![Back to top](${shieldBadge({ label: 'Back to Top', color: backToTopColor(cfg), style: 'for-the-badge' })})](#top)`;
      const rule = (shape: string) =>
        `<p align="center"><img src="${imageUrl(cfg, 'divider', { shape })}" width="100%" alt=""/></p>`;
      switch (s.template) {
        case 'line':
          return `${rule('line')}\n\n${centered(back)}`;
        case 'wave':
          return `${rule('wave')}\n\n<p align="center">Thanks for stopping by ✨</p>\n\n${centered(back)}`;
        case 'nav': {
          const links = navTargets(cfg).map((t) => `<a href="#pc-${t.type}">${t.label}</a>`).join(' · ');
          return `${rule('line')}${links ? `\n\n<p align="center">${links}</p>` : ''}\n\n${centered(back)}`;
        }
        case 'signature':
          return `${rule('dots')}\n\n<p align="center">Made with ❤️ by <b>${escHtml(nameOf(cfg))}</b></p>\n\n<p align="center"><a href="#top">⬆ Back to top</a></p>`;
        case 'columns': {
          const links = navTargets(cfg).map((t) => `<a href="#pc-${t.type}">${t.label}</a>`).join(' · ');
          const cells = [
            `    <td align="left">${back}</td>`,
            `    <td align="center"><sub>Thanks for stopping by ✨</sub></td>`,
            `    <td align="right">${links || `<a href="#top">Back to top</a>`}</td>`,
          ];
          return `${rule('line')}\n\n<table align="center">\n  <tr>\n${cells.join('\n')}\n  </tr>\n</table>`;
        }
        case 'heart':
          return `${rule('dots')}\n\n<p align="center">Made with ❤️ by <b>${escHtml(nameOf(cfg))}</b></p>\n\n${centered(back)}`;
        case 'end':
          return `<hr/>\n\n${centered(`[⬆ Back to top](#top)`)}`;
        case 'badges': {
          const linkBadges = navTargets(cfg).map(
            (t) => `[![${t.label}](${shieldBadge({ label: t.label, color: backToTopColor(cfg), style: 'flat-square', logoColor: 'white' })})](#pc-${t.type})`,
          );
          const all = [...linkBadges, `[![Back to Top](${shieldBadge({ label: 'Back to Top', color: backToTopColor(cfg), style: 'flat-square', logoColor: 'white' })})](#top)`];
          return `${rule('dots')}\n\n${centered(all.join(' '))}`;
        }
        case 'copyright': {
          const year = new Date().getFullYear();
          const links = navTargets(cfg).map((t) => `<a href="#pc-${t.type}">${t.label}</a>`).join(' · ');
          return [
            rule('line'),
            `<p align="center">© ${year} <b>${escHtml(nameOf(cfg))}</b> · <a href="#top">Back to top</a></p>`,
            links ? `<p align="center"><sub>${links}</sub></p>` : '',
          ]
            .filter(Boolean)
            .join('\n\n');
        }
        default:
          return centered(back);
      }
    }

    case 'custom': {
      const body = cfg.customMarkdown.trim();
      if (!body) return '';
      if (s.template === 'callout') return `${h2(s)}> [!NOTE]\n${body.split(/\r?\n/).map((l) => `> ${l}`.trimEnd()).join('\n')}`;
      if (s.template === 'centered') return `${h2(s)}${centered(body)}`;
      if (s.template === 'details') return `<details>\n<summary><b>${escHtml(headingOf(s) || 'More about me')}</b></summary>\n\n${body}\n\n</details>`;
      if (s.template === 'boxed') return `${h2(s)}<table>\n  <tr>\n    <td>\n\n${body}\n\n</td>\n  </tr>\n</table>`;
      if (s.template === 'tip') return `${h2(s)}> [!TIP]\n${body.split(/\r?\n/).map((l) => `> ${l}`.trimEnd()).join('\n')}`;
      if (s.template === 'split') {
        return `${h2(s)}<table>\n  <tr>\n    <td width="38%" valign="top">\n\n**${escHtml(headingOf(s) || 'More About Me')}**\n\n</td>\n    <td valign="top">\n\n${body}\n\n</td>\n  </tr>\n</table>`;
      }
      if (s.template === 'quote') {
        return `${h2(s)}${body.split(/\r?\n/).map((l) => `> ${l}`).join('\n')}`;
      }
      if (s.template === 'banner') {
        return `${h2(s)}<hr/>\n\n${body}`;
      }
      if (s.template === 'spoiler') {
        return `<details>\n<summary><b>👀 Tap to reveal — ${escHtml(headingOf(s) || 'More about me')}</b></summary>\n\n${body}\n\n</details>`;
      }
      return `${h2(s)}${body}`;
    }
  }
}

export function generateReadme(cfg: Config): string {
  return (
    cfg.sections
      .filter((s) => s.enabled)
      .map((s) => sectionMarkdown(cfg, s).trim())
      .filter(Boolean)
      .join('\n\n') + '\n'
  );
}
