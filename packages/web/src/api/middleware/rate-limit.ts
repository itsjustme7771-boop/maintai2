import { createMiddleware } from "hono/factory";

// Lightweight in-memory sliding-window rate limiter.
//
// This protects expensive endpoints (AI gateway calls, S3 uploads) from being
// hammered by a single authenticated user within their metered quota, or by
// an unauthenticated caller before they even reach an auth check.
//
// NOTE: this is per-process, in-memory state. It is NOT shared across
// multiple server instances/replicas — fine for a single-instance deployment,
// but if this app is ever horizontally scaled, replace with a shared store
// (e.g. Redis) such as the `hono-rate-limiter` package with a Redis store.
type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Periodically sweep expired buckets so memory doesn't grow unbounded.
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}, 60_000).unref?.();

export interface RateLimitOptions {
  /** Max requests allowed per window. */
  limit: number;
  /** Window size in milliseconds. */
  windowMs: number;
  /** Derive the bucket key from the request (e.g. user id, IP). */
  keyFn: (c: Parameters<ReturnType<typeof createMiddleware>>[0]) => string;
}

export function rateLimit({ limit, windowMs, keyFn }: RateLimitOptions) {
  return createMiddleware(async (c, next) => {
    const key = keyFn(c);
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (bucket.count >= limit) {
      const retryAfterSec = Math.ceil((bucket.resetAt - now) / 1000);
      c.header("Retry-After", String(retryAfterSec));
      return c.json(
        { error: "Too many requests. Please slow down and try again shortly." },
        429,
      );
    }

    bucket.count += 1;
    return next();
  });
}
