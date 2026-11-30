import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';
import { CountUp } from '@/components/home/CountUp';
import { HeroScene } from '@/components/home/HeroScene';
import { PreviewBento } from '@/components/home/PreviewBento';
import { Reveal } from '@/components/home/Reveal';
import { SiteHeader } from '@/components/home/SiteHeader';
import { TiltCard } from '@/components/home/TiltCard';
import { DEFAULT_THEME, PRESETS } from '@/lib/themes';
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
} from '@/lib/svg';
import { sampleRepo, sampleUser } from '@/lib/sample';
import { SECTION_META, SECTION_ORDER } from '@/lib/defaults';
import type { ThemeSettings } from '@/lib/types';

const th = (preset: string, extra: Partial<ThemeSettings> = {}): ThemeSettings => ({
  ...DEFAULT_THEME,
  preset,
  overrides: {},
  ...extra,
});

const T = {
  tokyonight: th('tokyonight'),
  midnight: th('midnight'),
  lavenderDark: th('lavender-dark'),
  forestDark: th('forest-dark'),
  skyDark: th('sky-dark'),
  candyDark: th('candy-dark'),
  ghLight: th('github-light'),
  mint: th('mint'),
};

const user = sampleUser('octocat');
const stats = toStatsData({ ...user, name: 'Mona Octocat' });
const repo = {
  ...sampleRepo('mona/gitfolio.md'),
  description: 'Build your developer identity with less effort and more creativity.',
  stars: 1320,
  forks: 94,
};

const heroBanner = bannerSvg(
  { title: 'Mona Octocat', subtitle: 'Full-stack developer · Open-source enthusiast', template: 'terminal' },
  T.tokyonight,
);
const heroRepo = repoCardSvg(repo, 'featured', T.forestDark);
const heroStats = statsSvg(stats, 'rings', T.midnight);

const previewLight = {
  banner: svgDataUri(bannerSvg({ title: 'Mona Octocat', subtitle: 'Full-stack developer', template: 'wave' }, T.ghLight)),
  stats: svgDataUri(statsSvg(stats, 'classic', T.ghLight)),
  languages: svgDataUri(languagesSvg(user.languages, 'bars', T.ghLight)),
};
const previewDark = {
  banner: svgDataUri(bannerSvg({ title: 'Mona Octocat', subtitle: 'Full-stack developer', template: 'wave' }, T.tokyonight)),
  stats: svgDataUri(statsSvg(stats, 'classic', T.tokyonight)),
  languages: svgDataUri(languagesSvg(user.languages, 'bars', T.tokyonight)),
};

type GalleryType = 'banner' | 'stats' | 'languages' | 'repos' | 'activity' | 'trophies' | 'visitors';

type GalleryItem = {
  type: GalleryType;
  label: string;
  design: string;
  tone: string;
  span: string;
  /** Stretch narrow cards to the tile width so small designs do not float in empty space. */
  fillWidth?: boolean;
  svg: string;
};

/**
 * The strongest design from each section that ships a generated image. Picked by eye from the full
 * design lab and themed so no two neighbouring tiles share the same palette.
 */
const GALLERY: GalleryItem[] = [
  {
    type: 'banner',
    label: 'Profile banner',
    design: 'Terminal',
    tone: 'tone-indigo',
    span: 'sm:col-span-2 lg:col-span-12',
    svg: bannerSvg(
      { title: 'Mona Octocat', subtitle: 'Full-stack developer · Open-source enthusiast', template: 'terminal' },
      T.tokyonight,
    ),
  },
  {
    type: 'stats',
    label: 'GitHub stats',
    design: 'Rings',
    tone: 'tone-violet',
    span: 'lg:col-span-7',
    svg: statsSvg(stats, 'rings', T.midnight),
  },
  {
    type: 'languages',
    label: 'Top languages',
    design: 'Donut',
    tone: 'tone-fuchsia',
    span: 'lg:col-span-5',
    svg: languagesSvg(user.languages, 'donut', T.lavenderDark),
  },
  {
    type: 'repos',
    label: 'Repository card',
    design: 'Featured',
    tone: 'tone-emerald',
    span: 'lg:col-span-5',
    svg: repoCardSvg(repo, 'featured', T.forestDark),
  },
  {
    type: 'activity',
    label: 'Activity heatmap',
    design: 'Squares',
    tone: 'tone-cyan',
    span: 'lg:col-span-7',
    fillWidth: true,
    svg: activitySvg(sampleActivity('octocat'), 'heatmap', T.skyDark),
  },
  {
    type: 'trophies',
    label: 'Trophies',
    design: 'Medals',
    tone: 'tone-rose',
    span: 'lg:col-span-7',
    fillWidth: true,
    svg: trophiesSvg(stats, 'medal', T.candyDark),
  },
  {
    type: 'visitors',
    label: 'Visitor counter',
    design: 'Spark bars',
    tone: 'tone-amber',
    span: 'lg:col-span-5',
    fillWidth: true,
    svg: visitorsSvg(12480, 'spark', T.mint),
  },
];

