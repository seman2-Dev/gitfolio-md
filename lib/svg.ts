/**
 * Pure SVG generators. They have no browser or Node dependencies, so the builder preview and the
 * (backend) image endpoints render exactly the same pixels.
 *
 * Every dynamic string goes through esc(); every colour comes from resolveTheme(), which only ever
 * returns validated 6-digit hex values. Extra designs live in ./svg-variants.
 */
import type { RepoInfo, ThemeSettings, UserData, LanguageShare } from './types';
import { resolveTheme } from './themes';
import {
  ICON_FORK,
  ICON_REPO,
  ICON_STAR,
  esc,
  formatNum,
  frame,
  icon,
  langColor,
  rankOf,
  truncate,
  wrapText,
  type StatsData,
} from './svg-core';

import {
  activityBars,
  activityStreak,
  activityWave,
  bannerTerminal,
  languagesDonut,
  languagesPills,
  languagesTiles,
  repoFeatured,
  repoGlow,
  statsBars,
  statsGlass,
  statsRings,
  trophiesMedal,
  trophiesShield,
  trophiesStrip,
  visitorsBar,
  visitorsDigits,
  visitorsPill,
} from './svg-variants';
import {
  activityCalendar,
  activityColumns,
  activityGradient,
  activityPulse,
  activityYear,
  bannerAurora,
  bannerGlass,
  bannerNeon,
  bannerOrbit,
  bannerSplit,
  languagesCards,
  languagesGradient,
  languagesLeaderboard,
  languagesOrbit,
  languagesSplit,
  repoBrutal,
  repoGlass,
  repoProject,
  repoShowcase,
  repoStripe,
  statsCards,
  statsChips,
  statsHero,
  statsMinimal,
  statsProgress,
  trophiesCards,
  trophiesHex,
  trophiesPlates,
  trophiesPodium,
  trophiesRows,
  visitorsCounter,
  visitorsEye,
  visitorsGlass,
  visitorsGradient,
  visitorsSpark,
} from './svg-modern';

export { typingSvg, socialIconSvg, dividerSvg } from './svg-variants';
export { esc, truncate, wrapText, formatNum, langColor, LANG_COLORS, rankOf } from './svg-core';
export type { StatsData } from './svg-core';

/* ------------------------------------------------------------------ banner */

