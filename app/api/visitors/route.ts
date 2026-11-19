import { visitorsSvg } from '@/lib/svg';
import { CACHE_NONE, imageRoute, svgResponse } from '@/lib/server/http';
import { clientIp } from '@/lib/server/ratelimit';
import { getStore } from '@/lib/server/store';
import { parseQuery, themeFromRequest, visitorsQuery } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

// The same visitor reloading a page should not inflate the counter: one count per IP + id per 30 minutes.
const recent = new Map<string, number>();
const DEDUPE_MS = 30 * 60_000;

function shouldCount(ip: string, id: string): boolean {
  const now = Date.now();
  if (recent.size > 20_000) {
    for (const [k, t] of recent) if (now - t > DEDUPE_MS) recent.delete(k);
    if (recent.size > 20_000) recent.clear();
  }
  const key = `${ip}|${id}`;
  const last = recent.get(key);
  if (last && now - last < DEDUPE_MS) return false;
  recent.set(key, now);
  return true;
}

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data, theme } = parseQuery(req, visitorsQuery);
  const store = getStore();
  const key = `visitors:${data.id.toLowerCase()}`;
  let count: number;
  if (shouldCount(clientIp(req), key)) {
    count = await store.incr(key);
  } else {
    count = Number((await store.get(key)) ?? 0);
  }
  // A counter must never be cached, otherwise it never moves.
  return svgResponse(visitorsSvg(count, data.template, theme), { cache: CACHE_NONE });
});
