/**
 * Modern card designs (second wave). Same contract as svg.ts / svg-variants.ts:
 * pure functions, every dynamic string through esc(), every colour from resolveTheme().
 * Aesthetic reference: gradient cards with glow blobs, tag chips and punchy CTA buttons.
 */
import type { LanguageShare, RepoInfo, ThemeSettings } from './types';
import { resolveTheme } from './themes';
import { readableOn } from './skills';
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
import { MONO, TrophyItem, chips, glow, mix, repoStatus } from './svg-variants';

/* ----------------------------------------------------------------- helpers */

/** Soft blurred colour blob (theme-safe: colour is always a resolved hex). */
const blob = glow;

function tagRow(items: { label: string; color: string }[], x: number, y: number, maxX: number, textBase: string, fs = 11): string {
  return chips(items, x, y, maxX, textBase, fs);
}

function divider(id: string, x1: number, x2: number, y: number, border: string): string {
  return (
    `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#${border}" stop-opacity="0"/>` +
    `<stop offset="0.5" stop-color="#${border}"/><stop offset="1" stop-color="#${border}" stop-opacity="0"/></linearGradient></defs>` +
    `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="1" fill="url(#${id})"/>`
  );
}

/* ------------------------------------------------------------------ banner */

export function bannerAurora(o: { title: string; subtitle: string }, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 1200;
  const H = 280;
  const title = esc(truncate(o.title || 'Your Name', 30));
  const sub = esc(truncate(o.subtitle || '', 70));
  const soft = mix(c.accent, c.text, 0.4);
  const body =
    blob('pc-au1', 260, 30, 420, c.accent, 0.4) +
    blob('pc-au2', 980, 250, 460, soft, 0.32) +
    blob('pc-au3', 620, 140, 340, mix(c.accent, c.bg2, 0.5), 0.22) +
    `<text x="${W / 2}" y="78" text-anchor="middle" font-size="13" font-weight="700" letter-spacing="5" fill="#${c.accent}">HELLO, I'M</text>` +
    `<text x="${W / 2}" y="160" text-anchor="middle" font-size="62" font-weight="800" fill="#${c.text}">${title}<tspan fill="#${c.accent}">.</tspan></text>` +
    `<rect x="${W / 2 - 34}" y="186" width="68" height="4" rx="2" fill="#${c.accent}"/>` +
    `<text x="${W / 2}" y="232" text-anchor="middle" font-size="21" fill="#${mix(c.accent, c.text, 0.45)}">${sub}</text>`;
  return frame({ w: W, h: H, theme, label: `${o.title} banner`, body });
}

export function bannerGlass(o: { title: string; subtitle: string }, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 1200;
  const H = 280;
  const title = esc(truncate(o.title || 'Your Name', 32));
  const sub = esc(truncate(o.subtitle || '', 74));
  const body =
    blob('pc-gl1', 1020, 40, 360, c.accent, 0.3) +
    blob('pc-gl2', 160, 250, 320, mix(c.accent, c.text, 0.35), 0.22) +
    `<rect x="270" y="44" width="660" height="192" rx="22" fill="#${c.bg}" fill-opacity="0.72" stroke="#${c.border}" stroke-width="1.5"/>` +
    `<rect x="270" y="44" width="660" height="192" rx="22" fill="none" stroke="#${c.accent}" stroke-opacity="0.25"/>` +
    `<circle cx="316" cy="92" r="8" fill="#${c.accent}"/><circle cx="344" cy="92" r="8" fill="#${mix(c.accent, c.text, 0.5)}" fill-opacity="0.6"/>` +
    `<text x="600" y="146" text-anchor="middle" font-size="46" font-weight="800" fill="#${c.text}">${title}</text>` +
    `<text x="600" y="184" text-anchor="middle" font-size="18" fill="#${c.muted}">${sub}</text>` +
    `<rect x="540" y="204" width="120" height="3" rx="1.5" fill="#${c.accent}"/>`;
  return frame({ w: W, h: H, theme, label: `${o.title} banner`, body });
}

export function bannerOrbit(o: { title: string; subtitle: string }, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 1200;
  const H = 280;
  const title = esc(truncate(o.title || 'Your Name', 26));
  const sub = esc(truncate(o.subtitle || '', 54));
  const cx = 950;
  const cy = 140;
  const ring = (r: number, op: number) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#${c.border}" stroke-opacity="${op}"/>`;
  const dot = (r: number, ang: number, col: string, size: number) => {
    const rad = (ang * Math.PI) / 180;
    return `<circle cx="${(cx + r * Math.cos(rad)).toFixed(1)}" cy="${(cy + r * Math.sin(rad)).toFixed(1)}" r="${size}" fill="#${col}"/>`;
  };
  const body =
    blob('pc-or1', cx, cy, 240, c.accent, 0.24) +
    ring(58, 0.9) +
    ring(96, 0.75) +
    ring(134, 0.55) +
    dot(58, -35, c.accent, 6) +
    dot(96, 140, mix(c.accent, c.text, 0.45), 5) +
    dot(134, 30, c.accent, 4.5) +
    dot(134, 210, mix(c.accent, c.text, 0.35), 4) +
    `<circle cx="${cx}" cy="${cy}" r="34" fill="#${c.accent}" fill-opacity="0.16" stroke="#${c.accent}" stroke-opacity="0.5"/>` +
    `<text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="22" font-weight="800" fill="#${c.accent}">✦</text>` +
    `<text x="80" y="126" font-size="54" font-weight="800" fill="#${c.text}">${title}</text>` +
    `<rect x="82" y="148" width="56" height="5" rx="2.5" fill="#${c.accent}"/>` +
    `<text x="82" y="196" font-size="20" fill="#${c.muted}">${sub}</text>`;
  return frame({ w: W, h: H, theme, label: `${o.title} banner`, body });
}

export function bannerSplit(o: { title: string; subtitle: string }, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 1200;
  const H = 280;
  const title = esc(truncate(o.title || 'Your Name', 24));
  const sub = esc(truncate(o.subtitle || '', 46));
  const lines: [string, string][] = [
    ['const ', c.accent],
    ['dev', c.text],
    [' = {', c.muted],
  ];
  const mono = (y: number, parts: [string, string][]) =>
    `<text x="700" y="${y}" font-size="15" style="${MONO}">${parts.map(([t, col]) => `<tspan fill="#${col}">${esc(t)}</tspan>`).join('')}</text>`;
  const body =
    `<rect x="640" y="0" width="1" height="${H}" fill="#${c.border}" opacity="0.7"/>` +
    `<rect x="0" y="0" width="640" height="6" fill="#${c.accent}"/>` +
    `<text x="80" y="118" font-size="52" font-weight="800" fill="#${c.text}">${title}</text>` +
    `<text x="82" y="164" font-size="20" fill="#${c.muted}">${sub}</text>` +
    `<rect x="82" y="192" width="132" height="34" rx="8" fill="#${c.accent}"/>` +
    `<text x="148" y="214" text-anchor="middle" font-size="13" font-weight="700" fill="#${c.bg}">Let's build ✦</text>` +
    `<rect x="688" y="48" width="452" height="184" rx="14" fill="#${c.bg2}" fill-opacity="0.6" stroke="#${c.border}"/>` +
    `<circle cx="714" cy="72" r="5" fill="#ff5f56"/><circle cx="732" cy="72" r="5" fill="#ffbd2e"/><circle cx="750" cy="72" r="5" fill="#27c93f"/>` +
    mono(112, lines) +
    mono(140, [['  name: ', c.muted], [`"${truncate(o.title || 'You', 18)}"`, '7ee787'], [',', c.muted]]) +
    mono(168, [['  role: ', c.muted], [`"${truncate(o.subtitle || 'Developer', 22)}"`, '7ee787'], [',', c.muted]]) +
    mono(196, [['  status: ', c.muted], ['"open to work"', '7ee787']]) +
    mono(224, [['};', c.muted]]);
  return frame({ w: W, h: H, theme, label: `${o.title} banner`, body });
}

