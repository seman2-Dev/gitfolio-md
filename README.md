# Gitfolio.md (Let's Contribute)

Gitfolio.md is a GitHub profile README builder. Import a public GitHub profile, select and style sections, then preview and export a polished `README.md`—without hand-writing Markdown or designing graphics.

The site includes a curated gallery and an interactive 3D hero. The builder provides a live GitHub-style preview and exports Markdown with generated SVG cards.

> Gitfolio.md is an independent project. It is not affiliated with, endorsed by, or sponsored by GitHub, Inc. GitHub and related marks are trademarks of GitHub, Inc.; other product and company names belong to their respective owners.

## Features

- Import a GitHub username or profile URL and use public profile, repository, and language data.
- Build a profile from 15 configurable sections, with 10 design templates per section (150 designs total).
- Reorder sections, edit profile content, and customize colors, gradients, fonts, borders, and corner radius.
- Preview desktop or mobile layouts with GitHub light or dark styling; inspect the generated Markdown.
- Copy or download the finished profile README.
- Save designs in the browser, or create shareable links when the app's share API is available.
- Generate SVG banners, repository cards, statistics, language charts, activity charts, trophies, social icons, and visitor counters.

## Getting started

### Requirements

- Node.js 18.17 or newer
- npm

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Visit `/builder` to start creating a profile.

### Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run build` | Create the production build |
| `npm run start` | Serve the production build |
| `npm run smoke` | Run backend and end-to-end smoke checks; build first |

## Design catalog

Every section has 10 templates. Choose templates in the builder's **Sections** tab.

| Section | Templates |
| --- | --- |
| Banner | Wave, Gradient, Minimal, Grid, Terminal, Aurora, Glass, Orbit, Split, Neon |
| Introduction | Plain, Details, Centered hero, Typing text, Profile card, Hero glow, Meta pills, Split card, Terminal, Info badges |
| About Me | Plain, Quote, Highlights, Centered, Collapsible, Tip alert, Card box, Highlights duo, Aside quote, Bio strip |
| Skills & Technologies | Bold badges, Flat badges, Square badges, Icon row, Tech stack table, Social badges, Grouped, Centered cloud, Grid table, Category list |
| GitHub Statistics | Classic, Compact, Rings, Bars, Glow, Stat cards, Hero number, Progress, Chips, Minimal lines |
| Programming Languages | Bars, Stacked, Donut, Pills, Tiles, Language cards, Orbit wheel, Gradient bar, Leaderboard, Split labels |
| Featured Repositories | Card, Compact, Minimal, Glow card, Featured, Project card, Showcase, Glass card, Accent stripe, Neo brutal |
| Contribution Activity | Squares, Dots, Weekly bars, Wave, Streaks, Calendar, Pulse, Columns, Year summary, Gradient heat |
| Trophies & Achievements | Classic, Flat, Shields, Medals, Strip, Trophy cards, Hex badges, Podium, Ranked rows, Plates |
| Social Media Links | Bold badges, Flat badges, Text links, Square badges, Blob icons, Social style, Glossy bubbles, Link list, Link table, Centered row |
| Education & Experience | Timeline, Table, Cards, Compact list, Collapsible, Grid cards, Quote blocks, Chips, Stacked lines, Emoji rows |
| Contact Information | List, Inline, Badges, Table, Centered, Contact cards, Social badges, CTA button, Grid, Hero line |
| Footer & Navigation | Back to top, Glow line, Wave, Quick links, Signature, Columns, Heart note, Minimal end, Link badges, Copyright |
| Visitor Counter | Badge, Card, Digits, Pill, Bar, Glass pill, Eye counter, Odometer, Gradient pill, Spark bars |
| Custom Section | Markdown, Callout, Centered, Collapsible, Boxed, Tip alert, Split columns, Quote box, Ruled banner, Spoiler |

## Configuration

The app runs without credentials. For optional server-side features, set environment variables in `.env.local`:

