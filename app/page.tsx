import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';
import { PageThemeToggle } from '@/components/PageTheme';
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
  dracula: th('dracula'),
  midnight: th('midnight'),
  ghLight: th('github-light'),
  paper: th('paper'),
  paperSerif: th('paper', { font: 'serif', radius: 16 }),
  mint: th('mint'),
  lavender: th('lavender'),
  sky: th('sky'),
  sunrise: th('sunrise'),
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
  { title: 'Mona Octocat', subtitle: 'Full-stack developer · Open-source enthusiast', template: 'wave' },
  T.tokyonight,
);
const heroRepo = repoCardSvg(repo, 'card', T.dracula);
const heroStats = statsSvg(stats, 'classic', T.midnight);

const MARQUEE_TOP = [
  { svg: bannerSvg({ title: 'Mona Octocat', subtitle: 'Full-stack developer', template: 'gradient' }, T.tokyonight), alt: 'Gradient profile banner' },
  { svg: repoCardSvg(repo, 'glow', T.dracula), alt: 'Glow repository card' },
  { svg: statsSvg(stats, 'rings', T.ghLight), alt: 'Ring-style statistics card' },
  { svg: languagesSvg(user.languages, 'donut', T.lavender), alt: 'Donut top-languages card' },
  { svg: trophiesSvg(stats, 'strip', T.mint), alt: 'Trophy strip card' },
  { svg: activitySvg(sampleActivity('octocat'), 'heatmap', T.paper), alt: 'Contribution heatmap card' },
];

const MARQUEE_BOTTOM = [
  { svg: languagesSvg(user.languages, 'bars', T.paperSerif), alt: 'Bar top-languages card' },
  { svg: repoCardSvg(repo, 'compact', T.midnight), alt: 'Compact repository card' },
  { svg: statsSvg(stats, 'glass', T.sky), alt: 'Glass statistics card' },
  { svg: activitySvg(sampleActivity('octocat'), 'bars', T.tokyonight), alt: 'Bar activity card' },
  { svg: trophiesSvg(stats, 'classic', T.sunrise), alt: 'Classic trophies card' },
  { svg: repoCardSvg(repo, 'featured', T.lavender), alt: 'Featured repository card' },
];

const STEPS: [string, string][] = [
  ['Import', 'Enter your GitHub username or any profile URL.'],
  ['Choose', 'Pick the sections you want and a design for each.'],
  ['Customise', 'Tune colours, text and layout with a live preview.'],
  ['Publish', 'Copy the Markdown or download README.md.'],
];

const STATS = [
  { value: String(SECTION_ORDER.length), label: 'Sections' },
  { value: String(Object.values(SECTION_META).reduce((total, section) => total + section.templates.length, 0)), label: 'Designs' },
  { value: String(PRESETS.length), label: 'Themes' },
  { value: 'MIT', label: 'License' },
];

function Img({ svg, alt, className = '' }: { svg: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={svgDataUri(svg)} alt={alt} className={className} loading="lazy" />;
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{children}</p>;
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="max-w-2xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {sub ? <p className="mt-3 text-base leading-relaxed text-ink/65">{sub}</p> : null}
    </div>
  );
}

