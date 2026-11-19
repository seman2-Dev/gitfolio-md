import 'server-only';

/**
 * Fixed-window, in-memory rate limiter keyed by client IP + bucket.
 *
 * It is per server instance. On multi-instance / serverless hosting, put a shared limiter
 * (e.g. your platform's WAF or Upstash Ratelimit) in front for strict global limits; this
 * still blunts abuse from a single client hitting one instance.
 */
interface Window {
  count: number;
  reset: number;
}

const windows = new Map<string, Window>();
let lastSweep = 0;

export interface Limit {
  /** Max requests per window. */
  max: number;
  windowMs: number;
}

export const LIMITS = {
  image: { max: 180, windowMs: 60_000 },
  github: { max: 60, windowMs: 60_000 },
  share: { max: 20, windowMs: 60_000 },
} satisfies Record<string, Limit>;

export function clientIp(req: Request): string {
  // Behind a trusted proxy (Vercel, Nginx) the first hop is the client.
  const fwd = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = fwd || req.headers.get('x-real-ip')?.trim() || 'unknown';
  return ip.slice(0, 64);
}

export function checkRate(req: Request, bucket: keyof typeof LIMITS): { ok: boolean; retryAfter: number; remaining: number } {
  const limit = LIMITS[bucket];
  const now = Date.now();

  if (now - lastSweep > 60_000) {
    lastSweep = now;
    for (const [k, w] of windows) if (w.reset < now) windows.delete(k);
    // Hard cap so a flood of distinct IPs cannot grow the map without bound.
    if (windows.size > 20_000) windows.clear();
  }

  const key = `${bucket}:${clientIp(req)}`;
  let w = windows.get(key);
  if (!w || w.reset < now) {
    w = { count: 0, reset: now + limit.windowMs };
    windows.set(key, w);
  }
  w.count++;
  return {
    ok: w.count <= limit.max,
    retryAfter: Math.max(1, Math.ceil((w.reset - now) / 1000)),
    remaining: Math.max(0, limit.max - w.count),
  };
}
