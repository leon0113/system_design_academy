import { describe, expect, it } from 'vitest';
import { MODES, SCENARIOS, keyStorage, retryAfterExpiry, simulate } from './idempotency-model';

describe('simulate', () => {
  it('without a key, a retry charges twice', () => {
    expect(simulate('none', 'retry').charges).toBe(2);
  });
  it('any stored key fixes a retry that arrives later', () => {
    expect(simulate('checkThenInsert', 'retry').charges).toBe(1);
    expect(simulate('atomic', 'retry').charges).toBe(1);
  });
  it('a double click beats check-then-insert but not an atomic claim (same as race.ts)', () => {
    expect(simulate('checkThenInsert', 'doubleClick').charges).toBe(2);
    const a = simulate('atomic', 'doubleClick');
    expect(a.charges).toBe(1);
    expect(a.responses[1]).toContain('409');
  });
  it('only a fingerprint catches a reused key with a different body', () => {
    expect(simulate('checkThenInsert', 'differentBody').verdict).toBe('error');
    expect(simulate('atomic', 'differentBody').responses[1]).toContain('422');
  });
  it('a crash after charging needs the key passed to the gateway', () => {
    expect(simulate('atomic', 'crash', false).charges).toBe(2);
    expect(simulate('atomic', 'crash', true).charges).toBe(1);
    expect(simulate('none', 'crash', true).charges).toBe(2);
  });
  it('every combination explains itself', () => {
    for (const m of MODES) for (const s of SCENARIOS) for (const d of [false, true]) {
      const o = simulate(m.value, s.value, d);
      expect(o.timeline.length).toBeGreaterThan(1);
      expect(o.responses.length).toBeGreaterThan(1);
      expect(o.orders).toBeLessThanOrEqual(o.charges);
    }
  });
});

describe('key storage (same as the worked example)', () => {
  it('5 requests per second kept for 24 hours at 500 bytes is 432,000 rows and 216 MB', () => {
    expect(keyStorage(5, 24, 500)).toEqual({ rows: 432_000, megabytes: 216 });
  });
  it('7 days is 7 times that', () => {
    expect(keyStorage(5, 168, 500).megabytes).toBe(1512);
  });
  it('flags retries that outlive the key', () => {
    expect(retryAfterExpiry(24, 72)).toBe(true);
    expect(retryAfterExpiry(24, 1)).toBe(false);
  });
});
