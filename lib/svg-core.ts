/**
 * Shared SVG building blocks (escaping, text helpers, icons, the card frame, rank maths).
 * Pure functions: no browser or Node dependencies, so the builder preview and the server render identical pixels.
 */
import type { ThemeSettings, UserData } from './types';
import { FONT_STACKS, resolveTheme } from './themes';

export function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncate(s: string, n: number): string {
  const str = String(s ?? '');
  return str.length > n ? str.slice(0, Math.max(0, n - 1)).trimEnd() + '…' : str;
}

export function wrapText(s: string, maxChars: number, maxLines: number): string[] {
  const words = String(s ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = cur ? cur + ' ' + w : w;
    if (next.length <= maxChars) {
      cur = next;
      continue;
    }
    if (cur) lines.push(cur);
    cur = w.length > maxChars ? w.slice(0, maxChars) : w;
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && cur) lines.push(cur);
  const consumed = lines.join(' ').length;
  const total = words.join(' ').length;
  if (consumed < total && lines.length) {
    const last = lines.length - 1;
    lines[last] = truncate(lines[last] + '…', maxChars + 1);
    if (!lines[last].endsWith('…')) lines[last] += '…';
  }
  return lines.slice(0, maxLines);
}

export function formatNum(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(Math.round(n));
}

export const LANG_COLORS: Record<string, string> = {
  TypeScript: '3178c6',
  JavaScript: 'f1e05a',
  Python: '3572a5',
  Java: 'b07219',
  Go: '00add8',
  Rust: 'dea584',
  'C++': 'f34b7d',
  C: '555555',
  'C#': '178600',
  PHP: '4f5d95',
  Ruby: '701516',
  Swift: 'f05138',
  Kotlin: 'a97bff',
  HTML: 'e34c26',
  CSS: '563d7c',
  SCSS: 'c6538c',
  Shell: '89e051',
  Vue: '41b883',
  Svelte: 'ff3e00',
  Dart: '00b4ab',
  Lua: '000080',
  'Jupyter Notebook': 'da5b0b',
};

export function langColor(l: string | null | undefined): string {
  return (l && LANG_COLORS[l]) || '8b949e';
}

export const ICON_STAR =
  'M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z';
export const ICON_FORK =
  'M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z';
export const ICON_REPO =
  'M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z';

export const ICON_GITHUB =
  'M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.02-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 .1.8 2.22 3.52 1.55.1-.72.39-1.2.7-1.48-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.43.11-2.98 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.55.23 2.7.11 2.98.72.78 1.15 1.78 1.15 3 0 4.29-2.6 5.24-5.09 5.52.4.34.76 1 .76 2.02V22c0 .29.2.63.76.53A11.1 11.1 0 0 0 12 .9Z';

export function icon(path: string, x: number, y: number, size: number, fill: string): string {
  const s = size / 16;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${path}" fill="#${fill}"/></g>`;
}

export interface FrameOpts {
  w: number;
  h: number;
  theme: ThemeSettings;
  label: string;
  body: string;
  /** Skip the background fill (border only). */
  transparent?: boolean;
  /** Skip the border and the rounded clip (full-bleed banners). */
  bare?: boolean;
}

export function frame(o: FrameOpts): string {
  const t = resolveTheme(o.theme);
  const c = t.colors;
  const bw = o.bare ? 0 : t.borderWidth;
  const r = o.bare ? 0 : t.radius;
  const fill = o.transparent ? 'none' : t.gradient ? 'url(#pc-bg)' : `#${c.bg}`;
  const label = esc(o.label);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${o.w}" height="${o.h}" viewBox="0 0 ${o.w} ${o.h}" role="img" aria-label="${label}">` +
    `<title>${label}</title>` +
    `<defs><linearGradient id="pc-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#${c.bg}"/><stop offset="1" stop-color="#${c.bg2}"/></linearGradient>` +
    `<clipPath id="pc-clip"><rect x="0" y="0" width="${o.w}" height="${o.h}" rx="${r}"/></clipPath></defs>` +
    `<style>text{font-family:${FONT_STACKS[t.font]}}</style>` +
    `<g clip-path="url(#pc-clip)"><rect x="0" y="0" width="${o.w}" height="${o.h}" fill="${fill}"/>${o.body}</g>` +
    (bw > 0
      ? `<rect x="${bw / 2}" y="${bw / 2}" width="${o.w - bw}" height="${o.h - bw}" rx="${Math.max(0, r - bw / 2)}" fill="none" stroke="#${c.border}" stroke-width="${bw}"/>`
      : '') +
    `</svg>`
  );
}

export interface StatsData {
  name: string;
  login: string;
  stars: number;
  repos: number;
  followers: number;
  following: number;
  topLanguage: string;
  createdAt: string;
}

export function rankOf(s: StatsData): { grade: string; score: number } {
  const score = Math.min(
    100,
    Math.log(1 + s.stars) * 9 + Math.log(1 + s.followers) * 8 + Math.log(1 + s.repos) * 7,
  );
  const grade = score >= 85 ? 'S' : score >= 70 ? 'A+' : score >= 55 ? 'A' : score >= 40 ? 'B+' : score >= 25 ? 'B' : 'C';
  return { grade, score };
}

