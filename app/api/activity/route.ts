import { activitySvg, sampleActivity } from '@/lib/svg';
import { imageRoute, svgResponse } from '@/lib/server/http';
import { getActivity, getUserBundle } from '@/lib/server/github';
import { activityQuery, parseQuery, themeFromRequest } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export const GET = imageRoute('image', themeFromRequest, async (req) => {
  const { data, theme } = parseQuery(req, activityQuery);
  // Confirms the user exists (and is cached for the other cards) before drawing anything.
  const { user } = await getUserBundle(data.user);
  const weeks = await getActivity(user.login);
  // Without GITHUB_TOKEN there is no access to contribution data; draw a clearly flagged sample.
  const real = weeks !== null;
  return svgResponse(activitySvg(weeks ?? sampleActivity(user.login), data.template, theme, real ? `${user.login}'s Contributions` : 'Contribution Activity (sample)'), {
    headers: { 'X-Gitfolio.md-Data': real ? 'github' : 'sample' },
  });
});
