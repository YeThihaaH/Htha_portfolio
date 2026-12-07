# Validation record

Verified locally on 2026-12-07 against the production Next.js build in Chrome on Windows. These measurements describe this local run; verify the deployed domain separately.

## Build and source checks

- `npm run build`: passed; all 16 content routes, generated metadata routes, custom 404, and the contact handler built successfully.
- `npm run lint`: passed without warnings.
- `npm run typecheck`: passed with strict TypeScript.
- `npm test`: 4 tests passed, covering sanitization, invalid/oversized input, rate-limit expiration/isolation, and bounded rate-limit storage.
- `npm run format:check`: passed.
- `npm audit`: 0 vulnerabilities, including development dependencies.
- Staged publishing files checked for secrets and private source details. The original Markdown, environment files, dependencies, build output, and test artifacts are ignored by Git.

## Lighthouse

Mobile Lighthouse defaults, production server, Chrome, cold page loads. The interactive Three.js scene is loaded through the visible **Explore in 3D** control; initial static artwork is available immediately, including without JavaScript.

| Route    | Performance | Accessibility | Best Practices | SEO |  LCP |  TBT | CLS |
| -------- | ----------: | ------------: | -------------: | --: | ---: | ---: | --: |
| Home     |          97 |           100 |            100 | 100 | 2.4s | 80ms |   0 |
| Projects |          98 |           100 |            100 | 100 | 2.4s | 60ms |   0 |
| Contact  |          98 |           100 |            100 | 100 | 2.3s | 90ms |   0 |

Reports are generated under `test-results/` by `npm run lighthouse`. This local helper uses the installed Windows Chrome path; adapt the path for other machines. Scores were measured on these three representative routes, not every project-detail URL. The browser verification below covers all content routes.

## Browser and accessibility

Final run: **40 checks passed, 0 automated WCAG violations, 0 browser runtime errors**. All nine interaction/endpoint verification groups passed.

`npm run test:browser` checks every content route in both themes, plus four representative routes at mobile width, for 40 automated accessibility checks total. It also checks responsive overflow at 1440px and 390px, theme persistence, all filter counts, mobile menu Escape behavior, visible form errors/focus, one on-demand canvas, pause control, reduced motion, unavailable WebGL, 404 status, sitemap, robots, favicon, Open Graph image, and production security headers.

The API checks cover foreign-origin rejection (403), unsupported content type (415), invalid fields and malformed JSON (400), bounded body size (413), honeypot response (200), unconfigured delivery (503), and rate limiting with Retry-After (429). Run this script against a fresh local server with Resend unconfigured; it deliberately consumes the local rate-limit bucket.

Automated accessibility tools do not establish complete WCAG conformance. Desktop/mobile screenshots in both themes were visually inspected. Keyboard/mobile-menu interaction and form focus were exercised separately.

## Remaining owner setup

Real mail delivery has not been tested because Resend credentials and a verified sending domain were not supplied. Configure `.env.local` or hosting environment variables, then verify inbox delivery and Reply-To. A real domain, project repository links, resume PDF, and genuine writeups remain owner-supplied items. The placeholder writeup is marked and excluded from indexing and the sitemap.

## SEO and icon update — 2026-12-08

- Production build, ESLint, strict TypeScript, formatting, and all 4 existing unit tests passed after the metadata update. Dependency installation audit still reports 0 vulnerabilities.
- `npm run test:seo` passed against the production server for all 16 content routes: unique titles below 60 characters, unique descriptions below 160 characters, canonical URLs, Open Graph/Twitter tags, viewport, both media-specific theme colors, icon links, and manifest link.
- Person JSON-LD on Home/About includes the student job title, GitHub, both email addresses, and UIT relationship qualified as current enrollment; no telephone or street-address properties. BreadcrumbList validated on the project index and all 9 project-detail routes.
- Writeup article type/tags verified; the placeholder has no publication timestamp and remains noindexed. Unknown pages return HTTP 404, noindex, and no canonical URL.
- HTTP asset responses and binary dimensions verified: 32×32 ICO, both 180×180 Apple icon URLs, 192×192/512×512 app icons, and the 1200×630 OG PNG. SVG screenshots confirmed the exact dark/light background palettes. HT artwork and the name/headline-only OG preview were visually inspected.
- Robots allows all crawlers and links the sitemap. Sitemap includes every indexable content route and omits the placeholder and 404.
- Generated results: `test-results/seo-verification.json`, OG PNG preview, and SVG theme previews (ignored by Git). Production-domain Rich Results/social debugger checks remain on the README publishing checklist; no live external validation is claimed.

## Deployed social-preview URL fix — 2026-12-08

The live site was reachable, but its raw HTML advertised `http://localhost:3000` for canonical, Open Graph URL/image, Twitter image, sitemap URLs, and the robots sitemap link. Telegram/Facebook user agents received the same incorrect URLs. The public `/opengraph-image` endpoint itself returned HTTP 200 and PNG data, so the advertised image origin was the observed failure.

Public-origin resolution now uses explicit `NEXT_PUBLIC_SITE_URL`, Vercel's production hostname, or this portfolio’s verified Vercel domain on Vercel. Local development retains localhost. Invalid localhost/insecure/example origins are rejected on Vercel instead of being silently published.

Nine unit tests pass, including Vercel-without-configuration, custom-domain precedence, and invalid-origin regression cases. Production build with `VERCEL=1` and no explicit site URL passed. All 16 SEO route checks passed against that build with the public origin expected; raw Telegram, Facebook, and Twitter crawler requests were also checked for URLs present in the initial HTML head. Lint, strict TypeScript, and formatting passed.

## SEO completeness and staging policy — 2026-12-08

- Existing framework, page copy, layout, styles, components, and visual assets retained. Canonical and social URLs are now explicit absolute URLs in the Metadata API.
- Removed writeup meta-keywords, the repeated favicon declaration, and the repeated custom 404 robots declaration. Article topics remain in Open Graph article tags.
- Metadata is blocked into the initial HTML head for all user agents with `htmlLimitedBots: /.*/`. The SEO suite parses the original response with an inert DOM parser and checks for metadata incorrectly appearing in the body; it no longer relies only on hydrated DOM state.
- Separate Vercel preview and production builds passed. Each was served and checked across all 16 content routes (32 page checks total), including title/description uniqueness and lengths, canonical/social tags, image alt text, duplicate tags/icons, JSON-LD, icons and image dimensions, manifest, and crawler responses.
- Preview: every content page has noindex/nofollow metadata and an X-Robots-Tag response header; the sitemap has no entries and robots.txt advertises no sitemap. Production: ordinary pages have index/follow, no noindex response header, and the full indexable sitemap. The placeholder remains noindexed in production. Unknown root, project, and writeup routes return 404 with one noindex tag and no canonical.
- All 13 unit tests pass, including production-vs-preview/custom/staging policy cases and configuration typo detection. ESLint, strict TypeScript, formatting, and diff checks passed.
- Remaining owner-supplied information is marked `[TODO: ...]` in `SEO-TODO.md`; no profile, publication date, or achievement was invented. Staging and production results are under ignored `test-results/seo-staging-verification.json` and `test-results/seo-verification.json`.
