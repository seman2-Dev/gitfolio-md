import type { Colors, FontKey, ThemeSettings } from './types';

export interface Preset {
  id: string;
  name: string;
  mode: 'dark' | 'light';
  colors: Colors;
}

export const PRESETS: Preset[] = [
  { id: 'github-dark', name: 'GitHub Dark', mode: 'dark', colors: { bg: '0d1117', bg2: '161b22', text: 'e6edf3', muted: '8b949e', accent: '58a6ff', border: '30363d' } },
  { id: 'dracula', name: 'Dracula', mode: 'dark', colors: { bg: '282a36', bg2: '44475a', text: 'f8f8f2', muted: 'a9afc9', accent: 'ff79c6', border: '6272a4' } },
  { id: 'tokyonight', name: 'Tokyo Night', mode: 'dark', colors: { bg: '1a1b27', bg2: '24283b', text: 'c0caf5', muted: '8089b3', accent: '7aa2f7', border: '3b4261' } },
  { id: 'midnight', name: 'Midnight', mode: 'dark', colors: { bg: '0b1020', bg2: '1b2a4a', text: 'e8eefc', muted: '93a4c8', accent: '38e8c6', border: '2a3a63' } },
  { id: 'lavender-dark', name: 'Lavender Dark', mode: 'dark', colors: { bg: '1e1b4b', bg2: '2e2a5b', text: 'f5f3ff', muted: '9a8fbf', accent: '8b5cf6', border: 'd8cfff' } },
  { id: 'rose-dark', name: 'Rose Dark', mode: 'dark', colors: { bg: '3b0d0c', bg2: '4b1d1c', text: 'fff1f2', muted: 'bf7a79', accent: 'f43f5e', border: 'fda4af' } },
  { id: 'sunset-dark', name: 'Sunset Dark', mode: 'dark', colors: { bg: '4b2e1e', bg2: '5b3e2e', text: 'fffaf0', muted: 'bf9a7a', accent: 'f97316', border: 'fdba74' } },
  { id: 'forest-dark', name: 'Forest Dark', mode: 'dark', colors: { bg: '0a1a0c', bg2: '1a2a1c', text: 'f0fff4', muted: '3f6b4f', accent: '16a34a', border: '86efac' } },
  { id: 'candy-dark', name: 'Candy Dark', mode: 'dark', colors: { bg: '3b0d1e', bg2: '4 b1d2e', text: 'fff0f6', muted: 'bf7a9f', accent: 'f43f7e', border: 'fda4bf' } },
  { id: 'sky-dark', name: 'Sky Dark', mode: 'dark', colors: { bg: '0a1a2c', bg2: '1a2a3c', text: 'f0faff', muted: '5a6b7d', accent: '1e90ff', border: 'b3d9ff' } },
  { id: 'github-light', name: 'GitHub Light', mode: 'light', colors: { bg: 'ffffff', bg2: 'f6f8fa', text: '1f2328', muted: '656d76', accent: '0969da', border: 'd0d7de' } },
  { id: 'paper', name: 'Paper', mode: 'light', colors: { bg: 'f6f1e7', bg2: 'ece3d0', text: '2b2418', muted: '7a6f5a', accent: 'c4471d', border: 'd9ccb0' } },
  { id: 'sunrise', name: 'Sunrise', mode: 'light', colors: { bg: 'fff7ed', bg2: 'ffedd5', text: '431407', muted: '9a3412', accent: 'f97316', border: 'fdba74' } },
  { id: 'mint', name: 'Mint', mode: 'light', colors: { bg: 'f0fdf4', bg2: 'dcfce7', text: '052e16', muted: '3f6b4f', accent: '16a34a', border: '86efac' } },
  { id: 'lavender', name: 'Lavender', mode: 'light', colors: { bg: 'f5f3ff', bg2: 'ede9fe', text: '1e1b4b', muted: '6b5fa3', accent: '8b5cf6', border: 'd8cfff' } },
  { id: 'rose', name: 'Rose', mode: 'light', colors: { bg: 'fff1f2', bg2: 'ffe4e6', text: '3b0d0c', muted: '9f3a38', accent: 'f43f5e', border: 'fda4af' } },
  { id: 'candy', name: 'Candy', mode: 'light', colors: { bg: 'fff0f6', bg2: 'ffe4f0', text: '3b0d1e', muted: '9f3a5a', accent: 'f43f7e', border: 'fda4bf' } },
  { id: 'sky', name: 'Sky', mode: 'light', colors: { bg: 'f0faff', bg2: 'e0f7ff', text: '0a1a2c', muted: '5a6b7d', accent: '1e90ff', border: 'b3d9ff' } },


];

