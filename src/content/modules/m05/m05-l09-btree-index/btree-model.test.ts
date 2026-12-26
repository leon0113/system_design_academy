import { describe, expect, it } from 'vitest';
import { check, contains, createTree, depthFor, height, insert, insertAll, levels, range, searchPath } from './btree-model';

const seeded = (n: number, max: number) => {
  let seed = 42;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    seed = (seed * 48271) % 2147483647;
    out.push(seed % max);
  }
  return out;
};

describe('btree-model', () => {
  it('fills one leaf until it overflows, then splits and grows a root', () => {
    let t = createTree(3);
    t = insertAll(t, [10, 20, 30]);
    expect(height(t)).toBe(1);
    const r = insert(t, 40);
    expect(r.events.map((e) => e.kind)).toEqual(['found-leaf', 'placed', 'split-leaf', 'new-root']);
    expect(height(r.tree)).toBe(2);
    const root = r.tree.pages[r.tree.root]!;
    expect(root.keys).toEqual([30]);
    expect(r.pagesWritten.length).toBe(3);
    expect(check(r.tree)).toEqual([]);
  });

  it('does not change the input tree', () => {
    const t = insertAll(createTree(3), [10, 20, 30]);
    const before = JSON.stringify(t);
    insert(t, 40);
    expect(JSON.stringify(t)).toBe(before);
  });

  it('ignores duplicates without writing pages', () => {
    const t = insertAll(createTree(3), [5, 6]);
    const r = insert(t, 5);
    expect(r.pagesWritten).toEqual([]);
    expect(r.tree).toBe(t);
  });

  it('stays balanced and finds every key after many random inserts', () => {
    const keys = seeded(2000, 100000);
    const t = insertAll(createTree(4), keys);
    expect(check(t)).toEqual([]);
    for (const k of keys) expect(contains(t, k)).toBe(true);
    expect(contains(t, 100001)).toBe(false);
    const path = searchPath(t, keys[0]!);
    expect(path.length).toBe(height(t));
  });

  it('internal split moves the middle boundary up', () => {
    const t = insertAll(createTree(3), [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    expect(check(t)).toEqual([]);
    expect(height(t)).toBe(3);
    expect(levels(t)[0]!.length).toBe(1);
  });

  it('range scan follows leaf siblings in key order', () => {
    const t = insertAll(createTree(3), [5, 1, 9, 3, 7, 2, 8, 4, 6]);
    const r = range(t, 3, 7);
    expect(r.keys).toEqual([3, 4, 5, 6, 7]);
    expect(r.leaves.length).toBeGreaterThan(1);
    expect(r.path.length).toBe(height(t));
  });

  it('depth maths: 1 crore rows in 8 KB pages need 3 levels', () => {
    const d = depthFor({ rows: 10_000_000, pageBytes: 8192, keyBytes: 8, pointerBytes: 8, leafEntryBytes: 16, fill: 0.7, cachedLevels: 0 });
    expect(d.branching).toBe(358);
    expect(d.leafEntries).toBe(358);
    expect(d.leafPages).toBe(27933);
    expect(d.levels).toBe(3);
    expect(d.diskReads).toBe(3);
    expect(d.binarySearchReads).toBe(15);
  });

  it('cached top levels remove disk reads', () => {
    const base = { rows: 10_000_000, pageBytes: 8192, keyBytes: 8, pointerBytes: 8, leafEntryBytes: 16, fill: 0.7 };
    const d = depthFor({ ...base, cachedLevels: 2 });
    expect(d.diskReads).toBe(1);
    expect(d.cachedBytes).toBe((1 + 79) * 8192);
  });
});
