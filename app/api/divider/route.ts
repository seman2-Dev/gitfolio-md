import { dividerSvg } from '@/lib/svg';
import { imageRoute, svgResponse } from '@/lib/server/http';
import { dividerQuery, parseQuery, themeFromRequest } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data, theme } = parseQuery(req, dividerQuery);
  return svgResponse(dividerSvg(data.shape, theme));
});
