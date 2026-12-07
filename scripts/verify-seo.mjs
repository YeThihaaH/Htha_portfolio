import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const base = process.env.TEST_URL || "http://localhost:3000";
const origin = process.env.NEXT_PUBLIC_SITE_URL || base;
const excluded = process.env.EXPECT_NOINDEX === "1";
const projects = JSON.parse(await readFile("content/projects.json", "utf8"));
const writeups = JSON.parse(await readFile("content/writeups.json", "utf8"));
const profile = JSON.parse(await readFile("content/profile.json", "utf8"));
const url = (path) => new URL(path, origin).toString();
const routes = [
  "/",
  "/about",
  "/projects",
  "/skills",
  "/writeups",
  "/contact",
  ...projects.map((p) => `/projects/${p.slug}`),
  ...writeups.map((w) => `/writeups/${w.slug}`),
];
await mkdir("test-results", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext();
const page = await context.newPage();
const results = { pages: [], assets: [], checks: [] };
try {
  for (const agent of [
    "TelegramBot (like TwitterBot)",
    "facebookexternalhit/1.1",
    "Twitterbot/1.0",
  ]) {
    const response = await fetch(base, { headers: { "user-agent": agent } });
    assert.equal(response.status, 200);
    const html = await response.text();
    const head = html.split("</head>")[0];
    const image = head.match(/<meta property="og:image" content="([^"]+)"/);
    const canonical = head.match(/<link rel="canonical" href="([^"]+)"/);
    assert.ok(image, `${agent}: OG image in initial HTML head`);
    assert.ok(canonical, `${agent}: canonical in initial HTML head`);
    assert.equal(
      new URL(image[1].replaceAll("&amp;", "&")).origin,
      new URL(origin).origin,
    );
    assert.equal(new URL(canonical[1]).origin, new URL(origin).origin);
  }
  results.checks.push(
    "Telegram, Facebook, and Twitter crawlers receive the correct public URLs in the initial HTML head",
  );
  const titles = new Set(),
    descriptions = new Set();
  for (const route of routes) {
    const response = await page.goto(base + route);
    assert.equal(response.status(), 200, route);
    const metadata = await page.evaluate(
      (html) => {
        const document = new DOMParser().parseFromString(html, "text/html");
        return {
          title: document.title,
          titleCount: document.head.querySelectorAll("title").length,
          canonicalCount: document.head.querySelectorAll(
            'link[rel="canonical"]',
          ).length,
          lateMetadataCount: document.body.querySelectorAll(
            'meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"]',
          ).length,
          metas: [...document.head.querySelectorAll("meta")].map((el) => ({
            name: el.getAttribute("name") || el.getAttribute("property"),
            content: el.content,
            media: el.getAttribute("media"),
          })),
          canonical: document.querySelector('link[rel="canonical"]')?.href,
          manifest: document.querySelector('link[rel="manifest"]')?.href,
          icons: [
            ...document.querySelectorAll(
              'link[rel="icon"],link[rel="apple-touch-icon"]',
            ),
          ].map((el) => el.href),
          jsonLd: [
            ...document.querySelectorAll('script[type="application/ld+json"]'),
          ].map((el) => JSON.parse(el.textContent)),
        };
      },
      await response.text(),
    );
    const meta = (name) =>
      metadata.metas.find((item) => item.name === name)?.content;
    assert.equal(metadata.titleCount, 1, `${route}: one title in initial head`);
    assert.equal(
      metadata.canonicalCount,
      1,
      `${route}: one canonical in initial head`,
    );
    assert.equal(
      metadata.lateMetadataCount,
      0,
      `${route}: metadata is not streamed into the body`,
    );
    assert.equal(
      metadata.metas.filter((item) => item.name === "keywords").length,
      0,
      `${route}: no meta-keywords`,
    );
    for (const key of [
      "description",
      "robots",
      "og:title",
      "og:description",
      "og:type",
      "og:url",
      "og:image",
      "og:image:alt",
      "twitter:card",
      "twitter:title",
      "twitter:description",
      "twitter:image",
      "twitter:image:alt",
    ]) {
      assert.equal(
        metadata.metas.filter((item) => item.name === key).length,
        1,
        `${route}: one ${key} tag`,
      );
    }
    const normalizedIcons = metadata.icons.map((icon) => {
      const parsed = new URL(icon, base);
      return parsed.pathname;
    });
    assert.equal(
      new Set(normalizedIcons).size,
      normalizedIcons.length,
      `${route}: no duplicate icon URLs`,
    );
    const placeholder = writeups.some(
      (article) => article.placeholder && route === `/writeups/${article.slug}`,
    );
    assert.match(
      meta("robots"),
      excluded || placeholder ? /noindex/ : /(?:^|,\s*)index(?:,|$)/,
      `${route}: indexing policy`,
    );
    if (excluded) assert.match(response.headers()["x-robots-tag"], /noindex/);
    else
      assert.ok(
        !response.headers()["x-robots-tag"]?.includes("noindex"),
        `${route}: production not blocked`,
      );
    assert.ok(
      metadata.title.length < 60,
      `${route}: title length ${metadata.title.length}`,
    );
    assert.ok(
      metadata.title.endsWith(` | ${profile.name}`),
      `${route}: title template`,
    );
    assert.ok(
      meta("description")?.length > 0 && meta("description").length < 160,
      `${route}: description length`,
    );
    assert.ok(!titles.has(metadata.title), `${route}: unique title`);
    assert.ok(
      !descriptions.has(meta("description")),
      `${route}: unique description`,
    );
    titles.add(metadata.title);
    descriptions.add(meta("description"));
    assert.equal(metadata.canonical, url(route));
    for (const key of [
      "og:title",
      "og:description",
      "og:type",
      "og:url",
      "og:image",
      "twitter:title",
      "twitter:description",
      "twitter:image",
      "og:image:alt",
      "twitter:image:alt",
    ])
      assert.ok(meta(key), `${route}: ${key}`);
    assert.equal(meta("og:title"), metadata.title);
    assert.equal(meta("og:description"), meta("description"));
    assert.equal(new URL(meta("og:url")).toString(), url(route));
    assert.equal(meta("twitter:card"), "summary_large_image");
    assert.equal(new URL(meta("og:image")).origin, new URL(origin).origin);
    assert.match(meta("viewport"), /width=device-width/);
    assert.deepEqual(
      metadata.metas
        .filter((m) => m.name === "theme-color")
        .map((m) => [m.media, m.content])
        .sort(),
      [
        ["(prefers-color-scheme: dark)", "#080808"],
        ["(prefers-color-scheme: light)", "#F6F5F2"],
      ],
    );
    assert.ok(metadata.manifest.endsWith("/site.webmanifest"));
    assert.ok(metadata.icons.some((icon) => icon.includes("/favicon.ico")));
    assert.ok(metadata.icons.some((icon) => icon.includes("/icon.svg")));
    assert.ok(
      metadata.icons.some(
        (icon) =>
          icon.includes("/apple-icon.png") ||
          icon.includes("/apple-touch-icon.png"),
      ),
    );
    if (route === "/" || route === "/about") {
      const person = metadata.jsonLd.find((item) => item["@type"] === "Person");
      assert.equal(person.name, profile.name);
      assert.equal(person.jobTitle, "Cybersecurity Student");
      assert.deepEqual(person.sameAs, [profile.github]);
      assert.deepEqual(
        person.email,
        profile.emails.map((email) => `mailto:${email}`),
      );
      assert.equal(person.alumniOf.alumniOf.name, profile.university);
      assert.match(person.alumniOf.roleName, /currently enrolled/);
      assert.doesNotMatch(
        JSON.stringify(person),
        /"(?:telephone|streetAddress|address)"/,
      );
    }
    if (route.startsWith("/projects")) {
      const breadcrumb = metadata.jsonLd.find(
        (item) => item["@type"] === "BreadcrumbList",
      );
      assert.ok(breadcrumb);
      assert.equal(
        breadcrumb.itemListElement.length,
        route === "/projects" ? 2 : 3,
      );
      assert.equal(breadcrumb.itemListElement.at(-1).item, url(route));
      breadcrumb.itemListElement.forEach((item, i) =>
        assert.equal(item.position, i + 1),
      );
    }
    const article = writeups.find((w) => route === `/writeups/${w.slug}`);
    if (article) {
      assert.equal(meta("og:type"), "article");
      for (const tag of article.tags)
        assert.ok(
          metadata.metas.some(
            (m) => m.name === "article:tag" && m.content === tag,
          ),
        );
      if (article.placeholder) {
        assert.match(meta("robots"), /noindex/);
        assert.equal(meta("article:published_time"), undefined);
      } else assert.equal(meta("article:published_time"), article.publishedAt);
    }
    results.pages.push({
      route,
      title: metadata.title,
      titleLength: metadata.title.length,
      descriptionLength: meta("description").length,
      schemaTypes: metadata.jsonLd.map((item) => item["@type"]),
    });
  }

  const missing = await page.goto(base + "/missing-seo-check");
  assert.equal(missing.status(), 404);
  const robotTags = await page
    .locator('meta[name="robots"]')
    .evaluateAll((els) => els.map((el) => el.content));
  assert.ok(robotTags.some((value) => value.includes("noindex")));
  assert.equal(robotTags.length, 1, "404: no duplicate robots metadata");
  assert.equal(await page.locator('link[rel="canonical"]').count(), 0);
  results.checks.push(
    "404 returns HTTP 404, noindex, and no misleading canonical",
  );

  const manifestResponse = await fetch(base + "/site.webmanifest");
  assert.equal(manifestResponse.status, 200);
  const manifest = await manifestResponse.json();
  assert.equal(manifest.name, `${profile.name} Portfolio`);
  assert.deepEqual(
    manifest.icons.map((icon) => icon.sizes),
    ["192x192", "512x512"],
  );
  for (const [asset, size] of [
    ["/apple-icon.png", 180],
    ["/apple-touch-icon.png", 180],
    ["/icon-192.png", 192],
    ["/icon-512.png", 512],
    ["/opengraph-image", 1200],
  ]) {
    const response = await fetch(base + asset);
    assert.equal(response.status, 200, asset);
    const bytes = Buffer.from(await response.arrayBuffer());
    const info = await sharp(bytes).metadata();
    assert.equal(info.width, size);
    assert.equal(info.height, asset === "/opengraph-image" ? 630 : size);
    results.assets.push({
      path: asset,
      width: info.width,
      height: info.height,
      format: info.format,
    });
    if (asset === "/opengraph-image")
      await writeFile("test-results/seo-opengraph.png", bytes);
  }
  const icoResponse = await fetch(base + "/favicon.ico");
  assert.equal(icoResponse.status, 200);
  const ico = Buffer.from(await icoResponse.arrayBuffer());
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 1);
  assert.equal(ico[6], 32);
  assert.equal(ico[7], 32);
  const embedded = await sharp(ico.subarray(ico.readUInt32LE(18))).metadata();
  assert.equal(embedded.width, 32);
  assert.equal(embedded.height, 32);
  results.assets.push({
    path: "/favicon.ico",
    width: 32,
    height: 32,
    format: "ico",
  });
  for (const theme of ["dark", "light"]) {
    await page.emulateMedia({ colorScheme: theme });
    await page.setViewportSize({ width: 128, height: 128 });
    await page.goto(base + "/icon.svg");
    const png = await page.screenshot({
      path: `test-results/seo-icon-${theme}.png`,
    });
    const { data, info } = await sharp(png)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const offset = (10 * info.width + 64) * 3;
    assert.deepEqual(
      [...data.subarray(offset, offset + 3)],
      theme === "dark" ? [8, 8, 8] : [241, 241, 239],
    );
  }
  results.checks.push(
    "Adaptive SVG changes palette with system theme; all raster dimensions and ICO container verified",
  );
  const robots = await (await fetch(base + "/robots.txt")).text();
  assert.match(robots, /Allow: \//);
  assert.equal(robots.includes(`Sitemap: ${url("/sitemap.xml")}`), !excluded);
  assert.doesNotMatch(robots, /Disallow: \/\S/);
  const sitemap = await (await fetch(base + "/sitemap.xml")).text();
  if (excluded)
    assert.ok(!sitemap.includes("<loc>"), "staging sitemap is empty");
  for (const route of (excluded ? [] : routes).filter(
    (route) =>
      !writeups.some((w) => w.placeholder && route === `/writeups/${w.slug}`),
  ))
    assert.ok(sitemap.includes(`<loc>${url(route)}</loc>`), route);
  for (const article of writeups.filter((w) => w.placeholder))
    assert.ok(!sitemap.includes(`/writeups/${article.slug}`));
  assert.ok(!sitemap.includes("/404"));
  results.checks.push(
    excluded
      ? "Staging: all pages noindexed in initial head and headers, no sitemap entries or advertised sitemap"
      : "Production: pages remain indexable; sitemap includes all indexable content and omits placeholder/404",
  );
} finally {
  await browser.close();
  await writeFile(
    excluded
      ? "test-results/seo-staging-verification.json"
      : "test-results/seo-verification.json",
    JSON.stringify(results, null, 2),
  );
}
console.log(JSON.stringify(results, null, 2));
