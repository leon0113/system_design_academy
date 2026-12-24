import { describe, expect, it } from 'vitest';
import {
  MACHINE_SIZES,
  costCurve,
  horizontalMonthlyUsd,
  horizontalServersNeeded,
  simulateScaling,
  smallestVerticalMachine,
} from './scaling-model.ts';

const base = { incomingRps: 2000, sizeIndex: 0, servers: 1, oneFailed: false } as const;

describe('simulateScaling', () => {
  it('one small server at 2,000 req/s serves 500 and leaves 1,500 waiting', () => {
    const r = simulateScaling({ ...base, strategy: 'vertical' });
    expect(r).toMatchObject({ capacityRps: 500, servedRps: 500, waitingRps: 1500, utilization: 4, status: 'overloaded', monthlyUsd: 40 });
  });

  it('an XL machine serves 2,000 req/s, but its failure takes everything down', () => {
    const up = simulateScaling({ ...base, strategy: 'vertical', sizeIndex: 3 });
    expect(up).toMatchObject({ capacityRps: 3600, servedRps: 2000, waitingRps: 0, status: 'ok', monthlyUsd: 320 });
    const down = simulateScaling({ ...base, strategy: 'vertical', sizeIndex: 3, oneFailed: true });
    expect(down).toMatchObject({ aliveMachines: 0, capacityRps: 0, servedRps: 0, waitingRps: 2000, status: 'down' });
  });

  it('7 small servers survive one failure at 2,000 req/s', () => {
    const r = simulateScaling({ ...base, strategy: 'horizontal', servers: 7, oneFailed: true });
    expect(r).toMatchObject({ aliveMachines: 6, capacityRps: 3000, servedRps: 2000, waitingRps: 0, status: 'ok', monthlyUsd: 300 });
    expect(r.utilization).toBeCloseTo(0.667, 3);
  });

  it('marks busy above 70% utilization', () => {
    expect(simulateScaling({ ...base, strategy: 'horizontal', servers: 5 }).status).toBe('busy'); // 2000 / 2500 = 0.8
  });

  it('clamps bad inputs', () => {
    expect(simulateScaling({ ...base, strategy: 'vertical', sizeIndex: 99 }).capacityRps).toBe(11000);
    expect(simulateScaling({ ...base, strategy: 'horizontal', servers: 0 }).totalMachines).toBe(1);
    expect(simulateScaling({ ...base, strategy: 'horizontal', incomingRps: 0, servers: 1, oneFailed: true }).utilization).toBe(0);
  });
});

describe('planning helpers', () => {
  it('matches the worked example in the lesson', () => {
    // 2,000 / (500 x 0.7) = 5.71 -> 6 servers, plus 1 spare = 7.
    expect(horizontalServersNeeded(2000)).toBe(7);
    expect(horizontalMonthlyUsd(7)).toBe(300);
    // Vertical: needs 2,000 / 0.7 = 2,857 req/s of capacity -> XL (3,600).
    expect(smallestVerticalMachine(2000)?.id).toBe('xl');
    expect(smallestVerticalMachine(8000)).toBeNull();
  });

  it('throughput per vCPU falls on bigger machines while price per vCPU stays the same', () => {
    const perVcpu = MACHINE_SIZES.map((m) => m.capacityRps / m.vcpu);
    for (let i = 1; i < perVcpu.length; i++) expect(perVcpu[i]!).toBeLessThan(perVcpu[i - 1]!);
    expect(new Set(MACHINE_SIZES.map((m) => m.monthlyUsd / m.vcpu)).size).toBe(1);
  });

  it('cost curve: vertical is cheaper at low traffic and stops at its ceiling', () => {
    const curve = costCurve();
    expect(curve[0]).toEqual({ rps: 500, vertical: 80, horizontal: 140 });
    const last = curve.filter((p) => p.vertical !== undefined).at(-1);
    expect(last?.rps).toBe(7500); // 3XL x 0.7 = 7,700 req/s
    expect(curve.at(-1)).toEqual({ rps: 12000, horizontal: 36 * 40 + 20 }); // ceil(12,000 / 350) = 35, plus 1 spare
  });
});
