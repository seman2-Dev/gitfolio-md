/**
 * Extra card designs. Each function returns a complete, self-contained SVG string.
 * Same rules as svg.ts: escape every dynamic string, take every colour from resolveTheme().
 */
import { BRAND_PATHS, GLOBE_MARKUP } from './brand-paths';
import type { LanguageShare, RepoInfo, ThemeSettings } from './types';
import { FONT_STACKS, resolveTheme } from './themes';
import {
  ICON_FORK,
  ICON_GITHUB,
  ICON_REPO,
  ICON_STAR,
  esc,
  formatNum,
  frame,
  icon,
  langColor,
  rankOf,
  truncate,
  wrapText,
  type StatsData,
} from './svg-core';
import { platformOf } from './socials';

/* ----------------------------------------------------------------- helpers */

/** Linear blend of two 6-digit hex colours (no "#"). t=0 → a, t=1 → b. */
export function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a, 16);
  const pb = parseInt(b, 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('');
}

export const MONO = `font-family:${FONT_STACKS.mono}`;

export function glow(id: string, cx: number, cy: number, r: number, color: string, opacity: number): string {
  return (
    `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="#${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="#${color}" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#${id})"/>`
  );
}

export function chips(items: { label: string; color: string }[], x: number, y: number, maxX: number, textBase: string, fs = 11): string {
  let cx = x;
  let out = '';
  for (const it of items) {
    const w = Math.round(it.label.length * fs * 0.58 + 22);
    if (cx + w > maxX) break;
    out +=
      `<rect x="${cx}" y="${y}" width="${w}" height="24" rx="7" fill="#${it.color}" fill-opacity="0.13" stroke="#${it.color}" stroke-opacity="0.32"/>` +
      `<text x="${cx + w / 2}" y="${y + 16}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="#${mix(it.color, textBase, 0.35)}">${esc(it.label)}</text>`;
    cx += w + 8;
  }
  return out;
}

export function repoStatus(r: RepoInfo): { label: string; color: string } {
  if (r.archived) return { label: 'Archived', color: '94a3b8' };
  const days = r.pushedAt ? (Date.now() - new Date(r.pushedAt).getTime()) / 864e5 : 0;
  if (r.pushedAt && days > 180) return { label: 'Maintained', color: 'f59e0b' };
  return { label: 'Active', color: '10b981' };
}

/* ------------------------------------------------------------------ banner */

export function bannerTerminal(o: { title: string; subtitle: string }, theme: ThemeSettings): string {
  const t = resolveTheme(theme);
  const c = t.colors;
  const W = 1200;
  const H = 280;
  const str = t.mode === 'dark' ? '7ee787' : '1a7f37';
  const raw = o.title || 'Your Name';
  const fs = Math.max(34, Math.min(58, Math.floor(600 / (Math.min(raw.length, 26) * 0.58))));
  const title = esc(truncate(raw, 26));
  const sub = esc(truncate(o.subtitle || '', 46));
  const sec = mix(c.accent, c.text, 0.35);
  // Each token gets an explicit x (9px per monospace column) so indentation survives any renderer's whitespace rules.
  const line = (y: number, spans: [string, string][]) => {
    let col = 0;
    const parts = spans.map(([txt, color]) => {
      const lead = txt.length - txt.trimStart().length;
      const x = 740 + (col + lead) * 9;
      col += txt.length;
      return txt.trim() ? `<tspan x="${x}" fill="#${color}">${esc(txt.trim())}</tspan>` : '';
    });
    return `<text y="${y}" font-size="15" style="${MONO}">${parts.join('')}</text>`;
  };
  const body =
    glow('pc-tg', 1010, 20, 360, c.accent, 0.22) +
    `<text x="64" y="92" font-size="14" font-weight="700" letter-spacing="3" fill="#${c.accent}">HELLO, I'M</text>` +
    `<text x="62" y="${92 + fs * 0.95}" font-size="${fs}" font-weight="800" fill="#${c.text}">${title}<tspan fill="#${c.accent}">.</tspan></text>` +
    `<text x="64" y="${92 + fs * 0.95 + 44}" font-size="22" fill="#${sec}">${sub}</text>` +
    `<rect x="700" y="40" width="440" height="200" rx="12" fill="#${c.bg}" fill-opacity="0.78" stroke="#${c.border}"/>` +
    `<line x1="700" y1="80" x2="1140" y2="80" stroke="#${c.border}"/>` +
    `<circle cx="724" cy="60" r="5.5" fill="#ff5f56"/><circle cx="742" cy="60" r="5.5" fill="#ffbd2e"/><circle cx="760" cy="60" r="5.5" fill="#27c93f"/>` +
    `<text x="786" y="64" font-size="12" fill="#${c.muted}" style="${MONO}">developer.ts</text>` +
    line(114, [['const ', c.accent], ['dev', c.text], [' = {', c.muted]]) +
    line(140, [['  name: ', c.muted], [`"${truncate(raw, 20)}"`, str], [',', c.muted]]) +
    line(166, [['  role: ', c.muted], [`"${truncate(o.subtitle || 'Developer', 24)}"`, str], [',', c.muted]]) +
    line(192, [['  status: ', c.muted], ['"building"', str], [',', c.muted]]) +
    line(218, [['};', c.muted]]) +
    `<rect x="768" y="204" width="8" height="17" fill="#${c.accent}"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1.1s" repeatCount="indefinite"/></rect>`;
  return frame({ w: W, h: H, theme, label: `${o.title} banner`, body });
}

