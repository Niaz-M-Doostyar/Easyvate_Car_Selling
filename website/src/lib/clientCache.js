'use client';

const cache = new Map();
const inflight = new Map();
const DEFAULT_TTL = 60_000; // 1 minute fresh window

/**
 * Lightweight client-side fetch cache with request deduplication.
 * Prevents duplicate API calls across Header, Footer, Home, and Inventory pages.
 */
export async function fetchCached(url, ttl = DEFAULT_TTL) {
  const now = Date.now();
  const entry = cache.get(url);

  if (entry && now - entry.ts < ttl) {
    return entry.data;
  }

  if (inflight.has(url)) {
    return inflight.get(url);
  }

  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      return res.json();
    })
    .then((data) => {
      cache.set(url, { data, ts: Date.now() });
      inflight.delete(url);
      return data;
    })
    .catch((err) => {
      inflight.delete(url);
      if (entry) return entry.data;
      throw err;
    });

  inflight.set(url, promise);
  return promise;
}

export function getCachedSync(url) {
  const entry = cache.get(url);
  return entry ? entry.data : null;
}