const STEPS: [string, string][] = [
  ['Import', 'Enter your GitHub username or any profile URL.'],
  ['Choose', 'Pick the sections you want and a design for each.'],
  ['Customise', 'Tune colours, text and layout with a live preview.'],
  ['Publish', 'Copy the Markdown or download README.md.'],
];

const TOTAL_DESIGNS = Object.values(SECTION_META).reduce((total, section) => total + section.templates.length, 0);

const ICON_PATHS = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21" />
      <path d="m6.6 6.6 2.5 2.5M14.9 14.9l2.5 2.5M17.4 6.6l-2.5 2.5M9.1 14.9l-2.5 2.5" />
      <circle cx="12" cy="12" r="2.2" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.15 0 1.8-.78 1.8-1.7 0-.48-.2-.9-.5-1.2-.3-.3-.5-.68-.5-1.1 0-.9.75-1.6 1.65-1.6H16a5 5 0 0 0 5-5c0-3.6-4.03-7.4-9-7.4Z" />
      <circle cx="7.5" cy="11.5" r="1" />
      <circle cx="10" cy="7.5" r="1" />
      <circle cx="14.8" cy="7.8" r="1" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.3 3.1 7.4 7.5 9.5 4.4-2.1 7.5-5.2 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2.1 2.1L15.5 9.5" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  import: (
    <>
      <path d="M12 3v11M8 10l4 4 4-4" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </>
  ),
  repo: (
    <>
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17Z" />
      <path d="M4 19a2.5 2.5 0 0 1 2.5-2.5H20" />
    </>
  ),
  link: (
    <>
      <path d="m9.5 14.5 5-5" />
      <path d="M7 17a4 4 0 0 1 0-5.7l1.5-1.5a4 4 0 0 1 5.7 0" />
      <path d="M17 7a4 4 0 0 1 0 5.7l-1.5 1.5a4 4 0 0 1-5.7 0" />
    </>
  ),
} as const;

type IconName = keyof typeof ICON_PATHS;

function Icon({ name, className = 'h-4 w-4' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`${className} fill-none stroke-current`}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

const STATS: { value: string; label: string; tone: string; icon: IconName }[] = [
  { value: String(SECTION_ORDER.length), label: 'Sections', tone: 'tone-indigo', icon: 'grid' },
  { value: String(TOTAL_DESIGNS), label: 'Designs', tone: 'tone-fuchsia', icon: 'sparkles' },
  { value: String(PRESETS.length), label: 'Themes', tone: 'tone-amber', icon: 'palette' },
  { value: 'MIT', label: 'License', tone: 'tone-emerald', icon: 'shield' },
];

const STEP_TONES = ['tone-indigo', 'tone-fuchsia', 'tone-amber', 'tone-emerald'];

function Img({ svg, alt, className = '' }: { svg: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={svgDataUri(svg)} alt={alt} className={className} loading="lazy" />;
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="eyebrow-pill">
      <span className="eyebrow-dot" aria-hidden="true" />
      {children}
    </span>
  );
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="max-w-2xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      <span
        className="mt-4 block h-1 w-16 rounded-full bg-gradient-to-r from-accent via-fuchsia-500 to-amber-400"
        aria-hidden="true"
      />
      {sub ? <p className="mt-4 text-base leading-relaxed text-ink/65">{sub}</p> : null}
    </div>
  );
}