export const FONT_STACKS: Record<FontKey, string> = {
  sans: "'Segoe UI', Ubuntu, 'Helvetica Neue', Helvetica, Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', Times, serif",
  mono: "'SF Mono', Consolas, 'Liberation Mono', Menlo, monospace",
};

export const DEFAULT_THEME: ThemeSettings = {
  preset: 'github-dark',
  overrides: {},
  gradient: true,
  font: 'sans',
  radius: 10,
  borderWidth: 1,
};

const HEX6 = /^[0-9a-f]{6}$/;
const HEX3 = /^[0-9a-f]{3}$/;

/** Returns a lowercase 6-digit hex (no "#") or undefined if the input is not a valid colour. */
export function normHex(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const s = v.trim().replace(/^#/, '').toLowerCase();
  if (HEX3.test(s)) return s.split('').map((c) => c + c).join('');
  return HEX6.test(s) ? s : undefined;
}

export function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export const COLOR_KEYS: (keyof Colors)[] = ['bg', 'bg2', 'text', 'muted', 'accent', 'border'];

export interface ResolvedTheme {
  preset: string;
  mode: 'dark' | 'light';
  colors: Colors;
  gradient: boolean;
  font: FontKey;
  radius: number;
  borderWidth: number;
}

export function resolveTheme(t: ThemeSettings): ResolvedTheme {
  const preset = PRESETS.find((p) => p.id === t.preset) ?? PRESETS[0];
  const colors: Colors = { ...preset.colors };
  for (const k of COLOR_KEYS) {
    const h = normHex(t.overrides?.[k]);
    if (h) colors[k] = h;
  }
  const font: FontKey = t.font === 'serif' || t.font === 'mono' ? t.font : 'sans';
  return {
    preset: preset.id,
    mode: preset.mode,
    colors,
    gradient: !!t.gradient,
    font,
    radius: clamp(Number(t.radius), 0, 32),
    borderWidth: clamp(Number(t.borderWidth), 0, 6),
  };
}

/** Serialises a theme to a compact query string (only non-default values besides `theme`). */
export function themeToQuery(t: ThemeSettings): string {
  const sp = new URLSearchParams();
  sp.set('theme', t.preset);
  for (const k of COLOR_KEYS) {
    const h = normHex(t.overrides?.[k]);
    if (h) sp.set(k, h);
  }
  if (t.gradient !== DEFAULT_THEME.gradient) sp.set('gradient', t.gradient ? '1' : '0');
  if (t.font !== DEFAULT_THEME.font) sp.set('font', t.font);
  if (t.radius !== DEFAULT_THEME.radius) sp.set('radius', String(t.radius));
  if (t.borderWidth !== DEFAULT_THEME.borderWidth) sp.set('border', String(t.borderWidth));
  return sp.toString();
}

/** Inverse of themeToQuery. Untrusted input is validated and clamped. */
export function queryToTheme(get: (key: string) => string | null | undefined): ThemeSettings {
  const preset = PRESETS.find((p) => p.id === get('theme'))?.id ?? DEFAULT_THEME.preset;
  const overrides: Partial<Colors> = {};
  for (const k of COLOR_KEYS) {
    const h = normHex(get(k));
    if (h) overrides[k] = h;
  }
  const g = get('gradient');
  const f = get('font');
  const r = get('radius');
  const b = get('border');
  return {
    preset,
    overrides,
    gradient: g == null ? DEFAULT_THEME.gradient : g === '1' || g === 'true',
    font: f === 'serif' || f === 'mono' || f === 'sans' ? f : DEFAULT_THEME.font,
    radius: r == null ? DEFAULT_THEME.radius : clamp(parseInt(r, 10), 0, 32),
    borderWidth: b == null ? DEFAULT_THEME.borderWidth : clamp(parseInt(b, 10), 0, 6),
  };
}
