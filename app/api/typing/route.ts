import { typingSvg } from '@/lib/svg';
import { imageRoute, svgResponse } from '@/lib/server/http';
import { parseQuery, themeFromRequest, typingQuery } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data, theme } = parseQuery(req, typingQuery);
  const lines = data.lines.split('|').map((l) => l.trim()).filter(Boolean).slice(0, 5);
  return svgResponse(typingSvg(lines, data.size, theme));
});