/* ------------------------------------------------------------------- stats */

const logPct = (v: number, cap: number) => Math.min(1, Math.log(1 + Math.max(0, v)) / Math.log(1 + cap));

export function statsRings(s: StatsData, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const title = esc(truncate(`${s.name}'s GitHub Stats`, 34));
  const R = 36;
  const circ = 2 * Math.PI * R;
  const items = [
    { label: 'Stars', value: s.stars, cap: 5000, color: 'f59e0b' },
    { label: 'Followers', value: s.followers, cap: 2000, color: c.accent },
    { label: 'Repositories', value: s.repos, cap: 100, color: '10b981' },
  ];
  const body =
    `<text x="25" y="36" font-size="18" font-weight="700" fill="#${c.accent}">${title}</text>` +
    items
      .map((it, i) => {
        const cx = 90 + i * 157;
        const dash = circ * logPct(it.value, it.cap);
        return (
          `<g transform="translate(${cx} 106)"><circle r="${R}" fill="none" stroke="#${c.border}" stroke-width="8" opacity="0.7"/>` +
          `<circle r="${R}" fill="none" stroke="#${it.color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>` +
          `<text text-anchor="middle" y="6" font-size="17" font-weight="800" fill="#${c.text}">${esc(formatNum(it.value))}</text></g>` +
          `<text x="${cx}" y="168" text-anchor="middle" font-size="12.5" fill="#${c.muted}">${esc(it.label)}</text>`
        );
      })
      .join('');
  return frame({ w: 495, h: 190, theme, label: `${s.name} GitHub stats`, body });
}

export function statsBars(s: StatsData, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const title = esc(truncate(`${s.name}'s GitHub Stats`, 34));
  const rows = [
    { label: 'Stars', v: s.stars, cap: 5000 },
    { label: 'Repositories', v: s.repos, cap: 100 },
    { label: 'Followers', v: s.followers, cap: 2000 },
    { label: 'Following', v: s.following, cap: 500 },
  ];
  const body =
    `<text x="25" y="36" font-size="18" font-weight="700" fill="#${c.accent}">${title}</text>` +
    rows
      .map((r, i) => {
        const y = 72 + i * 28;
        const w = Math.max(6, 230 * logPct(r.v, r.cap));
        return (
          `<text x="25" y="${y + 4}" font-size="13" fill="#${c.muted}">${esc(r.label)}</text>` +
          `<rect x="130" y="${y - 8}" width="230" height="12" rx="6" fill="#${c.border}" opacity="0.55"/>` +
          `<rect x="130" y="${y - 8}" width="${w.toFixed(1)}" height="12" rx="6" fill="#${c.accent}" opacity="${(1 - i * 0.14).toFixed(2)}"/>` +
          `<text x="470" y="${y + 4}" text-anchor="end" font-size="14" font-weight="700" fill="#${c.text}">${esc(formatNum(r.v))}</text>`
        );
      })
      .join('');
  return frame({ w: 495, h: 190, theme, label: `${s.name} GitHub stats`, body });
}

export function statsGlass(s: StatsData, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const { grade } = rankOf(s);
  const tiles = [
    ['Repos', formatNum(s.repos)],
    ['Followers', formatNum(s.followers)],
    ['Following', formatNum(s.following)],
    ['Rank', grade],
  ];
  const body =
    glow('pc-sg', 430, 10, 240, c.accent, 0.3) +
    `<text x="28" y="40" font-size="12" font-weight="700" letter-spacing="2" fill="#${c.muted}">${esc(truncate(s.login, 22).toUpperCase())}</text>` +
    `<text x="26" y="104" font-size="58" font-weight="800" fill="#${c.text}">${esc(formatNum(s.stars))}</text>` +
    `<text x="28" y="132" font-size="14" fill="#${c.accent}">★ stars earned</text>` +
    `<text x="28" y="164" font-size="12" fill="#${c.muted}">Top language · ${esc(truncate(s.topLanguage, 14))}</text>` +
    tiles
      .map(([k, v], i) => {
        const x = 262 + (i % 2) * 104;
        const y = 28 + Math.floor(i / 2) * 76;
        return (
          `<rect x="${x}" y="${y}" width="96" height="66" rx="12" fill="#${c.bg2}" fill-opacity="0.75" stroke="#${c.border}"/>` +
          `<text x="${x + 14}" y="${y + 33}" font-size="22" font-weight="800" fill="#${c.text}">${esc(v)}</text>` +
          `<text x="${x + 14}" y="${y + 52}" font-size="11" fill="#${c.muted}">${esc(k)}</text>`
        );
      })
      .join('');
  return frame({ w: 495, h: 190, theme, label: `${s.name} GitHub stats`, body });
}

