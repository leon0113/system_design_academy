import { describe, expect, it } from 'vitest';
import { MARKETPLACE, estimateCapacity, roughly, withinFactor } from './capacity-model';

describe('estimateCapacity for the marketplace example', () => {
  const r = estimateCapacity(MARKETPLACE);
  it('traffic', () => {
    expect(r.dau).toBe(3_000_000);
    expect(r.readQps).toBeCloseTo(1388.9, 1);
    expect(r.peakReadQps).toBeCloseTo(6944.4, 1);
    expect(r.writeQps).toBeCloseTo(69.44, 2);
    expect(r.peakWriteQps).toBeCloseTo(347.2, 1);
  });
  it('storage', () => {
    expect(r.storagePerDayGB).toBe(6);
    expect(r.storageTotalTB).toBeCloseTo(32.85, 2);
  });
  it('bandwidth, cache and servers', () => {
    expect(r.peakEgressGbps).toBeCloseTo(1.111, 3);
    expect(r.cacheGB).toBe(2);
    expect(r.servers).toBe(26);
  });
});

describe('helpers', () => {
  it('withinFactor accepts answers up to 2x off', () => {
    expect(withinFactor(1000, 1400)).toBe(true);
    expect(withinFactor(3000, 1400)).toBe(false);
    expect(withinFactor(700, 1400)).toBe(true);
  });
  it('roughly rounds to speakable numbers', () => {
    expect(roughly(1388.9)).toBe(1500);
    expect(roughly(6944)).toBe(7000);
    expect(roughly(32.85)).toBe(30);
  });
});
