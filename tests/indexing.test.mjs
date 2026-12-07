import test from "node:test";
import assert from "node:assert/strict";
import { isIndexableEnvironment } from "../lib/indexing.ts";

test("production remains indexable on Vercel and other hosts", () => {
  assert.equal(
    isIndexableEnvironment({
      VERCEL_ENV: "production",
      NODE_ENV: "production",
    }),
    true,
  );
  assert.equal(isIndexableEnvironment({ NODE_ENV: "production" }), true);
  assert.equal(
    isIndexableEnvironment({ SITE_ENV: "production", NODE_ENV: "production" }),
    true,
  );
});
test("Vercel previews and custom environments stay excluded even with an explicit production flag", () => {
  for (const environment of ["preview", "development", "staging", "qa"]) {
    assert.equal(
      isIndexableEnvironment({
        VERCEL_ENV: environment,
        NODE_ENV: "production",
        SITE_ENV: "production",
      }),
      false,
    );
  }
});
test("non-Vercel staging flags block indexing even with a production build", () => {
  for (const environment of ["staging", "preview", "development"]) {
    assert.equal(
      isIndexableEnvironment({ SITE_ENV: environment, NODE_ENV: "production" }),
      false,
    );
    assert.equal(
      isIndexableEnvironment({
        SITE_ENV: environment,
        VERCEL_ENV: "production",
        NODE_ENV: "production",
      }),
      false,
    );
  }
  assert.equal(isIndexableEnvironment({ NODE_ENV: "development" }), false);
});
test("misspelled staging configuration fails visibly", () => {
  assert.throws(() =>
    isIndexableEnvironment({ SITE_ENV: "stagng", NODE_ENV: "production" }),
  );
});
