export function createRateLimiter(
  max = 5,
  windowMs = 15 * 60 * 1000,
  maxEntries = 10000,
) {
  const buckets = new Map<string, { count: number; reset: number }>();
  return (key: string, now = Date.now()) => {
    for (const [id, bucket] of buckets)
      if (bucket.reset <= now) buckets.delete(id);
    let bucket = buckets.get(key);
    if (!bucket) {
      // Refuse new keys when full instead of evicting active limits.
      if (buckets.size >= maxEntries)
        return { allowed: false, retryAfter: Math.ceil(windowMs / 1000) };
      bucket = { count: 0, reset: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count++;
    return {
      allowed: bucket.count <= max,
      retryAfter: Math.max(1, Math.ceil((bucket.reset - now) / 1000)),
    };
  };
}
// Best effort per warm server instance, deliberately not a distributed guarantee.
export const contactRateLimit = createRateLimiter();
