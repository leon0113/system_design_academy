import { describe, expect, it } from 'vitest';
import { nPlusOne, plan } from './query-model';

describe('toy planner', () => {
  it('picks the nested loop with indexes and fresh statistics', () => {
    const r = plan({ emailIndex: true, ordersIndex: 'user_id', freshStats: true, userOrders: 100 });
    expect(r.chosen.name).toContain('Nested Loop');
    expect(r.chosen).toBe(r.bestActual);
    expect(Math.round(r.chosen.actualCost)).toBe(441);
  });

  it('stale statistics make it choose the slower hash join', () => {
    const r = plan({ emailIndex: true, ordersIndex: 'user_id', freshStats: false, userOrders: 100 });
    expect(r.estUsers).toBe(5000);
    expect(r.chosen.name).toContain('Hash Join');
    expect(r.bestActual.name).toContain('Nested Loop');
    expect(r.chosen.actualCost / r.bestActual.actualCost).toBeGreaterThan(50);
  });

  it('only the hash join is possible without an orders index', () => {
    const r = plan({ emailIndex: false, ordersIndex: 'none', freshStats: true, userOrders: 100 });
    expect(r.candidates).toHaveLength(1);
    expect(r.chosen.tree.children[0]!.op).toBe('Sort');
  });

  it('composite index removes the sort and reads only 20 entries for one user', () => {
    const r = plan({ emailIndex: true, ordersIndex: 'user_id_created_at', freshStats: true, userOrders: 20_000 });
    expect(r.chosen.name).toContain('Nested Loop');
    expect(r.chosen.tree.children[0]!.op).toBe('Nested Loop');
    expect(Math.round(r.chosen.actualCost)).toBe(16 + 12 + 80);
  });
});

describe('N+1', () => {
  it('counts queries and time for each strategy', () => {
    const [n1, batch, join] = nPlusOne({ items: 50, roundTripMs: 1, queryMs: 0.2, perRowMs: 0.01 });
    expect(n1!.queries).toBe(51);
    expect(batch!.queries).toBe(2);
    expect(join!.queries).toBe(1);
    expect(n1!.totalMs).toBeCloseTo(1.7 + 50 * 1.21, 6);
    expect(batch!.totalMs).toBeCloseTo(3.4, 6);
    expect(join!.totalMs).toBeCloseTo(2.2, 6);
  });
});
