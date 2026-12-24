import { describe, expect, it } from 'vitest';
import { simulateSeparate, withQueue, type SeparateInput } from './separate-db-model';

const base: SeparateInput = { layout: 'together', onlineUsers: 3000, queriesPerRequest: 5, reportRunning: false, appVcpu: 2, dbVcpu: 2 };

describe('withQueue', () => {
  it('grows as utilization approaches 100% and is infinite at or above it', () => {
    expect(withQueue(2, 0)).toBe(2);
    expect(withQueue(2, 0.5)).toBe(4);
    expect(withQueue(2, 1)).toBe(Number.POSITIVE_INFINITY);
  });
});

describe('simulateSeparate', () => {
  it('together, no report: Node core is the limit at 500 rps', () => {
    const r = simulateSeparate(base);
    expect(r.rps).toBe(300);
    expect(r.appUtil).toBeCloseTo(0.6);
    expect(r.dbUtil).toBeCloseTo(0.45);
    expect(r.maxUsers).toBe(5000);
    expect(r.bottleneck).toBe('node');
    expect(r.responseMs).toBeCloseTo(7.07, 1);
  });

  it('together, the report eats the shared CPU and slows every customer', () => {
    const r = simulateSeparate({ ...base, reportRunning: true });
    expect(r.appUtil).toBeCloseTo(0.85);
    expect(r.maxUsers).toBe(4000); // (2000 - 800) / 3 = 400 rps
    expect(r.bottleneck).toBe('shared-machine');
    expect(r.responseMs).toBeCloseTo(20.25, 1);
  });

  it('separate: the report only touches the database machine; network adds a fixed cost per query', () => {
    const calm = simulateSeparate({ ...base, layout: 'separate' });
    const report = simulateSeparate({ ...base, layout: 'separate', reportRunning: true });
    expect(calm.networkMs).toBeCloseTo(2.5);
    expect(calm.responseMs).toBeCloseTo(8.68, 1);
    expect(report.appUtil).toBeCloseTo(calm.appUtil);
    expect(report.dbUtil).toBeCloseTo(0.55);
    expect(report.responseMs).toBeCloseTo(9.72, 1);
    expect(report.maxUsers).toBe(5000);
    expect(report.vcpuTotal).toBe(4);
  });

  it('separate: many queries per request make the database machine the bottleneck', () => {
    const r = simulateSeparate({ ...base, layout: 'separate', queriesPerRequest: 30 });
    expect(r.networkMs).toBeCloseTo(15);
    expect(r.bottleneck).toBe('db-machine');
    expect(r.maxUsers).toBe(3333); // 2000 / 6 ms = 333 rps
  });

  it('reports overload as infinite response time', () => {
    const r = simulateSeparate({ ...base, onlineUsers: 6000 });
    expect(r.responseMs).toBe(Number.POSITIVE_INFINITY);
  });
});
