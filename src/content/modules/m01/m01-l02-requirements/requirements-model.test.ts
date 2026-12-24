import { describe, expect, it } from 'vitest';
import { designNeeds, downtimeMinutes, formatDuration, MINUTES_PER_MONTH, MINUTES_PER_YEAR, serversForPeak } from './requirements-model';

const ids = (t: Parameters<typeof designNeeds>[0]) => designNeeds(t).map((n) => n.id);

describe('downtime budget', () => {
  it('matches the lesson table', () => {
    expect(downtimeMinutes(0.99, MINUTES_PER_MONTH)).toBeCloseTo(432);
    expect(downtimeMinutes(0.999, MINUTES_PER_MONTH)).toBeCloseTo(43.2);
    expect(downtimeMinutes(0.9995, MINUTES_PER_MONTH)).toBeCloseTo(21.6);
    expect(downtimeMinutes(0.9999, MINUTES_PER_MONTH)).toBeCloseTo(4.32);
    expect(downtimeMinutes(0.999, MINUTES_PER_YEAR)).toBeCloseTo(525.6);
  });

  it('formats durations', () => {
    expect(formatDuration(432)).toBe('7.2 ঘণ্টা');
    expect(formatDuration(43.2)).toBe('43.2 মিনিট');
    expect(formatDuration(0.5)).toBe('30 সেকেন্ড');
  });

  it('rejects impossible availability', () => {
    expect(() => downtimeMinutes(1.2, MINUTES_PER_MONTH)).toThrow(RangeError);
  });
});

describe('design needs', () => {
  const base = { availability: 0.99, latencyMs: 1000, peakRps: 100, exactStock: false };

  it('a relaxed shop needs only backups', () => {
    expect(ids(base)).toEqual(['backup']);
  });

  it('each availability step adds pieces', () => {
    expect(ids({ ...base, availability: 0.999 })).toEqual(['backup', 'second-server']);
    expect(ids({ ...base, availability: 0.9995 })).toEqual(['backup', 'second-server', 'auto-failover', 'db-replica']);
    expect(ids({ ...base, availability: 0.9999 })).toEqual(['backup', 'second-server', 'auto-failover', 'db-replica', 'multi-zone']);
  });

  it('traffic, latency and stock add their own pieces', () => {
    expect(serversForPeak(2000)).toBe(6);
    expect(ids({ ...base, peakRps: 2000, latencyMs: 100, exactStock: true })).toEqual(['backup', 'scale-out', 'cache', 'transactions']);
    expect(ids({ ...base, peakRps: 350 })).toEqual(['backup']);
    expect(ids({ ...base, peakRps: 351 })).toEqual(['backup', 'scale-out']);
  });
});
