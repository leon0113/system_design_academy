import { describe, expect, it } from 'vitest';
import {
  bestK, compact, crash, createLsm, falsePositiveRate, fnv1a, lookup, makeBloom, makeSSTable, mightContain, put, range, recover, searchSSTable, type Lsm,
} from './lsm-model';

function build(): Lsm {
  let l = createLsm(4);
  const writes: [string, number | null][] = [
    ['p5', 1], ['p2', 1], ['p8', 1], ['p1', 1], // flush -> table 1: p1 p2 p5 p8
    ['p5', 2], ['p3', 1], ['p9', 1], ['p2', null], // flush -> table 2: p2(x) p3 p5 p9
    ['p4', 1], ['p5', 3],
  ];
  for (const [k, v] of writes) l = put(l, k, v);
  return l;
}

describe('fnv1a', () => {
  it('matches the reference value', () => {
    expect(fnv1a('a')).toBe(0xe40c292c);
  });
});

describe('Bloom filter', () => {
  it('never says no for a key that was added', () => {
    const keys = Array.from({ length: 200 }, (_, i) => `k${i}`);
    const b = makeBloom(keys, 2000, 7);
    expect(keys.every((k) => mightContain(b, k))).toBe(true);
  });

  it('false-positive formula: 10 bits per key with k=7 is under 1%', () => {
    expect(falsePositiveRate(1000, 10_000, 7)).toBeCloseTo(0.0082, 4);
    expect(bestK(10)).toBe(7);
  });
});

describe('SSTable', () => {
  it('is sorted and searched through the sparse index', () => {
    const t = makeSSTable(1, [['d', 4], ['a', 1], ['c', 3], ['b', 2], ['e', 5]]);
    expect(t.records.map((r) => r[0])).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(t.sparse).toEqual([['a', 0], ['c', 2], ['e', 4]]);
    expect(searchSSTable(t, 'd')).toEqual({ value: 4, scanned: 2 });
    expect(searchSSTable(t, 'bb').value).toBeUndefined();
  });
});

describe('LSM tree', () => {
  it('flushes full memtables into SSTables, newest first, and clears the WAL', () => {
    const l = build();
    expect(l.tables.map((t) => t.id)).toEqual([2, 1]);
    expect(l.tables[0]!.records.map((r) => r[0])).toEqual(['p2', 'p3', 'p5', 'p9']);
    expect([...l.memtable.keys()]).toEqual(['p4', 'p5']);
    expect(l.wal).toHaveLength(2);
  });

  it('reads the newest value: memtable, then newer tables', () => {
    const l = build();
    expect(lookup(l, 'p5').value).toBe(3);
    expect(lookup(l, 'p5').diskReads).toBe(0);
    expect(lookup(l, 'p8').value).toBe(1);
    expect(lookup(l, 'p2').value).toBeNull();
  });

  it('a crash loses the memtable; WAL replay restores it', () => {
    const c = crash(build());
    expect(lookup(c, 'p4').value).toBeUndefined();
    expect(lookup(recover(c), 'p4').value).toBe(1);
  });

  it('compaction merges tables, newest wins, tombstones dropped', () => {
    const l = compact(build());
    expect(l.tables).toHaveLength(1);
    expect(l.tables[0]!.records).toEqual([['p1', 1], ['p3', 1], ['p5', 2], ['p8', 1], ['p9', 1]]);
    expect(lookup(l, 'p5').value).toBe(3); // memtable is still newer
  });

  it('range scans merge every level', () => {
    expect(range(build(), 'p2', 'p5')).toEqual([['p3', 1], ['p4', 1], ['p5', 3]]);
  });
});
