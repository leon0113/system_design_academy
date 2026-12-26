/**
 * A teaching-size LSM tree.
 * - Every write goes to the write-ahead log (WAL) and to the memtable (kept sorted by key).
 * - A full memtable is flushed as an immutable SSTable: sorted records, a sparse index, a Bloom filter.
 * - Reads check the memtable, then SSTables from newest to oldest; a Bloom filter "no" skips a table.
 * - Compaction merges all SSTables into one (newest value wins, tombstones dropped).
 * - A crash loses the memtable; replaying the WAL rebuilds it.
 */

export type Value = number | null; // null = tombstone

/* ---------------- Bloom filter ---------------- */

/** 32-bit FNV-1a over the UTF-16 code units of the string (keys here are ASCII). */
export function fnv1a(s: string, basis = 2166136261): number {
  let h = basis >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

export interface Bloom {
  bits: boolean[];
  k: number;
}

export function bloomPositions(key: string, m: number, k: number): number[] {
  const h1 = fnv1a(key);
  const h2 = (fnv1a(key, 0x811c9dc5 ^ 0x5bd1e995) | 1) >>> 0; // odd, and kept unsigned
  return Array.from({ length: k }, (_, i) => (h1 + i * h2) % m);
}

export function makeBloom(keys: string[], m: number, k: number): Bloom {
  const bits = new Array<boolean>(m).fill(false);
  for (const key of keys) for (const p of bloomPositions(key, m, k)) bits[p] = true;
  return { bits, k };
}

export function mightContain(b: Bloom, key: string): boolean {
  return bloomPositions(key, b.bits.length, b.k).every((p) => b.bits[p]);
}

/** Expected false-positive rate for n keys, m bits, k hash functions. */
export function falsePositiveRate(n: number, m: number, k: number): number {
  return (1 - Math.exp((-k * n) / m)) ** k;
}

/** The k that minimises false positives for a given bits-per-key. */
export function bestK(bitsPerKey: number): number {
  return Math.max(1, Math.round(bitsPerKey * Math.LN2));
}

/* ---------------- SSTable ---------------- */

export interface SSTable {
  id: number;
  records: [string, Value][];
  /** Every `every`-th key with its position: the sparse index. */
  sparse: [string, number][];
  bloom: Bloom;
}

export const SPARSE_EVERY = 2;
export const BLOOM_BITS = 32;
export const BLOOM_K = 2;

export function makeSSTable(id: number, records: [string, Value][]): SSTable {
  const sorted = [...records].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const sparse: [string, number][] = [];
  sorted.forEach(([key], i) => {
    if (i % SPARSE_EVERY === 0) sparse.push([key, i]);
  });
  return { id, records: sorted, sparse, bloom: makeBloom(sorted.map((r) => r[0]), BLOOM_BITS, BLOOM_K) };
}

/** Find a key with the sparse index: jump to the last indexed key <= key, scan forward. */
export function searchSSTable(t: SSTable, key: string): { value: Value | undefined; scanned: number } {
  let start = 0;
  for (const [k, pos] of t.sparse) {
    if (k <= key) start = pos;
    else break;
  }
  let scanned = 0;
  for (let i = start; i < t.records.length; i++) {
    scanned++;
    const [k, v] = t.records[i]!;
    if (k === key) return { value: v, scanned };
    if (k > key) break;
  }
  return { value: undefined, scanned };
}

/* ---------------- LSM tree ---------------- */

export interface Lsm {
  wal: [string, Value][];
  memtable: Map<string, Value>;
  /** Newest first. */
  tables: SSTable[];
  memLimit: number;
  nextId: number;
  crashed: boolean;
}

export function createLsm(memLimit = 4): Lsm {
  return { wal: [], memtable: new Map(), tables: [], memLimit, nextId: 1, crashed: false };
}

function sortedMem(m: Map<string, Value>): Map<string, Value> {
  return new Map([...m.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
}

export function flush(lsm: Lsm): Lsm {
  if (lsm.memtable.size === 0) return lsm;
  const table = makeSSTable(lsm.nextId, [...lsm.memtable.entries()]);
  // The WAL only protects the memtable, so it can be discarded once the memtable is safely on disk.
  return { ...lsm, wal: [], memtable: new Map(), tables: [table, ...lsm.tables], nextId: lsm.nextId + 1 };
}

export function put(lsm: Lsm, key: string, value: Value): Lsm {
  if (lsm.crashed) return lsm;
  const memtable = new Map(lsm.memtable);
  memtable.set(key, value);
  const next = { ...lsm, wal: [...lsm.wal, [key, value] as [string, Value]], memtable: sortedMem(memtable) };
  return next.memtable.size >= next.memLimit ? flush(next) : next;
}

export type Step =
  | { where: 'memtable'; hit: boolean }
  | { where: 'sstable'; id: number; bloom: 'no' | 'maybe'; hit: boolean; scanned: number };

export function lookup(lsm: Lsm, key: string): { value: Value | undefined; steps: Step[]; diskReads: number } {
  const steps: Step[] = [];
  if (lsm.memtable.has(key)) {
    steps.push({ where: 'memtable', hit: true });
    return { value: lsm.memtable.get(key)!, steps, diskReads: 0 };
  }
  steps.push({ where: 'memtable', hit: false });
  let diskReads = 0;
  for (const t of lsm.tables) {
    if (!mightContain(t.bloom, key)) {
      steps.push({ where: 'sstable', id: t.id, bloom: 'no', hit: false, scanned: 0 });
      continue;
    }
    diskReads++;
    const r = searchSSTable(t, key);
    steps.push({ where: 'sstable', id: t.id, bloom: 'maybe', hit: r.value !== undefined, scanned: r.scanned });
    if (r.value !== undefined) return { value: r.value, steps, diskReads };
  }
  return { value: undefined, steps, diskReads };
}

/** Merge all SSTables (newest wins), drop tombstones, produce one SSTable. */
export function compact(lsm: Lsm): Lsm {
  if (lsm.tables.length < 2) return lsm;
  const latest = new Map<string, Value>();
  for (const t of [...lsm.tables].reverse()) for (const [k, v] of t.records) latest.set(k, v);
  const live = [...latest.entries()].filter(([, v]) => v !== null);
  const tables = live.length ? [makeSSTable(lsm.nextId, live)] : [];
  return { ...lsm, tables, nextId: lsm.nextId + 1 };
}

export function crash(lsm: Lsm): Lsm {
  return { ...lsm, memtable: new Map(), crashed: true };
}

export function recover(lsm: Lsm): Lsm {
  const memtable = new Map<string, Value>();
  for (const [k, v] of lsm.wal) memtable.set(k, v);
  return { ...lsm, memtable: sortedMem(memtable), crashed: false };
}

/** All live keys in [lo, hi], merging memtable and every SSTable. */
export function range(lsm: Lsm, lo: string, hi: string): [string, number][] {
  const latest = new Map<string, Value>();
  for (const t of [...lsm.tables].reverse()) for (const [k, v] of t.records) if (k >= lo && k <= hi) latest.set(k, v);
  for (const [k, v] of lsm.memtable) if (k >= lo && k <= hi) latest.set(k, v);
  return [...latest.entries()]
    .filter((e): e is [string, number] => e[1] !== null)
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
}
