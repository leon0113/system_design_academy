import { describe, expect, it } from 'vitest';
import { makeSample, mean, percentile, queueStats, tailAmplification } from './latency-model';

describe('percentile and mean', () => {
  const ten = [120, 130, 140, 150, 160, 170, 180, 190, 200, 3000];
  it('matches the worked example in the lesson', () => {
    expect(mean(ten)).toBe(444);
    expect(percentile(ten, 50)).toBe(160);
    expect(percentile(ten, 90)).toBe(200);
    expect(percentile(ten, 95)).toBe(3000);
  });
  it('does not depend on input order', () => {
    expect(percentile([...ten].reverse(), 50)).toBe(160);
  });
});

describe('makeSample', () => {
  it('without slow requests stays between 80 and 240 ms', () => {
    const s = makeSample({ slowCount: 0, slowMs: 2000 });
    expect(s).toHaveLength(100);
    expect(s[0]).toBe(80);
    expect(s[99]).toBeLessThan(240);
  });
  it('a few slow requests move p99 and the mean, not the median', () => {
    const s = makeSample({ slowCount: 3, slowMs: 3000 });
    expect(percentile(s, 50)).toBeLessThan(170);
    expect(percentile(s, 99)).toBeGreaterThanOrEqual(2400);
    expect(mean(s)).toBeGreaterThan(240);
  });
});

describe('queueStats', () => {
  it('half busy: mean 20 ms with 100 req/s capacity', () => {
    const r = queueStats({ arrivalRate: 50, serviceRate: 100 });
    expect(r.meanMs).toBeCloseTo(20);
    expect(r.p99Ms).toBeCloseTo(92.1, 1);
  });
  it('90% busy: mean 100 ms, p99 about 460 ms', () => {
    const r = queueStats({ arrivalRate: 90, serviceRate: 100 });
    expect(r.meanMs).toBeCloseTo(100);
    expect(r.p99Ms).toBeCloseTo(460.5, 1);
    expect(r.throughput).toBe(90);
  });
  it('at or above capacity the queue never drains', () => {
    const r = queueStats({ arrivalRate: 110, serviceRate: 100 });
    expect(r.stable).toBe(false);
    expect(r.throughput).toBe(100);
    expect(r.meanMs).toBe(Infinity);
  });
});

describe('tailAmplification', () => {
  it('1% slow calls: 10 calls ≈ 9.6%, 100 calls ≈ 63.4%', () => {
    expect(tailAmplification(10, 0.01)).toBeCloseTo(0.0956, 4);
    expect(tailAmplification(100, 0.01)).toBeCloseTo(0.634, 3);
  });
  it('a 20-page session hits a slower-than-p95 page about 64% of the time', () => {
    expect(tailAmplification(20, 0.05)).toBeCloseTo(0.6415, 4);
  });
});
