import type { Config } from './types';
import { sanitizeConfig } from './config';

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Self-contained encoding: the whole design lives in the URL fragment. */
export function encodeConfig(cfg: Config): string {
  return toBase64Url(new TextEncoder().encode(JSON.stringify(cfg)));
}

export function decodeConfig(encoded: string): Config | null {
  try {
    if (!encoded || encoded.length > 60_000) return null;
    const json = new TextDecoder().decode(fromBase64Url(encoded));
    return sanitizeConfig(JSON.parse(json));
  } catch {
    return null;
  }
}

export function longShareLink(cfg: Config, origin: string): string {
  return `${origin}/builder#c=${encodeConfig(cfg)}`;
}

/** Reads `#c=<encoded>` or `#s=<shortId>` from a location hash. */
export function parseHash(hash: string): { kind: 'config'; value: string } | { kind: 'short'; value: string } | null {
  const m = /^#?(c|s)=([A-Za-z0-9_-]{1,60000})$/.exec(hash);
  if (!m) return null;
  return m[1] === 'c' ? { kind: 'config', value: m[2] } : { kind: 'short', value: m[2] };
}
