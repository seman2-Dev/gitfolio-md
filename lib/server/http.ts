import 'server-only';
import { DEFAULT_THEME } from '../themes';
import { messageSvg } from '../svg';
import type { ThemeSettings } from '../types';
import { HttpError } from './github';
import { checkRate, LIMITS } from './ratelimit';

/** Headers that make every API response inert if a browser ever tries to render or sniff it. */
const SAFE = {
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  'Cross-Origin-Resource-Policy': 'cross-origin',
} as const;

export const CACHE_IMAGE = 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400';
export const CACHE_NONE = 'no-cache, no-store, must-revalidate';

export function svgResponse(svg: string, opts: { status?: number; cache?: string; headers?: Record<string, string> } = {}): Response {
  return new Response(svg, {
    status: opts.status ?? 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': opts.cache ?? CACHE_IMAGE,
      ...SAFE,
      ...opts.headers,
    },
  });
}

export function jsonResponse(body: unknown, opts: { status?: number; cache?: string; headers?: Record<string, string> } = {}): Response {
  return new Response(JSON.stringify(body), {
    status: opts.status ?? 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': opts.cache ?? 'public, max-age=300, s-maxage=600, stale-while-revalidate=3600',
      ...SAFE,
      ...opts.headers,
    },
  });
}

function rateHeaders(bucket: keyof typeof LIMITS, remaining: number, retryAfter: number, ok: boolean): Record<string, string> {
  const h: Record<string, string> = {
    'X-RateLimit-Limit': String(LIMITS[bucket].max),
    'X-RateLimit-Remaining': String(remaining),
  };
  if (!ok) h['Retry-After'] = String(retryAfter);
  return h;
}

function statusOf(e: unknown): { status: number; message: string } {
  if (e instanceof HttpError) return { status: e.status, message: e.message };
  console.error('[gitfolio.md] unexpected error:', e instanceof Error ? e.message : e);
  return { status: 500, message: 'Something went wrong' };
}

/** Wraps an image endpoint: rate limit, then run, then map any failure to a small SVG error card. */
export function imageRoute(
  bucket: keyof typeof LIMITS,
  themeOf: (req: Request) => ThemeSettings,
  run: (req: Request) => Promise<Response>,
) {
  return async (req: Request): Promise<Response> => {
    const rate = checkRate(req, bucket);
    const rh = rateHeaders(bucket, rate.remaining, rate.retryAfter, rate.ok);
    let theme: ThemeSettings = DEFAULT_THEME;
    try {
      theme = themeOf(req);
    } catch {
      /* fall back to default theme for error cards */
    }
    if (!rate.ok) {
      return svgResponse(messageSvg('Too many requests — try again soon', theme), { status: 429, cache: CACHE_NONE, headers: rh });
    }
    try {
      const res = await run(req);
      for (const [k, v] of Object.entries(rh)) res.headers.set(k, v);
      return res;
    } catch (e) {
      const { status, message } = statusOf(e);
      // Short negative caching for client errors; never cache transient upstream failures for long.
      const cache = status === 404 || status === 400 ? 'public, max-age=300, s-maxage=300' : CACHE_NONE;
      return svgResponse(messageSvg(message, theme), { status, cache, headers: rh });
    }
  };
}

export function jsonRoute(bucket: keyof typeof LIMITS, run: (req: Request) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    const rate = checkRate(req, bucket);
    const rh = rateHeaders(bucket, rate.remaining, rate.retryAfter, rate.ok);
    if (!rate.ok) return jsonResponse({ error: 'Too many requests' }, { status: 429, cache: CACHE_NONE, headers: rh });
    try {
      const res = await run(req);
      for (const [k, v] of Object.entries(rh)) res.headers.set(k, v);
      return res;
    } catch (e) {
      const { status, message } = statusOf(e);
      return jsonResponse({ error: message }, { status, cache: CACHE_NONE, headers: rh });
    }
  };
}
