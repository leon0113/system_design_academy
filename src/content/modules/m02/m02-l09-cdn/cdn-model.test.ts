import { describe, expect, it } from 'vitest';
import { REGIONS, averageFirstByteMs, dailyGb, edgeStats, firstByteMs, originGbPerDay, ttlHitRatio } from './cdn-model';

const dhaka = REGIONS.find((r) => r.id === 'dhaka');
const london = REGIONS.find((r) => r.id === 'london');

describe('ttlHitRatio', () => {
  it('one request per second with a 60 s TTL: 60 hits for every miss', () => {
    expect(ttlHitRatio(1, 60)).toBeCloseTo(60 / 61, 10);
  });

  it('a rarely requested file almost always misses', () => {
    expect(ttlHitRatio(1 / 3600, 60)).toBeLessThan(0.02);
  });

  it('no TTL, no hits', () => {
    expect(ttlHitRatio(100, 0)).toBe(0);
  });
});

describe('edgeStats', () => {
  it('a longer TTL raises the hit ratio and lowers origin load', () => {
    const short = edgeStats(100, 60, 1000);
    const long = edgeStats(100, 86_400, 1000);
    expect(long.hitRatio).toBeGreaterThan(short.hitRatio);
    expect(long.originRps).toBeLessThan(short.originRps);
  });

  it('more different files (a long tail) lowers the hit ratio', () => {
    expect(edgeStats(100, 3600, 1_000_000).hitRatio).toBeLessThan(edgeStats(100, 3600, 100).hitRatio);
  });

  it('origin load equals total traffic times the miss ratio', () => {
    const s = edgeStats(50, 300, 500);
    expect(s.originRps).toBeCloseTo(50 * (1 - s.hitRatio), 8);
  });

  it('a single file reduces to the one-file formula', () => {
    expect(edgeStats(2, 30, 1).hitRatio).toBeCloseTo(ttlHitRatio(2, 30), 10);
  });
});

describe('first byte', () => {
  it('London without a CDN pays three long round trips', () => {
    expect(london && firstByteMs(london, false, false)).toBe(510);
  });

  it('a hit is served entirely by the nearby edge; a miss adds one trip to the origin', () => {
    expect(london && firstByteMs(london, true, true)).toBe(30);
    expect(london && firstByteMs(london, true, false)).toBe(200);
  });

  it('the average mixes hits and misses', () => {
    expect(dhaka && averageFirstByteMs(dhaka, true, 0.9)).toBeCloseTo(0.9 * 30 + 0.1 * 90, 10);
  });
});

describe('originGbPerDay', () => {
  it('only misses leave the origin', () => {
    expect(originGbPerDay(100_000, 2, 0.95, true)).toBeCloseTo(10, 10);
    expect(originGbPerDay(100_000, 2, 0.95, false)).toBe(200);
  });
});

describe('dailyGb', () => {
  it('10 requests per second of 100 KB files is 86.4 GB a day', () => {
    expect(dailyGb(10, 100)).toBeCloseTo(86.4, 10);
  });
});
