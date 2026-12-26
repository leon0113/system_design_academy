import { describe, expect, it } from 'vitest';
import { fnv1a, generateOrders, hashPartition, simulateShards, slowFanout } from './shard-model';

describe('shard model', () => {
  it('FNV-1a matches known values and spreads into range', () => {
    expect(fnv1a('')).toBe(0x811c9dc5);
    expect(fnv1a('a')).toBe(0xe40c292c);
    for (const k of ['1', '2', 'seller-42']) {
      const p = hashPartition(k, 4);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(4);
    }
  });

  it('flash workload sends 40% of orders to the hot seller', () => {
    const orders = generateOrders('flash');
    expect(orders.filter((o) => o.sellerId === 42).length / orders.length).toBeCloseTo(0.4, 2);
  });

  it('range partitioning puts every new order on the last shard', () => {
    const r = simulateShards('range-time', 'normal', 4);
    expect(r.load).toEqual([0, 0, 0, 6000]);
    expect(r.skew).toBe(4);
    expect(r.recentQueryShards).toBe(1);
  });

  it('hashing the order id spreads load evenly but range scans touch every shard', () => {
    const r = simulateShards('hash-order', 'normal', 4);
    expect(r.skew).toBeLessThan(1.05);
    expect(r.recentQueryShards).toBe(4);
    expect(r.sellerQueryShards).toBe(4);
  });

  it('a hot seller makes hash-by-seller skewed even though the hash is fair', () => {
    const normal = simulateShards('hash-seller', 'normal', 4);
    const flash = simulateShards('hash-seller', 'flash', 4);
    expect(normal.skew).toBeLessThan(1.25);
    expect(flash.skew).toBeGreaterThan(2.2);
    expect(flash.sellerQueryShards).toBe(1);
  });

  it('fan-out makes slow answers likely', () => {
    expect(slowFanout(8)).toBeCloseTo(0.0773, 3);
    expect(slowFanout(32)).toBeCloseTo(0.275, 3);
  });
});
