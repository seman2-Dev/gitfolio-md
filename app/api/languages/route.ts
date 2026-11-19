import { languagesSvg } from '@/lib/svg';
import { imageRoute, svgResponse } from '@/lib/server/http';
import { getUserBundle } from '@/lib/server/github';
import { languagesQuery, parseQuery, themeFromRequest } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data, theme } = parseQuery(req, languagesQuery);
  const { user } = await getUserBundle(data.user);
  return svgResponse(languagesSvg(user.languages, data.template, theme));
});
