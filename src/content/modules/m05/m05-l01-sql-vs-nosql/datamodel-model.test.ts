import { describe, expect, it } from 'vitest';
import { compareLayouts, dailyMs, layoutCost } from './datamodel-model';

const base = { items: 5, copies: 3000, rttMs: 0.5 };

describe('layoutCost', () => {
  it('relational reads in one round trip with 2 + 2N lookups', () => {
    const c = layoutCost('relational', base);
    expect(c.readRoundTrips).toBe(1);
    expect(c.readLookups).toBe(12);
    expect(c.readMs).toBe(1.1);
    expect(c.renameWrites).toBe(1);
    expect(c.renameMs).toBe(0.7);
    expect(c.partialRisk).toBe(false);
  });

  it('embedded document reads one place but rewrites every copy', () => {
    const c = layoutCost('docEmbed', base);
    expect(c.readLookups).toBe(1);
    expect(c.readMs).toBe(0.55);
    expect(c.renameWrites).toBe(3000);
    expect(c.renameMs).toBe(600.5);
    expect(c.partialRisk).toBe(true);
  });

  it('referenced documents need three round trips for the page', () => {
    const c = layoutCost('docRef', base);
    expect(c.readRoundTrips).toBe(3);
    expect(c.readMs).toBe(2.05);
    expect(c.renameWrites).toBe(1);
  });

  it('a single copy carries no partial-update risk', () => {
    expect(layoutCost('docEmbed', { ...base, copies: 1 }).partialRisk).toBe(false);
  });

  it('compares all three layouts in order', () => {
    expect(compareLayouts(base).map((c) => c.layout)).toEqual(['relational', 'docEmbed', 'docRef']);
  });

  it('daily totals favour the embedded copy only when renames are rare', () => {
    const [rel, emb] = compareLayouts(base);
    expect(dailyMs(emb!, 100000, 1)).toBeLessThan(dailyMs(rel!, 100000, 1));
    expect(dailyMs(emb!, 1000, 50)).toBeGreaterThan(dailyMs(rel!, 1000, 50));
  });
});
