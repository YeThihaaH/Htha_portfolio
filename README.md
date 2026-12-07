# Han Thar Htet Aung — portfolio

A multi-page, monochrome cybersecurity portfolio built with Next.js 16.5.1 App Router, React, strict TypeScript, Tailwind CSS 4, React Three Fiber/drei, MDX, Zod, and Resend. The supplied portfolio Markdown is the sole factual content source. See [CONTENT.md](CONTENT.md) for the extraction record.

## Run locally

Requires Node.js 22.18+ and npm (Node 24 LTS recommended, including native TypeScript loading for the shared build configuration).

```sh
npm ci
cp .env.example .env.local
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env.local`. Open http://localhost:3000. Mail delivery requires a real Resend key, a verified sending domain in `CONTACT_FROM`, and `CONTACT_TO`. Without them, the form returns a helpful 503 response and direct email remains available. No message is claimed delivered until Resend accepts it. Provider acceptance does not guarantee inbox delivery.

```sh
npm run build
npm start
npm run lint
npm run typecheck
npm test
npm run format:check
npm audit
```

Webpack is explicit so the official SWC WebAssembly compiler can work on Windows machines that block native addons. `scripts/next.mjs` detects that restriction and configures the fallback only on affected Windows hosts. Normal hosts use native SWC. The WASM and Tailwind WASI packages are development-only compatibility dependencies. Do not set `NEXT_TEST_WASM_DIR` in Vercel.

## Routes and structure

```text
app/
  page.tsx                 Home
  about/page.tsx           About, education, languages, timeline, ethics
  projects/page.tsx        Filterable project grid
  projects/[slug]/page.tsx Three MDX studies + six compact project details
  skills/page.tsx          Five skill groups, credentials, competitions
  writeups/page.tsx        Article index
  writeups/[slug]/page.tsx Placeholder article
  contact/page.tsx         Contact details and validated form
  api/contact/route.ts     Mail API
  globals.css              Themes, responsive layout, reduced motion
  not-found.tsx            Custom 404
  sitemap.ts / robots.ts   Generated sitemap.xml and robots.txt
  icon.svg                 Theme-aware HT favicon
  favicon.ico              32x32 favicon
  apple-icon.png           180x180 Apple icon (Next.js convention)
  opengraph-image.tsx       Social preview image
components/                Navbar, Footer, Button, Pill, Card, ThemeToggle,
                           ProjectCard, Section, Hero3D, forms and diagrams
content/
  profile.json             Privacy-filtered identity and education
  projects.json            Nine project records
  skills.json              Five exact source groups
  certifications.json      Seven records, Google marked In Progress
  competitions.json        Seven accurately labeled records
  case-studies/*.mdx        Three source-based case studies
  writeups.json            One placeholder record
  writeups/*.mdx            One placeholder article
public/                    Apple touch icon, 192/512 icons, site.webmanifest
lib/site.ts                Shared site metadata, viewport, theme colors
lib/structured-data.ts     Person and BreadcrumbList JSON-LD
lib/                       Content types, validation, rate limiting
scripts/                   Local runtime compatibility and verification
tests/                     Validation and rate-limit tests
tailwind.config.ts         Colors mapped to semantic CSS variables
next.config.ts             Security headers
.env.example              Public URL and mail configuration
```

`content` is the editable publishing surface. The original portfolio Markdown stays outside `public` and is never imported into a page. Its private phone/address must not be copied into publishing data. Project diagrams are conceptual illustrations, not screenshots or recorded traffic.

## Design tokens

| Variable          | Dark                 | Light                   |
| ----------------- | -------------------- | ----------------------- |
| `--bg`            | `#080808`            | `#F6F5F2`               |
| `--surface`       | `#111111`            | `#EEECE7`               |
| `--text`          | `#F1F1EF`            | `#111111`               |
| `--text-muted`    | `#AAAAAA`            | `#5C5A54`               |
| `--border`        | `#363636`            | `#C6C3BB`               |
| `--border-strong` | `#777777`            | `#77746D`               |
| `--nav-bg`        | `rgba(10,10,10,.70)` | `rgba(246,245,242,.82)` |
| `--focus`         | `#F1F1EF`            | `#111111`               |
| `--status-online` | `#7BBA8A`            | `#7BBA8A`               |