export function bannerNeon(o: { title: string; subtitle: string }, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 1200;
  const H = 280;
  const title = esc(truncate(o.title || 'Your Name', 30));
  const sub = esc(truncate(o.subtitle || '', 70));
  let grid = '';
  for (let x = 0; x <= W; x += 60) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
  for (let y = 0; y <= H; y += 60) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
  const body =
    `<defs><filter id="pc-neon" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="9"/></filter></defs>` +
    `<g stroke="#${c.accent}" stroke-width="1" opacity="0.12">${grid}</g>` +
    blob('pc-nn1', 600, 140, 420, c.accent, 0.22) +
    `<text x="${W / 2}" y="152" text-anchor="middle" font-size="60" font-weight="800" fill="#${c.accent}" filter="url(#pc-neon)" opacity="0.85">${title}</text>` +
    `<text x="${W / 2}" y="152" text-anchor="middle" font-size="60" font-weight="800" fill="#${c.text}">${title}</text>` +
    `<text x="${W / 2}" y="204" text-anchor="middle" font-size="18" fill="#${c.accent}" style="${MONO}">&gt; ${sub}</text>` +
    `<rect x="${W / 2 - 300}" y="232" width="600" height="2" fill="#${c.accent}" opacity="0.35"/>`;
  return frame({ w: W, h: H, theme, label: `${o.title} banner`, body });
}

/* ------------------------------------------------------------------- stats */

export function statsCards(s: StatsData, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const title = esc(truncate(`${s.name}'s GitHub Stats`, 34));
  const tiles: [string, string, string][] = [
    ['Stars', formatNum(s.stars), 'f59e0b'],
    ['Repos', formatNum(s.repos), c.accent],
    ['Followers', formatNum(s.followers), '10b981'],
    ['Following', formatNum(s.following), '8b5cf6'],
  ];
  const body =
    blob('pc-sc', 460, 0, 240, c.accent, 0.22) +
    `<text x="25" y="36" font-size="18" font-weight="700" fill="#${c.accent}">${title}</text>` +
    tiles
      .map(([k, v, col], i) => {
        const x = 25 + (i % 2) * 228;
        const y = 56 + Math.floor(i / 2) * 66;
        return (
          `<rect x="${x}" y="${y}" width="216" height="58" rx="12" fill="#${c.bg2}" fill-opacity="0.85" stroke="#${c.border}"/>` +
          `<rect x="${x}" y="${y}" width="4" height="58" rx="2" fill="#${col}"/>` +
          `<text x="${x + 20}" y="${y + 36}" font-size="24" font-weight="800" fill="#${c.text}">${esc(v)}</text>` +
          `<text x="${x + 216 - 16}" y="${y + 36}" text-anchor="end" font-size="12" fill="#${c.muted}">${esc(k)}</text>`
        );
      })
      .join('');
  return frame({ w: 495, h: 190, theme, label: `${s.name} GitHub stats`, body });
}

export function statsHero(s: StatsData, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const { grade } = rankOf(s);
  const tiles: [string, string][] = [
    ['Repos', formatNum(s.repos)],
    ['Followers', formatNum(s.followers)],
    ['Rank', grade],
    ['Top lang', truncate(s.topLanguage, 12)],
  ];
  const body =
    blob('pc-sh', 120, 20, 300, c.accent, 0.3) +
    `<text x="28" y="44" font-size="11" font-weight="700" letter-spacing="2.4" fill="#${c.muted}">${esc(truncate(s.login, 20).toUpperCase())}</text>` +
    `<text x="26" y="112" font-size="62" font-weight="800" fill="#${c.text}">${esc(formatNum(s.stars))}</text>` +
    `<text x="28" y="140" font-size="14" font-weight="600" fill="#${c.accent}">★ stars earned</text>` +
    tiles
      .map(([k, v], i) => {
        const x = 264 + (i % 2) * 108;
        const y = 30 + Math.floor(i / 2) * 72;
        return (
          `<rect x="${x}" y="${y}" width="100" height="62" rx="14" fill="#${c.bg2}" fill-opacity="0.8" stroke="#${c.border}"/>` +
          `<text x="${x + 50}" y="${y + 34}" text-anchor="middle" font-size="19" font-weight="800" fill="#${c.text}">${esc(v)}</text>` +
          `<text x="${x + 50}" y="${y + 52}" text-anchor="middle" font-size="10.5" fill="#${c.muted}">${esc(k)}</text>`
        );
      })
      .join('');
  return frame({ w: 495, h: 190, theme, label: `${s.name} GitHub stats`, body });
}

export function statsProgress(s: StatsData, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const title = esc(truncate(`${s.name}'s GitHub Stats`, 34));
  const logPct = (v: number, cap: number) => Math.min(1, Math.log(1 + Math.max(0, v)) / Math.log(1 + cap));
  const rows = [
    { label: 'Stars', v: s.stars, cap: 5000 },
    { label: 'Repos', v: s.repos, cap: 100 },
    { label: 'Followers', v: s.followers, cap: 2000 },
    { label: 'Following', v: s.following, cap: 500 },
  ];
  const body =
    `<defs><linearGradient id="pc-spr" x1="0" x2="1"><stop offset="0" stop-color="#${c.accent}"/><stop offset="1" stop-color="#${mix(c.accent, '6366f1', 1)}"/></linearGradient></defs>` +
    blob('pc-sp', 470, 10, 220, c.accent, 0.2) +
    `<text x="25" y="36" font-size="18" font-weight="700" fill="#${c.accent}">${title}</text>` +
    rows
      .map((r, i) => {
        const y = 68 + i * 29;
        const pct = logPct(r.v, r.cap);
        const w = Math.max(8, 330 * pct);
        return (
          `<text x="25" y="${y + 4}" font-size="13" font-weight="600" fill="#${c.text}">${esc(r.label)}</text>` +
          `<text x="470" y="${y + 4}" text-anchor="end" font-size="12.5" font-weight="700" fill="#${c.accent}">${(pct * 100).toFixed(0)}%</text>` +
          `<rect x="25" y="${y + 10}" width="330" height="9" rx="4.5" fill="#${c.border}" opacity="0.55"/>` +
          `<rect x="25" y="${y + 10}" width="${w.toFixed(1)}" height="9" rx="4.5" fill="url(#pc-spr)"/>` +
          `<text x="368" y="${y + 4}" font-size="13" font-weight="700" fill="#${c.muted}">${esc(formatNum(r.v))}</text>`
        );
      })
      .join('');
  return frame({ w: 495, h: 190, theme, label: `${s.name} GitHub stats`, body });
}

export function statsChips(s: StatsData, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const title = esc(truncate(`${s.name}'s GitHub Stats`, 34));
  const items: [string, string, string][] = [
    ['★', formatNum(s.stars), 'f59e0b'],
    ['⑂', formatNum(s.repos), c.accent],
    ['☺', formatNum(s.followers), '10b981'],
    ['→', formatNum(s.following), '8b5cf6'],
  ];
  const body =
    blob('pc-sc2', 480, 180, 260, c.accent, 0.26) +
    `<text x="25" y="40" font-size="18" font-weight="700" fill="#${c.accent}">${title}</text>` +
    items
      .map(([glyph, val, col], i) => {
        const x = 25 + i * 116;
        return (
          `<rect x="${x}" y="66" width="106" height="76" rx="16" fill="#${c.bg2}" fill-opacity="0.8" stroke="#${col}" stroke-opacity="0.4"/>` +
          `<circle cx="${x + 26}" cy="92" r="13" fill="#${col}" fill-opacity="0.18"/>` +
          `<text x="${x + 26}" y="97" text-anchor="middle" font-size="14" font-weight="700" fill="#${col}">${esc(glyph)}</text>` +
          `<text x="${x + 48}" y="98" font-size="21" font-weight="800" fill="#${c.text}">${esc(val)}</text>` +
          `<text x="${x + 53}" y="128" text-anchor="middle" font-size="10.5" fill="#${c.muted}">${i === 0 ? 'Stars' : i === 1 ? 'Repos' : i === 2 ? 'Followers' : 'Following'}</text>`
        );
      })
      .join('');
  return frame({ w: 495, h: 190, theme, label: `${s.name} GitHub stats`, body });
}

