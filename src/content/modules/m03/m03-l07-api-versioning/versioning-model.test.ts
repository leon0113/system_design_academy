import { describe, expect, it } from 'vitest';
import { CHANGES, LATEST, callsAfter, forVersion, latestProduct, weeksToSunset } from './versioning-model';

describe('change list', () => {
  it('additions are safe, removals and renames break', () => {
    const v = (id: string) => CHANGES.find((c) => c.id === id)!.verdict;
    expect(v('add-field')).toBe('safe');
    expect(v('remove-field')).toBe('breaking');
    expect(v('rename')).toBe('breaking');
    expect(v('enum')).toBe('risk');
  });
  it('every change explains itself and offers a safer way', () => {
    for (const c of CHANGES) {
      expect(c.why.length).toBeGreaterThan(10);
      expect(c.instead.length).toBeGreaterThan(5);
    }
  });
});

describe('dated versions (same as code sample 2)', () => {
  it('latest clients get the latest shape untouched', () => {
    expect(forVersion(latestProduct(), LATEST)).toEqual({ body: latestProduct(), steps: [] });
  });
  it('a 2025-06-01 client gets name back, price stays an object', () => {
    const r = forVersion(latestProduct(), '2025-06-01');
    expect(r.body).toEqual({ id: 42, price: { amount: 2499, currency: 'BDT' }, name: 'Running shoe' });
    expect(r.steps).toHaveLength(1);
  });
  it('the oldest client gets both changes undone, newest first', () => {
    const r = forVersion(latestProduct(), '2025-01-15');
    expect(r.body).toEqual({ id: 42, name: 'Running shoe', price: 2499 });
    expect(r.steps[0]).toContain('2026-03-10');
  });
});

describe('sunset', () => {
  it('20,000 calls a day, 15% move each week, until under 200', () => {
    expect(weeksToSunset(20_000, 0.15, 200)).toBe(29);
    expect(callsAfter(20_000, 0.15, 29)).toBeLessThan(200);
    expect(callsAfter(20_000, 0.15, 28)).toBeGreaterThanOrEqual(200);
  });
  it('already low means no wait', () => {
    expect(weeksToSunset(100, 0.15, 200)).toBe(0);
  });
});
