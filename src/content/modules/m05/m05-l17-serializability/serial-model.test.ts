import { describe, expect, it } from 'vitest';
import { partitionedSerialLimit, timeline, workload, type WorkloadInput } from './serial-model';

const base: WorkloadInput = {
  tech: 'serial',
  txCount: 100,
  hotPercent: 10,
  roundTrips: 4,
  rttMs: 1,
  workMs: 1,
  storedProcedure: false,
  connections: 10,
  report: false,
  reportMs: 2000,
};

describe('timeline', () => {
  it('every technique keeps the slot rule', () => {
    for (const t of ['serial', '2pl', 'ssi'] as const) expect(timeline('slot', t).ok).toBe(true);
  });
  it('2PL deadlocks on read-then-write and aborts one; SSI aborts at commit without waiting', () => {
    const p = timeline('slot', '2pl');
    expect(p.aborts).toBe(1);
    expect(p.steps.some((x) => x.text.includes('deadlock'))).toBe(true);
    const s = timeline('slot', 'ssi');
    expect(s.aborts).toBe(1);
    expect(s.waitedMs).toBe(0);
    expect(s.steps.some((x) => x.kind === 'wait')).toBe(false);
  });
  it('a long report blocks writers only under 2PL', () => {
    expect(timeline('report', '2pl').waitedMs).toBe(3000);
    expect(timeline('report', 'ssi').waitedMs).toBe(0);
    expect(timeline('report', 'serial').waitedMs).toBe(0);
  });
});

describe('workload', () => {
  it('serial: interactive 5 ms vs stored procedure 1 ms', () => {
    expect(workload(base).totalMs).toBe(500);
    expect(workload({ ...base, storedProcedure: true }).totalMs).toBe(100);
  });
  it('2PL vs SSI under 10% contention', () => {
    const p = workload({ ...base, tech: '2pl' });
    expect(p.totalMs).toBe(50);
    expect(p.aborts).toBe(0);
    const s = workload({ ...base, tech: 'ssi' });
    expect(s.attempts).toBe(145); // 90 cold + 10+9+...+1
    expect(s.aborts).toBe(45);
    expect(s.totalMs).toBe(75);
  });
  it('no contention: 2PL and SSI equal and parallel', () => {
    expect(workload({ ...base, tech: '2pl', hotPercent: 0 }).totalMs).toBe(50);
    expect(workload({ ...base, tech: 'ssi', hotPercent: 0 }).totalMs).toBe(50);
  });
  it('a report adds its duration to every 2PL writer, nothing to SSI', () => {
    expect(workload({ ...base, tech: '2pl', report: true }).totalMs).toBe(2050);
    expect(workload({ ...base, tech: 'ssi', report: true }).totalMs).toBe(75);
  });
  it('heavy contention: SSI wastes far more work', () => {
    const s = workload({ ...base, tech: 'ssi', hotPercent: 50 });
    expect(s.aborts).toBe(405);
    expect(s.totalMs).toBe(255);
    expect(workload({ ...base, tech: '2pl', hotPercent: 50 }).totalMs).toBe(250);
  });
});

describe('partitionedSerialLimit', () => {
  it('10% cross-partition caps 8 × 20,000 at 10,000', () => {
    expect(partitionedSerialLimit(20000, 8, 0, 1000)).toBe(160000);
    expect(partitionedSerialLimit(20000, 8, 0.1, 1000)).toBe(10000);
  });
});