export function statsMinimal(s: StatsData, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const title = esc(truncate(`${s.name}'s GitHub Stats`, 34));
  const rows: [string, string][] = [
    ['Total stars', formatNum(s.stars)],
    ['Public repos', formatNum(s.repos)],
    ['Followers', formatNum(s.followers)],
    ['Following', formatNum(s.following)],
    ['Top language', truncate(s.topLanguage, 16)],
  ];
  const body =
    `<text x="25" y="34" font-size="12" font-weight="700" letter-spacing="2.4" fill="#${c.muted}">${esc(truncate(s.login, 22).toUpperCase())}</text>` +
    `<rect x="25" y="46" width="445" height="2" fill="#${c.accent}"/>` +
    rows
      .map(([k, v], i) => {
        const y = 78 + i * 24;
        return (
          (i ? `<line x1="25" y1="${y - 16}" x2="470" y2="${y - 16}" stroke="#${c.border}" opacity="0.7"/>` : '') +
          `<text x="25" y="${y}" font-size="13" fill="#${c.muted}">${esc(k)}</text>` +
          `<text x="470" y="${y}" text-anchor="end" font-size="13.5" font-weight="700" fill="#${c.text}" style="${MONO}">${esc(v)}</text>`
        );
      })
      .join('') +
    `<text x="25" y="${78 + rows.length * 24 + 6}" font-size="12" font-weight="700" letter-spacing="1.4" fill="#${c.accent}">GITHUB STATS ✦</text>`;
  return frame({ w: 495, h: 196, theme, label: `${s.name} GitHub stats`, body });
}

/* --------------------------------------------------------------- languages */

