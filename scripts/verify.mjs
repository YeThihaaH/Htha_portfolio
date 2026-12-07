import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";

await mkdir("test-results", { recursive: true });
const base = process.env.TEST_URL || "http://localhost:3000";
const projects = JSON.parse(await readFile("content/projects.json", "utf8"));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = { pages: [], interactions: [], errors: [] };
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
page.on("pageerror", (e) => results.errors.push(e.message));
const routes = [
  "/",
  "/about",
  "/projects",
  "/skills",
  "/writeups",
  "/contact",
  ...projects.map((p) => `/projects/${p.slug}`),
  "/writeups/add-your-own-writeup",
];
try {
  for (const theme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: theme });
    await page.addInitScript(
      (value) => localStorage.setItem("theme", value),
      theme,
    );
    for (const route of routes) {
      const response = await page.goto(base + route);
      assert.equal(response.status(), 200, route);
      await page.locator("h1").waitFor();
      await page.waitForTimeout(350);
      const text = await page.locator("body").innerText();
      assert.doesNotMatch(text, /\+95[\d\s()-]{7,}/);
      assert.equal(await page.locator("h1").count(), 1, route);
      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      results.pages.push({
        route,
        theme,
        title: await page.title(),
        violations: axe.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => n.target),
        })),
      });
    }
    for (const viewport of [
      { width: 1440, height: 1000 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      for (const route of ["/", "/projects", "/contact", "/skills"]) {
        await page.goto(base + route);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(350);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        );
        assert.equal(
          overflow,
          false,
          `${route} ${theme} ${viewport.width} overflow`,
        );
        if (viewport.width === 390) {
          const mobileAxe = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze();
          results.pages.push({
            route,
            theme,
            viewport: "mobile",
            violations: mobileAxe.violations.map((v) => ({
              id: v.id,
              nodes: v.nodes.map((n) => n.target),
            })),
          });
        }
        const label = route === "/" ? "home" : route.slice(1);
        await page.screenshot({
          path: `test-results/${label}-${theme}-${viewport.width}.png`,
          fullPage: true,
        });
      }
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base + "/projects");
  for (const [label, count] of [
    ["Security", 2],
    ["Development", 1],
    ["Academic Collaborative", 6],
    ["All projects", 9],
  ]) {
    await page.getByRole("button", { name: new RegExp(`^${label}`) }).click();
    assert.equal(await page.locator(".project-card").count(), count);
  }
  results.interactions.push(
    "Project filters: 2 security, 1 development, 6 academic, 9 all",
  );
  await page.goto(base + "/");
  await page
    .getByRole("button", { name: "Toggle light or dark theme" })
    .click();
  const stored = await page.evaluate(() => localStorage.getItem("theme"));
  // Remove the test's theme initializer by using a separate browser context.
  const persistContext = await browser.newContext();
  const persisted = await persistContext.newPage();
  await persisted.goto(base);
  await persisted
    .getByRole("button", { name: "Toggle light or dark theme" })
    .click();
  const chosen = await persisted.evaluate(() => localStorage.getItem("theme"));
  await persisted.reload();
  assert.equal(
    await persisted.locator("html").getAttribute("data-theme"),
    chosen,
  );
  assert.ok(stored);
  await persistContext.close();
  results.interactions.push("Theme toggle persists across reload");
  await page.goto(base);
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await page.locator(".hero-art canvas").waitFor();
  await page.waitForTimeout(500);
  assert.equal(await page.locator("canvas").count(), 1);
  await page.getByRole("button", { name: "Pause 3D" }).click();
  assert.equal(
    await page.getByRole("button", { name: "Resume 3D" }).count(),
    1,
  );
  await page.screenshot({ path: "test-results/home-interactive-3d.png" });
  results.interactions.push(
    "3D loads on demand, renders one canvas, and can be paused",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  assert.equal(
    await page
      .getByRole("button", { name: "Close navigation" })
      .getAttribute("aria-expanded"),
    "true",
  );
  await page.keyboard.press("Escape");
  assert.equal(
    await page
      .getByRole("button", { name: "Open navigation" })
      .getAttribute("aria-expanded"),
    "false",
  );
  results.interactions.push("Mobile menu opens and closes with Escape");
  await page.goto(base + "/contact");
  await page.getByRole("button", { name: "Send message", exact: true }).click();
  assert.equal(await page.locator("[aria-invalid=true]").count(), 3);
  assert.equal(
    await page.locator("#name").evaluate((e) => e === document.activeElement),
    true,
  );
  results.interactions.push(
    "Invalid form identifies all fields and focuses first error",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base);
  await page.waitForTimeout(400);
  assert.equal(await page.locator(".hero-art canvas").count(), 0);
  assert.equal(await page.locator(".static-artifact").count(), 1);
  results.interactions.push(
    "Reduced motion renders static hero without canvas",
  );
  const noWebglContext = await browser.newContext();
  await noWebglContext.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.includes("webgl") ? null : original.call(this, type, ...args);
    };
  });
  const noWebgl = await noWebglContext.newPage();
  await noWebgl.goto(base);
  await noWebgl.waitForTimeout(300);
  await noWebgl.getByRole("button", { name: "Explore in 3D" }).click();
  await noWebgl.getByRole("status").waitFor();
  assert.equal(await noWebgl.locator(".hero-art canvas").count(), 0);
  assert.equal(await noWebgl.locator(".static-artifact").count(), 1);
  await noWebglContext.close();
  results.interactions.push("Unavailable WebGL renders static fallback");
  const missing = await page.goto(base + "/this-page-does-not-exist");
  assert.equal(missing.status(), 404);
  assert.ok(await page.getByRole("heading", { name: /A path still/ }).count());
  const home = await fetch(base);
  for (const header of [
    "content-security-policy",
    "x-content-type-options",
    "referrer-policy",
    "x-frame-options",
    "permissions-policy",
  ])
    assert.ok(home.headers.get(header), header);
  assert.doesNotMatch(
    home.headers.get("content-security-policy"),
    /unsafe-eval/,
  );
  for (const asset of [
    "/sitemap.xml",
    "/robots.txt",
    "/icon.svg",
    "/opengraph-image",
  ])
    assert.equal((await fetch(base + asset)).status, 200, asset);
  results.interactions.push(
    "404, sitemap, robots, favicon, OG image, and production security headers verified",
  );
  const post = (data, options = {}) =>
    fetch(base + "/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", ...options.headers },
      body: typeof data === "string" ? data : JSON.stringify(data),
    });
  const payload = {
    name: "Local verification",
    email: "visitor@example.com",
    message: "A local form verification message.",
  };
  assert.equal(
    (await post(payload, { headers: { origin: "https://foreign.example" } }))
      .status,
    403,
  );
  assert.equal(
    (await post("text", { headers: { "content-type": "text/plain" } })).status,
    415,
  );
  assert.equal((await post({ ...payload, email: "bad" })).status, 400);
  assert.equal((await post("x".repeat(21000))).status, 413);
  assert.equal((await post("{bad")).status, 400);
  assert.equal((await post({ ...payload, website: "bot" })).status, 200);
  assert.equal((await post(payload)).status, 503);
  const limited = await post(payload);
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get("retry-after"));
  results.interactions.push(
    "API: origin 403, content type 415, validation 400, body limit 413, malformed JSON 400, honeypot 200, missing configuration 503, rate limit 429",
  );
} finally {
  await writeFile(
    "test-results/browser-verification.json",
    JSON.stringify(results, null, 2),
  );
  await browser.close();
}
console.log(JSON.stringify(results, null, 2));
assert.equal(results.errors.length, 0, "Browser runtime errors");
assert.equal(
  results.pages.flatMap((p) => p.violations).length,
  0,
  "Accessibility violations",
);
