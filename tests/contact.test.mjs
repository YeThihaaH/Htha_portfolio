import test from "node:test";
import assert from "node:assert/strict";
import { contactSchema, sanitize } from "../lib/contact.ts";
import { createRateLimiter } from "../lib/rate-limit.ts";

test("valid input is normalized and markup is removed", () => {
  const result = contactSchema.parse({
    name: "  <b>Visitor</b>  ",
    email: " visitor@example.com ",
    message: " A message with <em>markup</em>. ",
  });
  assert.equal(result.name, "Visitor");
  assert.equal(result.message, "A message with markup.");
  assert.equal(result.website, "");
  assert.equal(sanitize("one\u0000two"), "onetwo");
});
test("invalid and oversized fields fail, including empty sanitized text", () => {
  for (const override of [
    { name: "x" },
    { name: "<b></b>" },
    { email: "a\r\nBcc: bad@example.com" },
    { email: "invalid" },
    { message: "short" },
    { message: "x".repeat(5001) },
  ]) {
    assert.equal(
      contactSchema.safeParse({
        name: "Visitor",
        email: "visitor@example.com",
        message: "A useful message.",
        ...override,
      }).success,
      false,
    );
  }
});
test("rate limiting isolates keys and expires the window", () => {
  const check = createRateLimiter(2, 1000);
  assert.equal(check("a", 0).allowed, true);
  assert.equal(check("a", 1).allowed, true);
  assert.equal(check("a", 2).allowed, false);
  assert.equal(check("b", 2).allowed, true);
  assert.equal(check("a", 1000).allowed, true);
});
test("rate limiter refuses new keys at capacity instead of evicting active limits", () => {
  const check = createRateLimiter(1, 1000, 1);
  assert.equal(check("a", 0).allowed, true);
  assert.equal(check("b", 1).allowed, false);
  assert.equal(check("a", 2).allowed, false);
  assert.equal(check("b", 1000).allowed, true);
});