export function languagesCards(langs: LanguageShare[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const list = langs.slice(0, 6);
  const rows = Math.max(1, Math.ceil(list.length / 3));
  const body =
    `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>` +
    list
      .map((l, i) => {
        const x = 25 + (i % 3) * 150;
        const y = 54 + Math.floor(i / 3) * 70;
        const col = langColor(l.name);
        return (
          `<rect x="${x}" y="${y}" width="140" height="60" rx="12" fill="#${c.bg2}" fill-opacity="0.85" stroke="#${c.border}"/>` +
          `<path d="M${x + 12} ${y} h116 a12 12 0 0 1 12 12 v0 h-140 v0 a12 12 0 0 1 12 -12 z" fill="#${col}"/>` +
          `<rect x="${x + 12}" y="${y}" width="116" height="4" rx="2" fill="#${col}"/>` +
          `<circle cx="${x + 22}" cy="${y + 32}" r="6" fill="#${col}"/>` +
          `<text x="${x + 36}" y="${y + 37}" font-size="17" font-weight="800" fill="#${c.text}">${l.percent.toFixed(1)}<tspan font-size="11" fill="#${c.muted}">%</tspan></text>` +
          `<text x="${x + 14}" y="${y + 53}" font-size="11.5" fill="#${c.muted}">${esc(truncate(l.name, 15))}</text>`
        );
      })
      .join('');
  return frame({ w: 490, h: 54 + rows * 70 + 6, theme, label: 'Top languages', body });
}

export function languagesOrbit(langs: LanguageShare[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const list = langs.slice(0, 6);
  const total = list.reduce((n, l) => n + l.percent, 0) || 1;
  const cx = 110;
  const cy = 124;
  const R = 74;
  const circ = 2 * Math.PI * R;
  let off = 0;
  const segs = list
    .map((l) => {
      const len = (circ * l.percent) / total;
      const seg = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#${langColor(l.name)}" stroke-width="18" stroke-linecap="round" stroke-dasharray="${Math.max(0, len - 6).toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>`;
      off += len;
      return seg;
    })
    .join('');
  const legend = list
    .map((l, i) => {
      const y = 66 + i * 26;
      return (
        `<circle cx="236" cy="${y - 4}" r="5.5" fill="#${langColor(l.name)}"/>` +
        `<text x="252" y="${y}" font-size="13" font-weight="600" fill="#${c.text}">${esc(truncate(l.name, 16))}</text>` +
        `<text x="450" y="${y}" text-anchor="end" font-size="12.5" font-weight="700" fill="#${c.muted}">${l.percent.toFixed(1)}%</text>`
      );
    })
    .join('');
  const top = list[0];
  const body =
    `<text x="25" y="32" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>` +
    segs +
    (top
      ? `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="22" font-weight="800" fill="#${c.text}">${top.percent.toFixed(0)}%</text>` +
        `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="11" fill="#${c.muted}">${esc(truncate(top.name, 12))}</text>`
      : '') +
    legend;
  return frame({ w: 475, h: 234, theme, label: 'Top languages', body });
}

export function languagesGradient(langs: LanguageShare[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const list = langs.slice(0, 6);
  const total = list.reduce((n, l) => n + l.percent, 0) || 1;
  const x0 = 25;
  const barW = 420;
  let x = x0;
  const bar = list
    .map((l) => {
      const w = Math.max(2, (barW * l.percent) / total);
      const seg = `<rect x="${x.toFixed(1)}" y="58" width="${(w + 0.6).toFixed(1)}" height="26" fill="#${langColor(l.name)}"/>`;
      x += w;
      return seg;
    })
    .join('');
  const legend = list
    .map((l, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const lx = x0 + col * 150;
      const ly = 116 + row * 26;
      return (
        `<rect x="${lx}" y="${ly - 11}" width="12" height="12" rx="4" fill="#${langColor(l.name)}"/>` +
        `<text x="${lx + 20}" y="${ly}" font-size="12.5" fill="#${c.text}">${esc(truncate(l.name, 13))} <tspan fill="#${c.muted}" font-weight="700">${l.percent.toFixed(1)}%</tspan></text>`
      );
    })
    .join('');
  const body =
    `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>` +
    `<clipPath id="pc-lgb"><rect x="${x0}" y="58" width="${barW}" height="26" rx="13"/></clipPath><g clip-path="url(#pc-lgb)">${bar}</g>` +
    `<rect x="${x0}" y="58" width="${barW}" height="26" rx="13" fill="none" stroke="#${c.border}"/>` +
    legend;
  return frame({ w: 470, h: 160, theme, label: 'Top languages', body });
}

export function languagesLeaderboard(langs: LanguageShare[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const list = langs.slice(0, 6);
  const body =
    `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>` +
    list
      .map((l, i) => {
        const y = 64 + i * 30;
        const medal = i === 0 ? 'f59e0b' : i === 1 ? '94a3b8' : i === 2 ? 'cd7f32' : c.border;
        const w = Math.max(8, 250 * (l.percent / Math.max(1, list[0].percent)));
        return (
          `<circle cx="39" cy="${y - 5}" r="13" fill="#${medal}" fill-opacity="0.22" stroke="#${medal}" stroke-opacity="0.7"/>` +
          `<text x="39" y="${y}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#${i < 3 ? medal : c.muted}">${i + 1}</text>` +
          `<text x="62" y="${y}" font-size="13.5" font-weight="700" fill="#${c.text}">${esc(truncate(l.name, 14))}</text>` +
          `<rect x="196" y="${y - 12}" width="200" height="10" rx="5" fill="#${c.border}" opacity="0.5"/>` +
          `<rect x="196" y="${y - 12}" width="${w.toFixed(1)}" height="10" rx="5" fill="#${langColor(l.name)}"/>` +
          `<text x="468" y="${y}" text-anchor="end" font-size="13" font-weight="800" fill="#${c.text}">${l.percent.toFixed(1)}%</text>`
        );
      })
      .join('');
  return frame({ w: 490, h: 64 + list.length * 30 + 8, theme, label: 'Top languages', body });
}

export function languagesSplit(langs: LanguageShare[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const list = langs.slice(0, 6);
  const total = list.reduce((n, l) => n + l.percent, 0) || 1;
  const x0 = 25;
  const barW = 420;
  let x = x0;
  const segs = list
    .map((l) => {
      const w = Math.max(2, (barW * l.percent) / total);
      const col = langColor(l.name);
      const fg = readableOn(col);
      const label =
        w > 64
          ? `<text x="${(x + w / 2).toFixed(1)}" y="74" text-anchor="middle" font-size="12" font-weight="700" fill="#${fg}">${esc(truncate(l.name, Math.floor(w / 7)))}</text>`
          : '';
      const seg = `<rect x="${x.toFixed(1)}" y="52" width="${w.toFixed(1)}" height="36" fill="#${col}"/>${label}`;
      x += w;
      return seg;
    })
    .join('');
  const body =
    `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>` +
    `<clipPath id="pc-lsp"><rect x="${x0}" y="52" width="${barW}" height="36" rx="8"/></clipPath><g clip-path="url(#pc-lsp)">${segs}</g>` +
    list
      .map((l, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const lx = x0 + col * 150;
        const ly = 118 + row * 24;
        return (
          `<circle cx="${lx + 5}" cy="${ly - 4}" r="5" fill="#${langColor(l.name)}"/>` +
          `<text x="${lx + 17}" y="${ly}" font-size="12.5" fill="#${c.text}">${esc(truncate(l.name, 12))} <tspan fill="#${c.muted}">${l.percent.toFixed(0)}%</tspan></text>`
        );
      })
      .join('');
  return frame({ w: 470, h: 156, theme, label: 'Top languages', body });
}

/* ------------------------------------------------------------- repo cards */

const folderPath =
  'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z';

export function repoProject(repo: RepoInfo, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 400;
  const H = 330;
  const desc = wrapText(repo.description || 'No description provided.', 48, 3);
  const items = [
    ...(repo.language ? [{ label: repo.language, color: langColor(repo.language) }] : []),
    ...repo.topics.slice(0, 3).map((tp) => ({ label: truncate(tp, 14), color: c.accent })),
  ];
  const body =
    blob('pc-pr1', 360, 10, 200, c.accent, 0.26) +
    `<g stroke="#${c.accent}" stroke-width="1.8" fill="none" stroke-linejoin="round"><path d="${folderPath}" transform="translate(26 24) scale(1.35)"/></g>` +
    `<g transform="translate(344 26)"><path d="${ICON_GITHUB}" fill="#${c.muted}" transform="scale(1.15)"/></g>` +
    `<text x="26" y="118" font-size="23" font-weight="800" fill="#${c.text}">${esc(truncate(repo.name, 24))}</text>` +
    desc.map((l, i) => `<text x="26" y="${146 + i * 20}" font-size="13" fill="#${c.muted}">${esc(l)}</text>`).join('') +
    tagRow(items, 26, 214, 374, c.text) +
    divider('pc-prd', 26, 374, 258, c.border) +
    icon(ICON_STAR, 26, 272, 15, 'f59e0b') +
    `<text x="47" y="285" font-size="12" font-weight="600" fill="#${c.muted}">${formatNum(repo.stars)}</text>` +
    icon(ICON_FORK, 96, 272, 15, c.muted) +
    `<text x="117" y="285" font-size="12" font-weight="600" fill="#${c.muted}">${formatNum(repo.forks)}</text>` +
    `<text x="166" y="285" font-size="12" font-weight="600" fill="#${c.muted}">● ${esc(truncate(repo.license || 'MIT', 10))}</text>` +
    `<defs><linearGradient id="pc-prb" x1="0" x2="1"><stop offset="0" stop-color="#${c.accent}"/><stop offset="1" stop-color="#${mix(c.accent, '6366f1', 1)}"/></linearGradient></defs>` +
    `<rect x="262" y="266" width="112" height="32" rx="9" fill="url(#pc-prb)"/>` +
    `<text x="318" y="286.5" text-anchor="middle" font-size="12" font-weight="700" fill="#${readableOn(c.accent)}">View Project ↗</text>`;
  return frame({ w: W, h: H, theme, label: `${repo.fullName} repository card`, body });
}

export function repoShowcase(repo: RepoInfo, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 440;
  const H = 344;
  const st = repoStatus(repo);
  const pillW = Math.round(st.label.length * 6.8 + 36);
  const desc = wrapText(repo.description || 'No description provided.', 54, 3);
  const palette = [c.accent, '10b981', '06b6d4', 'f59e0b'];
  const items = [
    ...(repo.language ? [{ label: repo.language, color: langColor(repo.language) }] : []),
    ...repo.topics.slice(0, 3).map((tp) => ({ label: truncate(tp, 14), color: '' })),
  ].map((it, i) => ({ label: it.label, color: it.color || palette[(i + 1) % palette.length] }));
  const body =
    blob('pc-sw1', 410, 0, 220, c.accent, 0.24) +
    `<rect x="26" y="24" width="44" height="44" rx="13" fill="#${c.accent}" fill-opacity="0.14" stroke="#${c.accent}" stroke-opacity="0.35"/>` +
    `<g stroke="#${c.accent}" stroke-width="1.7" fill="none" stroke-linejoin="round"><path d="${folderPath}" transform="translate(36 34)"/></g>` +
    `<text x="84" y="52" font-size="10.5" font-weight="800" letter-spacing="1.8" fill="#${c.muted}">FEATURED PROJECT</text>` +
    `<g transform="translate(388 30)"><path d="${ICON_GITHUB}" fill="#${c.muted}" transform="scale(1.1)"/></g>` +
    `<text x="26" y="118" font-size="23" font-weight="800" fill="#${c.text}">${esc(truncate(repo.name, 22))}</text>` +
    `<rect x="${W - 26 - pillW}" y="98" width="${pillW}" height="26" rx="13" fill="#${st.color}" fill-opacity="0.13" stroke="#${st.color}" stroke-opacity="0.35"/>` +
    `<circle cx="${W - 26 - pillW + 15}" cy="111" r="4" fill="#${st.color}"/>` +
    `<text x="${W - 26 - pillW + 26}" y="115.5" font-size="11.5" font-weight="700" fill="#${st.color}">${esc(st.label)}</text>` +
    desc.map((l, i) => `<text x="26" y="${152 + i * 21}" font-size="13.5" fill="#${c.muted}">${esc(l)}</text>`).join('') +
    tagRow(items, 26, 222, 414, c.text) +
    divider('pc-swd', 26, 414, 266, c.border) +
    icon(ICON_STAR, 26, 282, 15, 'fbbf24') +
    `<text x="47" y="295" font-size="12.5" font-weight="700" fill="#${c.muted}">${formatNum(repo.stars)}</text>` +
    icon(ICON_FORK, 96, 282, 15, '60a5fa') +
    `<text x="117" y="295" font-size="12.5" font-weight="700" fill="#${c.muted}">${formatNum(repo.forks)}</text>` +
    (repo.license ? `<text x="166" y="295" font-size="12.5" font-weight="700" fill="#34d399">◈ <tspan fill="#${c.muted}">${esc(truncate(repo.license, 10))}</tspan></text>` : '') +
    `<rect x="276" y="278" width="138" height="32" rx="9" fill="#${c.accent}"/>` +
    `<text x="345" y="298.5" text-anchor="middle" font-size="12" font-weight="700" fill="#${readableOn(c.accent)}">Explore Repository ↗</text>`;
  return frame({ w: W, h: H, theme, label: `${repo.fullName} repository card`, body });
}

export function repoGlass(repo: RepoInfo, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 420;
  const H = 306;
  const desc = wrapText(repo.description || 'No description provided.', 50, 3);
  const items = [
    ...(repo.language ? [{ label: repo.language, color: langColor(repo.language) }] : []),
    ...repo.topics.slice(0, 2).map((tp) => ({ label: truncate(tp, 14), color: c.accent })),
  ];
  const body =
    blob('pc-rg1', 40, 280, 240, c.accent, 0.35) +
    blob('pc-rg2', 380, 30, 240, mix(c.accent, c.text, 0.4), 0.3) +
    `<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="20" fill="#${c.bg}" fill-opacity="0.62" stroke="#${c.border}" stroke-opacity="0.9"/>` +
    `<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="20" fill="none" stroke="#${c.accent}" stroke-opacity="0.3"/>` +
    icon(ICON_REPO, 40, 42, 26, c.accent) +
    `<g transform="translate(350 44)"><path d="${ICON_GITHUB}" fill="#${c.muted}" transform="scale(1.05)"/></g>` +
    `<text x="40" y="118" font-size="24" font-weight="800" fill="#${c.text}">${esc(truncate(repo.name, 26))}</text>` +
    `<text x="40" y="144" font-size="12" font-weight="600" fill="#${c.accent}">${esc(truncate(repo.fullName, 38))}</text>` +
    desc.map((l, i) => `<text x="40" y="${174 + i * 20}" font-size="13" fill="#${c.muted}">${esc(l)}</text>`).join('') +
    tagRow(items, 40, 234, W - 40, c.text) +
    icon(ICON_STAR, 40, 266, 14, 'f59e0b') +
    `<text x="60" y="278" font-size="12" fill="#${c.muted}">${formatNum(repo.stars)}</text>` +
    icon(ICON_FORK, 110, 266, 14, c.muted) +
    `<text x="130" y="278" font-size="12" fill="#${c.muted}">${formatNum(repo.forks)}</text>` +
    `<rect x="${W - 40 - 118}" y="258" width="118" height="30" rx="9" fill="none" stroke="#${c.accent}" stroke-width="1.6"/>` +
    `<text x="${W - 40 - 59}" y="277.5" text-anchor="middle" font-size="12" font-weight="700" fill="#${c.accent}">Open ↗</text>`;
  return frame({ w: W, h: H, theme, label: `${repo.fullName} repository card`, body });
}

export function repoStripe(repo: RepoInfo, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 420;
  const H = 300;
  const desc = wrapText(repo.description || 'No description provided.', 46, 3);
  const items = [
    ...(repo.language ? [{ label: repo.language, color: langColor(repo.language) }] : []),
    ...repo.topics.slice(0, 3).map((tp) => ({ label: truncate(tp, 14), color: c.accent })),
  ];
  const body =
    blob('pc-st1', 390, 0, 210, c.accent, 0.24) +
    `<rect x="0" y="0" width="8" height="${H}" fill="#${c.accent}"/>` +
    icon(ICON_REPO, 34, 26, 24, c.accent) +
    `<text x="70" y="46" font-size="24" font-weight="800" fill="#${c.text}">${esc(truncate(repo.name, 26))}</text>` +
    `<text x="34" y="78" font-size="12" font-weight="700" letter-spacing="1.2" fill="#${c.muted}">${esc(truncate(repo.fullName, 40))}</text>` +
    desc.map((l, i) => `<text x="34" y="${108 + i * 20}" font-size="13" fill="#${c.text}" opacity="0.85">${esc(l)}</text>`).join('') +
    tagRow(items, 34, 178, W - 30, c.text) +
    `<rect x="34" y="224" width="${W - 64}" height="1" fill="#${c.border}"/>` +
    icon(ICON_STAR, 34, 244, 15, 'f59e0b') +
    `<text x="55" y="257" font-size="13" font-weight="700" fill="#${c.text}">${formatNum(repo.stars)}</text>` +
    icon(ICON_FORK, 116, 244, 15, c.muted) +
    `<text x="137" y="257" font-size="13" font-weight="700" fill="#${c.text}">${formatNum(repo.forks)}</text>` +
    `<text x="196" y="257" font-size="13" font-weight="700" fill="#${c.muted}">● ${esc(truncate(repo.license || 'MIT', 10))}</text>` +
    `<text x="${W - 34}" y="257" text-anchor="end" font-size="13" font-weight="700" fill="#${c.accent}">View ↗</text>`;
  return frame({ w: W, h: H, theme, label: `${repo.fullName} repository card`, body });
}

export function repoBrutal(repo: RepoInfo, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const W = 420;
  const H = 306;
  const desc = wrapText(repo.description || 'No description provided.', 46, 3);
  const items = [
    ...(repo.language ? [{ label: repo.language, color: langColor(repo.language) }] : []),
    ...repo.topics.slice(0, 3).map((tp) => ({ label: truncate(tp, 14), color: c.accent })),
  ];
  const ink = c.text;
  const body =
    `<rect x="26" y="26" width="${W - 40}" height="${H - 40}" rx="4" fill="#${c.accent}" opacity="0.5"/>` +
    `<rect x="14" y="14" width="${W - 40}" height="${H - 40}" rx="4" fill="#${c.bg2}" stroke="#${ink}" stroke-width="2.5"/>` +
    `<rect x="14" y="14" width="${W - 40}" height="34" fill="#${ink}"/>` +
    `<text x="28" y="36" font-size="12" font-weight="800" letter-spacing="2" fill="#${c.bg}">REPOSITORY</text>` +
    `<g transform="translate(${W - 60} 20)"><path d="${ICON_GITHUB}" fill="#${c.bg}" transform="scale(1.1)"/></g>` +
    icon(ICON_REPO, 30, 64, 24, c.accent) +
    `<text x="64" y="84" font-size="23" font-weight="800" fill="#${c.text}">${esc(truncate(repo.name, 24))}</text>` +
    desc.map((l, i) => `<text x="30" y="${120 + i * 20}" font-size="13" fill="#${c.muted}">${esc(l)}</text>`).join('') +
    tagRow(items.map((it) => ({ ...it, color: it.color || c.accent })), 30, 190, W - 40, c.text, 11) +
    `<rect x="30" y="236" width="${W - 68}" height="2.5" fill="#${ink}"/>` +
    icon(ICON_STAR, 30, 252, 15, 'f59e0b') +
    `<text x="51" y="265" font-size="13" font-weight="800" fill="#${c.text}" style="${MONO}">${formatNum(repo.stars)}</text>` +
    icon(ICON_FORK, 112, 252, 15, ink) +
    `<text x="133" y="265" font-size="13" font-weight="800" fill="#${c.text}" style="${MONO}">${formatNum(repo.forks)}</text>` +
    `<rect x="${W - 54 - 116}" y="246" width="116" height="32" rx="2" fill="#${ink}"/>` +
    `<text x="${W - 54 - 58}" y="267" text-anchor="middle" font-size="12.5" font-weight="800" fill="#${c.bg}">OPEN ↗</text>`;
  return frame({ w: W, h: H, theme, label: `${repo.fullName} repository card`, body });
}

/* ---------------------------------------------------------------- activity */

const LEVELS = [0.12, 0.34, 0.58, 0.8, 1];
const flatDays = (weeks: number[][]): number[] => weeks.flat();

const MONTH_LABELS: [number, string][] = [
  [0, 'Jan'],
  [8, 'Mar'],
  [17, 'May'],
  [25, 'Jul'],
  [34, 'Sep'],
  [42, 'Nov'],
];

export function activityCalendar(weeks: number[][], theme: ThemeSettings, who: string): string {
  const c = resolveTheme(theme).colors;
  const size = 12;
  const gap = 3;
  const left = 24;
  const top = 62;
  const cols = weeks.length;
  const w = left * 2 + cols * (size + gap) - gap;
  const h = top + 7 * (size + gap) + 40;
  const active = flatDays(weeks).filter((v) => v > 0).length;
  const months = MONTH_LABELS.map(
    ([i, m]) => `<text x="${left + i * (size + gap)}" y="50" font-size="11" font-weight="600" fill="#${c.muted}">${m}</text>`,
  ).join('');
  const cells = weeks
    .map((col, wi) =>
      col
        .map((lv, di) => {
          const x = left + wi * (size + gap);
          const y = top + di * (size + gap);
          const lvl = Math.min(4, Math.max(0, Math.round(lv)));
          return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="3.5" fill="#${c.accent}" opacity="${LEVELS[lvl]}"/>`;
        })
        .join(''),
    )
    .join('');
  const legendX = w - left - 5 * (size + 4) - 62;
  const legendY = h - 20;
  const legend =
    `<text x="${legendX}" y="${legendY + 9}" font-size="11" fill="#${c.muted}">Less</text>` +
    LEVELS.map((o, i) => `<rect x="${legendX + 30 + i * (size + 4)}" y="${legendY}" width="${size}" height="${size}" rx="3" fill="#${c.accent}" opacity="${o}"/>`).join('') +
    `<text x="${legendX + 34 + 5 * (size + 4)}" y="${legendY + 9}" font-size="11" fill="#${c.muted}">More</text>`;
  const body =
    blob('pc-ac1', w - 80, 10, 220, c.accent, 0.18) +
    `<text x="${left}" y="30" font-size="17" font-weight="700" fill="#${c.accent}">${esc(truncate(who, 44))}</text>` +
    `<text x="${w - left}" y="30" text-anchor="end" font-size="12" fill="#${c.muted}">${active} active days</text>` +
    months +
    cells +
    legend;
  return frame({ w, h, theme, label: 'Contribution activity', body });
}

export function activityPulse(weeks: number[][], theme: ThemeSettings, who: string): string {
  const c = resolveTheme(theme).colors;
  const left = 24;
  const w = left * 2 + weeks.length * 14 - 3;
  const h = 200;
  const totals = weeks.map((col) => col.reduce((a, b) => a + b, 0));
  const max = Math.max(1, ...totals);
  const total = totals.reduce((a, b) => a + b, 0);
  const active = flatDays(weeks).filter((v) => v > 0).length;
  const x0 = left;
  const span = w - left * 2;
  const pts = totals.map((tv, i) => [x0 + (span * i) / Math.max(1, totals.length - 1), 156 - (tv / max) * 96] as const);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) / 2;
    d += ` C${mx.toFixed(1)} ${pts[i - 1][1].toFixed(1)} ${mx.toFixed(1)} ${pts[i][1].toFixed(1)} ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
  }
  const area = `${d} L${pts[pts.length - 1][0].toFixed(1)} 156 L${pts[0][0].toFixed(1)} 156 Z`;
  const dots = pts
    .filter((_, i) => i % 4 === 0)
    .map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="#${c.bg}" stroke="#${c.accent}" stroke-width="2"/>`)
    .join('');
  const chip = (x: number, label: string, value: string) =>
    `<rect x="${x}" y="50" width="128" height="30" rx="15" fill="#${c.bg2}" fill-opacity="0.85" stroke="#${c.border}"/>` +
    `<text x="${x + 64}" y="70" text-anchor="middle" font-size="12" font-weight="700" fill="#${c.text}">${esc(value)} <tspan fill="#${c.muted}" font-weight="500">${esc(label)}</tspan></text>`;
  const body =
    `<defs><linearGradient id="pc-apu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#${c.accent}" stop-opacity="0.5"/><stop offset="1" stop-color="#${c.accent}" stop-opacity="0"/></linearGradient></defs>` +
    `<text x="${left}" y="34" font-size="17" font-weight="700" fill="#${c.accent}">${esc(truncate(who, 34))}</text>` +
    chip(w - left - 268, 'contribs', formatNum(total)) +
    chip(w - left - 132, 'active days', String(active)) +
    `<line x1="${left}" y1="156" x2="${w - left}" y2="156" stroke="#${c.border}"/>` +
    `<path d="${area}" fill="url(#pc-apu)"/>` +
    `<path d="${d}" fill="none" stroke="#${c.accent}" stroke-width="2.5" stroke-linecap="round"/>` +
    dots +
    `<text x="${left}" y="184" font-size="11" fill="#${c.muted}">Weekly pulse · last 12 months</text>`;
  return frame({ w, h, theme, label: 'Contribution activity', body });
}

export function activityColumns(weeks: number[][], theme: ThemeSettings, who: string): string {
  const c = resolveTheme(theme).colors;
  const left = 24;
  const step = 14;
  const w = left * 2 + weeks.length * step - 3;
  const h = 200;
  const active = flatDays(weeks).filter((v) => v > 0).length;
  const max = Math.max(
    1,
    ...weeks.map((col) => col.reduce((a, b) => a + b, 0)),
  );
  const cols = weeks
    .map((col, i) => {
      const x = left + i * step;
      let y = 158;
      let out = '';
      for (let lvl = 4; lvl >= 1; lvl--) {
        const n = col.filter((v) => v === lvl).length;
        if (!n) continue;
        const bh = (n / 7) * ((col.reduce((a, b) => a + b, 0) / max) * 96);
        const hh = Math.max(2, bh);
        y -= hh;
        out += `<rect x="${x}" y="${y.toFixed(1)}" width="11" height="${hh.toFixed(1)}" rx="2" fill="#${c.accent}" opacity="${LEVELS[lvl]}"/>`;
      }
      if (col.reduce((a, b) => a + b, 0) === 0) out += `<rect x="${x}" y="152" width="11" height="6" rx="2" fill="#${c.border}" opacity="0.6"/>`;
      return out;
    })
    .join('');
  const body =
    blob('pc-aco', w - 60, 20, 220, c.accent, 0.2) +
    `<text x="${left}" y="34" font-size="17" font-weight="700" fill="#${c.accent}">${esc(truncate(who, 44))}</text>` +
    `<text x="${w - left}" y="34" text-anchor="end" font-size="12" fill="#${c.muted}">${active} active days</text>` +
    `<line x1="${left}" y1="160" x2="${w - left}" y2="160" stroke="#${c.border}"/>` +
    cols +
    `<text x="${left}" y="184" font-size="11" fill="#${c.muted}">Weekly intensity · last 12 months</text>`;
  return frame({ w, h, theme, label: 'Contribution activity', body });
}

export function activityYear(weeks: number[][], theme: ThemeSettings, who: string): string {
  const c = resolveTheme(theme).colors;
  const days = flatDays(weeks);
  const total = days.reduce((a, b) => a + b, 0);
  const active = days.filter((v) => v > 0).length;
  let longest = 0;
  let run = 0;
  for (const v of days) {
    run = v > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  const size = 7;
  const gap = 2;
  const miniLeft = 240;
  const cells = weeks
    .map((col, wi) =>
      col
        .map((lv, di) => {
          const x = miniLeft + wi * (size + gap);
          const y = 74 + di * (size + gap);
          const lvl = Math.min(4, Math.max(0, Math.round(lv)));
          return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="1.8" fill="#${c.accent}" opacity="${LEVELS[lvl]}"/>`;
        })
        .join(''),
    )
    .join('');
  const miniW = miniLeft + weeks.length * (size + gap) + 20;
  const body =
    blob('pc-ay1', 60, 170, 240, c.accent, 0.24) +
    `<text x="28" y="52" font-size="11" font-weight="700" letter-spacing="2.4" fill="#${c.muted}">${esc(truncate(who, 30).toUpperCase())}</text>` +
    `<text x="26" y="118" font-size="54" font-weight="800" fill="#${c.text}">${esc(formatNum(total))}</text>` +
    `<text x="28" y="144" font-size="14" font-weight="600" fill="#${c.accent}">contributions this year</text>` +
    `<text x="28" y="176" font-size="12.5" fill="#${c.muted}">${active} active days · best streak ${longest}</text>` +
    `<text x="${miniLeft}" y="52" font-size="12" font-weight="700" fill="#${c.text}">Year at a glance</text>` +
    cells;
  return frame({ w: Math.max(520, miniW), h: 196, theme, label: 'Contribution year', body });
}

export function activityGradient(weeks: number[][], theme: ThemeSettings, who: string): string {
  const c = resolveTheme(theme).colors;
  const size = 11;
  const gap = 3;
  const left = 24;
  const top = 56;
  const cols = weeks.length;
  const w = left * 2 + cols * (size + gap) - gap;
  const h = top + 7 * (size + gap) + 44;
  const low = mix(c.accent, c.bg, 0.86);
  const cellColor = (lvl: number) => mix(low, c.accent, lvl / 4);
  const active = flatDays(weeks).filter((v) => v > 0).length;
  const cells = weeks
    .map((col, wi) =>
      col
        .map((lv, di) => {
          const x = left + wi * (size + gap);
          const y = top + di * (size + gap);
          const lvl = Math.min(4, Math.max(0, Math.round(lv)));
          return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="3" fill="#${cellColor(lvl)}"/>`;
        })
        .join(''),
    )
    .join('');
  const legendX = w - left - 5 * (size + 4) - 62;
  const legendY = h - 22;
  const legend =
    `<text x="${legendX}" y="${legendY + 9}" font-size="11" fill="#${c.muted}">Less</text>` +
    [0, 1, 2, 3, 4]
      .map((i) => `<rect x="${legendX + 30 + i * (size + 4)}" y="${legendY}" width="${size}" height="${size}" rx="3" fill="#${cellColor(i)}"/>`)
      .join('') +
    `<text x="${legendX + 34 + 5 * (size + 4)}" y="${legendY + 9}" font-size="11" fill="#${c.muted}">More</text>`;
  const body =
    `<defs><linearGradient id="pc-agh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#${low}"/><stop offset="1" stop-color="#${c.accent}"/></linearGradient></defs>` +
    blob('pc-ag1', w - 70, 14, 240, c.accent, 0.2) +
    `<text x="${left}" y="34" font-size="17" font-weight="700" fill="#${c.accent}">${esc(truncate(who, 44))}</text>` +
    `<text x="${w - left}" y="34" text-anchor="end" font-size="12" fill="#${c.muted}">${active} active days</text>` +
    cells +
    legend;
  return frame({ w, h, theme, label: 'Contribution activity', body });
}

/* ---------------------------------------------------------------- trophies */

export function trophiesCards(items: TrophyItem[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const tw = 112;
  const gap = 8;
  const w = items.length * tw + (items.length - 1) * gap + 24;
  const body = items
    .map((it, i) => {
      const x = 12 + i * (tw + gap);
      return (
        `<rect x="${x}" y="12" width="${tw}" height="126" rx="14" fill="#${c.bg2}" fill-opacity="0.85" stroke="#${it.color}" stroke-opacity="0.55"/>` +
        `<circle cx="${x + tw / 2}" cy="52" r="24" fill="#${it.color}" fill-opacity="0.2"/>` +
        `<circle cx="${x + tw / 2}" cy="52" r="19" fill="none" stroke="#${it.color}" stroke-width="3"/>` +
        `<text x="${x + tw / 2}" y="58" text-anchor="middle" font-size="17" font-weight="800" fill="#${it.color}">${esc(it.rank)}</text>` +
        `<text x="${x + tw / 2}" y="98" text-anchor="middle" font-size="12" fill="#${c.muted}">${esc(it.label)}</text>` +
        `<text x="${x + tw / 2}" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#${c.text}">${esc(it.value)}</text>`
      );
    })
    .join('');
  return frame({ w, h: 150, theme, label: 'GitHub trophies', body });
}

export function trophiesHex(items: TrophyItem[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const tw = 112;
  const w = items.length * tw + 24;
  const hex = (cx: number, cy: number) =>
    `M${cx} ${cy - 52} L${cx + 46} ${cy - 26} L${cx + 46} ${cy + 26} L${cx} ${cy + 52} L${cx - 46} ${cy + 26} L${cx - 46} ${cy - 26} Z`;
  const body = items
    .map((it, i) => {
      const cx = 12 + i * tw + tw / 2;
      const cy = 74;
      return (
        `<path d="${hex(cx, cy)}" fill="#${it.color}" fill-opacity="0.14" stroke="#${it.color}" stroke-width="3" stroke-linejoin="round"/>` +
        `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="22" font-weight="800" fill="#${it.color}">${esc(it.rank)}</text>` +
        `<text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="14" font-weight="700" fill="#${c.text}">${esc(it.value)}</text>` +
        `<text x="${cx}" y="152" text-anchor="middle" font-size="12" fill="#${c.muted}">${esc(it.label)}</text>`
      );
    })
    .join('');
  return frame({ w, h: 168, theme, label: 'GitHub trophies', body });
}

export function trophiesPodium(items: TrophyItem[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const tw = 112;
  const gap = 8;
  const w = items.length * tw + (items.length - 1) * gap + 24;
  const base = 148;
  const body = items
    .map((it, i) => {
      const x = 12 + i * (tw + gap);
      const tier = Math.max(0, 'C B A S SS'.split(' ').indexOf(it.rank));
      const bh = 44 + tier * 20;
      const y = base - bh;
      return (
        `<rect x="${x + 8}" y="${y}" width="${tw - 16}" height="${bh}" rx="8" fill="#${it.color}" fill-opacity="0.22" stroke="#${it.color}" stroke-opacity="0.7"/>` +
        `<rect x="${x + 8}" y="${y}" width="${tw - 16}" height="7" rx="3.5" fill="#${it.color}"/>` +
        `<text x="${x + tw / 2}" y="${y - 14}" text-anchor="middle" font-size="19" font-weight="800" fill="#${c.text}">${esc(it.value)}</text>` +
        `<text x="${x + tw / 2}" y="${y - 34}" text-anchor="middle" font-size="14" font-weight="800" fill="#${it.color}">${esc(it.rank)}</text>` +
        `<text x="${x + tw / 2}" y="${base + 20}" text-anchor="middle" font-size="12" fill="#${c.muted}">${esc(it.label)}</text>`
      );
    })
    .join('');
  return frame({ w, h: 186, theme, label: 'GitHub trophies', body });
}

export function trophiesRows(items: TrophyItem[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const w = 460;
  const body = items
    .map((it, i) => {
      const y = 40 + i * 34;
      const tier = it.rank === '–' ? 0 : Math.max(0, 'C B A S SS'.split(' ').indexOf(it.rank));
      const bw = 180 * ((tier + 1) / 5);
      return (
        (i ? `<line x1="24" y1="${y - 20}" x2="${w - 24}" y2="${y - 20}" stroke="#${c.border}" opacity="0.7"/>` : '') +
        `<rect x="24" y="${y - 14}" width="34" height="22" rx="7" fill="#${it.color}" fill-opacity="0.2" stroke="#${it.color}" stroke-opacity="0.6"/>` +
        `<text x="41" y="${y + 2}" text-anchor="middle" font-size="12" font-weight="800" fill="#${it.color}">${esc(it.rank)}</text>` +
        `<text x="70" y="${y + 2}" font-size="13.5" font-weight="700" fill="#${c.text}">${esc(it.label)}</text>` +
        `<rect x="196" y="${y - 8}" width="180" height="10" rx="5" fill="#${c.border}" opacity="0.5"/>` +
        `<rect x="196" y="${y - 8}" width="${bw.toFixed(1)}" height="10" rx="5" fill="#${it.color}"/>` +
        `<text x="${w - 24}" y="${y + 2}" text-anchor="end" font-size="13.5" font-weight="800" fill="#${c.text}">${esc(it.value)}</text>`
      );
    })
    .join('');
  return frame({ w, h: 40 + items.length * 34 + 6, theme, label: 'GitHub trophies', body });
}

export function trophiesPlates(items: TrophyItem[], theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const tw = 112;
  const gap = 8;
  const w = items.length * tw + (items.length - 1) * gap + 24;
  const body = items
    .map((it, i) => {
      const x = 12 + i * (tw + gap);
      return (
        `<defs><linearGradient id="pc-tp${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#${it.color}" stop-opacity="0.34"/><stop offset="1" stop-color="#${it.color}" stop-opacity="0.08"/></linearGradient></defs>` +
        `<rect x="${x}" y="16" width="${tw}" height="118" rx="16" fill="url(#pc-tp${i})" stroke="#${it.color}" stroke-opacity="0.6"/>` +
        `<text x="${x + tw / 2}" y="54" text-anchor="middle" font-size="24" font-weight="800" fill="#${it.color}">${esc(it.rank)}</text>` +
        `<rect x="${x + tw / 2 - 16}" y="66" width="32" height="3" rx="1.5" fill="#${it.color}" opacity="0.7"/>` +
        `<text x="${x + tw / 2}" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#${c.text}">${esc(it.value)}</text>` +
        `<text x="${x + tw / 2}" y="118" text-anchor="middle" font-size="11.5" fill="#${c.muted}">${esc(it.label)}</text>`
      );
    })
    .join('');
  return frame({ w, h: 150, theme, label: 'GitHub trophies', body });
}

/* ---------------------------------------------------------------- visitors */

const eyePath = 'M4 14s4.5-7 12-7 12 7 12 7-4.5 7-12 7S4 14 4 14Z';

export function visitorsGlass(count: number, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const n = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0)).toLocaleString('en-US');
  const w = 240;
  const h = 68;
  const body =
    blob('pc-vg1', 210, 0, 140, c.accent, 0.4) +
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="#${c.bg}" fill-opacity="0.7" stroke="#${c.border}"/>` +
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="none" stroke="#${c.accent}" stroke-opacity="0.4"/>` +
    `<circle cx="44" cy="${h / 2}" r="20" fill="#${c.accent}" fill-opacity="0.16"/>` +
    `<g stroke="#${c.accent}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${eyePath}" transform="translate(32 ${h / 2 - 7}) scale(0.75)"/><circle cx="16" cy="7" r="2.6" fill="#${c.accent}" stroke="none"/></g>` +
    `<text x="78" y="${h / 2 + 8}" font-size="26" font-weight="800" fill="#${c.text}">${esc(n)}</text>` +
    `<text x="${w - 22}" y="${h / 2 + 5}" text-anchor="end" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="#${c.muted}">VIEWS</text>`;
  return frame({ w, h, theme, label: `${n} profile views`, body });
}

export function visitorsEye(count: number, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const n = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0)).toLocaleString('en-US');
  const w = 230;
  const h = 74;
  const body =
    `<path d="${eyePath}" transform="translate(26 20)" fill="#${c.accent}" fill-opacity="0.14" stroke="#${c.accent}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<circle cx="62" cy="37" r="9" fill="#${c.accent}"/>` +
    `<circle cx="65" cy="34" r="3" fill="#${c.bg}"/>` +
    `<text x="104" y="44" font-size="30" font-weight="800" fill="#${c.text}">${esc(n)}</text>` +
    `<text x="106" y="62" font-size="11" font-weight="700" letter-spacing="2" fill="#${c.muted}">PROFILE VIEWS</text>`;
  return frame({ w, h, theme, label: `${n} profile views`, body });
}

export function visitorsCounter(count: number, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const n = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0)).toLocaleString('en-US');
  const w = 210;
  const h = 78;
  const body =
    `<text x="22" y="24" font-size="9.5" font-weight="700" letter-spacing="2.4" fill="#${c.muted}">PROFILE VIEWS</text>` +
    `<rect x="20" y="34" width="170" height="36" rx="10" fill="#${c.bg2}" stroke="#${c.border}"/>` +
    `<line x1="20" y1="52" x2="190" y2="52" stroke="#${c.border}" opacity="0.8"/>` +
    `<text x="105" y="61" text-anchor="middle" font-size="24" font-weight="800" fill="#${c.text}" style="${MONO}">${esc(n)}</text>` +
    `<rect x="20" y="34" width="5" height="36" rx="2.5" fill="#${c.accent}"/>`;
  return frame({ w, h, theme, label: `${n} profile views`, body });
}

export function visitorsGradient(count: number, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const n = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0)).toLocaleString('en-US');
  const label = `${n} profile views`;
  const w = Math.round(120 + n.length * 15);
  const h = 56;
  const fg = readableOn(c.accent);
  const body =
    `<defs><linearGradient id="pc-vg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#${c.accent}"/><stop offset="1" stop-color="#${mix(c.accent, '6366f1', 1)}"/></linearGradient></defs>` +
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="28" fill="url(#pc-vg2)"/>` +
    `<g stroke="#${fg}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"><path d="${eyePath}" transform="translate(26 17) scale(0.72)"/><circle cx="40" cy="33" r="2.5" fill="#${fg}" stroke="none"/></g>` +
    `<text x="66" y="${h / 2 + 7}" font-size="21" font-weight="800" fill="#${fg}">${esc(n)}</text>` +
    `<text x="${w - 24}" y="${h / 2 + 5}" text-anchor="end" font-size="12" font-weight="700" fill="#${fg}" opacity="0.85">views</text>`;
  return frame({ w, h, theme: { ...theme, borderWidth: 0 }, label, body });
}

export function visitorsSpark(count: number, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const n = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0)).toLocaleString('en-US');
  const w = 300;
  const h = 76;
  const heights = [14, 24, 18, 32, 22, 38, 28, 44, 34, 50];
  const body =
    blob('pc-vs1', 290, 0, 150, c.accent, 0.3) +
    `<rect x="0" y="14" width="5" height="48" rx="2.5" fill="#${c.accent}"/>` +
    `<text x="24" y="34" font-size="10" font-weight="700" letter-spacing="2.2" fill="#${c.muted}">PROFILE VIEWS</text>` +
    `<text x="22" y="60" font-size="27" font-weight="800" fill="#${c.text}">${esc(n)}</text>` +
    heights
      .map((hh, i) => `<rect x="${176 + i * 11}" y="${62 - hh}" width="7" height="${hh}" rx="3.5" fill="#${c.accent}" opacity="${(0.35 + i * 0.07).toFixed(2)}"/>`)
      .join('');
  return frame({ w, h, theme, label: `${n} profile views`, body });
}