export function bannerSvg(
  o: { title: string; subtitle: string; template: string },
  theme: ThemeSettings,
): string {
  if (o.template === 'terminal') return bannerTerminal({ title: o.title || 'Your Name', subtitle: o.subtitle }, theme);
  if (o.template === 'aurora') return bannerAurora({ title: o.title || 'Your Name', subtitle: o.subtitle }, theme);
  if (o.template === 'glass') return bannerGlass({ title: o.title || 'Your Name', subtitle: o.subtitle }, theme);
  if (o.template === 'orbit') return bannerOrbit({ title: o.title || 'Your Name', subtitle: o.subtitle }, theme);
  if (o.template === 'split') return bannerSplit({ title: o.title || 'Your Name', subtitle: o.subtitle }, theme);
  if (o.template === 'neon') return bannerNeon({ title: o.title || 'Your Name', subtitle: o.subtitle }, theme);
  const t = resolveTheme(theme);
  const c = t.colors;
  const W = 1200;
  const H = 280;
  const title = esc(truncate(o.title || 'Your Name', 36));
  const sub = esc(truncate(o.subtitle || '', 90));
  let body = '';
  switch (o.template) {
    case 'gradient':
      body =
        `<defs><linearGradient id="pc-hero" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#${c.accent}"/><stop offset="1" stop-color="#${c.bg2}"/></linearGradient></defs>` +
        `<rect width="${W}" height="${H}" fill="url(#pc-hero)" opacity="0.9"/>` +
        `<circle cx="1050" cy="60" r="190" fill="#${c.bg}" opacity="0.12"/><circle cx="930" cy="250" r="120" fill="#${c.bg}" opacity="0.1"/>` +
        `<text x="80" y="140" font-size="64" font-weight="800" fill="#${c.text}">${title}</text>` +
        `<text x="82" y="190" font-size="24" fill="#${c.text}" opacity="0.85">${sub}</text>`;
      break;
    case 'minimal':
      body =
        `<rect x="80" y="86" width="64" height="6" rx="3" fill="#${c.accent}"/>` +
        `<text x="80" y="160" font-size="60" font-weight="700" fill="#${c.text}">${title}</text>` +
        `<text x="82" y="204" font-size="24" fill="#${c.muted}">${sub}</text>`;
      break;
    case 'grid': {
      let grid = '';
      for (let x = 0; x <= W; x += 40) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
      for (let y = 0; y <= H; y += 40) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
      body =
        `<g stroke="#${c.border}" stroke-width="1" opacity="0.55">${grid}</g>` +
        `<rect x="${W / 2 - 360}" y="78" width="720" height="124" rx="10" fill="#${c.bg}" stroke="#${c.accent}" stroke-width="2"/>` +
        `<text x="${W / 2}" y="140" text-anchor="middle" font-size="46" font-weight="700" fill="#${c.text}">${title}</text>` +
        `<text x="${W / 2}" y="177" text-anchor="middle" font-size="19" fill="#${c.muted}">${sub}</text>`;
      break;
    }
    case 'wave':
    default:
      body =
        `<path d="M0 ${H * 0.72} C 200 ${H * 0.52}, 400 ${H * 0.98}, 600 ${H * 0.76} S 1000 ${H * 0.5}, ${W} ${H * 0.7} L ${W} ${H} L 0 ${H} Z" fill="#${c.accent}" opacity="0.22"/>` +
        `<path d="M0 ${H * 0.84} C 250 ${H * 0.68}, 450 ${H * 1.02}, 700 ${H * 0.86} S 1050 ${H * 0.72}, ${W} ${H * 0.84} L ${W} ${H} L 0 ${H} Z" fill="#${c.accent}" opacity="0.42"/>` +
        `<text x="${W / 2}" y="132" text-anchor="middle" font-size="60" font-weight="700" fill="#${c.text}">${title}</text>` +
        `<text x="${W / 2}" y="180" text-anchor="middle" font-size="24" fill="#${c.muted}">${sub}</text>`;
  }
  return frame({ w: W, h: H, theme, label: `${o.title} banner`, body });
}

/* --------------------------------------------------------------- repo card */

export function repoCardSvg(repo: RepoInfo, template: string, theme: ThemeSettings): string {
  if (template === 'glow') return repoGlow(repo, theme);
  if (template === 'featured') return repoFeatured(repo, theme);
  if (template === 'project') return repoProject(repo, theme);
  if (template === 'showcase') return repoShowcase(repo, theme);
  if (template === 'glass') return repoGlass(repo, theme);
  if (template === 'stripe') return repoStripe(repo, theme);
  if (template === 'brutal') return repoBrutal(repo, theme);
  const c = resolveTheme(theme).colors;
  const name = esc(truncate(repo.name, 28));
  const owner = esc(truncate(repo.owner, 22));
  const lang = repo.language ? esc(truncate(repo.language, 16)) : '';
  const label = `${repo.fullName} repository card`;

  const footer = (y: number): string => {
    let x = 24;
    let out = '';
    if (lang) {
      out += `<circle cx="${x + 6}" cy="${y - 4}" r="6" fill="#${langColor(repo.language)}"/><text x="${x + 20}" y="${y}" font-size="13" fill="#${c.muted}">${lang}</text>`;
      x += 20 + lang.length * 7.4 + 22;
    }
    out += icon(ICON_STAR, x, y - 14, 15, c.muted) + `<text x="${x + 21}" y="${y}" font-size="13" fill="#${c.muted}">${formatNum(repo.stars)}</text>`;
    x += 21 + formatNum(repo.stars).length * 8 + 20;
    out += icon(ICON_FORK, x, y - 14, 15, c.muted) + `<text x="${x + 21}" y="${y}" font-size="13" fill="#${c.muted}">${formatNum(repo.forks)}</text>`;
    return out;
  };

  if (template === 'compact') {
    const w = 400;
    const h = 84;
    const body =
      icon(ICON_REPO, 24, 20, 18, c.muted) +
      `<text x="52" y="34" font-size="17" font-weight="700" fill="#${c.accent}">${name}</text>` +
      footer(64);
    return frame({ w, h, theme, label, body });
  }

  if (template === 'minimal') {
    const w = 400;
    const h = 142;
    const desc = wrapText(repo.description || 'No description provided.', 52, 2);
    const body =
      `<text x="24" y="38" font-size="19" font-weight="700" fill="#${c.text}">${name}</text>` +
      `<rect x="24" y="48" width="36" height="3" rx="1.5" fill="#${c.accent}"/>` +
      desc.map((l, i) => `<text x="24" y="${76 + i * 19}" font-size="13" fill="#${c.muted}">${esc(l)}</text>`).join('') +
      footer(h - 18);
    return frame({ w, h, theme, label, body, transparent: true });
  }

  const w = 400;
  const h = 150;
  const desc = wrapText(repo.description || 'No description provided.', 52, 2);
  const body =
    icon(ICON_REPO, 24, 20, 18, c.muted) +
    `<text x="52" y="30" font-size="12" fill="#${c.muted}">${owner} /</text>` +
    `<text x="52" y="50" font-size="18" font-weight="700" fill="#${c.accent}">${name}</text>` +
    desc.map((l, i) => `<text x="24" y="${80 + i * 19}" font-size="13" fill="#${c.text}" opacity="0.9">${esc(l)}</text>`).join('') +
    footer(h - 20);
  return frame({ w, h, theme, label, body });
}

