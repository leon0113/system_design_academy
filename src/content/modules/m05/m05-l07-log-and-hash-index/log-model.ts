/**
 * A tiny log-structured key-value store, Bitcask style.
 * - Writes are appended to the active segment; a full segment is frozen and a new one starts.
 * - Each segment has an in-memory hash map: key -> offset of the latest record for that key in that segment.
 * - Reads check the newest segment first.
 * - A delete appends a tombstone (value null).
 * - Compaction merges all frozen segments into one, keeping only the latest record per key and dropping tombstones.
 * - A crash loses every hash map; recovery rebuilds them by reading every record.
 */

export interface LogRecord {
  key: string;
  value: number | null;
}

export interface Segment {
  id: number;
  records: LogRecord[];
  index: Map<string, number>;
  frozen: boolean;
}

export interface Store {
  segments: Segment[];
  segmentSize: number;
  nextId: number;
  /** False after a crash, until recover() runs. */
  indexReady: boolean;
}

export function createStore(segmentSize = 4): Store {
  return { segments: [{ id: 1, records: [], index: new Map(), frozen: false }], segmentSize, nextId: 2, indexReady: true };
}

function cloneSegment(s: Segment): Segment {
  return { ...s, records: [...s.records], index: new Map(s.index) };
}

export function append(store: Store, key: string, value: number | null): Store {
  const segments = store.segments.map(cloneSegment);
  let active = segments.at(-1)!;
  let nextId = store.nextId;
  if (active.records.length >= store.segmentSize) {
    active.frozen = true;
    active = { id: nextId++, records: [], index: new Map(), frozen: false };
    segments.push(active);
  }
  active.records.push({ key, value });
  if (store.indexReady) active.index.set(key, active.records.length - 1);
  return { ...store, segments, nextId };
}

export interface Lookup {
  value: number | null;
  /** Segments whose hash map was checked, newest first. */
  checked: number[];
  /** Where the record was found. */
  found?: { segment: number; offset: number };
}

export function get(store: Store, key: string): Lookup {
  const checked: number[] = [];
  for (let i = store.segments.length - 1; i >= 0; i--) {
    const s = store.segments[i]!;
    checked.push(s.id);
    const offset = s.index.get(key);
    if (offset !== undefined) {
      return { value: s.records[offset]!.value, checked, found: { segment: s.id, offset } };
    }
  }
  return { value: null, checked };
}

/** Lookup without any index: read every record, remember the last one for the key. */
export function scanGet(store: Store, key: string): { value: number | null; recordsRead: number } {
  let value: number | null = null;
  let recordsRead = 0;
  for (const s of store.segments) {
    for (const r of s.records) {
      recordsRead++;
      if (r.key === key) value = r.value;
    }
  }
  return { value, recordsRead };
}

export function compact(store: Store): Store {
  const frozen = store.segments.filter((s) => s.frozen);
  if (frozen.length === 0) return store;
  const latest = new Map<string, number | null>();
  for (const s of frozen) for (const r of s.records) latest.set(r.key, r.value);
  const records: LogRecord[] = [];
  for (const [key, value] of latest) if (value !== null) records.push({ key, value });
  const merged: Segment = {
    id: store.nextId,
    records,
    index: new Map(records.map((r, i) => [r.key, i])),
    frozen: true,
  };
  const rest = store.segments.filter((s) => !s.frozen).map(cloneSegment);
  return { ...store, segments: records.length ? [merged, ...rest] : rest, nextId: store.nextId + 1 };
}

export function crash(store: Store): Store {
  return { ...store, segments: store.segments.map((s) => ({ ...s, index: new Map() })), indexReady: false };
}

export function recover(store: Store): { store: Store; recordsRead: number } {
  let recordsRead = 0;
  const segments = store.segments.map((s) => {
    const index = new Map<string, number>();
    s.records.forEach((r, i) => {
      recordsRead++;
      index.set(r.key, i);
    });
    return { ...s, records: [...s.records], index };
  });
  return { store: { ...store, segments, indexReady: true }, recordsRead };
}

export function stats(store: Store) {
  const records = store.segments.reduce((n, s) => n + s.records.length, 0);
  const live = new Map<string, number | null>();
  for (const s of store.segments) for (const r of s.records) live.set(r.key, r.value);
  const liveKeys = [...live.values()].filter((v) => v !== null).length;
  return { records, liveKeys, segments: store.segments.length };
}

/** Rough memory for an in-memory hash index: per key, the key bytes plus offset and map overhead. */
export function hashIndexBytes(keys: number, keyBytes: number, overheadBytes = 50): number {
  return keys * (keyBytes + 8 + overheadBytes);
}

export interface CostInput {
  keys: number;
  keyBytes: number;
  updatesPerKey: number;
  recordBytes: number;
  /** Sequential read speed of the disk, MB per second. */
  diskMBps: number;
  ramGB: number;
}

export function logCosts(i: CostInput) {
  const indexBytes = hashIndexBytes(i.keys, i.keyBytes);
  const logBytes = i.keys * i.updatesPerKey * i.recordBytes;
  const compactedBytes = i.keys * i.recordBytes;
  const scanSeconds = logBytes / (i.diskMBps * 1e6);
  return {
    indexBytes,
    fitsInRam: indexBytes <= i.ramGB * 1e9 * 0.5,
    logBytes,
    compactedBytes,
    scanSeconds,
    compactedScanSeconds: compactedBytes / (i.diskMBps * 1e6),
  };
}