UI components use variables; the generated PNG social card and SVG favicon necessarily embed the same neutral palette. Manrope and IBM Plex Mono are self-hosted through `next/font`. Maximum content width is 1160px. Focus rings are 2px with a 5px offset. The inline head script chooses the stored or system theme before paint; system changes are followed until a choice is stored. Remove the `theme` localStorage key to restore system-following behavior.

The status dot is labeled Contact because availability was not documented. The hero shows static geometric artwork immediately; **Explore in 3D** loads one rotating interactive canvas on demand and provides a pause control. This avoids making the initial content compete with Three.js parsing and GPU startup. The canvas uses DPR capped at 2, a visibility observer, a hidden-tab pause, palette-aware materials, reduced-motion static geometry, and a WebGL/error fallback. No external model or texture downloads are needed. Page transitions use only opacity/translation, 300ms, and honor reduced motion.

## Edit content

- Edit JSON for identity, projects, skills, certifications, and competitions. Maintain the contracts in `lib/content.ts`.
- Featured project slugs map to local MDX files in `content/case-studies`. Only trusted, locally authored MDX is compiled; never compile untrusted user submissions.
- Academic years are study years (1st/2nd/3rd), not inferred calendar years. Individual project dates are intentionally absent.
- Replace the clearly marked writeup placeholder with a genuine article and metadata. Set `placeholder: false`, a real `publishedAt` date (`YYYY-MM-DD`), tags, and reading time. Publication metadata requires a valid date for real articles. The placeholder has `publishedAt: null`, is noindexed, and is omitted from the sitemap.
- Metadata is generated per route. `NEXT_PUBLIC_SITE_URL` takes priority; Vercel otherwise uses `VERCEL_PROJECT_PRODUCTION_URL` or this portfolio’s verified public Vercel domain. Local development falls back to http://localhost:3000. Vercel builds reject localhost/insecure/example origins so broken social image URLs cannot be silently published.
- Case-study security considerations are handling guidelines, not claims that unrecorded controls were implemented.

## Contact and security

The API checks JSON content type and same-origin browser requests, bounds the streamed body to 20KB, validates on the server with Zod, strips markup/control characters, uses plain-text mail, checks a honeypot, and limits submissions to five per 15 minutes per warm instance/IP. On Vercel it uses Vercel's overwritten forwarding header; elsewhere it uses a conservative shared bucket instead of trusting client-supplied forwarding headers. Adapt trusted proxy handling for Netlify if needed.

Rate limits are deliberately simple in-memory protection: counters reset with cold starts and are not shared across instances. Use a shared datastore or platform rate controls before high-volume public use. The map is bounded and refuses new keys when full. No messages or visitor IPs are logged by application code. Resend receives the submitted name, email, and message to deliver it; do not submit sensitive data. The host and email provider may retain their own operational records. No analytics or trackers are included. The only localStorage item is the theme choice.

Headers in `next.config.ts`:

- **CSP:** same-origin default, scripts, fonts, connections; no objects, framing, or foreign form actions. Images permit local data/blob fallback. Inline styles support React/Three. Inline scripts support the static Next hydration payload and pre-paint theme script. No production `unsafe-eval`. A nonce-based policy would require dynamic rendering and a coordinated theme/hydration implementation; this static setup does not claim strict CSP XSS prevention.
- **X-Content-Type-Options:** `nosniff`.
- **Referrer-Policy:** `strict-origin-when-cross-origin`.
- **X-Frame-Options / frame-ancestors:** deny embedding.
- **Permissions-Policy:** disables camera, microphone, and geolocation.
- HTTPS is supplied by the deployment host. Keep secrets in hosting environment variables, never JSON or Git.

