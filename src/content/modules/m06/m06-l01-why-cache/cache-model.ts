/**
 * Pure model for the "why cache" lesson.
 * Simplifications (also listed in the lab):
 * - Popularity follows a Zipf curve: the item ranked i gets weight 1 / i^s.
 * - The cache holds exactly the most popular items and never expires them (TTL comes in lesson 4).
 * - Latencies are fixed assumptions, not benchmarks.
 */

export type Skew = 'flat' | 'mid' | 'high';
export type Where = 'none' | 'local' | 'shared';

export const SKEW_S: Record<Skew, number> = { flat: 0, mid: 0.8, high: 1 };

/** Assumed latencies, in milliseconds. */
export const LOCAL_MS = 0.01; // in-process Map lookup
export const SHARED_MS = 0.5; // Redis in the same data center: one network round trip
export const DB_MS = 6; // one product query on a replica, network included

/** Queries one product page needs: product, price and stock, review summary, category. */
export const QUERIES_PER_PAGE = 4;
/** Two read replicas, each assumed to handle 2,500 queries per second comfortably. */
export const DB_CAPACITY_QPS = 5000;

/** Fraction of all requests that go to the k most popular of n items. */
export function topShare(n: number, s: number, k: number): number {
  const kk = Math.max(0, Math.min(n, Math.floor(k)));
  let top = 0;
  let all = 0;
  for (let i = 1; i <= n; i++) {
    const w = 1 / Math.pow(i, s);
    all += w;
    if (i <= kk) top += w;
  }
  return all === 0 ? 0 : top / all;
}

/** Average latency of one lookup: every request pays the cache check, misses also pay the database. */
export function averageLatency(hit: number, cacheMs: number, dbMs: number): number {
  return hit * cacheMs + (1 - hit) * (cacheMs + dbMs);
}

export interface CacheInput {
  pagesPerSecond: number;
  products: number;
  skew: Skew;
  cachedItems: number;
  where: Where;
  servers: number;
  itemKb: number;
}

export interface CacheOutput {
  hit: number;
  queriesPerSecond: number;
  dbQps: number;
  dbUtilization: number;
  avgMs: number;
  memoryMb: number;
  copiesPerKey: number;
  coldDbQps: number;
}

export function evaluate(input: CacheInput): CacheOutput {
  const { pagesPerSecond, products, skew, cachedItems, where, servers, itemKb } = input;
  const queriesPerSecond = pagesPerSecond * QUERIES_PER_PAGE;
  const hit = where === 'none' ? 0 : topShare(products, SKEW_S[skew], cachedItems);
  const cacheMs = where === 'local' ? LOCAL_MS : where === 'shared' ? SHARED_MS : 0;
  const copiesPerKey = where === 'local' ? servers : where === 'shared' ? 1 : 0;
  const dbQps = queriesPerSecond * (1 - hit);
  return {
    hit,
    queriesPerSecond,
    dbQps,
    dbUtilization: dbQps / DB_CAPACITY_QPS,
    avgMs: averageLatency(hit, cacheMs, DB_MS),
    memoryMb: where === 'none' ? 0 : (Math.min(cachedItems, products) * itemKb * copiesPerKey) / 1000,
    copiesPerKey,
    // Right after a restart the cache is empty: every query goes to the database.
    coldDbQps: queriesPerSecond,
  };
}

/** Cache sizes on the chart, as a percent of all products: dense at the start where the curve is steep. */
export const CURVE_PERCENTS = [0, 0.5, 1, 2, 3, 5, 7.5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 100];

/** Hit ratio (percent) for growing cache sizes, for the chart. */
export function hitCurve(products: number, skew: Skew): { percent: number; hit: number }[] {
  return CURVE_PERCENTS.map((percent) => ({
    percent,
    hit: Math.round(topShare(products, SKEW_S[skew], (products * percent) / 100) * 1000) / 10,
  }));
}
