import { describe, expect, it } from 'vitest';
import { appTierAvailability, evaluate, loadPerServer, parallel, START, type SpofInput } from './spof-model';

const withCopies = (copies: Partial<SpofInput['copies']>, extra: Partial<SpofInput> = {}): SpofInput => ({
  ...START,
  ...extra,
  copies: { ...START.copies, ...copies },
});

describe('parallel and app tier', () => {
  it('parallel copies multiply the failure chance', () => {
    expect(parallel(0.999, 2)).toBeCloseTo(0.999999, 9);
  });
  it('app tier needs 3 servers up: exactly 3 is weaker than one server', () => {
    expect(appTierAvailability(3)).toBeCloseTo(0.995 ** 3, 9);
    expect(appTierAvailability(4)).toBeGreaterThan(0.9998);
  });
});

describe('evaluate', () => {
  it('starting design: every part is a SPOF and the shop is down about 50 hours a year', () => {
    const r = evaluate(START);
    expect(r.spofs).toEqual(['lb', 'app', 'redis', 'db', 'payment', 'zone']);
    expect(r.availability).toBeCloseTo(0.995 ** 3 * 0.999 ** 5, 6); // about 98.02%
    expect(r.downtimeHoursPerYear).toBeGreaterThan(150);
    expect(r.status).toBe('up');
  });

  it('a failed single copy takes the shop down; with two copies it stays up', () => {
    expect(evaluate({ ...START, failed: { ...START.failed, db: 1 } }).status).toBe('down');
    const two = withCopies({ db: 2 }, { failed: { ...START.failed, db: 1 } });
    expect(evaluate(two).status).toBe('up');
  });

  it('losing one of exactly 3 needed app servers degrades the shop', () => {
    const r = evaluate({ ...START, failed: { ...START.failed, app: 1 } });
    expect(r.status).toBe('degraded');
  });

  it('two zones only help when every part is doubled', () => {
    const half = withCopies({ lb: 2, app: 6, redis: 2, db: 2, payment: 1 }, { twoZones: true });
    expect(evaluate(half).spofs).toContain('zone');
    const full = withCopies({ lb: 2, app: 6, redis: 2, db: 2, payment: 2 }, { twoZones: true });
    const r = evaluate(full);
    expect(r.spofs).toEqual([]);
    expect(r.downtimeHoursPerYear).toBeLessThan(0.1);
    expect(evaluate({ ...full, zoneDown: true }).status).toBe('up');
    expect(evaluate({ ...half, zoneDown: true }).status).toBe('down');
  });
});

describe('loadPerServer', () => {
  it('two servers at 70% cannot survive losing one', () => {
    expect(loadPerServer(0.7, 2, 1)).toBeCloseTo(1.4);
    expect(loadPerServer(0.5, 4, 1)).toBeCloseTo(0.667, 3);
  });
});
