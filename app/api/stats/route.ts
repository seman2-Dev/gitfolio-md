import { statsSvg, toStatsData } from '@/lib/svg';
import { imageRoute, svgResponse } from '@/lib/server/http';
import { getUserBundle } from '@/lib/server/github';
import { parseQuery, statsQuery, themeFromRequest } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data, theme } = parseQuery(req, statsQuery);
  const { user } = await getUserBundle(data.user);
  return svgResponse(statsSvg(toStatsData(user), data.template, theme));
});
