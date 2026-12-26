import { describe, expect, it } from 'vitest';
import { FIXED_PARTITIONS, dynamicPartitions, fixedAssignment, hopsTo, modStayFraction, rebalance, routePath } from './rebalance-model';

describe('rebalance model', () => {
  it('hash mod N keeps only 1/lcm-period of keys in place', () => {
    expect(modStayFraction(4, 5)).toBeCloseTo(0.2, 10);
    expect(modStayFraction(10, 11)).toBeCloseTo(1 / 11, 10);
    const r = rebalance('mod', 4, 5);
    expect(r.moved).toBeGreaterThan(0.75);
    expect(r.moved).toBeLessThan(0.85);
  });

  it('fixed partitions move close to the ideal amount and stay balanced', () => {
    const r = rebalance('fixed', 4, 5);
    expect(Math.abs(r.moved - r.ideal)).toBeLessThan(0.03);
    expect(r.skew).toBeLessThan(1.1);
    const a = fixedAssignment(5);
    expect(a).toHaveLength(FIXED_PARTITIONS);
    const counts = [0, 1, 2, 3, 4].map((n) => a.filter((x) => x === n).length);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  });

  it('adding a node only moves partitions to the new node', () => {
    const before = fixedAssignment(4);
    const after = fixedAssignment(5);
    after.forEach((o, p) => {
      if (o !== before[p]) expect(o).toBe(4);
    });
  });

  it('more tokens per node give a fairer ring', () => {
    const one = rebalance('vnode', 4, 5, 1);
    const many = rebalance('vnode', 4, 5, 256);
    expect(one.skew).toBeGreaterThan(2);
    expect(many.skew).toBeLessThan(1.15);
    expect(many.moved).toBeLessThan(0.3);
  });

  it('dynamic partitioning splits in halves under the size limit', () => {
    expect(dynamicPartitions(0, 10, 1)).toEqual({ count: 1, sizeGb: 0 });
    expect(dynamicPartitions(25, 10, 1).count).toBe(4);
    expect(dynamicPartitions(2000, 10, 1)).toEqual({ count: 256, sizeGb: 7.8125 });
    expect(dynamicPartitions(5, 10, 8).count).toBe(8);
  });

  it('routing hops: fresh vs stale metadata', () => {
    expect(hopsTo('client', false)).toBe(1);
    expect(hopsTo('client', true)).toBe(2);
    expect(hopsTo('any-node', false)).toBe(2);
    expect(hopsTo('any-node', true)).toBe(3);
    expect(hopsTo('routing-tier', true)).toBe(3);
    expect(routePath('routing-tier', true).length).toBe(5);
  });
});
