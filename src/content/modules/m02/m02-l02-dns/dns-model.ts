/**
 * DNS caching model for the TTL lab. Pure functions, no randomness.
 *
 * Simplifications (also listed in the lab):
 * - Lookups reach each resolver as a steady random stream (Poisson), so a resolver
 *   asks the authoritative server once per (TTL + average gap between lookups).
 * - Latency is two fixed numbers: an answer from the resolver's cache, and a full search.
 * - After a record changes, each resolver's remaining cache time is spread evenly between 0 and TTL.
 * - "Sticky" resolvers keep answers longer than the TTL: STICKY_SHARE of them keep it up to STICKY_HOLD_SECONDS.
 */

export const RESOLVERS = 100;
export const HIT_MS = 10;
export const MISS_MS = 130;
export const STICKY_SHARE = 0.05;
export const STICKY_HOLD_SECONDS = 3600;

export interface TtlInput {
  ttlSeconds: number;
  lookupsPerResolverPerMinute: number;
  sticky: boolean;
}

export interface TtlResult {
  /** Share of lookups a resolver answers from its cache, 0..1. */
  hitRatio: number;
  /** Questions all resolvers together send to the shop's authoritative server per hour. */
  authoritativePerHour: number;
  /** Average time a customer waits for a DNS answer, in ms. */
  avgLookupMs: number;
  /** Seconds after a record change until every resolver gives the new IP. */
  secondsUntilAllNew: number;
}

export function evaluateTtl({ ttlSeconds, lookupsPerResolverPerMinute, sticky }: TtlInput): TtlResult {
  const ttl = Math.max(0, ttlSeconds);
  const perSecond = Math.max(lookupsPerResolverPerMinute, 0.0001) / 60;
  const cachedLookups = perSecond * ttl; // lookups that arrive while one cached answer is valid
  const hitRatio = cachedLookups / (cachedLookups + 1);
  const fetchesPerHourEach = 3600 / (ttl + 1 / perSecond);
  const avgLookupMs = hitRatio * HIT_MS + (1 - hitRatio) * MISS_MS;
  const secondsUntilAllNew = sticky ? Math.max(ttl, STICKY_HOLD_SECONDS) : ttl;
  return { hitRatio, authoritativePerHour: RESOLVERS * fetchesPerHourEach, avgLookupMs, secondsUntilAllNew };
}

/** Share of customers (0..1) still sent to the old IP, t seconds after the record changed. */
export function staleShareAt(tSeconds: number, ttlSeconds: number, sticky: boolean): number {
  const fade = (hold: number) => (hold <= 0 ? 0 : Math.max(0, 1 - tSeconds / hold));
  if (!sticky) return fade(ttlSeconds);
  return (1 - STICKY_SHARE) * fade(ttlSeconds) + STICKY_SHARE * fade(Math.max(ttlSeconds, STICKY_HOLD_SECONDS));
}

/** Points for the chart: minutes after the change vs percent of customers on the old IP. */
export function staleCurve(ttlSeconds: number, sticky: boolean, points = 41): { minute: number; old: number }[] {
  const end = Math.max(60, evaluateTtl({ ttlSeconds, lookupsPerResolverPerMinute: 1, sticky }).secondsUntilAllNew) * 1.1;
  return Array.from({ length: points }, (_, i) => {
    const t = (end * i) / (points - 1);
    return { minute: Number((t / 60).toFixed(2)), old: Number((staleShareAt(t, ttlSeconds, sticky) * 100).toFixed(1)) };
  });
}
