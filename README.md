# Gitfolio.md

An all-in-one GitHub profile & README builder. Import a GitHub username, choose sections, customise themes, preview live, then copy or download a ready-to-use `README.md`.

**Status:** frontend and backend complete (Next.js API routes in the same project).

## Getting started

```bash
npm install
npm run dev
# open http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run typecheck`.

## What's in the frontend

- `/` landing page with real generated sample cards
- `/builder` editor with four tabs (Profile, Sections, Theme, Content), live preview (desktop/mobile, GitHub light/dark), and Markdown view (full README or per section)
- 15 sections, each with multiple designs; drag or arrow-button reordering
- 8 theme presets plus custom colours, gradient/solid, font, radius, border
- Import from GitHub (username or URL), featured repos from `owner/repo` or URL
- Copy Markdown, download `README.md`, shareable links (design stored in the URL fragment)
- Designs autosave to `localStorage`

## Designs: 10 per section

Every section ships with ten designs, shown as live thumbnails in the Sections tab.

| Section | Designs |
| --- | --- |
| Banner | wave, gradient, minimal, grid, terminal, aurora, glass, orbit, split, neon |
| Introduction | plain, list, hello, typing, card, hero, meta, split, terminal, badges |
| About | plain, quote, facts, centered, details, tip, card, duo, aside, strip |
| Skills | badges, flat, square, icons, stack, social, grouped, centered, grid, list |
| Statistics | classic, compact, rings, bars, glass, cards, hero, progress, chips, minimal |
| Languages | bars, stacked, donut, pills, tiles, cards, orbit, gradient, leaderboard, split |
| Repositories | card, compact, minimal, glow, featured, project, showcase, glass, stripe, brutal |
| Activity | heatmap, dots, bars, wave, streak, calendar, pulse, columns, year, gradient |
| Trophies | classic, flat, shield, medal, strip, cards, hex, podium, rows, plates |
| Social | badges, flat, text, square, icons, social, gloss, list, table, centered |
| Experience | timeline, table, cards, compact, details, grid, quote, chips, stacked, rows |
| Contact | list, inline, badges, table, centered, cards, social, cta, grid, hero |
| Visitors | badge, card, digits, pill, bar, glass, eye, counter, gradient, spark |
| Custom | markdown, callout, centered, details, boxed, tip, split, quote, banner, spoiler |
| Footer & Navigation | top, line, wave, nav, signature, columns, heart, end, badges, copyright |

GitHub strips `<style>` blocks and `class` attributes from READMEs, so rich card designs are drawn as SVG images
(identical in the preview and on GitHub) rather than HTML + CSS. Brand logos in the social bubbles are baked-in
simple-icons paths (CC0); logos remain trademarks of their owners.

## Architecture notes

- `lib/svg.ts`, `lib/svg-variants.ts` and `lib/svg-modern.ts` hold pure SVG generators. The builder preview and the backend image endpoints share them, so previews and hosted images match exactly.
- `lib/api.ts` tries `/api/...` first and falls back to the public GitHub API directly from the browser if the backend is unavailable or rate-limited.
- `lib/markdown.ts` generates image URLs of the form `${baseUrl}/api/{banner|card|stats|languages|activity|trophies|visitors}?...&theme=...`. Set the base URL in the Content tab.
- Untrusted input (share links, localStorage) is rebuilt through `lib/config.ts`; colours are hex-validated and all SVG text is escaped.

## Backend API

| Endpoint | Purpose |
| --- | --- |
| `GET /api/banner?title&subtitle&template` | Banner SVG |
| `GET /api/card?repo=owner/repo&template` | Repository card SVG |
| `GET /api/stats?user&template` | Stats SVG with rank ring |
| `GET /api/languages?user&template` | Top-languages SVG |
| `GET /api/activity?user&template` | Contribution heatmap SVG (real data with `GITHUB_TOKEN`, otherwise a clearly labelled sample) |
| `GET /api/trophies?user&template` | Trophies SVG |
| `GET /api/typing?lines=a\|b\|c&size` | Animated typing-text SVG (SMIL, plays inside GitHub `<img>`) |
| `GET /api/social?p=github` | Glossy brand-logo bubble for a social link |
| `GET /api/divider?shape=line\|wave\|dots` | Decorative divider SVG |
| `GET /api/visitors?id&template` | Visitor counter SVG (one count per IP per 30 min, never cached) |
| `GET /api/github/user/:login` | Cached profile + repos JSON |
| `GET /api/github/repo/:owner/:repo` | Cached repository JSON |
| `POST /api/share` · `GET /api/share/:id` | Save / load a design (content-addressed short links) |
| `GET /api/health` | Status (reports whether a token / persistent store is configured, never their values) |

All image endpoints also accept the theme query: `theme`, `bg`, `bg2`, `text`, `muted`, `accent`, `border`, `gradient`, `font`, `radius`, `border`.

### Security model

- Every input is validated (zod + the shared validators); unknown templates fall back to defaults, colours must be hex, usernames and repos must match GitHub's rules, and `owner/repo` URLs are rejected.
- Outbound requests only go to the configured GitHub API host, with path segments built from validated, URL-encoded values and redirects disabled (no SSRF).
- All dynamic SVG text is escaped; responses carry `nosniff` and a sandboxed CSP so they can never run script.
- Share payloads are size-capped while streaming, rebuilt through `sanitizeConfig` (unsafe URLs and bad colours dropped, unknown keys discarded) and stored with a 1-year TTL.
- Rate limits per IP: 180/min images, 60/min JSON, 20/min share. Upstream calls are cached (10 min users/repos, 1 h activity), deduplicated while in flight, and unknown users are negatively cached; a GitHub rate-limit response pauses upstream calls for 30 s.
- The GitHub token lives only in server code (`server-only` import fails the build if a client component touches it).

### Deployment notes

- Set `GITHUB_TOKEN` for 5,000 requests/hour and real activity graphs.
- Set `UPSTASH_REDIS_REST_URL`/`TOKEN` on Vercel or any serverless host so share links and visitor counts survive restarts. Without it, a JSON file store is used (`DATA_DIR`), which needs a persistent volume.
- The in-memory rate limiter and caches are per instance. Behind multiple instances, add a shared limiter or WAF rule in front for strict global limits. The client IP comes from `x-forwarded-for`, so only deploy behind a proxy you trust to set it.
- GitHub's image proxy (camo) fetches images from a small set of IPs, so visitor counts dedupe more aggressively there; this is a known limit of any README counter.

### Tests

`npm run build && npm run smoke` starts a mock GitHub API plus the production server and runs 47 end-to-end checks (including every image template) (validation, escaping/XSS, caching, rate limiting, share round-trip, counters, headers).

## License

MIT