/* --------------------------------------------------------------- languages */

export function languagesDonut(langs: LanguageShare[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const list = langs.slice(0, 6);
  const total = list.reduce((n, l) => n + l.percent, 0) || 1;
  const R = 52;
  const circ = 2 * Math.PI * R;
  let off = 0;
  const segs = list
    .map((l) => {
      const len = (circ * l.percent) / total;
      const seg = `<circle cx="95" cy="110" r="${R}" fill="none" stroke="#${langColor(l.name)}" stroke-width="20" stroke-dasharray="${Math.max(0, len - 1.5).toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 95 110)"/>`;
      off += len;
      return seg;
    })
    .join('');
  const legend = list
    .map((l, i) => {
      const y = 76 + i * 24;
      return (
        `<circle cx="205" cy="${y - 4}" r="5" fill="#${langColor(l.name)}"/>` +
        `<text x="219" y="${y}" font-size="13" fill="#${c.text}">${esc(truncate(l.name, 16))}</text>` +
        `<text x="395" y="${y}" text-anchor="end" font-size="12" fill="#${c.muted}">${l.percent.toFixed(1)}%</text>`
      );
    })
    .join('');
  const top = list[0];
  const body =
    `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>` +
    `<circle cx="95" cy="110" r="${R}" fill="none" stroke="#${c.border}" stroke-width="20" opacity="0.4"/>` +
    segs +
    (top ? `<text x="95" y="109" text-anchor="middle" font-size="19" font-weight="800" fill="#${c.text}">${top.percent.toFixed(0)}%</text><text x="95" y="126" text-anchor="middle" font-size="11" fill="#${c.muted}">${esc(truncate(top.name, 12))}</text>` : '') +
    legend;
  return frame({ w: 420, h: 208, theme, label: 'Top languages', body });
}

export function languagesPills(langs: LanguageShare[], theme: ThemeSettings): string {
  const t = resolveTheme(theme);
  const c = t.colors;
  const list = langs.slice(0, 8);
  const maxX = 440;
  let x = 25;
  let y = 56;
  let out = '';
  for (const l of list) {
    const name = truncate(l.name, 16);
    const pct = `${l.percent.toFixed(0)}%`;
    const w = Math.round(28 + name.length * 7.6 + 12 + pct.length * 7.4 + 12);
    if (x + w > maxX) {
      x = 25;
      y += 36;
    }
    const col = langColor(l.name);
    out +=
      `<rect x="${x}" y="${y}" width="${w}" height="28" rx="14" fill="#${col}" fill-opacity="0.14" stroke="#${col}" stroke-opacity="0.4"/>` +
      `<circle cx="${x + 15}" cy="${y + 14}" r="5" fill="#${col}"/>` +
      `<text x="${x + 28}" y="${y + 18.5}" font-size="12.5" font-weight="600" fill="#${c.text}">${esc(name)}</text>` +
      `<text x="${x + w - 12}" y="${y + 18.5}" text-anchor="end" font-size="12" fill="#${c.muted}">${pct}</text>`;
    x += w + 8;
  }
  const h = y + 28 + 24;
  return frame({ w: 465, h, theme, label: 'Top languages', body: `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>${out}` });
}

export function languagesTiles(langs: LanguageShare[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const list = langs.slice(0, 6);
  const rows = Math.max(1, Math.ceil(list.length / 3));
  const body =
    `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>` +
    list
      .map((l, i) => {
        const x = 25 + (i % 3) * 150;
        const y = 54 + Math.floor(i / 3) * 66;
        const col = langColor(l.name);
        return (
          `<rect x="${x}" y="${y}" width="140" height="56" rx="10" fill="#${c.bg2}" fill-opacity="0.7" stroke="#${c.border}"/>` +
          `<rect x="${x}" y="${y + 12}" width="4" height="32" rx="2" fill="#${col}"/>` +
          `<text x="${x + 18}" y="${y + 29}" font-size="21" font-weight="800" fill="#${c.text}">${l.percent.toFixed(1)}<tspan font-size="12" fill="#${c.muted}">%</tspan></text>` +
          `<text x="${x + 18}" y="${y + 46}" font-size="12" fill="#${c.muted}">${esc(truncate(l.name, 14))}</text>`
        );
      })
      .join('');
  return frame({ w: 490, h: 54 + rows * 66 + 6, theme, label: 'Top languages', body });
}

/* ------------------------------------------------------------- repo cards */

export function repoGlow(repo: RepoInfo, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 420;
  const H = 314;
  const desc = wrapText(repo.description || 'No description provided.', 56, 3);
  const items = [
    ...(repo.language ? [{ label: repo.language, color: langColor(repo.language) }] : []),
    ...repo.topics.slice(0, 3).map((tp) => ({ label: truncate(tp, 14), color: c.accent })),
  ];
  const lic = repo.license ? `<text x="176" y="283" font-size="11.5" fill="#${c.muted}">● ${esc(truncate(repo.license, 12))}</text>` : '';
  const starW = formatNum(repo.stars).length * 7 + 20;
  const btnFg = c.bg;
  const body =
    glow('pc-rg', 380, 10, 190, c.accent, 0.3) +
    icon(ICON_REPO, 28, 26, 30, c.accent) +
    `<g transform="translate(366 30) scale(1)"><path d="${ICON_GITHUB}" fill="#${c.muted}" transform="scale(1.05)"/></g>` +
    `<text x="28" y="112" font-size="23" font-weight="700" fill="#${c.text}">${esc(truncate(repo.name, 28))}</text>` +
    `<line x1="28" y1="126" x2="392" y2="126" stroke="#${c.border}" opacity="0.8"/>` +
    desc.map((l, i) => `<text x="28" y="${154 + i * 20}" font-size="13" fill="#${c.muted}">${esc(l)}</text>`).join('') +
    chips(items, 28, 218, 392, c.text) +
    `<line x1="28" y1="258" x2="392" y2="258" stroke="#${c.border}" opacity="0.8"/>` +
    icon(ICON_STAR, 28, 270, 14, 'f59e0b') +
    `<text x="48" y="283" font-size="11.5" fill="#${c.muted}">${formatNum(repo.stars)}</text>` +
    icon(ICON_FORK, 28 + starW + 4, 270, 14, c.muted) +
    `<text x="${48 + starW + 4}" y="283" font-size="11.5" fill="#${c.muted}">${formatNum(repo.forks)}</text>` +
    lic.replace('x="176"', `x="${48 + starW + 4 + formatNum(repo.forks).length * 7 + 22}"`) +
    `<rect x="276" y="266" width="116" height="30" rx="8" fill="#${c.accent}"/>` +
    `<text x="334" y="285.5" text-anchor="middle" font-size="12" font-weight="700" fill="#${btnFg}">View Project ↗</text>`;
  return frame({ w: W, h: H, theme, label: `${repo.fullName} repository card`, body });
}

export function repoFeatured(repo: RepoInfo, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 440;
  const H = 304;
  const st = repoStatus(repo);
  const pillW = Math.round(st.label.length * 6.6 + 34);
  const desc = wrapText(repo.description || 'No description provided.', 58, 3);
  const palette = [c.accent, '10b981', '06b6d4', '94a3b8'];
  const items = [
    ...(repo.language ? [{ label: repo.language, color: langColor(repo.language) }] : []),
    ...repo.topics.slice(0, 3).map((tp) => ({ label: truncate(tp, 14), color: '' })),
  ].map((it, i) => ({ label: it.label, color: it.color || palette[(i + 1) % palette.length] }));
  const body =
    glow('pc-fg', 400, 0, 200, c.accent, 0.2) +
    `<rect x="26" y="24" width="44" height="44" rx="12" fill="#${c.accent}" fill-opacity="0.13" stroke="#${c.accent}" stroke-opacity="0.3"/>` +
    icon(ICON_REPO, 37, 35, 22, c.accent) +
    `<text x="84" y="50" font-size="10" font-weight="700" letter-spacing="1.6" fill="#${c.muted}">FEATURED PROJECT</text>` +
    `<g transform="translate(386 30)"><path d="${ICON_GITHUB}" fill="#${c.muted}" transform="scale(1.1)"/></g>` +
    `<text x="26" y="112" font-size="22" font-weight="700" fill="#${c.text}">${esc(truncate(repo.name, 22))}</text>` +
    `<rect x="${W - 26 - pillW}" y="93" width="${pillW}" height="24" rx="12" fill="#${st.color}" fill-opacity="0.12" stroke="#${st.color}" stroke-opacity="0.3"/>` +
    `<circle cx="${W - 26 - pillW + 14}" cy="105" r="3.5" fill="#${st.color}"/>` +
    `<text x="${W - 26 - pillW + 24}" y="109" font-size="11" font-weight="600" fill="#${st.color}">${esc(st.label)}</text>` +
    desc.map((l, i) => `<text x="26" y="${145 + i * 22}" font-size="13.5" fill="#${c.muted}">${esc(l)}</text>`).join('') +
    chips(items, 26, 212, 414, c.text) +
    `<defs><linearGradient id="pc-dv" x1="0" x2="1"><stop offset="0" stop-color="#${c.border}" stop-opacity="0"/><stop offset="0.5" stop-color="#${c.border}"/><stop offset="1" stop-color="#${c.border}" stop-opacity="0"/></linearGradient></defs>` +
    `<rect x="26" y="252" width="388" height="1" fill="url(#pc-dv)"/>` +
    icon(ICON_STAR, 26, 267, 15, 'fbbf24') +
    `<text x="47" y="280" font-size="12" font-weight="600" fill="#${c.muted}">${formatNum(repo.stars)}</text>` +
    icon(ICON_FORK, 92, 267, 15, '60a5fa') +
    `<text x="113" y="280" font-size="12" font-weight="600" fill="#${c.muted}">${formatNum(repo.forks)}</text>` +
    (repo.license ? `<text x="158" y="280" font-size="12" font-weight="600" fill="#34d399">◈ <tspan fill="#${c.muted}">${esc(truncate(repo.license, 12))}</tspan></text>` : '') +
    `<rect x="272" y="263" width="142" height="30" rx="8" fill="#${c.accent}"/>` +
    `<text x="343" y="282.5" text-anchor="middle" font-size="12" font-weight="700" fill="#${c.bg}">Explore Repository ↗</text>`;
  return frame({ w: W, h: H, theme, label: `${repo.fullName} repository card`, body });
}

/* ---------------------------------------------------------------- activity */

const flatDays = (weeks: number[][]): number[] => weeks.flat();

export function activityBars(weeks: number[][], theme: ThemeSettings, who: string): string {
  const c = resolveTheme(theme).colors;
  const left = 24;
  const step = 14;
  const w = left * 2 + weeks.length * step - 3;
  const h = 190;
  const totals = weeks.map((col) => col.reduce((a, b) => a + b, 0));
  const max = Math.max(1, ...totals);
  const active = flatDays(weeks).filter((v) => v > 0).length;
  const bars = totals
    .map((tv, i) => {
      const bh = Math.max(3, (tv / max) * 92);
      return `<rect x="${left + i * step}" y="${150 - bh}" width="11" height="${bh.toFixed(1)}" rx="3" fill="#${c.accent}" opacity="${(0.35 + 0.65 * (tv / max)).toFixed(2)}"/>`;
    })
    .join('');
  const body =
    `<text x="${left}" y="34" font-size="17" font-weight="700" fill="#${c.accent}">${esc(truncate(who, 48))}</text>` +
    `<text x="${w - left}" y="34" text-anchor="end" font-size="12" fill="#${c.muted}">${active} active days</text>` +
    `<line x1="${left}" y1="152" x2="${w - left}" y2="152" stroke="#${c.border}"/>` +
    bars +
    `<text x="${left}" y="174" font-size="11" fill="#${c.muted}">Weekly activity · last 12 months</text>`;
  return frame({ w, h, theme, label: 'Contribution activity', body });
}

export function activityWave(weeks: number[][], theme: ThemeSettings, who: string): string {
  const c = resolveTheme(theme).colors;
  const left = 24;
  const w = left * 2 + weeks.length * 14 - 3;
  const h = 190;
  const totals = weeks.map((col) => col.reduce((a, b) => a + b, 0));
  const max = Math.max(1, ...totals);
  const x0 = left;
  const span = w - left * 2;
  const pts = totals.map((tv, i) => [x0 + (span * i) / Math.max(1, totals.length - 1), 150 - (tv / max) * 90] as const);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) / 2;
    d += ` C${mx.toFixed(1)} ${pts[i - 1][1].toFixed(1)} ${mx.toFixed(1)} ${pts[i][1].toFixed(1)} ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
  }
  const area = `${d} L${pts[pts.length - 1][0].toFixed(1)} 150 L${pts[0][0].toFixed(1)} 150 Z`;
  const body =
    `<defs><linearGradient id="pc-aw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#${c.accent}" stop-opacity="0.45"/><stop offset="1" stop-color="#${c.accent}" stop-opacity="0"/></linearGradient></defs>` +
    `<text x="${left}" y="34" font-size="17" font-weight="700" fill="#${c.accent}">${esc(truncate(who, 48))}</text>` +
    `<line x1="${left}" y1="150" x2="${w - left}" y2="150" stroke="#${c.border}"/>` +
    `<path d="${area}" fill="url(#pc-aw)"/><path d="${d}" fill="none" stroke="#${c.accent}" stroke-width="2.5" stroke-linecap="round"/>` +
    `<text x="${left}" y="174" font-size="11" fill="#${c.muted}">Weekly activity · last 12 months</text>`;
  return frame({ w, h, theme, label: 'Contribution activity', body });
}

export function activityStreak(weeks: number[][], theme: ThemeSettings, who: string): string {
  const c = resolveTheme(theme).colors;
  const days = flatDays(weeks);
  const active = days.filter((v) => v > 0).length;
  let longest = 0;
  let run = 0;
  for (const v of days) {
    run = v > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let i = days.length - 1;
  if (i >= 0 && days[i] === 0) i--; // today may simply not have happened yet
  let current = 0;
  while (i >= 0 && days[i] > 0) {
    current++;
    i--;
  }
  const tiles = [
    ['Active days', active, 'last 12 months'],
    ['Longest streak', longest, 'days in a row'],
    ['Current streak', current, 'days in a row'],
  ] as const;
  const body =
    `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">${esc(truncate(who, 40))}</text>` +
    tiles
      .map(([k, v, sub], idx) => {
        const x = 25 + idx * 150;
        return (
          (idx ? `<line x1="${x - 8}" y1="60" x2="${x - 8}" y2="124" stroke="#${c.border}"/>` : '') +
          `<text x="${x + 60}" y="96" text-anchor="middle" font-size="36" font-weight="800" fill="#${idx === 2 ? c.accent : c.text}">${v}</text>` +
          `<text x="${x + 60}" y="114" text-anchor="middle" font-size="12" font-weight="600" fill="#${c.text}">${k}</text>` +
          `<text x="${x + 60}" y="130" text-anchor="middle" font-size="10.5" fill="#${c.muted}">${sub}</text>`
        );
      })
      .join('');
  return frame({ w: 495, h: 150, theme, label: 'Contribution streak', body });
}

/* ---------------------------------------------------------------- trophies */

export interface TrophyItem {
  label: string;
  value: string;
  rank: string;
  /** Tier colour (6-digit hex, no "#"). */
  color: string;
}

export function trophiesShield(items: TrophyItem[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const tw = 112;
  const gap = 8;
  const w = items.length * tw + (items.length - 1) * gap + 24;
  const body = items
    .map((it, i) => {
      const x = 12 + i * (tw + gap) + 6;
      return (
        `<g transform="translate(${x} 10)"><path d="M50 2 L92 16 V58 C92 86 72 104 50 114 C28 104 8 86 8 58 V16 Z" fill="#${it.color}" fill-opacity="0.16" stroke="#${it.color}" stroke-width="3" stroke-linejoin="round"/>` +
        `<text x="50" y="56" text-anchor="middle" font-size="26" font-weight="800" fill="#${it.color}">${esc(it.rank)}</text>` +
        `<text x="50" y="78" text-anchor="middle" font-size="13" font-weight="700" fill="#${c.text}">${esc(it.value)}</text></g>` +
        `<text x="${x + 50}" y="143" text-anchor="middle" font-size="12" fill="#${c.muted}">${esc(it.label)}</text>`
      );
    })
    .join('');
  return frame({ w, h: 156, theme, label: 'GitHub trophies', body });
}

export function trophiesMedal(items: TrophyItem[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const tw = 112;
  const w = items.length * tw + 24;
  const body = items
    .map((it, i) => {
      const cx = 12 + i * tw + tw / 2;
      return (
        `<path d="M${cx - 20} 10 L${cx - 7} 10 L${cx + 4} 46 L${cx - 9} 44 Z" fill="#${it.color}" opacity="0.75"/>` +
        `<path d="M${cx + 20} 10 L${cx + 7} 10 L${cx - 4} 46 L${cx + 9} 44 Z" fill="#${it.color}" opacity="0.5"/>` +
        `<circle cx="${cx}" cy="70" r="28" fill="#${it.color}" fill-opacity="0.2" stroke="#${it.color}" stroke-width="3.5"/>` +
        `<circle cx="${cx}" cy="70" r="20" fill="none" stroke="#${it.color}" stroke-width="1.5" stroke-dasharray="2 3"/>` +
        `<text x="${cx}" y="77" text-anchor="middle" font-size="20" font-weight="800" fill="#${it.color}">${esc(it.rank)}</text>` +
        `<text x="${cx}" y="120" text-anchor="middle" font-size="12" fill="#${c.muted}">${esc(it.label)}</text>` +
        `<text x="${cx}" y="139" text-anchor="middle" font-size="15" font-weight="700" fill="#${c.text}">${esc(it.value)}</text>`
      );
    })
    .join('');
  return frame({ w, h: 152, theme, label: 'GitHub trophies', body });
}

export function trophiesStrip(items: TrophyItem[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const cw = 132;
  const w = items.length * cw;
  const body = items
    .map((it, i) => {
      const x = i * cw;
      return (
        (i ? `<line x1="${x}" y1="18" x2="${x}" y2="70" stroke="#${c.border}"/>` : '') +
        `<text x="${x + 20}" y="32" font-size="11" letter-spacing="0.6" fill="#${c.muted}">${esc(it.label.toUpperCase())}</text>` +
        `<text x="${x + 20}" y="62" font-size="24" font-weight="800" fill="#${c.text}">${esc(it.value)}</text>` +
        `<rect x="${x + cw - 40}" y="40" width="24" height="24" rx="7" fill="#${it.color}" fill-opacity="0.18" stroke="#${it.color}" stroke-opacity="0.6"/>` +
        `<text x="${x + cw - 28}" y="57" text-anchor="middle" font-size="12" font-weight="800" fill="#${it.color}">${esc(it.rank)}</text>`
      );
    })
    .join('');
  return frame({ w, h: 88, theme, label: 'GitHub trophies', body });
}

/* ---------------------------------------------------------------- visitors */

export function visitorsDigits(count: number, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const digits = String(Math.max(0, Math.floor(Number.isFinite(count) ? count : 0))).padStart(5, '0').split('');
  const tw = 28;
  const gap = 5;
  const w = 28 + digits.length * (tw + gap) - gap;
  const body =
    `<text x="14" y="17" font-size="9.5" font-weight="700" letter-spacing="2" fill="#${c.muted}">PROFILE VIEWS</text>` +
    digits
      .map((d, i) => {
        const x = 14 + i * (tw + gap);
        return (
          `<rect x="${x}" y="26" width="${tw}" height="40" rx="7" fill="#${c.bg2}" stroke="#${c.border}"/>` +
          `<line x1="${x}" y1="46" x2="${x + tw}" y2="46" stroke="#${c.border}" opacity="0.8"/>` +
          `<text x="${x + tw / 2}" y="55" text-anchor="middle" font-size="22" font-weight="800" fill="#${c.text}" style="${MONO}">${d}</text>`
        );
      })
      .join('');
  return frame({ w, h: 80, theme, label: `${count} profile views`, body });
}

export function visitorsPill(count: number, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const n = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0)).toLocaleString('en-US');
  const label = `${n} views`;
  const w = Math.round(58 + label.length * 7.6);
  const body =
    `<path d="M16 17 C21 9 31 9 36 17 C31 25 21 25 16 17 Z" fill="none" stroke="#${c.accent}" stroke-width="2" stroke-linejoin="round"/><circle cx="26" cy="17" r="3" fill="#${c.accent}"/>` +
    `<text x="48" y="22" font-size="13" font-weight="700" fill="#${c.text}">${esc(label)}</text>`;
  return frame({ w, h: 34, theme: { ...theme, radius: 17 }, label: `${n} views`, body });
}

export function visitorsBar(count: number, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const n = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0)).toLocaleString('en-US');
  const heights = [10, 18, 13, 24, 16, 28, 21, 32];
  const body =
    glow('pc-vg', 300, 0, 140, c.accent, 0.25) +
    `<rect x="0" y="0" width="5" height="64" fill="#${c.accent}"/>` +
    `<text x="26" y="30" font-size="10" font-weight="700" letter-spacing="2" fill="#${c.muted}">PROFILE VIEWS</text>` +
    `<text x="24" y="54" font-size="26" font-weight="800" fill="#${c.text}">${esc(n)}</text>` +
    heights.map((hh, i) => `<rect x="${222 + i * 11}" y="${52 - hh}" width="7" height="${hh}" rx="2" fill="#${c.accent}" opacity="${(0.35 + i * 0.09).toFixed(2)}"/>`).join('');
  return frame({ w: 330, h: 64, theme, label: `${n} profile views`, body });
}

