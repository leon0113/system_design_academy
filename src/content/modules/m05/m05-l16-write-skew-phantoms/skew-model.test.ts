import { describe, expect, it } from 'vitest';
import { METHODS, runSkew } from './skew-model';

describe('write skew scenarios', () => {
  it('snapshot isolation lets both owners step down', () => {
    const r = runSkew('owners', 'snapshot');
    expect(r.finalCount).toBe(0);
    expect(r.ok).toBe(false);
    expect(r.steps.filter((s) => s.kind === 'commit')).toHaveLength(2);
  });

  it('locking the rows that were read fixes the owners case', () => {
    const r = runSkew('owners', 'for-update');
    expect(r).toMatchObject({ finalCount: 1, ok: true });
    expect(r.steps.some((s) => s.kind === 'wait' && s.actor === 'B')).toBe(true);
  });

  it('FOR UPDATE does not help when the check finds no rows (phantom)', () => {
    const r = runSkew('room', 'for-update');
    expect(r).toMatchObject({ finalCount: 2, ok: false });
    expect(r.steps.some((s) => s.kind === 'wait')).toBe(false);
  });

  it('materialized lock rows, a constraint and serializable all prevent the double booking', () => {
    for (const m of ['materialize', 'constraint', 'serializable'] as const) {
      const r = runSkew('room', m);
      expect(r.finalCount).toBe(1);
      expect(r.ok).toBe(true);
      expect(r.steps[r.steps.length - 1]!.kind).toBe('refuse');
    }
  });

  it('serializable aborts the second committer in both scenarios', () => {
    for (const sc of ['owners', 'room'] as const) {
      const r = runSkew(sc, 'serializable');
      expect(r.steps.some((s) => s.kind === 'abort' && s.text.includes('40001'))).toBe(true);
    }
  });

  it('every listed method runs', () => {
    for (const sc of ['owners', 'room'] as const) for (const m of METHODS[sc]) expect(runSkew(sc, m).steps.length).toBeGreaterThan(3);
  });
});
