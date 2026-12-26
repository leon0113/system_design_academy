import { describe, expect, it } from 'vitest';
import { raceOutcome, raceSteps, runCheckout } from './tx-model';

const base = { useTx: false, crashAfter: 0 as const, ackLost: false, retry: false, idempotencyKey: false };

describe('checkout', () => {
  it('happy path keeps every invariant', () => {
    const r = runCheckout(base);
    expect(r.state).toEqual({ stock: 9, orders: ['order-1'], payments: 1, orderCount: 1 });
    expect(r.invariants.every((i) => i.ok)).toBe(true);
  });

  it('crash without a transaction leaves a half-done checkout', () => {
    const r = runCheckout({ ...base, crashAfter: 2 });
    expect(r.state).toEqual({ stock: 9, orders: ['order-1'], payments: 0, orderCount: 0 });
    expect(r.invariants.filter((i) => !i.ok).map((i) => i.label)).toHaveLength(2);
  });

  it('crash inside a transaction rolls everything back, retry then succeeds', () => {
    const r = runCheckout({ ...base, useTx: true, crashAfter: 2, retry: true });
    expect(r.attempts).toHaveLength(2);
    expect(r.attempts[0]!.clientSaw).toBe('error');
    expect(r.state).toEqual({ stock: 9, orders: ['order-2'], payments: 1, orderCount: 1 });
    expect(r.invariants.every((i) => i.ok)).toBe(true);
  });

  it('retry without a transaction after a crash makes things worse', () => {
    const r = runCheckout({ ...base, crashAfter: 1, retry: true });
    expect(r.state.stock).toBe(8);
    expect(r.invariants[0]!.ok).toBe(false);
  });

  it('lost ack + retry creates a duplicate order unless an idempotency key is used', () => {
    const dup = runCheckout({ ...base, useTx: true, ackLost: true, retry: true });
    expect(dup.state.orders).toHaveLength(2);
    expect(dup.invariants[3]!.ok).toBe(false);
    const safe = runCheckout({ ...base, useTx: true, ackLost: true, retry: true, idempotencyKey: true });
    expect(safe.state.orders).toEqual(['cart-7f3a']);
    expect(safe.attempts[1]!.clientSaw).toBe('success');
    expect(safe.invariants.every((i) => i.ok)).toBe(true);
  });
});

describe('race', () => {
  it('read-modify-write loses an update', () => {
    const s = raceSteps('read-modify-write', 5);
    const o = raceOutcome(s, 5);
    expect(o.finalStock).toBe(4);
    expect(o.orders).toBe(2);
    expect(o.lostUpdate).toBe(true);
  });

  it('read-modify-write oversells the last item', () => {
    const o = raceOutcome(raceSteps('read-modify-write', 1), 1);
    expect(o.orders).toBe(2);
    expect(o.oversold).toBe(true);
  });

  it('atomic update with a condition never oversells', () => {
    const o = raceOutcome(raceSteps('atomic', 1), 1);
    expect(o.orders).toBe(1);
    expect(o.finalStock).toBe(0);
    expect(o.oversold || o.lostUpdate).toBe(false);
    expect(raceOutcome(raceSteps('atomic', 5), 5).finalStock).toBe(3);
  });
});
