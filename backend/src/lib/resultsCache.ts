type CacheEntry = { expiresAt: number; payload: unknown };

const cache = new Map<string, CacheEntry>();
const DEFAULT_TTL_MS = 2_500;

export function getCachedResults<T>(key: string): T | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    cache.delete(key);
    return null;
  }
  return hit.payload as T;
}

export function setCachedResults(
  key: string,
  payload: unknown,
  ttlMs = DEFAULT_TTL_MS,
) {
  cache.set(key, { payload, expiresAt: Date.now() + ttlMs });
}

export function invalidateResultsCache(electionId: string) {
  cache.delete(`election-results:${electionId}`);
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of cache) {
    if (entry.expiresAt <= now) cache.delete(key);
  }
}, 30_000).unref?.();