/* ------------------------------------------------------------------- stats */

export function toStatsData(u: UserData): StatsData {
  return {
    name: u.name || u.login,
    login: u.login,
    stars: u.stars,
    repos: u.publicRepos,
    followers: u.followers,
    following: u.following,
    topLanguage: u.languages[0]?.name ?? '—',
    createdAt: u.createdAt,
  };
}

export function statsSvg(s: StatsData, template: string, theme: ThemeSettings): string {
  if (template === 'rings') return statsRings(s, theme);
  if (template === 'bars') return statsBars(s, theme);
  if (template === 'glass') return statsGlass(s, theme);
  if (template === 'cards') return statsCards(s, theme);
  if (template === 'hero') return statsHero(s, theme);
  if (template === 'progress') return statsProgress(s, theme);
  if (template === 'chips') return statsChips(s, theme);
  if (template === 'minimal') return statsMinimal(s, theme);
  const c = resolveTheme(theme).colors;
  const title = esc(truncate(`${s.name}'s GitHub Stats`, 34));
  const label = `${s.name} GitHub stats`;
  const rows: [string, string][] = [
    ['Total Stars', formatNum(s.stars)],
    ['Public Repos', formatNum(s.repos)],
    ['Followers', formatNum(s.followers)],
    ['Following', formatNum(s.following)],
    ['Top Language', truncate(s.topLanguage, 14)],
  ];

  if (template === 'compact') {
    const w = 495;
    const h = 130;
    const cells = rows.slice(0, 4);
    const body =
      `<text x="25" y="35" font-size="17" font-weight="700" fill="#${c.accent}">${title}</text>` +
      cells
        .map(([k, v], i) => {
          const x = 25 + i * 118;
          return `<text x="${x}" y="82" font-size="28" font-weight="700" fill="#${c.text}">${esc(v)}</text><text x="${x}" y="104" font-size="12" fill="#${c.muted}">${esc(k)}</text>`;
        })
        .join('');
    return frame({ w, h, theme, label, body });
  }

  const w = 495;
  const h = 195;
  const { grade, score } = rankOf(s);
  const R = 42;
  const circ = 2 * Math.PI * R;
  const dash = (circ * score) / 100;
  const body =
    `<text x="25" y="35" font-size="18" font-weight="700" fill="#${c.accent}">${title}</text>` +
    rows
      .map(([k, v], i) => {
        const y = 72 + i * 25;
        return `<circle cx="31" cy="${y - 5}" r="3.5" fill="#${c.accent}"/><text x="46" y="${y}" font-size="14" fill="#${c.muted}">${esc(k)}</text><text x="190" y="${y}" font-size="14" font-weight="700" fill="#${c.text}">${esc(v)}</text>`;
      })
      .join('') +
    `<g transform="translate(395 108)"><circle r="${R}" fill="none" stroke="#${c.border}" stroke-width="7"/>` +
    `<circle r="${R}" fill="none" stroke="#${c.accent}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>` +
    `<text text-anchor="middle" y="9" font-size="26" font-weight="800" fill="#${c.text}">${esc(grade)}</text></g>`;
  return frame({ w, h, theme, label, body });
}

