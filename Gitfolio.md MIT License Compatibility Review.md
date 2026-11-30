# Gitfolio.md MIT License Compatibility Review

Nov 6, 2026 ·

No blocker to MIT-licensing the source, but three things need fixing first: there is no LICENSE file, the footer does not carry the affiliation statement you quoted, and the provenance of three brand icons cannot be confirmed. This is a technical audit, not legal advice.

## Findings

| # | Finding | Severity | Fix |
| --- | --- | --- | --- |
| 1 | No LICENSE file. package.json, README and landing page say MIT, but no copyright holder or year exists and no licence text ships with copies. | High | Add a LICENSE file with holder and year. |
| 2 | Footer in app/page.tsx says only "MIT License". "Not affiliated with GitHub" appears nowhere in the code. The product uses the GitHub API and logo. | High | Add an affiliation disclaimer to the footer and README. |
| 3 | Brand icons: of 14 glyphs in lib/brand-paths.ts, 10 are byte-identical to simple-icons 16.36.0 (CC0). X differs from the current release. LinkedIn and CodePen are absent from it, so the "from simple-icons, CC0" comment is unverified for them. CC0 does not grant trademark rights. | Medium | Re-source from the current release or use generic icons; check brand guidelines. |
| 4 | Reference designs: the repo-card, social and typing designs were modelled on your my.md/MY.md and screenshots. The SVG code was written from scratch and no copied code was found, but the authorship of your references is unknown. | Medium | Confirm you own or may reuse them. |
| 5 | Generated Markdown links to skillicons.dev and img.shields.io. Nothing is bundled, so no licence conflict, but output depends on their availability and terms (not reviewed). | Low | Document the dependency. |
| 6 | Dependencies show no GPL, AGPL or LGPL (details below). | Low | Add a third-party notices file. |

## Dependencies

The lockfile declares 143 packages: MIT (125), ISC (8), Apache-2.0 (6), BSD-3-Clause (1), 0BSD (1), CC-BY-4.0 (1) and 2 with no licence field. This is what the lockfile declares, not a scan of package source.

- **busboy, streamsearch:** no licence field, but both ship an MIT LICENSE file.
- **caniuse-lite (CC-BY-4.0):** build-time browser data pulled in by Next and PostCSS. Attribution matters only if you redistribute it; you do not ship node\_modules.
- **typescript, @swc/helpers (Apache-2.0):** @swc/helpers is a Next runtime dependency and may be bundled into built output, which carries an Apache notice obligation. It does not conflict with MIT for your own code.
- **tsx:** listed in package.json but not in the lockfile I read; run npm install and re-check.

## Next steps

1. Confirm the copyright holder name and year, then add a LICENSE file.
2. Add the affiliation disclaimer to the footer and README. Suggested wording: "Gitfolio.md is an independent project, not affiliated with, endorsed by, or sponsored by GitHub, Inc. GitHub and other logos are trademarks of their respective owners." Keep "MIT License" beside it.
3. Re-source the LinkedIn, CodePen and X glyphs from the current simple-icons release, or replace them with generic icons, and correct the comment in brand-paths.ts to name the version used.
4. Check brand guidelines for the logos shown (GitHub's in particular) and whether the name "Gitfolio.md" conflicts with an existing trademark.
5. Confirm you own or may reuse the designs in my.md/MY.md and the screenshots.
6. Add THIRD\_PARTY\_NOTICES.md covering simple-icons, Apache-2.0 and CC-BY entries, generated with a licence tool such as license-checker over the final install.
7. If this is commercial, have a lawyer review before release.

## Scope and limits

I reviewed the source tree (61 .ts, 14 .tsx, plus config, scripts and two Markdown files), found no images or fonts, searched for copyright and licence notices, and read the lockfile. I compared the brand glyphs with simple-icons 16.36.0. No project files were modified. I did not review the terms of skillicons.dev, shields.io or any brand owner, so this is not a statement of full legal compliance.
