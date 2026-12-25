import { describe, expect, it } from 'vitest';
import { checkResults, drain, simulateDetection, type DetectionInput } from './health-model';

const base: DetectionInput = { failure: 'crash', check: 'http', interval: 10, fall: 3, rise: 2, passive: false, retry: false };

describe('active health checks', () => {
  it('a crash is noticed after `fall` failed checks', () => {
    const r = simulateDetection(base);
    // checks at 23, 33 and 43 s fail; removal at 43 s, 23 s after the crash at 20 s
    expect(r.detectS).toBe(23);
    expect(r.failed).toBe(2300);
    // checks at 83 and 93 s pass; back 13 s after the fix at 80 s
    expect(r.returnS).toBe(13);
  });

  it('a TCP check never notices a hung process or fast 500s', () => {
    expect(simulateDetection({ ...base, failure: 'hung', check: 'tcp' }).detectS).toBeNull();
    expect(simulateDetection({ ...base, failure: 'error500', check: 'tcp' }).detectS).toBeNull();
    expect(simulateDetection({ ...base, failure: 'error500', check: 'http' }).detectS).toBe(23);
  });

  it('a hung process costs the check timeout too', () => {
    const r = simulateDetection({ ...base, failure: 'hung' });
    expect(r.detectS).toBe(25);
    expect(r.slow).toBe(2500);
  });

  it('slower checks with the cloud-style defaults take much longer', () => {
    const r = simulateDetection({ ...base, interval: 30, fall: 2, rise: 5 });
    expect(r.detectS).toBe(43);
    expect(r.returnS).toBeNull();
  });
});

describe('passive checks and retry', () => {
  it('passive checking ejects a fast-failing server almost at once', () => {
    expect(simulateDetection({ ...base, passive: true }).failed).toBeLessThanOrEqual(5);
    expect(simulateDetection({ ...base, failure: 'error500', passive: true }).detectS).toBeLessThan(1);
  });

  it('passive checking waits for the request timeout when the server hangs', () => {
    const r = simulateDetection({ ...base, failure: 'hung', passive: true });
    expect(r.detectS).toBe(10);
    expect(r.slow).toBe(1000);
  });

  it('retry saves refused requests fully and idempotent ones otherwise', () => {
    expect(simulateDetection({ ...base, retry: true }).failed).toBe(0);
    expect(simulateDetection({ ...base, failure: 'error500', retry: true }).failed).toBe(460);
  });
});

describe('flapping', () => {
  it('fall = 1 removes a healthy but pausing server; higher thresholds do not', () => {
    const jumpy = simulateDetection({ ...base, failure: 'pauses', interval: 2, fall: 1, rise: 1 });
    const calm = simulateDetection({ ...base, failure: 'pauses', interval: 2, fall: 3, rise: 2 });
    expect(jumpy.falseRemovals).toBeGreaterThan(2);
    expect(jumpy.outS).toBeGreaterThan(0);
    expect(calm.falseRemovals).toBe(0);
    expect(calm.outS).toBe(0);
  });

  it('check results are sorted by arrival time', () => {
    const r = checkResults('hung', 'http', 2);
    for (let i = 1; i < r.length; i++) expect(r[i]!.at).toBeGreaterThanOrEqual(r[i - 1]!.at);
  });
});

describe('drain', () => {
  it('in-flight count follows rate x share x duration', () => {
    expect(drain(0, false).inFlight).toBeCloseTo(754.25, 2);
    expect(drain(0, false).cut).toBeCloseTo(754.25, 2);
  });

  it('a 30 s drain still cuts long exports unless they move to a queue', () => {
    expect(drain(30, false).cut).toBeCloseTo(570, 2);
    expect(drain(30, true).cut).toBe(0);
    expect(drain(300, false).deployMinutes).toBeCloseTo(53.3, 1);
    expect(drain(300, true).deployMinutes).toBeCloseTo(8.3, 1);
  });
});
