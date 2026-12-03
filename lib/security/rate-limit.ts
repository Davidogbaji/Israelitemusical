interface RateLimitEntry {
  timestamps: number[];
}

const globalForRateLimit = globalThis as unknown as {
  __imvRateLimitStore?: Map<string, RateLimitEntry>;
};

const store =
  globalForRateLimit.__imvRateLimitStore ??
  new Map<string, RateLimitEntry>();

if (!globalForRateLimit.__imvRateLimitStore) {
  globalForRateLimit.__imvRateLimitStore = store;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Sliding-window in-memory rate limiter for protecting sensitive endpoints
 * (e.g., admin login and TOTP verification) against brute-force attempts.
 */
export function checkRateLimit(
  key: string,
  options: { maxAttempts: number; windowMs: number }
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - options.windowMs;
  const existing = store.get(key);

  const recent = existing
    ? existing.timestamps.filter((ts) => ts > windowStart)
    : [];

  if (recent.length >= options.maxAttempts) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterMs = Math.max(1000, oldestInWindow + options.windowMs - now);
    store.set(key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(now);
  store.set(key, { timestamps: recent });

  // Opportunistic cleanup to keep memory bounded
  if (store.size > 2000) {
    for (const [entryKey, entry] of store.entries()) {
      if (entry.timestamps.every((ts) => ts <= windowStart)) {
        store.delete(entryKey);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, options.maxAttempts - recent.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}

export function extractClientIp(headerList: Headers): string {
  const cfConnectingIp = headerList.get("cf-connecting-ip");
  if (cfConnectingIp) return cfConnectingIp.trim();

  const forwardedFor = headerList.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = headerList.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "unknown";
}