## Deployment

**Vercel:** import this directory/repository as a Next.js project. Use `npm ci`, `npm run build`, and the default Next output. Add `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `CONTACT_FROM`, and `CONTACT_TO`. Verify your domain in Resend, deploy, then verify an actual message reaches your inbox and Reply addresses the sender. Environment changes to the public URL require a rebuild.

**Netlify alternative:** deploy with its current Next.js runtime support, build command `npm run build`, and the same environment variables. Use server deployment, not static export, because the contact Route Handler requires a server. Verify headers, image generation, dynamic routes, and contact behavior on the deployed preview. The shared rate-limit fallback is intentionally conservative on non-Vercel hosts.

## Validation record

Dependency audit on 2026-12-08: **0 vulnerabilities** (including development dependencies). Lockfile is included. Local automated, SEO, and visual results are recorded in [VALIDATION.md](VALIDATION.md). Lighthouse scores are measurements from the local test environment, not a deployment guarantee.

## Before publishing

- [ ] Add genuine writeups and remove the placeholder when ready.
- [ ] Add verified project repository links; only the supplied GitHub profile is currently linked.
- [ ] Add your own reviewed resume PDF if desired; no fabricated resume/download is included.
- [ ] Set and verify the real production domain and canonical URLs.
- [ ] Configure Resend and verify delivery, Reply-To, error handling, and domain records.
- [ ] Verify certification evidence, project descriptions, and availability wording yourself.
- [ ] Check mobile/desktop, both themes, keyboard access, and deployed Lighthouse results.
- [ ] Recheck the public content for private details before every publish.

## Favicon, metadata, and SEO

Google Search Console ownership verification is provided in both supported forms: `public/google6c40832ebc9daec5.html` serves the original verification file at `/google6c40832ebc9daec5.html`, and `siteMetadata.verification.google` in `lib/site.ts` emits the supplied verification meta tag in the initial HTML head. Keep both in place after verification succeeds.

The HT monogram uses near-black `#080808` and off-white `#F1F1EF`. `app/icon.svg` switches its colors with `prefers-color-scheme`. The checked-in raster files are generated from the same SVG with `npm run icons:generate` (Sharp is a development dependency); they are ready to serve without generation during deployment.

| Public URL              | Implementation                | Format / size                                    |
| ----------------------- | ----------------------------- | ------------------------------------------------ |
| `/favicon.ico`          | `app/favicon.ico`             | ICO, 32×32                                       |
| `/icon.svg`             | `app/icon.svg`                | Adaptive SVG                                     |
| `/apple-icon.png`       | `app/apple-icon.png`          | PNG, 180×180; Next.js app convention             |
| `/apple-touch-icon.png` | `public/apple-touch-icon.png` | PNG, 180×180; conventional alias                 |
| `/icon-192.png`         | `public/icon-192.png`         | PNG, 192×192                                     |
| `/icon-512.png`         | `public/icon-512.png`         | PNG, 512×512                                     |
| `/site.webmanifest`     | `public/site.webmanifest`     | App name, scope, start URL, 192/512 icons        |
| `/opengraph-image`      | `app/opengraph-image.tsx`     | PNG, 1200×630; name and exact headline only      |
| `/sitemap.xml`          | `app/sitemap.ts`              | All indexable content routes; no placeholder/404 |
| `/robots.txt`           | `app/robots.ts`               | Allows all crawlers and links the sitemap        |

`lib/site.ts` owns the Metadata API configuration: metadataBase, canonical URLs, the `%s | Han Thar Htet Aung` title template, Open Graph, Twitter summary_large_image, icons, manifest, and viewport. Each content page has a unique title under 60 characters and description under 160; snippets are shortened at word boundaries without changing visible content. Theme-color is exported through Next.js's viewport API: dark `#080808`, light `#F6F5F2`. The manifest has a fixed dark installation color; browser chrome uses the two media-specific theme-color tags. Both the custom 404 and placeholder article are noindexed. `lib/site-url.ts` resolves and validates the public origin; Vercel does not fall back to localhost. Set `NEXT_PUBLIC_SITE_URL` explicitly for custom domains and non-Vercel deployments.

