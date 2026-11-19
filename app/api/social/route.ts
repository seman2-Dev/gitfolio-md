import { socialIconSvg } from '@/lib/svg';
import { imageRoute, svgResponse } from '@/lib/server/http';
import { parseQuery, socialQuery, themeFromRequest } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data } = parseQuery(req, socialQuery);
  // Brand colours are fixed per platform, so these icons can be cached for a long time.
  return svgResponse(socialIconSvg(data.p), { cache: 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' });
});
