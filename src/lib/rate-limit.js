// Small in-memory fixed-window limiter. Best effort on serverless: each
// instance keeps its own counters. Used by login and article tracking.

const buckets = new Map();

export function getClientIp(headers) {
  const get = (name) =>
    typeof headers?.get === "function" ? headers.get(name) : headers?.[name];
  const forwarded = get("x-forwarded-for");
  if (forwarded) return String(forwarded).split(",")[0].trim() || "unknown";
  return get("x-real-ip") || "unknown";
}

function prune(now) {
  for (const [key, entry] of buckets) {
    if (now > entry.resetAt) buckets.delete(key);
  }
}

function live(key) {
  const entry = buckets.get(key);
  if (!entry) return null;
  if (Date.now() > entry.resetAt) {
    buckets.delete(key);
    return null;
  }
  return entry;
}

// Counts one hit for `key`. Returns true while the key is within `limit`.
export function hit(key, { limit, windowMs }) {
  const now = Date.now();
  if (buckets.size > 5000) prune(now);
  const entry = live(key);
  if (!entry) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return limit >= 1;
  }
  entry.count += 1;
  return entry.count <= limit;
}

// Read-only check: true once `key` has reached `limit` hits in its window.
export function isBlocked(key, limit) {
  const entry = live(key);
  return !!entry && entry.count >= limit;
}

export function reset(key) {
  buckets.delete(key);
}
