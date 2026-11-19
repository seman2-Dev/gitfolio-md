import { toStatsData, trophiesSvg } from '@/lib/svg';
import { imageRoute, svgResponse } from '@/lib/server/http';
import { getUserBundle } from '@/lib/server/github';
import { parseQuery, themeFromRequest, trophiesQuery } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data, theme } = parseQuery(req, trophiesQuery);
  const { user } = await getUserBundle(data.user);
  return svgResponse(trophiesSvg(toStatsData(user), data.template, theme));
});
