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
