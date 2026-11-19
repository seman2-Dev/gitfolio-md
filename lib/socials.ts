export interface Platform {
  id: string;
  label: string;
  color: string;
  logo: string;
  placeholder: string;
  /** Short monogram drawn inside the blob icon design. */
  glyph: string;
}

export const PLATFORMS: Platform[] = [
  { id: 'github', label: 'GitHub', color: '181717', logo: 'github', placeholder: 'https://github.com/username', glyph: 'GH' },
  { id: 'linkedin', label: 'LinkedIn', color: '0A66C2', logo: 'linkedin', placeholder: 'https://linkedin.com/in/username', glyph: 'in' },
  { id: 'x', label: 'X', color: '000000', logo: 'x', placeholder: 'https://x.com/username', glyph: 'X' },
  { id: 'youtube', label: 'YouTube', color: 'FF0000', logo: 'youtube', placeholder: 'https://youtube.com/@channel', glyph: '▶' },
  { id: 'instagram', label: 'Instagram', color: 'E4405F', logo: 'instagram', placeholder: 'https://instagram.com/username', glyph: 'IG' },
  { id: 'facebook', label: 'Facebook', color: '1877F2', logo: 'facebook', placeholder: 'https://facebook.com/username', glyph: 'f' },
  { id: 'devto', label: 'DEV.to', color: '0A0A0A', logo: 'devdotto', placeholder: 'https://dev.to/username', glyph: 'DEV' },
  { id: 'medium', label: 'Medium', color: '000000', logo: 'medium', placeholder: 'https://medium.com/@username', glyph: 'M' },
  { id: 'stackoverflow', label: 'Stack Overflow', color: 'F58025', logo: 'stackoverflow', placeholder: 'https://stackoverflow.com/users/id/name', glyph: 'SO' },
  { id: 'discord', label: 'Discord', color: '5865F2', logo: 'discord', placeholder: 'https://discord.gg/invite', glyph: 'DC' },
  { id: 'telegram', label: 'Telegram', color: '26A5E4', logo: 'telegram', placeholder: 'https://t.me/username', glyph: 'TG' },
  { id: 'codepen', label: 'CodePen', color: '000000', logo: 'codepen', placeholder: 'https://codepen.io/username', glyph: 'CP' },
  { id: 'dribbble', label: 'Dribbble', color: 'EA4C89', logo: 'dribbble', placeholder: 'https://dribbble.com/username', glyph: 'Dr' },
  { id: 'behance', label: 'Behance', color: '1769FF', logo: 'behance', placeholder: 'https://behance.net/username', glyph: 'Bē' },
  { id: 'portfolio', label: 'Portfolio', color: '4F46E5', logo: 'googlechrome', placeholder: 'https://yoursite.dev', glyph: 'www' },
];

export function platformOf(id: string): Platform {
  return PLATFORMS.find((p) => p.id === id) ?? PLATFORMS[PLATFORMS.length - 1];
}

/**
 * Returns a normalised http(s) URL, or '' when the input is not a safe web URL.
 * Bare domains get https:// prepended. javascript:, data:, etc. are rejected.
 */
export function sanitizeUrl(input: string): string {
  const raw = (input ?? '').trim();
  if (!raw || raw.length > 300) return '';
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    if (!u.hostname.includes('.')) return '';
    // Markdown-significant characters would break out of link syntax.
    return u.toString().replace(/\(/g, '%28').replace(/\)/g, '%29');
  } catch {
    return '';
  }
}

export function isEmail(s: string): boolean {
  return /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+$/.test(s.trim()) && s.length <= 120;
}

/** Escapes text for use in a shields.io static badge path segment. */
export function shieldText(s: string): string {
  return encodeURIComponent(s.trim().replace(/-/g, '--').replace(/_/g, '__').replace(/ /g, '_'));
}

export function shieldBadge(opts: {
  label: string;
  color: string;
  logo?: string;
  style?: 'flat' | 'flat-square' | 'for-the-badge' | 'plastic';
  logoColor?: string;
}): string {
  const sp = new URLSearchParams();
  sp.set('style', opts.style ?? 'for-the-badge');
  if (opts.logo) sp.set('logo', opts.logo);
  sp.set('logoColor', opts.logoColor ?? 'white');
  return `https://img.shields.io/badge/-${shieldText(opts.label)}-${opts.color}?${sp.toString()}`;
}
