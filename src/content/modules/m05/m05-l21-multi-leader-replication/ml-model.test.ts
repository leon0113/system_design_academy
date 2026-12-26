import { describe, expect, it } from 'vitest';
import { propagate, resolveConflict, TITLE_A, TITLE_B } from './ml-model';

const base = { bOffsetMs: 100, linkDelayMs: 150, fraClockSkewMs: 0 };

describe('resolveConflict', () => {
  it('diverges when each leader applies writes in arrival order', () => {
    const r = resolveConflict({ ...base, resolution: 'arrival' });
    expect(r.concurrent).toBe(true);
    expect(r.final).toEqual({ sg: TITLE_B, fra: TITLE_A });
    expect(r.converged).toBe(false);
  });

  it('LWW converges on the highest timestamp and drops the other write', () => {
    const r = resolveConflict({ ...base, resolution: 'lww' });
    expect(r.final).toEqual({ sg: TITLE_B, fra: TITLE_B });
    expect(r.lost).toBe('A');
    expect(r.laterLostToClock).toBe(false);
  });

  it('LWW drops a causally later write when its clock is behind', () => {
    const r = resolveConflict({ bOffsetMs: 400, linkDelayMs: 150, fraClockSkewMs: -500, resolution: 'lww' });
    expect(r.concurrent).toBe(false);
    expect(r.stamps.B).toBe(-100);
    expect(r.final.sg).toBe(TITLE_A);
    expect(r.lost).toBe('B');
    expect(r.laterLostToClock).toBe(true);
  });

  it('a write made after the other arrived is a normal update, not a loss', () => {
    for (const resolution of ['arrival', 'lww', 'priority', 'keep-both'] as const) {
      const r = resolveConflict({ bOffsetMs: 400, linkDelayMs: 150, fraClockSkewMs: 0, resolution });
      expect(r.final).toEqual({ sg: TITLE_B, fra: TITLE_B });
      expect(r.lost).toBeNull();
    }
  });

  it('priority keeps Singapore on a conflict; keep-both stores both for the app', () => {
    const p = resolveConflict({ ...base, resolution: 'priority' });
    expect(p.final.fra).toBe(TITLE_A);
    expect(p.lost).toBe('B');
    const k = resolveConflict({ ...base, resolution: 'keep-both' });
    expect(k.converged).toBe(true);
    expect(k.lost).toBeNull();
    expect(k.needsResolution).toBe(true);
  });
});

describe('propagate', () => {
  it('circular needs n-1 hops and one ignored message', () => {
    const r = propagate('circular', 4, 0, []);
    expect(r.hops).toEqual([0, 1, 2, 3]);
    expect(r.messages).toBe(4);
    expect(r.ignored).toBe(1);
  });

  it('one failed node cuts a ring and a failed root cuts a star', () => {
    expect(propagate('circular', 4, 0, [1]).unreached).toEqual([2, 3]);
    expect(propagate('star', 4, 1, [0]).unreached).toEqual([2, 3]);
    expect(propagate('star', 4, 1, []).maxHops).toBe(2);
  });

  it('all-to-all reaches everyone in one hop and survives a failure', () => {
    const r = propagate('all', 4, 0, [1]);
    expect(r.hops).toEqual([0, null, 1, 1]);
    expect(r.unreached).toEqual([]);
    expect(r.messages).toBe(3);
  });
});