/* ------------------------------------------------------------ typing text */

/** Animated "typing" lines (SMIL). Works inside <img>, so it plays on GitHub. */
export function typingSvg(lines: string[], size: number, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const list = lines.map((l) => truncate(l.trim(), 60)).filter(Boolean).slice(0, 5);
  if (!list.length) list.push('Hello, world!');
  const fs = Math.max(14, Math.min(40, Math.round(size)));
  const cw = fs * 0.6;
  const W = 800;
  const H = Math.round(fs * 2.6);
  const n = list.length;
  const dur = n * 3.6;
  const seg = 1 / n;
  const label = esc(list.join('. '));
  const body = list
    .map((line, i) => {
      const w = Math.round(line.length * cw);
      const x = Math.round((W - w) / 2);
      const s = i * seg;
      const e = (i + 1) * seg;
      const kt = [0, s, s + seg * 0.4, s + seg * 0.85, e, 1].map((v) => v.toFixed(4)).join(';');
      const clip = `pc-ty${i}`;
      return (
        `<clipPath id="${clip}"><rect x="${x}" y="0" width="0" height="${H}"><animate attributeName="width" values="0;0;${w};${w};0;0" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/></rect></clipPath>` +
        `<text x="${x}" y="${Math.round(H * 0.64)}" font-size="${fs}" font-weight="600" fill="#${c.accent}" clip-path="url(#${clip})" xml:space="preserve" style="${MONO}">${esc(line)}</text>` +
        `<rect x="${x}" y="${Math.round(H * 0.64 - fs * 0.85)}" width="${Math.max(2, Math.round(fs * 0.09))}" height="${Math.round(fs * 1.05)}" fill="#${c.text}" opacity="0">` +
        `<animate attributeName="x" values="${x};${x};${x + w};${x + w};${x};${x}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>` +
        `<animate attributeName="opacity" values="0;1;1;1;0;0" keyTimes="${kt}" calcMode="discrete" dur="${dur}s" repeatCount="indefinite"/></rect>`
      );
    })
    .join('');
  return frame({ w: W, h: H, theme: { ...theme, borderWidth: 0 }, label, body, transparent: true, bare: true });
}

