import { describe, expect, it } from 'vitest';
import { bump, compareVectors, EMPTY, mergeVectors, runCartScript, unionMerge, writeWithVersion } from './vv-model';

describe('version numbers on one replica', () => {
  it('keeps concurrent writes as siblings and overwrites what the client saw', () => {
    let s = writeWithVersion(EMPTY, ['charger'], null);
    s = writeWithVersion(s, ['cable'], null);
    expect(s.siblings.map((x) => x.version)).toEqual([1, 2]);
    s = writeWithVersion(s, ['charger', 'case'], 1);
    expect(s.siblings).toEqual([
      { version: 2, items: ['cable'] },
      { version: 3, items: ['charger', 'case'] },
    ]);
  });

  it('the cart script loses nothing with versions', () => {
    const steps = runCartScript('versions');
    const last = steps.at(-1)!;
    expect(last.lost).toEqual([]);
    expect(last.state.siblings.map((x) => x.version)).toEqual([4, 5]);
    expect(unionMerge(last.state.siblings).sort()).toEqual(['cable', 'case', 'charger', 'earbuds', 'power bank']);
  });

  it('LWW drops the other device items', () => {
    const steps = runCartScript('lww');
    expect(steps[1]?.lost).toEqual(['charger']);
    expect(steps.at(-1)?.state.siblings).toHaveLength(1);
    expect(steps.at(-1)?.lost).toEqual(['cable', 'earbuds']);
  });
});

describe('version vectors', () => {
  it('compares and merges', () => {
    expect(compareVectors({ r1: 2, r2: 1 }, { r1: 2, r2: 3 })).toBe('before');
    expect(compareVectors({ r1: 3, r2: 1 }, { r1: 2, r2: 3 })).toBe('concurrent');
    expect(compareVectors({ r1: 2 }, { r1: 2, r2: 0 })).toBe('equal');
    expect(compareVectors({ r1: 2, r3: 1 }, { r1: 2 })).toBe('after');
    expect(mergeVectors({ r1: 3, r2: 1 }, { r1: 2, r2: 3, r3: 1 })).toEqual({ r1: 3, r2: 3, r3: 1 });
  });

  it('two writes on different replicas from the same base are concurrent', () => {
    const base = { r1: 1 };
    const a = bump(base, 'r2');
    const b = bump(base, 'r3');
    expect(compareVectors(a, b)).toBe('concurrent');
    expect(compareVectors(base, a)).toBe('before');
    expect(compareVectors(bump(mergeVectors(a, b), 'r1'), a)).toBe('after');
  });
});
