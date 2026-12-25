import { describe, expect, it } from 'vitest';
import { HIT_MS, MISS_MS, RESOLVERS, evaluateTtl, staleCurve, staleShareAt } from './dns-model';

describe('evaluateTtl', () => {
  it('matches the hand calculation for TTL 300 s and 10 lookups per minute', () => {
    const r = evaluateTtl({ ttlSeconds: 300, lookupsPerResolverPerMinute: 10, sticky: false });
    // 10 per minute = 1 every 6 s; 300 / 6 = 50 cached lookups per fetch -> 50/51
    expect(r.hitRatio).toBeCloseTo(50 / 51, 6);
    // each resolver fetches every 300 + 6 = 306 s -> 3600 / 306 = 11.76 per hour, 100 resolvers
    expect(r.authoritativePerHour).toBeCloseTo(1176.5, 0);
    expect(r.avgLookupMs).toBeCloseTo((50 / 51) * HIT_MS + (1 / 51) * MISS_MS, 6);
    expect(r.secondsUntilAllNew).toBe(300);
  });

  it('with TTL 0 every lookup is a full search', () => {
    const r = evaluateTtl({ ttlSeconds: 0, lookupsPerResolverPerMinute: 60, sticky: false });
    expect(r.hitRatio).toBe(0);
    expect(r.avgLookupMs).toBe(MISS_MS);
    expect(r.authoritativePerHour).toBeCloseTo(RESOLVERS * 3600, 6);
  });

  it('a longer TTL means fewer authoritative queries and faster lookups', () => {
    const short = evaluateTtl({ ttlSeconds: 60, lookupsPerResolverPerMinute: 10, sticky: false });
    const long = evaluateTtl({ ttlSeconds: 86400, lookupsPerResolverPerMinute: 10, sticky: false });
    expect(long.authoritativePerHour).toBeLessThan(short.authoritativePerHour / 100);
    expect(long.avgLookupMs).toBeLessThan(short.avgLookupMs);
    expect(long.secondsUntilAllNew).toBe(86400);
  });

  it('sticky resolvers stretch the switch time to at least one hour', () => {
    expect(evaluateTtl({ ttlSeconds: 60, lookupsPerResolverPerMinute: 10, sticky: true }).secondsUntilAllNew).toBe(3600);
    expect(evaluateTtl({ ttlSeconds: 86400, lookupsPerResolverPerMinute: 10, sticky: true }).secondsUntilAllNew).toBe(86400);
  });
});

describe('staleShareAt', () => {
  it('falls linearly from everyone to no one over one TTL', () => {
    expect(staleShareAt(0, 300, false)).toBe(1);
    expect(staleShareAt(150, 300, false)).toBeCloseTo(0.5, 6);
    expect(staleShareAt(300, 300, false)).toBe(0);
    expect(staleShareAt(900, 300, false)).toBe(0);
  });

  it('leaves 5% fading slowly when some resolvers ignore a short TTL', () => {
    // after the 60 s TTL the normal 95% are done; sticky 5% hold up to 3600 s
    expect(staleShareAt(60, 60, true)).toBeCloseTo(0.05 * (1 - 60 / 3600), 6);
    expect(staleShareAt(1800, 60, true)).toBeCloseTo(0.025, 6);
    expect(staleShareAt(3600, 60, true)).toBe(0);
  });
});

describe('staleCurve', () => {
  it('starts at 100% and ends at 0%', () => {
    const curve = staleCurve(300, false);
    expect(curve[0]).toEqual({ minute: 0, old: 100 });
    expect(curve.at(-1)?.old).toBe(0);
    expect(curve.at(-1)?.minute ?? 0).toBeCloseTo(5.5, 2);
  });
});