/* --------------------------------------------------------------- languages */

export function languagesSvg(langs: LanguageShare[], template: string, theme: ThemeSettings): string {
  if (template === 'donut') return languagesDonut(langs, theme);
  if (template === 'pills') return languagesPills(langs, theme);
  if (template === 'tiles') return languagesTiles(langs, theme);
  if (template === 'cards') return languagesCards(langs, theme);
  if (template === 'orbit') return languagesOrbit(langs, theme);
  if (template === 'gradient') return languagesGradient(langs, theme);
  if (template === 'leaderboard') return languagesLeaderboard(langs, theme);
  if (template === 'split') return languagesSplit(langs, theme);
  const c = resolveTheme(theme).colors;
  const list = langs.slice(0, 6);
  const label = 'Top languages';

  if (template === 'stacked') {
    const w = 420;
    const h = 150;
    let x = 25;
    const total = 370;
    const bar = list
      .map((l) => {
        const width = Math.max(2, (total * l.percent) / 100);
        const seg = `<rect x="${x.toFixed(1)}" y="52" width="${width.toFixed(1)}" height="12" fill="#${langColor(l.name)}"/>`;
        x += width;
        return seg;
      })
      .join('');
    const legend = list
      .map((l, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const lx = 25 + col * 190;
        const ly = 94 + row * 22;
        return `<circle cx="${lx + 5}" cy="${ly - 4}" r="5" fill="#${langColor(l.name)}"/><text x="${lx + 17}" y="${ly}" font-size="12.5" fill="#${c.text}">${esc(truncate(l.name, 14))} <tspan fill="#${c.muted}">${l.percent.toFixed(1)}%</tspan></text>`;
      })
      .join('');
    const body =
      `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>` +
      `<clipPath id="pc-bar"><rect x="25" y="52" width="${total}" height="12" rx="6"/></clipPath><g clip-path="url(#pc-bar)">${bar}</g>` +
      legend;
    return frame({ w, h, theme, label, body });
  }

  const w = 320;
  const h = 62 + list.length * 34;
  const body =
    `<text x="25" y="34" font-size="17" font-weight="700" fill="#${c.accent}">Most Used Languages</text>` +
    list
      .map((l, i) => {
        const y = 66 + i * 34;
        const bw = 270;
        return (
          `<text x="25" y="${y}" font-size="13" fill="#${c.text}">${esc(truncate(l.name, 18))}</text>` +
          `<text x="295" y="${y}" text-anchor="end" font-size="12" fill="#${c.muted}">${l.percent.toFixed(1)}%</text>` +
          `<rect x="25" y="${y + 7}" width="${bw}" height="8" rx="4" fill="#${c.border}" opacity="0.6"/>` +
          `<rect x="25" y="${y + 7}" width="${Math.max(6, (bw * l.percent) / 100).toFixed(1)}" height="8" rx="4" fill="#${langColor(l.name)}"/>`
        );
      })
      .join('');
  return frame({ w, h, theme, label, body });
}

/* ---------------------------------------------------------------- trophies */

const RANKS = ['C', 'B', 'A', 'S', 'SS'];
const RANK_COLORS = ['cd7f32', 'b8c0cc', 'ffc83d', 'ff9f1c', 'b36bff'];

function tier(value: number, thresholds: number[]): number {
  let t = -1;
  thresholds.forEach((th, i) => {
    if (value >= th) t = i;
  });
  return t;
}