function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-4 w-4 fill-none stroke-current stroke-2 ${className}`}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 fill-none stroke-current stroke-2">
      <path d="m5 12.5 4 4L19 6.5" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="relative isolate min-h-screen overflow-x-clip">
      <div className="page-aurora" aria-hidden="true" />
      <noscript>
        <style>{'[data-reveal="pending"]{opacity:1 !important;transform:none !important}'}</style>
      </noscript>

      <SiteHeader />

      <main>
        {/* ---------------- Hero ---------------- */}
        <section className="relative overflow-hidden pb-6">
          <div className="hero-aurora" aria-hidden="true">
            <span className="hero-blob hero-blob-a" />
            <span className="hero-blob hero-blob-b" />
            <span className="hero-blob hero-blob-c" />
            <span className="hero-blob hero-blob-d" />
            <span className="hero-blob hero-blob-e" />
            <div className="hero-grid pointer-events-none absolute inset-0" />
            <div className="hero-dots" />
            <div className="hero-floor" />
          </div>

          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-12 pt-12 lg:grid-cols-[1.02fr_1fr] lg:gap-10 lg:pt-16">
            <div className="hero-enter">
              <p className="rainbow-border inline-flex items-center gap-2.5 rounded-full border border-ink/15 bg-card/75 px-3.5 py-1.5 text-xs font-medium text-ink/70 shadow-soft backdrop-blur">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-amber-400" />
                </span>
                Free · no sign-up · MIT licensed
              </p>

              <h1 className="mt-6 font-display text-[2.75rem] font-semibold leading-[1.03] tracking-tight text-balance sm:text-6xl lg:text-[4.2rem]">
                Your GitHub profile, <span className="text-aurora">crafted</span>, not hand-coded.
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70 text-balance">
                Gitfolio.md turns a username into a polished profile README — banners, repository cards, stats and social
                links — without wrestling with Markdown or design tools.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/builder" className="btn-accent btn-colorful group !px-5 !py-3 text-base">
                  Start building
                  <ArrowIcon className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <a href="#designs" className="btn-ghost group !px-5 !py-3 text-base">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current stroke-2">
                    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                  See the designs
                </a>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/55">
                {['Live preview', 'Copy Markdown', 'Download README.md'].map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <span className="text-accent">
                      <CheckIcon />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="hero-enter" style={{ animationDelay: '160ms' }}>
              <HeroScene
                banner={svgDataUri(heroBanner)}
                repo={svgDataUri(heroRepo)}
                stats={svgDataUri(heroStats)}
                sectionCount={SECTION_ORDER.length}
                designCount={TOTAL_DESIGNS}
              />
            </div>
          </div>

          {/* Stats strip */}
          <div className="relative mx-auto max-w-5xl px-5 pb-16">
            <Reveal>
              <dl className="rainbow-border grid grid-cols-2 gap-3 rounded-[2rem] border border-ink/10 bg-card/55 p-3 shadow-[0_24px_60px_-45px_rgba(9,9,11,0.55)] backdrop-blur-xl sm:grid-cols-4">
                {STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className={`stat-card ${stat.tone} relative flex flex-col-reverse items-center rounded-2xl border border-ink/10 bg-card/85 px-4 pb-5 pt-12 text-center`}
                  >
                    <dt className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/50">
                      {stat.label}
                    </dt>
                    <dd className="font-display text-3xl font-semibold tracking-tight">
                      <CountUp value={stat.value} />
                    </dd>
                    <span className="stat-icon absolute right-3 top-3">
                      <Icon name={stat.icon} />
                    </span>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <div className="relative mx-auto hidden w-max flex-col items-center gap-2 pb-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/35 sm:flex">
            Explore
            <span className="scroll-cue" aria-hidden="true">
              <span className="scroll-cue-dot" />
            </span>
          </div>
        </section>

        {/* ---------------- Signature design gallery ---------------- */}
        <section id="designs" className="relative isolate scroll-mt-24 overflow-hidden border-y border-ink/10 bg-card/50 py-20">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fuchsia-500/40 to-transparent"
            aria-hidden="true"
          />
          <div className="ambient-orb -left-16 top-24 h-64 w-64 bg-fuchsia-500/25" aria-hidden="true" />
          <div
            className="ambient-orb -right-16 bottom-24 h-72 w-72 bg-cyan-400/25 [animation-delay:-7s]"
            aria-hidden="true"
          />
          <div className="mx-auto max-w-6xl px-5">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionHeading
                  eyebrow="Design gallery"
                  title="The most beautiful cards, one from every section"
                  sub="A hand-picked signature design for each card section. Every card is a real SVG generated by the same code that renders your README."
                />
                <Link href="/builder" className="btn-ghost group hidden shrink-0 sm:inline-flex">
                  Browse all {TOTAL_DESIGNS} designs
                  <ArrowIcon className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
              {GALLERY.map((item, index) => (
                <Reveal key={item.type} className={`h-full ${item.span}`} delay={index * 60}>
                  <TiltCard max={3.2} className="h-full rounded-3xl">
                    <figure
                      className={`bento-card ${item.tone} group flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-card shadow-soft`}
                    >
                      <div className="flex items-center gap-2 border-b border-ink/10 bg-paper/60 px-3.5 py-2.5">
                        <span className="flex items-center gap-1" aria-hidden="true">
                          {['#f87171', '#fbbf24', '#34d399'].map((colour) => (
                            <span
                              key={colour}
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: colour }}
                            />
                          ))}
                        </span>
                        <span className="ml-1.5 truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">
                          {SECTION_META[item.type].icon} {item.label}
                        </span>
                        <span className="ml-auto shrink-0 rounded-full border border-ink/10 bg-card px-2 py-0.5 text-[10px] font-medium text-ink/50">
                          {item.design}
                        </span>
                      </div>
                      <div
                        className={`gallery-media flex flex-1 items-center justify-center p-3 ${
                          item.type === 'banner' ? '' : 'h-52 sm:h-56'
                        }`}
                      >
                        <Img
                          svg={item.svg}
                          alt={`${item.label} card in the ${item.design} design`}
                          className={
                            item.type === 'banner'
                              ? 'gallery-art w-full rounded-xl ring-1 ring-ink/10 transition-transform duration-500 group-hover:scale-[1.01]'
                              : `gallery-art max-h-full max-w-full rounded-lg ring-1 ring-ink/10 transition-transform duration-500 group-hover:scale-[1.04] ${
                                  item.fillWidth ? 'w-full' : 'w-auto'
                                }`
                          }
                        />
                      </div>
                    </figure>
                  </TiltCard>
                </Reveal>
              ))}
            </div>

            <Reveal delay={120}>
              <p className="mt-8 text-center text-xs text-ink/45">
                Hover a card to explore · every section ships with 10 designs you can swap in the builder
              </p>
            </Reveal>
          </div>
        </section>

        {/* ---------------- Bento features ---------------- */}
        <section id="features" className="relative isolate scroll-mt-24 mx-auto max-w-6xl px-5 py-20">
          <div className="ambient-orb -left-24 top-24 h-64 w-64 bg-violet-500/20" aria-hidden="true" />
          <div
            className="ambient-orb -right-24 bottom-32 h-72 w-72 bg-cyan-400/20 [animation-delay:-7s]"
            aria-hidden="true"
          />
          <Reveal>
            <SectionHeading
              eyebrow="Features"
              title="Everything a profile README needs"
              sub="Pick what you want, style it your way, and ship Markdown that just works on GitHub — no extra CSS or JavaScript."
            />
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Live preview — the wide, tall tile */}
            <Reveal className="h-full sm:col-span-2 lg:row-span-2" delay={0}>
              <TiltCard max={4} className="h-full rounded-3xl">
                <article className="bento-card tone-indigo group flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-card p-5 shadow-soft sm:p-6">
                  <PreviewBento light={previewLight} dark={previewDark} />
                  <div className="mt-5">
                    <div className="flex items-center gap-2.5">
                      <span className="feature-icon">
                        <Icon name="eye" />
                      </span>
                      <h3 className="font-display text-lg font-semibold">Live preview</h3>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                      See desktop and mobile, light and dark GitHub, while the Markdown source updates in real time. Try
                      the palette switch above.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden="true">
                      {['Desktop', 'Mobile', 'GitHub light', 'GitHub dark'].map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full border border-ink/10 bg-paper px-2.5 py-1 text-[11px] font-medium text-ink/65"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              </TiltCard>
            </Reveal>

            {/* Import */}
            <Reveal className="h-full" delay={70}>
              <TiltCard className="h-full rounded-3xl">
                <article className="bento-card tone-cyan group flex h-full flex-col rounded-3xl border border-ink/10 bg-card p-5 shadow-soft">
                  <div
                    className="flex items-center gap-2 rounded-xl border border-ink/15 bg-paper px-3 py-2.5 shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  >
                    <span className="font-mono text-xs text-ink/40">github.com/</span>
                    <span className="font-mono text-sm font-semibold">octocat</span>
                    <span className="ml-auto grid h-7 w-7 place-items-center rounded-lg bg-ink text-sm font-bold text-paper">
                      →
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-2.5">
                    <span className="feature-icon">
                      <Icon name="import" />
                    </span>
                    <h3 className="font-display text-lg font-semibold">Import in one step</h3>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                    Paste a username or profile URL and Gitfolio.md pulls your public name, bio, repositories and top
                    languages.
                  </p>
                </article>
              </TiltCard>
            </Reveal>

            {/* Sections */}
            <Reveal className="h-full" delay={140}>
              <TiltCard className="h-full rounded-3xl">
                <article className="bento-card tone-fuchsia group flex h-full flex-col rounded-3xl border border-ink/10 bg-card p-5 shadow-soft">
                  <div className="flex flex-wrap gap-1.5" aria-hidden="true">
                    {SECTION_ORDER.slice(0, 10).map((type) => (
                      <span
                        key={type}
                        className="rounded-full border border-ink/10 bg-paper px-2 py-1 text-[11px] text-ink/70 transition-colors group-hover:border-accent/20"
                      >
                        {SECTION_META[type].icon} {SECTION_META[type].label}
                      </span>
                    ))}
                    <span className="rounded-full border border-dashed border-ink/20 px-2 py-1 text-[11px] text-ink/50">
                      +{SECTION_ORDER.length - 10} more
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-2.5">
                    <span className="feature-icon">
                      <Icon name="layers" />
                    </span>
                    <h3 className="font-display text-lg font-semibold">{SECTION_ORDER.length} README sections</h3>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                    Banner, intro, skills, stats, repo cards, activity, trophies, socials, experience and more — switch
                    each on or off.
                  </p>
                </article>
              </TiltCard>
            </Reveal>

            {/* Themes */}
            <Reveal className="h-full" delay={210}>
              <TiltCard className="h-full rounded-3xl">
                <article className="bento-card tone-amber group flex h-full flex-col rounded-3xl border border-ink/10 bg-card p-5 shadow-soft">
                  <div className="flex flex-wrap items-center gap-1.5" aria-hidden="true">
                    {PRESETS.map((preset) => (
                      <span
                        key={preset.id}
                        title={preset.name}
                        className="h-4 w-4 rounded-full ring-1 ring-ink/10 transition-transform duration-300 group-hover:scale-110"
                        style={{ backgroundColor: `#${preset.colors.accent}` }}
                      />
                    ))}
                  </div>
                  <div className="mt-2.5 flex gap-1.5" aria-hidden="true">
                    {['Sans', 'Serif', 'Mono'].map((font) => (
                      <span
                        key={font}
                        className="rounded-md border border-ink/10 bg-paper px-2 py-0.5 text-[11px] font-medium text-ink/65"
                      >
                        {font}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-2.5">
                    <span className="feature-icon">
                      <Icon name="palette" />
                    </span>
                    <h3 className="font-display text-lg font-semibold">Themes you control</h3>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                    {PRESETS.length} presets, gradient or solid backgrounds, custom colours, fonts, radius and borders —
                    per design, not per guess.
                  </p>
                </article>
              </TiltCard>
            </Reveal>

            {/* Repository cards */}
            <Reveal className="h-full" delay={280}>
              <TiltCard className="h-full rounded-3xl">
                <article className="bento-card tone-emerald group flex h-full flex-col rounded-3xl border border-ink/10 bg-card p-5 shadow-soft">
                  <div className="overflow-hidden rounded-xl border border-ink/10 bg-paper p-2" aria-hidden="true">
                    <Img
                      svg={repoCardSvg(repo, 'glow', T.tokyonight)}
                      alt=""
                      className="w-full rounded-lg transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex items-center gap-2.5">
                    <span className="feature-icon">
                      <Icon name="repo" />
                    </span>
                    <h3 className="font-display text-lg font-semibold">Repository cards</h3>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                    Turn any repository URL into a crisp card with stars, forks and language, styled to match your
                    profile.
                  </p>
                </article>
              </TiltCard>
            </Reveal>

            {/* Shareable designs */}
            <Reveal className="h-full" delay={350}>
              <TiltCard className="h-full rounded-3xl">
                <article className="bento-card tone-rose group flex h-full flex-col rounded-3xl border border-ink/10 bg-card p-5 shadow-soft">
                  <div
                    className="flex items-center gap-2 rounded-xl border border-ink/15 bg-paper px-3 py-2.5 font-mono text-xs text-ink/70"
                    aria-hidden="true"
                  >
                    <span className="truncate">gitfolio.md/s/Ab3xY9</span>
                    <svg
                      viewBox="0 0 24 24"
                      className="ml-auto h-4 w-4 shrink-0 fill-none stroke-ink/50 stroke-2 transition-colors group-hover:stroke-accent"
                    >
                      <rect x="9" y="9" width="12" height="12" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  </div>
                  <div className="mt-4 flex items-center gap-2.5">
                    <span className="feature-icon">
                      <Icon name="link" />
                    </span>
                    <h3 className="font-display text-lg font-semibold">Shareable designs</h3>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                    Send a link that reopens your exact sections, theme and content so others can remix it.
                  </p>
                </article>
              </TiltCard>
            </Reveal>
          </div>
        </section>

        {/* ---------------- How it works + CTA ---------------- */}
        <section id="how" className="relative scroll-mt-24 overflow-hidden border-y border-ink/10 bg-card/50">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl" />
            <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl" />
            <div className="absolute left-1/3 top-1/2 h-56 w-56 rounded-full bg-cyan-400/15 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-6xl px-5 py-24">
            <Reveal>
              <SectionHeading
                eyebrow="How it works"
                title="From username to README in four steps"
                sub="No accounts, no design tools, no copy-paste gymnastics."
              />
            </Reveal>

            <ol className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div
                className="step-line pointer-events-none absolute left-0 right-0 top-9 hidden h-px lg:block"
                aria-hidden="true"
              />
              {STEPS.map(([title, body], index) => (
                <li key={title} className="h-full">
                  <Reveal className="h-full" delay={index * 90}>
                    <TiltCard className="h-full rounded-3xl">
                      <div
                        className={`bento-card ${STEP_TONES[index]} group relative flex h-full flex-col rounded-3xl border border-ink/10 bg-card p-5 shadow-soft`}
                      >
                        <span className={`step-orb ${STEP_TONES[index]}`}>0{index + 1}</span>
                        <h3 className="mt-3 font-display text-xl font-semibold">{title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{body}</p>
                      </div>
                    </TiltCard>
                  </Reveal>
                </li>
              ))}
            </ol>

            <Reveal className="mt-16" delay={120}>
              <TiltCard max={2.4} glare={false} className="rounded-[2.5rem]">
                <div className="cta-panel rainbow-border rounded-[2.5rem] border border-ink/10 px-6 py-14 text-center shadow-soft sm:px-12">
                  <span className="cta-orb cta-orb-a" aria-hidden="true" />
                  <span className="cta-orb cta-orb-b" aria-hidden="true" />
                  <span className="cta-orb cta-orb-c" aria-hidden="true" />
                  <span className="cta-glow" aria-hidden="true" />
                  <div className="relative">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                      <span className="eyebrow-dot" aria-hidden="true" />
                      Ready when you are
                    </p>
                    <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                      Ready to craft <span className="text-aurora">yours</span>?
                    </h2>
                    <p className="mx-auto mt-3 max-w-xl text-ink/65">
                      Open the builder, import a username, and export a README you would be proud to publish — in
                      minutes.
                    </p>
                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                      <Link href="/builder" className="btn-accent btn-colorful group !px-5 !py-3 text-base">
                        Open the builder
                        <ArrowIcon className="transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                      <a href="#designs" className="btn-ghost !px-5 !py-3 text-base">
                        Browse designs
                      </a>
                    </div>
                    <div className="mt-6 flex items-center justify-center gap-1.5" aria-hidden="true">
                      {['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'].map((colour) => (
                        <span
                          key={colour}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: colour }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-ink/10 bg-card/50">
        <div className="footer-glow" aria-hidden="true" />
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.6fr_1fr]">
          <div>
            <Logo className="[&>svg]:h-9 [&>svg]:w-9" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/60">
              Gitfolio.md: build your developer identity with less effort and more creativity.
            </p>
            <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
              {['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'].map((colour) => (
                <span key={colour} className="h-2 w-2 rounded-full" style={{ backgroundColor: colour }} />
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link href="/builder" className="btn-primary">
                Open builder
              </Link>
              <span className="rounded-full border border-ink/10 bg-paper px-2.5 py-1 text-[11px] font-medium text-ink/55">
                Next.js · MIT
              </span>
            </div>
          </div>
          <nav aria-label="Explore">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/45">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#designs" className="text-ink/70 transition hover:text-ink">
                  Designs
                </a>
              </li>
              <li>
                <a href="#features" className="text-ink/70 transition hover:text-ink">
                  Features
                </a>
              </li>
              <li>
                <a href="#how" className="text-ink/70 transition hover:text-ink">
                  How it works
                </a>
              </li>
              <li>
                <Link href="/builder" className="text-ink/70 transition hover:text-ink">
                  Open builder
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-ink/10 py-5 text-center text-xs text-ink/50">
          MIT License · Not affiliated with GitHub
        </div>
      </footer>
    </div>
  );
}
