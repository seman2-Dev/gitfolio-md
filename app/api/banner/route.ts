import { bannerSvg } from '@/lib/svg';
import { imageRoute, svgResponse } from '@/lib/server/http';
import { bannerQuery, parseQuery, themeFromRequest } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data, theme } = parseQuery(req, bannerQuery);
  return svgResponse(bannerSvg({ title: data.title, subtitle: data.subtitle, template: data.template }, theme));
});
