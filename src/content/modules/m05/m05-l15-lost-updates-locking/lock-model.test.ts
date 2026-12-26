import { describe, expect, it } from 'vitest';
import { contention, twoAdmins, type Method } from './lock-model';

const base = { buyers: 10, stock: 100, logicMs: 20, writeMs: 1 };

describe('contention', () => {
  it('read-modify-write loses all but one update', () => {
    const r = contention({ ...base, method: 'read-modify-write' });
    expect(r).toMatchObject({ orders: 10, finalStock: 99, expectedStock: 90, lostUpdates: 9, correct: false });
  });

  it('read-modify-write oversells when only one item is left', () => {
    const r = contention({ ...base, stock: 1, method: 'read-modify-write' });
    expect(r.orders).toBe(10);
    expect(r.expectedStock).toBe(-9);
    expect(r.correct).toBe(false);
  });

  it('all safe methods end with the right stock', () => {
    for (const method of ['atomic', 'for-update', 'auto-detect', 'optimistic'] as Method[]) {
      const r = contention({ ...base, method });
      expect(r).toMatchObject({ orders: 10, finalStock: 90, correct: true, lostUpdates: 0 });
    }
  });

  it('pessimistic waits grow linearly, optimistic retries grow quadratically', () => {
    const p = contention({ ...base, method: 'for-update' });
    const o = contention({ ...base, method: 'optimistic' });
    expect(p.worstWaitMs).toBe(10 * 21);
    expect(p.retries).toBe(0);
    expect(o.retries).toBe(45); // 9 + 8 + ... + 1
    expect(o.attempts).toBe(55);
    expect(o.worstWaitMs).toBe(10 * 21);
  });

  it('atomic only serializes the short write', () => {
    expect(contention({ ...base, method: 'atomic' }).worstWaitMs).toBe(20 + 10);
  });

  it('with little stock, optimistic stops retrying once stock is gone', () => {
    const r = contention({ ...base, stock: 2, method: 'optimistic' });
    expect(r).toMatchObject({ orders: 2, rejected: 8, retries: 9 + 8, attempts: 10 + 9 + 8 });
  });
});

describe('two admins', () => {
  it('whole-row save silently drops the first change', () => {
    const r = twoAdmins('whole-row');
    expect(r.final).toEqual({ price: 1000, description: 'নতুন বর্ণনা', version: 3 });
    expect(r.lost).toHaveLength(1);
  });

  it('version check detects the conflict and keeps both changes', () => {
    const r = twoAdmins('version-check');
    expect(r.final).toEqual({ price: 900, description: 'নতুন বর্ণনা', version: 3 });
    expect(r.lost).toEqual([]);
    expect(r.log.some((l) => l.includes('conflict'))).toBe(true);
  });
});