/* ------------------------------------------------------------ social icon */

/** Real brand logo when we have one, otherwise the platform's monogram. Always white, centred in a 64px box. */
function glyphMarkup(id: string, glyph: string, fs: number): string {
  const size = 30;
  const t = `translate(${(64 - size) / 2} ${(64 - size) / 2}) scale(${size / 24})`;
  if (id === 'portfolio') return `<g transform="${t}">${GLOBE_MARKUP}</g>`;
  const d = BRAND_PATHS[id];
  if (d) return `<g transform="${t}"><path d="${d}" fill="#ffffff"/></g>`;
  return `<text x="32" y="${32 + fs * 0.36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#ffffff" style="font-family:${FONT_STACKS.sans}">${esc(glyph)}</text>`;
}

export function socialIconSvg(platformId: string): string {
  const p = platformOf(platformId);
  const base = p.color === '000000' || p.color === '0A0A0A' || p.color === '181717' ? '2b3137' : p.color;
  const light = mix(base, 'ffffff', 0.35);
  const dark = mix(base, '000000', 0.25);
  const g = p.glyph;
  const fs = g.length >= 3 ? 15 : g.length === 2 ? 21 : 26;
  const label = esc(p.label);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="${label}">` +
    `<title>${label}</title>` +
    `<defs><linearGradient id="pc-s1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#${light}"/><stop offset="1" stop-color="#${base}"/></linearGradient>` +
    `<linearGradient id="pc-s2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#${base}"/><stop offset="1" stop-color="#${dark}"/></linearGradient></defs>` +
    `<path d="M32 3 C46 1 62 11 61 30 C60 48 49 62 31 61 C14 60 3 48 3 32 C3 17 14 5 32 3 Z" fill="url(#pc-s2)" opacity="0.55" transform="rotate(24 32 32)"/>` +
    `<path d="M32 5 C45 3 59 13 58 31 C57 47 47 59 31 58 C16 57 6 46 6 32 C6 18 17 7 32 5 Z" fill="url(#pc-s1)"/>` +
    glyphMarkup(platformId, g, fs) +
    `</svg>`
  );
}


/* ----------------------------------------------------------------- divider */

/** Decorative section dividers (line / wave / dots). 1000px wide; scale with width="100%". */
export function dividerSvg(shape: string, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 1000;
  const wrap = (h: number, defs: string, body: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="Divider"><title>Divider</title><defs>${defs}</defs>${body}</svg>`;
  const fade = (id: string) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#${c.accent}" stop-opacity="0"/><stop offset="0.5" stop-color="#${c.accent}"/><stop offset="1" stop-color="#${mix(c.accent, c.text, 0.45)}" stop-opacity="0"/></linearGradient>`;

  if (shape === 'wave') {
    const d = 'M0 30 C 110 6, 220 6, 330 30 S 550 54, 660 30 S 880 6, 1000 30';
    const d2 = 'M0 36 C 120 14, 240 14, 360 36 S 600 58, 720 36 S 900 14, 1000 36';
    return wrap(
      60,
      fade('pc-dv'),
      `<path d="${d2}" fill="none" stroke="url(#pc-dv)" stroke-width="2" opacity="0.4" stroke-linecap="round"/>` +
        `<path d="${d}" fill="none" stroke="url(#pc-dv)" stroke-width="3.5" stroke-linecap="round"/>`,
    );
  }
  if (shape === 'dots') {
    const dots = [-4, -3, -2, -1, 0, 1, 2, 3, 4]
      .map((k) => `<circle cx="${W / 2 + k * 36}" cy="12" r="${(5 - Math.abs(k) * 0.45).toFixed(2)}" fill="#${c.accent}" opacity="${(1 - Math.abs(k) * 0.2).toFixed(2)}"/>`)
      .join('');
    return wrap(24, '', dots);
  }
  // line: tapered glowing rule that fades out to the right
  return wrap(
    20,
    `<linearGradient id="pc-dv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#${c.accent}"/><stop offset="0.45" stop-color="#${c.accent}" stop-opacity="0.7"/><stop offset="1" stop-color="#${c.accent}" stop-opacity="0"/></linearGradient>` +
      `<filter id="pc-glow" x="-5%" y="-300%" width="110%" height="700%"><feGaussianBlur stdDeviation="2.5"/></filter>`,
    `<path d="M0 7 L1000 9.6 L1000 10.4 L0 13 Z" fill="url(#pc-dv)" filter="url(#pc-glow)" opacity="0.9"/>` +
      `<path d="M0 8 L1000 9.7 L1000 10.3 L0 12 Z" fill="url(#pc-dv)"/>`,
  );
}
