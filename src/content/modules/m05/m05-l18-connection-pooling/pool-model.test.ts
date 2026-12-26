import { describe, expect, it } from 'vitest';
import { erlangC, perRequestCost, poolModel, type PoolInput } from './pool-model';

const base: PoolInput = { servers: 4, poolSize: 10, rps: 1600, holdMs: 20, maxConnections: 100, dbCores: 8, leakPercent: 0 };

describe('erlangC', () => {
  it('one server equals utilization', () => {
    expect(erlangC(1, 0.5)).toBeCloseTo(0.5, 10);
  });
  it('known value c=2, a=1 is 1/3', () => {
    expect(erlangC(2, 1)).toBeCloseTo(1 / 3, 10);
  });
  it('saturated pool always waits', () => {
    expect(erlangC(10, 10)).toBe(1);
  });
});

describe('poolModel', () => {
  it("Little's law: 400 rps × 20 ms = 8 busy of 10", () => {
    const r = poolModel(base);
    expect(r.perServerRps).toBe(400);
    expect(r.inUse).toBeCloseTo(8, 10);
    expect(r.utilization).toBeCloseTo(0.8, 10);
    expect(r.overloaded).toBe(false);
    expect(r.waitProbability).toBeGreaterThan(0.3);
    expect(r.waitProbability).toBeLessThan(0.5);
  });
  it('overload builds a backlog', () => {
    const r = poolModel({ ...base, holdMs: 30 }); // 12 busy needed, 10 available
    expect(r.overloaded).toBe(true);
    expect(r.backlogAfter10s).toBe(667); // (400 − 333.3) × 10
  });
  it('autoscaling past max_connections', () => {
    expect(poolModel({ ...base, servers: 15, rps: 1600 }).refused).toBe(50);
    expect(poolModel(base).refused).toBe(0);
  });
  it('1% leak empties a pool of 10 at 200 rps in 5 s', () => {
    const r = poolModel({ ...base, servers: 8, leakPercent: 1 });
    expect(r.perServerRps).toBe(200);
    expect(r.secondsToExhaustion).toBeCloseTo(5, 10);
  });
  it('flags too many active queries for the cores', () => {
    expect(poolModel({ ...base, rps: 3000, poolSize: 50, servers: 4 }).dbBusy).toBe(true);
    expect(poolModel(base).dbBusy).toBe(true); // 32 active > 16
    expect(poolModel({ ...base, rps: 400 }).dbBusy).toBe(false);
  });
});

describe('perRequestCost', () => {
  it('connect 8 ms + query 2 ms, 100 requests', () => {
    const r = perRequestCost(8, 2, 100);
    expect(r.noPoolMs).toBe(1000);
    expect(r.poolMs).toBe(208);
  });
});
