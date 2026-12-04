export function createRateLimiter({ windowMs = 60_000, maxRequests = 20 } = {}) {
  const buckets = new Map();

  const prune = (now) => {
    if (buckets.size <= 500) return;
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, fresh);
      }
    }
  };

  return function checkRateLimit(key, now = Date.now()) {
    const id = typeof key === "string" && key.trim() ? key.trim() : "anonymous";
    prune(now);

    const existing = buckets.get(id) || [];
    const recent = existing.filter((t) => now - t < windowMs);

    if (recent.length >= maxRequests) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      buckets.set(id, recent);
      return { allowed: false, remaining: 0, retryAfterSec };
    }

    recent.push(now);
    buckets.set(id, recent);
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - recent.length),
      retryAfterSec: 0,
    };
  };
}
