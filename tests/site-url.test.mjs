import test from "node:test";
import assert from "node:assert/strict";
import { resolveSiteUrl } from "../lib/site-url.ts";

test("local development keeps a local origin", () => {
  assert.equal(resolveSiteUrl({}), "http://localhost:3000");
});
test("a Vercel build without custom configuration produces public metadata URLs", () => {
  assert.equal(
    resolveSiteUrl({
      VERCEL: "1",
      VERCEL_PROJECT_PRODUCTION_URL: "hanntharhtetaung.vercel.app",
    }),
    "https://hanntharhtetaung.vercel.app",
  );
  assert.equal(
    resolveSiteUrl({ VERCEL: "1" }),
    "https://hanntharhtetaung.vercel.app",
  );
});
test("an explicit custom domain takes priority and is normalized", () => {
  assert.equal(
    resolveSiteUrl({
      NEXT_PUBLIC_SITE_URL: " https://portfolio.example.org/ ",
      VERCEL: "1",
      VERCEL_PROJECT_PRODUCTION_URL: "other.vercel.app",
    }),
    "https://portfolio.example.org",
  );
});
test("Vercel rejects local, insecure, or example URLs instead of silently publishing them", () => {
  for (const value of [
    "http://localhost:3000",
    "https://localhost",
    "https://127.0.0.1",
    "https://[::1]",
    "http://portfolio.example.org",
    "https://your-domain.example",
  ]) {
    assert.throws(() =>
      resolveSiteUrl({ VERCEL: "1", NEXT_PUBLIC_SITE_URL: value }),
    );
  }
});
test("origins cannot contain credentials, paths, query strings, or non-HTTP schemes", () => {
  for (const value of [
    "not a URL",
    "ftp://portfolio.example.org",
    "https://user:secret@portfolio.example.org",
    "https://portfolio.example.org/path",
    "https://portfolio.example.org?token=secret",
    "https://portfolio.example.org/#fragment",
  ]) {
    assert.throws(() => resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: value }));
  }
});