export function trophiesSvg(s: StatsData, template: string, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const years = s.createdAt ? Math.max(0, (Date.now() - new Date(s.createdAt).getTime()) / 31_557_600_000) : 0;
  const items = [
    { label: 'Stars', value: formatNum(s.stars), t: tier(s.stars, [1, 10, 50, 200, 1000]) },
    { label: 'Followers', value: formatNum(s.followers), t: tier(s.followers, [1, 10, 50, 200, 1000]) },
    { label: 'Repositories', value: formatNum(s.repos), t: tier(s.repos, [1, 10, 30, 60, 100]) },
    { label: 'Account Age', value: `${Math.floor(years)}y`, t: tier(years, [0, 1, 3, 5, 8]) },
  ];
  const trophyItems = items.map((it) => ({
    label: it.label,
    value: it.value,
    rank: it.t >= 0 ? RANKS[it.t] : '–',
    color: it.t >= 0 ? RANK_COLORS[it.t] : c.border,
  }));
  if (template === 'shield') return trophiesShield(trophyItems, theme);
  if (template === 'medal') return trophiesMedal(trophyItems, theme);
  if (template === 'strip') return trophiesStrip(trophyItems, theme);
  if (template === 'cards') return trophiesCards(trophyItems, theme);
  if (template === 'hex') return trophiesHex(trophyItems, theme);
  if (template === 'podium') return trophiesPodium(trophyItems, theme);
  if (template === 'rows') return trophiesRows(trophyItems, theme);
  if (template === 'plates') return trophiesPlates(trophyItems, theme);
  const tw = 112;
  const gap = 10;
  const w = items.length * tw + (items.length - 1) * gap + 2 * 12;
  const h = 142;
  const flat = template === 'flat';
  const body = items
    .map((it, i) => {
      const x = 12 + i * (tw + gap);
      const col = it.t >= 0 ? RANK_COLORS[it.t] : c.border;
      const rank = it.t >= 0 ? RANKS[it.t] : '–';
      return (
        (flat
          ? ''
          : `<rect x="${x}" y="12" width="${tw}" height="${h - 24}" rx="8" fill="#${c.bg2}" stroke="#${c.border}" stroke-width="1"/>`) +
        `<circle cx="${x + tw / 2}" cy="52" r="24" fill="#${col}" opacity="0.2"/>` +
        `<circle cx="${x + tw / 2}" cy="52" r="20" fill="none" stroke="#${col}" stroke-width="3.5"/>` +
        `<text x="${x + tw / 2}" y="58" text-anchor="middle" font-size="17" font-weight="800" fill="#${col}">${rank}</text>` +
        `<text x="${x + tw / 2}" y="98" text-anchor="middle" font-size="12" fill="#${c.muted}">${esc(it.label)}</text>` +
        `<text x="${x + tw / 2}" y="119" text-anchor="middle" font-size="16" font-weight="700" fill="#${c.text}">${esc(it.value)}</text>`
      );
    })
    .join('');
  return frame({ w, h, theme, label: 'GitHub trophies', body, transparent: flat, bare: flat });
}

/* ---------------------------------------------------------------- activity */

function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
}

/** 53 weeks × 7 days of intensity levels 0–4. Deterministic sample data per seed. */
export function sampleActivity(seed: string): number[][] {
  const rnd = seeded(seed || 'octocat');
  const weeks: number[][] = [];
  for (let w = 0; w < 53; w++) {
    const busy = 0.35 + 0.55 * Math.abs(Math.sin(w / 5.5 + rnd()));
    const col: number[] = [];
    for (let d = 0; d < 7; d++) {
      const weekend = d === 0 || d === 6 ? 0.45 : 1;
      const v = rnd() * busy * weekend;
      col.push(v < 0.18 ? 0 : v < 0.34 ? 1 : v < 0.5 ? 2 : v < 0.7 ? 3 : 4);
    }
    weeks.push(col);
  }
  return weeks;
}

