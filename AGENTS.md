# AGENTS.md

Single-package Next.js 14 (App Router) app — a GitHub profile README builder. No monorepo/workspace config.
`README.md` is detailed and matches the code (architecture, API table, security model); consult it before guessing.

## Commands

- `npm run dev` — dev server on :3000
- `npm run typecheck` — `tsc --noEmit`; the only static check. There is **no lint/format/CI config** — don't hunt for `npm run lint`, eslint, or prettier.
- Verification order: `npm run typecheck && npm run build && npm run smoke`
- `npm run smoke` — the **only test**, and it **requires a fresh `npm run build` first**. It starts a mock GitHub API on :4545 plus a production `next start` on :4546 and runs ~47 e2e checks (every image design, XSS/escaping, validation, caching, rate limits, share round-trip). Fails if those ports are busy. No real GitHub access or services needed — it sets `GITHUB_API_URL` and a temp `DATA_DIR` itself.

## Layout / entrypoints

- `app/` — pages (`/`, `/builder`, `/s/[id]` share viewer) and backend routes at `app/api/**/route.ts`
- `components/BuilderClient.tsx` — orchestrates the four panels in `components/panels/` and the preview in `components/preview/`
- `lib/` — `lib/server/**` is server-only; the rest is shared isomorphic code. Path alias `@/*` → repo root (tsconfig)

## Hard-won facts

- **One SVG pipeline, used in three places.** Rich section designs are SVG (GitHub strips `<style>`/`class` from READMEs, so they must be images, never HTML/CSS). `lib/svg.ts` + `lib/svg-variants.ts` + `lib/svg-core.ts` are shared by the browser preview (`Preview.tsx` embeds them as data-URI `<img>`), the design thumbnails (`lib/thumbs.ts`), and the API image routes — previews and hosted images are byte-identical by construction.
- **Every section is implemented twice.** `sectionMarkdown` in `lib/markdown.ts` emits README markdown; the `switch (s.type)` in `components/preview/Preview.tsx` renders the live preview. Change both or preview and copied README diverge.
- **Section/design registry:** `SectionType` (`lib/types.ts`) and `SECTION_META` / `SECTION_ORDER` (`lib/defaults.ts`). `SECTION_META[type].templates` is the single source of truth for design ids — it drives the picker UI, defaults, and zod validation (`templateFor` in `lib/server/validate.ts`, which falls back to the first template for unknown ids).
- **Adding a section or design touches:** `lib/types.ts`, `lib/defaults.ts` (SECTION_META + SECTION_ORDER), `lib/markdown.ts`, `components/preview/Preview.tsx`, the generator in `lib/svg*.ts`, a new `app/api/<name>/route.ts`, **plus both hardcoded design lists in `scripts/smoke.mjs`** (the `designs` and `TEMPLATES` objects) and the README table. Only the smoke lists actually prove a new design renders.
- **Server boundary:** every file under `lib/server/` starts with `import 'server-only'` (env, github, cache, ratelimit, store, validate, http). Keep all `process.env` reads in `lib/server/env.ts` — a client import fails the build by design. Client data access goes through `lib/api.ts`, which tries `/api/...` first and falls back to calling api.github.com from the browser.
- **API route pattern:** routes are ~10 lines — `parseQuery(req, schema)` + `themeFromRequest` + `svgResponse(...)` wrapped in `imageRoute(bucket, ...)` (or `jsonRoute`) from `lib/server/http.ts`, which adds per-IP rate limiting, nosniff + sandboxed CSP headers, and maps thrown `HttpError`s to an SVG/JSON error card. New query validation belongs in `lib/server/validate.ts`.
- **Untrusted input** (share payloads, localStorage, query strings) must be rebuilt via `sanitizeConfig` / `sanitizeTheme` (`lib/config.ts`); all dynamic SVG/HTML text goes through `esc()` (`lib/svg-core.ts`). Colours are hex-validated and `owner/repo` URLs are rejected on purpose.

## Environment

- Copy `.env.example` — all values optional and server-only: `GITHUB_TOKEN` (5k req/h + real activity data), `UPSTASH_REDIS_REST_URL`/`TOKEN` (durable share links and visitor counts; otherwise a file store in `DATA_DIR`), `GITHUB_API_URL` (test mock override).

## Gotchas

- The directory is currently **not a git repository** — `git status`, diffs, and commits fail until `git init`.
- `components/AmimatedGitHubLogo.tsx` is misspelled ("Amimated"); search for the typo or you won't find it.