| Variable | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | Optional GitHub token. Increases API rate limits and enables real contribution activity data. |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint for persistent share links and visitor counts. |
| `UPSTASH_REDIS_REST_TOKEN` | Token for the Upstash Redis REST endpoint. |
| `DATA_DIR` | Directory for the local JSON-backed store when Upstash is not configured. Use persistent storage in production. |
| `GITHUB_API_URL` | Operator-controlled GitHub API base URL; primarily useful for tests with a mock API. |

Keep tokens private and out of source control. The `/api/health` endpoint reports whether optional services are configured, but never returns their credentials.

## API

Image routes accept a `template` query parameter where applicable. Theme options can be passed as query parameters (`theme`, `bg`, `bg2`, `text`, `muted`, `accent`, `gradient`, `font`, `radius`, and `border` for border width).

| Route | Purpose |
| --- | --- |
| `GET /api/banner` | Generate a profile banner SVG |
| `GET /api/card?repo=owner/repo` | Generate a repository card SVG |
| `GET /api/stats?user=username` | Generate a GitHub statistics SVG |
| `GET /api/languages?user=username` | Generate a top-languages SVG |
| `GET /api/activity?user=username` | Generate a contribution activity SVG |
| `GET /api/trophies?user=username` | Generate a trophies SVG |
| `GET /api/visitors?id=profile-id` | Generate a visitor counter SVG |
| `GET /api/typing?lines=one%7Ctwo` | Generate an animated typing SVG |
| `GET /api/social?p=github` | Generate a social platform icon SVG |
| `GET /api/divider?shape=wave` | Generate a decorative divider SVG |
| `GET /api/github/user/:login` | Fetch a GitHub profile and repositories |
| `GET /api/github/repo/:owner/:repo` | Fetch a GitHub repository |
| `POST /api/share` | Save a sanitized design and return a share ID |
| `GET /api/share/:id` | Load a shared design |
| `GET /api/health` | Report service status without exposing secrets |

The browser client tries the app's GitHub API routes first, then falls back to GitHub's public REST API if the backend is unavailable. Share links and visitor counts require the app API.

## How it works

- `app/` contains the landing page, builder, share viewer, and API routes.
- `components/BuilderClient.tsx` coordinates the editor panels and live preview.
- `lib/markdown.ts` generates the exported README Markdown.
- `lib/svg.ts`, `lib/svg-variants.ts`, `lib/svg-modern.ts`, and `lib/svg-core.ts` generate the SVG designs.
- The SVG generators are shared between the browser preview and API routes, keeping the design output consistent.
- `lib/config.ts` sanitizes imported or persisted configuration before use.

GitHub strips styles and CSS classes from profile README HTML. The builder therefore renders its rich designs as SVG images rather than relying on embedded styles.

## Security and operations

- User-provided configuration is validated and sanitized; dynamic SVG text is escaped.
- API responses include security headers, and SVG responses use a restrictive sandboxed Content Security Policy.
- GitHub requests use validated path segments and the configured API host; user input cannot choose an outbound request host.
- In-memory rate limits are 180 image requests, 60 GitHub data requests, and 20 share requests per IP per minute, per server instance.
- Without Upstash, the local JSON store uses `DATA_DIR` or the operating system's temporary directory. Temporary or ephemeral storage is not durable across restarts or serverless instances.
- Behind a proxy, configure it to set trusted client IP headers. The built-in rate limiter is per instance; use a shared limiter or WAF for strict limits across multiple instances.

Generated README content may link to external services such as GitHub, Shields.io, and skillicons.dev. Those services are not bundled with this project and are subject to their own availability and terms.

## Tests

Run the production build before the smoke suite:

```bash
npm run typecheck
npm run build
npm run smoke
```

The smoke suite starts a mock GitHub API and the production server, then checks API validation, SVG output, rate limits, caching, response headers, and share-link behavior. It uses ports `4545` and `4546`; make sure they are available. No real GitHub token or external service is required.

## License

This project is distributed under the MIT License. See [LICENSE.md](./LICENSE.md).