function MarqueeRow({ items, reverse = false }: { items: typeof MARQUEE_TOP; reverse?: boolean }) {
  return (
    <div
      className={`flex w-max hover:[animation-play-state:paused] ${reverse ? 'animate-marquee-rev' : 'animate-marquee'}`}
    >
      {[0, 1].map((copy) => (
        <div key={copy} className="flex shrink-0 gap-4 pr-4" aria-hidden={copy === 1 || undefined}>
          {items.map((it, i) => (
            <div key={i} className="h-36 shrink-0 rounded-xl border border-ink/10 bg-card p-1.5 shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={svgDataUri(it.svg)}
                alt={copy === 0 ? it.alt : ''}
                className="h-full w-auto rounded-lg"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/" aria-label="Gitfolio.md home" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
            <Logo className="[&>svg]:h-9 [&>svg]:w-9" />
          </Link>
          <nav className="flex items-center gap-1 text-sm" aria-label="Main">
            <a href="#designs" className="hidden rounded-lg px-3 py-2 text-ink/70 transition hover:text-ink sm:block">
              Designs
            </a>
            <a href="#features" className="hidden rounded-lg px-3 py-2 text-ink/70 transition hover:text-ink sm:block">
              Features
            </a>
            <a href="#how" className="hidden rounded-lg px-3 py-2 text-ink/70 transition hover:text-ink sm:block">
              How it works
            </a>
            <span className="mx-1 hidden h-5 w-px bg-ink/10 sm:block" aria-hidden="true" />
            <PageThemeToggle />
            <Link href="/builder" className="btn-accent ml-1">
              Open builder
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* ---------------- Hero ---------------- */}
        <section className="relative overflow-hidden">
          <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-40 right-[-8%] h-[30rem] w-[30rem] rounded-full bg-accent/20 blur-3xl" />
            <div className="absolute top-56 left-[-12%] h-[24rem] w-[24rem] rounded-full bg-accent-soft/70 blur-3xl" />
          </div>

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
            <div>
              <p className="inline-flex items-center gap-2.5 rounded-full border border-ink/15 bg-card/80 px-3.5 py-1.5 text-xs font-medium text-ink/70 backdrop-blur">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                Free · no sign-up · MIT licensed
              </p>

              <h1 className="mt-6 font-display text-[2.75rem] font-semibold leading-[1.04] tracking-tight text-balance sm:text-6xl lg:text-[4.25rem]">
                Your GitHub profile,{' '}
                <span className="bg-gradient-to-r from-accent to-accent-dark bg-clip-text text-transparent">crafted</span>,
                not hand-coded.
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70 text-balance">
                Gitfolio.md turns a username into a polished profile README — banners, repository cards, stats and social
                links — without wrestling with Markdown or design tools.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/builder" className="btn-accent !px-5 !py-3 text-base">
                  Start building
                </Link>
                <a href="#designs" className="btn-ghost !px-5 !py-3 text-base">
                  See the designs
                </a>
              </div>
              <p className="mt-4 text-sm text-ink/55">Live preview · copy Markdown · download README.md</p>
            </div>

            {/* Floating card stack */}
            <div className="hero-card-scene relative mx-auto w-full max-w-xl lg:max-w-none">
              <div className="absolute -inset-8 -z-10 rounded-[2.5rem] bg-gradient-to-br from-accent/25 via-accent-soft/60 to-transparent blur-2xl" aria-hidden="true" />

              <div className="hero-card-depth">
                <div className="hero-card-back rotate-[-1.5deg] transition-transform duration-300 hover:rotate-0">
                  <div className="animate-floaty rounded-2xl border border-ink/10 bg-card p-2 shadow-soft" style={{ animationDelay: '0.4s' }}>
                    <Img svg={heroBanner} alt="Sample profile banner in the Tokyo Night theme" className="w-full rounded-xl" />
                  </div>
                </div>

                <div className="hero-card-front relative z-10 -mt-10 grid grid-cols-2 gap-4 px-4 sm:px-8">
                  <div className="rotate-[-1deg] transition-transform duration-300 hover:rotate-0">
                    <div className="animate-floaty rounded-2xl border border-ink/10 bg-card p-2 shadow-soft" style={{ animationDelay: '1.2s' }}>
                      <Img svg={heroRepo} alt="Sample repository card in the Dracula theme" className="w-full rounded-xl" />
                    </div>
                  </div>
                  <div className="rotate-[1.25deg] transition-transform duration-300 hover:rotate-0">
                    <div className="animate-floaty rounded-2xl border border-ink/10 bg-card p-2 shadow-soft" style={{ animationDelay: '2s' }}>
                      <Img svg={heroStats} alt="Sample statistics card in the Midnight theme" className="w-full rounded-xl" />
                    </div>
                  </div>
                </div>

                <div className="absolute -bottom-5 left-2 flex items-center gap-2 rounded-full border border-ink/10 bg-card/85 px-3.5 py-1.5 text-xs font-medium shadow-soft backdrop-blur [transform:translateZ(36px)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {SECTION_META[SECTION_ORDER[0]].templates.length} designs per section
                </div>
              </div>
            </div>
          </div>

          {/* Stats strip */}
          <div className="relative mx-auto max-w-4xl px-5 pb-14">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 shadow-soft sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="flex flex-col-reverse bg-card px-4 py-5 text-center">
                  <dt className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/50">{s.label}</dt>
                  <dd className="font-display text-3xl font-semibold tracking-tight">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------------- Designs marquee ---------------- */}
        <section id="designs" className="scroll-mt-24 border-y border-ink/10 bg-card/60 py-16">
          <div className="mx-auto max-w-6xl px-5">
            <SectionHeading
              eyebrow="Designs"
              title="What you see is what GitHub shows"
              sub="Every card is generated by the same SVG code that renders your README — preview and published output are identical by design."
            />
          </div>
          <div className="relative mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
            <div className="space-y-4">
              <MarqueeRow items={MARQUEE_TOP} />
              <MarqueeRow items={MARQUEE_BOTTOM} reverse />
            </div>
          </div>
        </section>

        {/* ---------------- Bento features ---------------- */}
        <section id="features" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-20">
          <SectionHeading
            eyebrow="Features"
            title="Everything a profile README needs"
            sub="Pick what you want, style it your way, and ship Markdown that just works on GitHub — no extra CSS or JavaScript."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Live preview — the wide, tall tile */}
            <article className="flex flex-col rounded-2xl border border-ink/10 bg-card p-5 shadow-soft transition duration-300 hover:-translate-y-1 sm:col-span-2 lg:row-span-2">
              <div className="flex-1 overflow-hidden rounded-xl border border-ink/10 bg-paper">
                <div className="flex items-center gap-1.5 border-b border-ink/10 bg-card px-3 py-2" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  <span className="ml-2 truncate rounded-md bg-ink/5 px-2 py-0.5 font-mono text-[10px] text-ink/50">
                    github.com/mona
                  </span>
                </div>
                <div className="space-y-2.5 p-3">
                  <Img
                    svg={bannerSvg({ title: 'Mona Octocat', subtitle: 'Full-stack developer', template: 'wave' }, T.ghLight)}
                    alt="Live preview of a banner in the GitHub Light theme"
                    className="w-full rounded-lg"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <Img svg={statsSvg(stats, 'classic', T.ghLight)} alt="Live preview of a statistics card" className="w-full rounded-lg" />
                    <Img svg={languagesSvg(user.languages, 'bars', T.ghLight)} alt="Live preview of a languages card" className="w-full rounded-lg" />
                  </div>
                </div>
              </div>
              <div className="mt-5">
                <h3 className="font-display text-lg font-semibold">Live preview</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                  See desktop and mobile, light and dark GitHub, while the Markdown source updates in real time.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden="true">
                  {['Desktop', 'Mobile', 'GitHub light', 'GitHub dark'].map((c) => (
                    <span key={c} className="rounded-full border border-ink/10 bg-paper px-2.5 py-1 text-[11px] font-medium text-ink/65">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            {/* Import */}
            <article className="flex flex-col rounded-2xl border border-ink/10 bg-card p-5 shadow-soft transition duration-300 hover:-translate-y-1">
              <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-paper px-3 py-2.5 shadow-sm" aria-hidden="true">
                <span className="font-mono text-xs text-ink/40">github.com/</span>
                <span className="font-mono text-sm font-semibold">octocat</span>
                <span className="ml-auto grid h-7 w-7 place-items-center rounded-lg bg-ink text-sm font-bold text-paper">→</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">Import in one step</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                Paste a username or profile URL and Gitfolio.md pulls your public name, bio, repositories and top languages.
              </p>
            </article>

            {/* Sections */}
            <article className="flex flex-col rounded-2xl border border-ink/10 bg-card p-5 shadow-soft transition duration-300 hover:-translate-y-1">
              <div className="flex flex-wrap gap-1.5" aria-hidden="true">
                {SECTION_ORDER.slice(0, 10).map((t) => (
                  <span key={t} className="rounded-full border border-ink/10 bg-paper px-2 py-1 text-[11px] text-ink/70">
                    {SECTION_META[t].icon} {SECTION_META[t].label}
                  </span>
                ))}
                <span className="rounded-full border border-dashed border-ink/20 px-2 py-1 text-[11px] text-ink/50">
                  +{SECTION_ORDER.length - 10} more
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">{SECTION_ORDER.length} README sections</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                Banner, intro, skills, stats, repo cards, activity, trophies, socials, experience and more — switch each on or
                off.
              </p>
            </article>

            {/* Themes */}
            <article className="flex flex-col rounded-2xl border border-ink/10 bg-card p-5 shadow-soft transition duration-300 hover:-translate-y-1">
              <div className="flex flex-wrap items-center gap-1.5" aria-hidden="true">
                {PRESETS.map((p) => (
                  <span
                    key={p.id}
                    title={p.name}
                    className="h-4 w-4 rounded-full ring-1 ring-ink/10"
                    style={{ backgroundColor: `#${p.colors.accent}` }}
                  />
                ))}
              </div>
              <div className="mt-2.5 flex gap-1.5" aria-hidden="true">
                {['Sans', 'Serif', 'Mono'].map((f) => (
                  <span key={f} className="rounded-md border border-ink/10 bg-paper px-2 py-0.5 text-[11px] font-medium text-ink/65">
                    {f}
                  </span>
                ))}
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">Themes you control</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                {PRESETS.length} presets, gradient or solid backgrounds, custom colours, fonts, radius and borders — per design,
                not per guess.
              </p>
            </article>

            {/* Repository cards */}
            <article className="flex flex-col rounded-2xl border border-ink/10 bg-card p-5 shadow-soft transition duration-300 hover:-translate-y-1">
              <div className="overflow-hidden rounded-xl border border-ink/10 bg-paper p-2" aria-hidden="true">
                <Img svg={repoCardSvg(repo, 'glow', T.tokyonight)} alt="" className="w-full rounded-lg" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">Repository cards</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                Turn any repository URL into a crisp card with stars, forks and language, styled to match your profile.
              </p>
            </article>

            {/* Shareable designs */}
            <article className="flex flex-col rounded-2xl border border-ink/10 bg-card p-5 shadow-soft transition duration-300 hover:-translate-y-1">
              <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-paper px-3 py-2.5 font-mono text-xs text-ink/70" aria-hidden="true">
                <span className="truncate">gitfolio.md/s/Ab3xY9</span>
                <svg viewBox="0 0 24 24" className="ml-auto h-4 w-4 shrink-0 fill-none stroke-ink/50 stroke-2" aria-hidden="true">
                  <rect x="9" y="9" width="12" height="12" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">Shareable designs</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                Send a link that reopens your exact sections, theme and content so others can remix it.
              </p>
            </article>
          </div>
        </section>

        {/* ---------------- How it works + CTA ---------------- */}
        <section id="how" className="relative scroll-mt-24 overflow-hidden border-y border-ink/10 bg-card/60">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
            <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-[#a78bfa]/15 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-6xl px-5 py-24">
            <SectionHeading
              eyebrow="How it works"
              title="From username to README in four steps"
              sub="No accounts, no design tools, no copy-paste gymnastics."
            />

            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(([title, body], i) => (
                <li
                  key={title}
                  className="rounded-2xl border border-ink/10 bg-card p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-accent/40"
                >
                  <span className="font-mono text-sm font-semibold text-accent">0{i + 1}</span>
                  <h3 className="mt-2 font-display text-xl font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-16 rounded-3xl border border-ink/10 bg-card px-6 py-10 text-center shadow-soft">
              <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Ready to craft yours?</h2>
              <p className="mx-auto mt-3 max-w-xl text-ink/65">
                Open the builder, import a username, and export a README you would be proud to publish — in minutes.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/builder" className="btn-accent !px-5 !py-3 text-base">
                  Open the builder
                </Link>
                <a href="#designs" className="btn-ghost !px-5 !py-3 text-base">
                  Browse designs
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/10 bg-card/60">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.6fr_1fr]">
          <div>
            <Logo className="[&>svg]:h-9 [&>svg]:w-9" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/60">
              Gitfolio.md: build your developer identity with less effort and more creativity.
            </p>
            <Link href="/builder" className="btn-primary mt-5">
              Open builder
            </Link>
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
