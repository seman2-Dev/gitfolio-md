import { repoCardSvg } from '@/lib/svg';
import { imageRoute, svgResponse } from '@/lib/server/http';
import { getRepo } from '@/lib/server/github';
import { cardQuery, parseQuery, themeFromRequest } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data, theme } = parseQuery(req, cardQuery);
  const repo = await getRepo(data.repo.owner, data.repo.name);
  return svgResponse(repoCardSvg(repo, data.template, theme));
});
