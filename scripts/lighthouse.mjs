import lighthouse from "lighthouse";
import { launch } from "chrome-launcher";
import { writeFile, mkdir } from "node:fs/promises";

await mkdir("test-results", { recursive: true });
const chrome = await launch({
  chromePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  chromeFlags: ["--headless", "--no-sandbox"],
});
const summaries = [];
try {
  for (const route of ["/", "/projects", "/contact"]) {
    const report = await lighthouse(`http://localhost:3000${route}`, {
      port: chrome.port,
      output: "html",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      logLevel: "error",
    });
    await writeFile(
      `test-results/lighthouse-${route === "/" ? "home" : route.slice(1)}.html`,
      report.report,
    );
    summaries.push({
      route,
      scores: Object.fromEntries(
        Object.entries(report.lhr.categories).map(([k, v]) => [
          k,
          Math.round(v.score * 100),
        ]),
      ),
      metrics: {
        lcp: report.lhr.audits["largest-contentful-paint"].displayValue,
        tbt: report.lhr.audits["total-blocking-time"].displayValue,
        cls: report.lhr.audits["cumulative-layout-shift"].displayValue,
      },
      failed: Object.values(report.lhr.audits)
        .filter((a) => a.score !== null && a.score < 0.9)
        .map((a) => ({
          id: a.id,
          title: a.title,
          score: a.score,
          displayValue: a.displayValue,
        })),
    });
  }
} finally {
  await chrome.kill();
}
await writeFile(
  "test-results/lighthouse-summary.json",
  JSON.stringify(summaries, null, 2),
);
console.log(JSON.stringify(summaries, null, 2));
