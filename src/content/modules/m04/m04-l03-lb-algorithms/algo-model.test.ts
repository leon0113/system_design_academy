import { describe, expect, it } from 'vitest';
import { ALGOS, hash32, percentile, remap, simulate, smoothWeighted } from './algo-model';

describe('smooth weighted round robin', () => {
  it('spreads the heavy server instead of sending it a burst', () => {
    expect(smoothWeighted([5, 1, 1], 7)).toEqual([0, 0, 1, 0, 2, 0, 0]);
    expect(smoothWeighted([2, 2, 1], 5)).toEqual([0, 1, 2, 0, 1]);
  });
});

describe('simulate', () => {
  it('with only fast requests and equal servers, every spreading algorithm is fine', () => {
    for (const a of ALGOS.filter((x) => x.value !== 'iphash')) {
      const r = simulate({ algo: a.value, pool: 'equal', rps: 100, slowPct: 0 });
      expect(r.p95).toBe(40);
      expect(r.errorPct).toBe(0);
    }
  });

  it('round robin overloads a slower server; least connections adapts', () => {
    const rr = simulate({ algo: 'rr', pool: 'old', rps: 100, slowPct: 10 });
    const lc = simulate({ algo: 'leastconn', pool: 'old', rps: 100, slowPct: 10 });
    const wrr = simulate({ algo: 'wrr', pool: 'old', rps: 100, slowPct: 10 });
    expect(rr.p95).toBeGreaterThan(lc.p95 * 10);
    expect(wrr.share[2]).toBeCloseTo(0.2, 2);
    expect(lc.share[2]).toBeLessThan(0.25);
  });

  it('least connections pours traffic into a server that fails fast', () => {
    const rr = simulate({ algo: 'rr', pool: 'broken', rps: 100, slowPct: 10 });
    const lc = simulate({ algo: 'leastconn', pool: 'broken', rps: 100, slowPct: 10 });
    const p2c = simulate({ algo: 'p2c', pool: 'broken', rps: 100, slowPct: 10 });
    expect(rr.errorPct).toBeCloseTo(33.3, 0);
    expect(lc.errorPct).toBeGreaterThan(75);
    expect(p2c.errorPct).toBeGreaterThan(55);
    expect(p2c.errorPct).toBeLessThan(lc.errorPct);
  });

  it('IP hash piles a big NAT address onto one server', () => {
    const r = simulate({ algo: 'iphash', pool: 'equal', rps: 100, slowPct: 10 });
    expect(Math.max(...r.share)).toBeGreaterThan(0.5);
    expect(hash32('198.51.100.7')).toBe(hash32('198.51.100.7'));
  });

  it('is deterministic for the same input', () => {
    const a = simulate({ algo: 'p2c', pool: 'equal', rps: 120, slowPct: 12 });
    const b = simulate({ algo: 'p2c', pool: 'equal', rps: 120, slowPct: 12 });
    expect(a).toEqual(b);
  });
});

describe('percentile', () => {
  it('uses the nearest-rank method', () => {
    const xs = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(percentile(xs, 0.95)).toBe(95);
    expect(percentile(xs, 0.5)).toBe(50);
    expect(percentile([], 0.5)).toBe(0);
  });
});

describe('remap', () => {
  it('hash mod N moves about n/(n+1) of keys when one server is added', () => {
    expect(remap(3, 4, 'mod').movedPct).toBeGreaterThan(72);
    expect(remap(3, 4, 'mod').movedPct).toBeLessThan(78);
    expect(remap(10, 11, 'mod').movedPct).toBeGreaterThan(88);
  });

  it('a consistent-hash ring moves only a small share', () => {
    expect(remap(3, 4, 'ring').movedPct).toBeLessThan(30);
    expect(remap(10, 11, 'ring').movedPct).toBeLessThan(12);
    expect(remap(4, 4, 'ring').movedPct).toBe(0);
  });
});