If a social preview is missing, inspect the raw HTML for `og:image`: it must be a publicly accessible HTTPS URL, never localhost. The deployed image URL must return 200 and `image/png` without authentication. Changing URL configuration requires a new build; a Git push triggers the connected Vercel deployment. After a successful deployment, test a freshly shared URL because a messaging app may retain an earlier failed preview. Raw metadata must be verified in the fetched HTML, not only in a browser’s hydrated DOM.

Home and About include Person JSON-LD with name, student jobTitle, GitHub, both email addresses, and UIT affiliation. The requested `alumniOf` field uses Schema.org's Role pattern with **currently enrolled student**, start year 2022, and no graduation/end date. It does not claim an earned degree. Projects and all nine project-detail routes include BreadcrumbList JSON-LD with absolute URLs and sequential positions. No telephone or street address is included. JSON-LD escapes `<` before insertion into HTML.

Writeup detail pages use `og:type=article`, tags, author, and the real published date when supplied. The placeholder has no fabricated publication date. The manifest and icons provide installation metadata; no offline/service-worker behavior is claimed.

Verification: run `npm run test:seo` against a fresh production server to inspect rendered metadata, JSON-LD, noindex rules, icons, manifest, sitemap, and robots. Results and previews are written to ignored `test-results/`.

`lib/indexing.ts` keeps production indexable and excludes Vercel preview/development/custom environments. For staging on another host, set `SITE_ENV=staging` during both build and serving. Leave that variable unset for ordinary production, or use `SITE_ENV=production`. Development is noindexed by default. Staging receives noindex/nofollow in page metadata and the `X-Robots-Tag` response header, has an empty sitemap, and does not advertise a sitemap in robots.txt. Crawling stays allowed so crawlers can read the [noindex directives](https://developers.google.com/search/docs/crawling-indexing/block-indexing); robots.txt is not used as an indexing directive. Build again with production settings when promoting a staging artifact.

All metadata is resolved into the initial HTML head via Next.js's [`htmlLimitedBots` configuration](https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots), including for unknown preview crawlers. Meta-keywords are omitted; article topic tags remain in Open Graph article metadata. The favicon uses the automatic App Router link once, and 404 pages rely on Next.js’s automatic noindex tag instead of adding a second robots tag. The SEO test parses raw response HTML and checks singleton metadata and normalized icon URLs for duplicates. Set `EXPECT_NOINDEX=1` when running the same test suite against staging. `NEXT_PUBLIC_SITE_URL` passed to the test specifies the expected canonical origin if it differs from `TEST_URL`.

Verified site identity, audience, domain, social image, and remaining `[TODO: ...]` owner inputs are recorded in [SEO-TODO.md](SEO-TODO.md). The SEO update changes metadata/configuration only; existing layout, styles, typography, and visual assets are retained.

- [ ] Set the real domain and rebuild; verify every canonical, OG URL, breadcrumb, and sitemap URL uses it.
- [ ] Run Home/About and a project URL through [Google Rich Results Test](https://search.google.com/test/rich-results). Person markup may not itself qualify for a Google rich result; also inspect it with [Schema Markup Validator](https://validator.schema.org/).
- [ ] Inspect Home and a case study with [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) or [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) to verify the social image and tags after deployment.
- [ ] Confirm favicon rendering in both system themes and Apple/Android home-screen icons on real devices.
- [ ] Open `/sitemap.xml`, `/robots.txt`, `/site.webmanifest`, and all icon URLs on the deployed site.
- [ ] Keep the writeup noindexed until genuine content and its real publication date are ready; confirm the 404 still returns HTTP 404 and noindex.
