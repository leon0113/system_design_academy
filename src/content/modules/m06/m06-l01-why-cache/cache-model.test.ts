import { describe, expect, it } from 'vitest';
import { DB_MS, SHARED_MS, averageLatency, evaluate, hitCurve, topShare } from './cache-model';

const base = { pagesPerSecond: 2000, products: 10000, skew: 'high' as const, cachedItems: 200, servers: 4, itemKb: 2 };

describe('topShare', () => {
  it('flat popularity: caching 2% of items catches 2% of requests', () => {
    expect(topShare(10000, 0, 200)).toBeCloseTo(0.02);
  });
  it('strong skew (s = 1): the top 2% catch about 60%', () => {
    expect(topShare(10000, 1, 200)).toBeCloseTo(0.601, 3);
  });
  it('caching everything catches everything; nothing catches nothing', () => {
    expect(topShare(10000, 1, 10000)).toBeCloseTo(1);
    expect(topShare(10000, 1, 0)).toBe(0);
  });
});

describe('averageLatency', () => {
  it('matches the worked example: 90% hit is 1.1 ms, 99% is 0.56 ms', () => {
    expect(averageLatency(0.9, SHARED_MS, DB_MS)).toBeCloseTo(1.1);
    expect(averageLatency(0.99, SHARED_MS, DB_MS)).toBeCloseTo(0.56);
  });
  it('a cache that never hits is slower than no cache', () => {
    expect(averageLatency(0, SHARED_MS, DB_MS)).toBeGreaterThan(DB_MS);
  });
});

describe('evaluate', () => {
  it('no cache: 2,000 pages x 4 queries = 8,000 queries, 160% of the replicas', () => {
    const o = evaluate({ ...base, where: 'none' });
    expect(o.dbQps).toBe(8000);
    expect(o.dbUtilization).toBeCloseTo(1.6);
  });
  it('shared cache of the top 200: database load falls to about 3,200', () => {
    const o = evaluate({ ...base, where: 'shared' });
    expect(Math.round(o.dbQps)).toBe(3196);
    expect(o.memoryMb).toBeCloseTo(0.4);
  });
  it('in-process cache keeps one copy per server', () => {
    const o = evaluate({ ...base, where: 'local', cachedItems: 10000 });
    expect(o.memoryMb).toBe(80);
    expect(o.copiesPerKey).toBe(4);
  });
  it('after a restart every query reaches the database', () => {
    expect(evaluate({ ...base, where: 'shared' }).coldDbQps).toBe(8000);
  });
});

describe('hitCurve', () => {
  it('starts at 0, ends at 100 and never goes down', () => {
    const c = hitCurve(10000, 'mid');
    expect(c[0]!.hit).toBe(0);
    expect(c[c.length - 1]!.hit).toBe(100);
    for (let i = 1; i < c.length; i++) expect(c[i]!.hit).toBeGreaterThanOrEqual(c[i - 1]!.hit);
  });
});