export function activitySvg(weeks: number[][], template: string, theme: ThemeSettings, who = 'Contribution Activity'): string {
  if (template === 'bars') return activityBars(weeks, theme, who);
  if (template === 'wave') return activityWave(weeks, theme, who);
  if (template === 'streak') return activityStreak(weeks, theme, who);
  if (template === 'calendar') return activityCalendar(weeks, theme, who);
  if (template === 'pulse') return activityPulse(weeks, theme, who);
  if (template === 'columns') return activityColumns(weeks, theme, who);
  if (template === 'year') return activityYear(weeks, theme, who);
  if (template === 'gradient') return activityGradient(weeks, theme, who);
  const c = resolveTheme(theme).colors;
  const size = 11;
  const gap = 3;
  const left = 24;
  const top = 56;
  const cols = weeks.length;
  const w = left * 2 + cols * (size + gap) - gap;
  const h = top + 7 * (size + gap) + 44;
  const opacities = [0.1, 0.32, 0.55, 0.78, 1];
  const round = template === 'dots';
  const cells = weeks
    .map((col, wi) =>
      col
        .map((lv, di) => {
          const x = left + wi * (size + gap);
          const y = top + di * (size + gap);
          const lvl = Math.min(4, Math.max(0, Math.round(lv)));
          return round
            ? `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size / 2}" fill="#${c.accent}" opacity="${opacities[lvl]}"/>`
            : `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2.5" fill="#${c.accent}" opacity="${opacities[lvl]}"/>`;
        })
        .join(''),
    )
    .join('');
  const legendX = w - left - 5 * (size + 4) - 62;
  const legendY = h - 22;
  const legend =
    `<text x="${legendX}" y="${legendY + 9}" font-size="11" fill="#${c.muted}">Less</text>` +
    opacities
      .map((o, i) => `<rect x="${legendX + 30 + i * (size + 4)}" y="${legendY}" width="${size}" height="${size}" rx="2.5" fill="#${c.accent}" opacity="${o}"/>`)
      .join('') +
    `<text x="${legendX + 34 + 5 * (size + 4)}" y="${legendY + 9}" font-size="11" fill="#${c.muted}">More</text>`;
  const body = `<text x="${left}" y="34" font-size="17" font-weight="700" fill="#${c.accent}">${esc(truncate(who, 48))}</text>${cells}${legend}`;
  return frame({ w, h, theme, label: 'Contribution activity', body });
}

/* ---------------------------------------------------------------- visitors */

export function visitorsSvg(count: number, template: string, theme: ThemeSettings): string {
  if (template === 'digits') return visitorsDigits(count, theme);
  if (template === 'pill') return visitorsPill(count, theme);
  if (template === 'bar') return visitorsBar(count, theme);
  if (template === 'glass') return visitorsGlass(count, theme);
  if (template === 'eye') return visitorsEye(count, theme);
  if (template === 'counter') return visitorsCounter(count, theme);
  if (template === 'gradient') return visitorsGradient(count, theme);
  if (template === 'spark') return visitorsSpark(count, theme);
  const c = resolveTheme(theme).colors;
  const n = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0)).toLocaleString('en-US');
  if (template === 'card') {
    const w = 220;
    const h = 78;
    const body =
      `<text x="24" y="44" font-size="30" font-weight="800" fill="#${c.text}">${esc(n)}</text>` +
      `<text x="24" y="62" font-size="12" fill="#${c.muted}">profile views</text>` +
      `<circle cx="${w - 34}" cy="${h / 2}" r="14" fill="#${c.accent}" opacity="0.2"/><circle cx="${w - 34}" cy="${h / 2}" r="5" fill="#${c.accent}"/>`;
    return frame({ w, h, theme, label: `${n} profile views`, body });
  }
  const lw = 78;
  const vw = Math.max(46, n.length * 8 + 22);
  const w = lw + vw;
  const h = 26;
  const body =
    `<rect width="${lw}" height="${h}" fill="#${c.bg2}"/><rect x="${lw}" width="${vw}" height="${h}" fill="#${c.accent}"/>` +
    `<text x="${lw / 2}" y="17.5" text-anchor="middle" font-size="12" font-weight="600" fill="#${c.text}">Visitors</text>` +
    `<text x="${lw + vw / 2}" y="17.5" text-anchor="middle" font-size="12" font-weight="700" fill="#${resolveTheme(theme).mode === 'dark' ? c.bg : 'ffffff'}">${esc(n)}</text>`;
  return frame({ w, h, theme: { ...theme, borderWidth: 0 }, label: `${n} visitors`, body });
}

/* ---------------------------------------------------------------- helpers */

export function svgDataUri(svg: string): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* ------------------------------------------------------------ error card */

/** Small card used by the image endpoints to report problems inside a README. */
export function messageSvg(text: string, theme: ThemeSettings): string {
  const c = resolveTheme(theme).colors;
  const msg = esc(truncate(text, 60));
  const w = 400;
  const h = 64;
  const body =
    `<circle cx="28" cy="32" r="10" fill="none" stroke="#${c.accent}" stroke-width="2"/>` +
    `<text x="28" y="37" text-anchor="middle" font-size="14" font-weight="700" fill="#${c.accent}">!</text>` +
    `<text x="52" y="37" font-size="13.5" fill="#${c.text}">${msg}</text>`;
  return frame({ w, h, theme, label: text, body });
}
