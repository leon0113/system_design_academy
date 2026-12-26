import { describe, expect, it } from 'vitest';
import { append, compact, crash, createStore, get, hashIndexBytes, logCosts, recover, scanGet, stats, type Store } from './log-model';

function fill(): Store {
  let s = createStore(4);
  const writes: [string, number][] = [
    ['p7', 1], ['p3', 1], ['p7', 2], ['p9', 1],
    ['p7', 3], ['p3', 2], ['p7', 4], ['p9', 2],
    ['p7', 5],
  ];
  for (const [k, v] of writes) s = append(s, k, v);
  return s;
}

describe('log store', () => {
  it('appends into segments of fixed size', () => {
    const s = fill();
    expect(s.segments.map((x) => x.records.length)).toEqual([4, 4, 1]);
    expect(s.segments.map((x) => x.frozen)).toEqual([true, true, false]);
  });

  it('reads the newest value through the hash maps, newest segment first', () => {
    const s = fill();
    expect(get(s, 'p7')).toEqual({ value: 5, checked: [3], found: { segment: 3, offset: 0 } });
    expect(get(s, 'p3')).toEqual({ value: 2, checked: [3, 2], found: { segment: 2, offset: 1 } });
  });

  it('a scan reads every record and agrees with the index', () => {
    const s = fill();
    expect(scanGet(s, 'p9')).toEqual({ value: 2, recordsRead: 9 });
    expect(get(s, 'p9').value).toBe(2);
  });

  it('a tombstone hides the key, and compaction drops it', () => {
    let s = fill();
    s = append(s, 'p3', null);
    expect(get(s, 'p3').value).toBeNull();
    s = append(s, 'p1', 1);
    s = append(s, 'p1', 2);
    s = append(s, 'p1', 3); // freezes segment 3 (p7, p3 tombstone, p1, p1), opens 4
    s = compact(s);
    const merged = s.segments[0]!;
    expect(merged.records).toEqual([{ key: 'p7', value: 5 }, { key: 'p9', value: 2 }, { key: 'p1', value: 2 }]);
    expect(get(s, 'p3').value).toBeNull();
    expect(get(s, 'p1').value).toBe(3);
  });

  it('compaction keeps every live value and shrinks the log', () => {
    const before = fill();
    const after = compact(before);
    for (const k of ['p7', 'p3', 'p9']) expect(get(after, k).value).toBe(get(before, k).value);
    expect(stats(before).records).toBe(9);
    expect(stats(after).records).toBe(4);
  });

  it('after a crash nothing is found until recovery reads every record', () => {
    const s = crash(fill());
    expect(get(s, 'p7').value).toBeNull();
    const { store, recordsRead } = recover(s);
    expect(recordsRead).toBe(9);
    expect(get(store, 'p7').value).toBe(5);
  });
});

describe('hashIndexBytes', () => {
  it('estimates memory per key', () => {
    expect(hashIndexBytes(10_000_000, 20)).toBe(780_000_000);
  });
});

describe('logCosts', () => {
  it('compares index memory, log size and scan time', () => {
    const c = logCosts({ keys: 10_000_000, keyBytes: 20, updatesPerKey: 10, recordBytes: 100, diskMBps: 1000, ramGB: 16 });
    expect(c.indexBytes).toBe(780_000_000);
    expect(c.fitsInRam).toBe(true);
    expect(c.logBytes).toBe(10_000_000_000);
    expect(c.scanSeconds).toBe(10);
    expect(c.compactedScanSeconds).toBe(1);
  });

  it('flags an index that needs more than half the RAM', () => {
    expect(logCosts({ keys: 200_000_000, keyBytes: 40, updatesPerKey: 1, recordBytes: 100, diskMBps: 1000, ramGB: 16 }).fitsInRam).toBe(false);
  });
});
