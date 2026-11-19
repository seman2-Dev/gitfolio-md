/** Live thumbnails for the design picker: the same generators as the preview, drawn in the user's own theme. */
import type { Config, DataCache, SectionType } from './types';
import {
  activitySvg,
  bannerSvg,
  languagesSvg,
  repoCardSvg,
  sampleActivity,
  statsSvg,
  svgDataUri,
  toStatsData,
  trophiesSvg,
  visitorsSvg,
} from './svg';
import { sampleRepo, sampleUser } from './sample';

export function templateThumb(type: SectionType, template: string, cfg: Config, data: DataCache): string | null {
  const p = cfg.profile;
  const user = data.user && data.user.login.toLowerCase() === p.username.toLowerCase() ? data.user : sampleUser(p.username);
  let svg: string | null = null;
  switch (type) {
    case 'banner':
      svg = bannerSvg({ title: cfg.banner.title || p.name || 'Your Name', subtitle: cfg.banner.subtitle || p.tagline, template }, cfg.theme);
      break;
    case 'repos': {
      const first = cfg.repos[0];
      svg = repoCardSvg((first && data.repos[first.toLowerCase()]) || sampleRepo(first || 'you/your-project'), template, cfg.theme);
      break;
    }
    case 'stats':
      svg = statsSvg(toStatsData(user), template, cfg.theme);
      break;
    case 'languages':
      svg = languagesSvg(user.languages, template, cfg.theme);
      break;
    case 'activity':
      svg = activitySvg(sampleActivity(p.username), template, cfg.theme, 'Contribution Activity');
      break;
    case 'trophies':
      svg = trophiesSvg(toStatsData(user), template, cfg.theme);
      break;
    case 'visitors':
      svg = visitorsSvg(1234, template, cfg.theme);
      break;
  }
  return svg ? svgDataUri(svg) : null;
}
