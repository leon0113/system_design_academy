import { describe, expect, it } from 'vitest';
import { SCENARIOS, run, type ScenarioId, type Level } from './rc-model';

const go = (id: ScenarioId, level: Level) => {
  const s = SCENARIOS[id];
  return run(level, s.initial, s.schedule);
};

describe('read committed engine', () => {
  it('read uncommitted shows a value that is later rolled back', () => {
    const r = go('dirty-read', 'read-uncommitted');
    expect(r.reads[0]).toMatchObject({ tx: 'T2', value: 900, dirty: true });
    expect(r.final.price).toBe(1000);
  });

  it('read committed returns the old committed value', () => {
    const r = go('dirty-read', 'read-committed');
    expect(r.reads[0]).toMatchObject({ value: 1000, dirty: false });
  });

  it('without locks the two writes of two buyers get mixed', () => {
    const r = go('dirty-write', 'none');
    expect(r.final).toEqual({ buyer: 'Bob', invoice: 'Alice' });
  });

  it('row locks make the second buyer wait, so both rows end up consistent', () => {
    for (const level of ['read-uncommitted', 'read-committed'] as const) {
      const r = go('dirty-write', level);
      expect(r.final).toEqual({ buyer: 'Bob', invoice: 'Bob' });
      expect(r.steps.some((s) => s.status === 'waits' && s.tx === 'T2')).toBe(true);
      expect(r.steps.some((s) => s.status === 'resumed' && s.tx === 'T2')).toBe(true);
    }
  });

  it('read committed does not prevent the lost update', () => {
    const r = go('lost-update', 'read-committed');
    expect(r.final.stock).toBe(4);
    expect(r.steps.some((s) => s.status === 'waits')).toBe(false);
  });

  it('opposite lock order deadlocks and one transaction is aborted', () => {
    const r = go('deadlock', 'read-committed');
    expect(r.aborted).toEqual(['T2']);
    expect(r.steps.some((s) => s.status === 'deadlock')).toBe(true);
    expect(r.final).toEqual({ p7: 9, p9: 9 });
    expect(r.steps[r.steps.length - 1]!.status).toBe('skipped');
  });

  it('same lock order only waits, both commit', () => {
    const r = go('deadlock-sorted', 'read-committed');
    expect(r.aborted).toEqual([]);
    expect(r.final).toEqual({ p7: 8, p9: 8 });
    expect(r.steps.filter((s) => s.status === 'waits')).toHaveLength(1);
  });

  it('locks are released after commit and pending values cleared', () => {
    const r = go('dirty-write', 'read-committed');
    const last = r.steps[r.steps.length - 1]!;
    expect(last.locks).toEqual({});
    expect(last.rows.every((x) => x.pending === null)).toBe(true);
  });
});
