// Detecting concurrent writes, simplified for teaching.
// 1) A single-replica server that keeps concurrent values as siblings using one version number per key.
// 2) Version vectors (one counter per replica) to compare states across replicas.

export interface Sibling {
  version: number;
  items: string[];
}

export interface CartState {
  version: number;
  siblings: Sibling[];
}

export const EMPTY: CartState = { version: 0, siblings: [] };

/**
 * Write `items` based on the version the client last read. Values with a version at or below
 * the base were seen by the client and are overwritten; higher versions are concurrent and stay.
 * A write with no base version (null) overwrites nothing.
 */
export function writeWithVersion(state: CartState, items: string[], baseVersion: number | null): CartState {
  const version = state.version + 1;
  const base = baseVersion ?? -1;
  const kept = state.siblings.filter((s) => s.version > base);
  return { version, siblings: [...kept, { version, items: [...items] }] };
}

/** Last write wins: whatever arrives last replaces everything. */
export function writeLww(state: CartState, items: string[]): CartState {
  const version = state.version + 1;
  return { version, siblings: [{ version, items: [...items] }] };
}

/** Union of all sibling values, without duplicates, in first-seen order. */
export function unionMerge(siblings: Sibling[]): string[] {
  const out: string[] = [];
  for (const s of siblings) for (const item of s.items) if (!out.includes(item)) out.push(item);
  return out;
}

export type Device = 'phone' | 'laptop';

export interface CartStep {
  device: Device;
  /** Item this device adds on top of what it last saw. */
  add: string;
}

export const CART_SCRIPT: CartStep[] = [
  { device: 'phone', add: 'charger' },
  { device: 'laptop', add: 'cable' },
  { device: 'phone', add: 'case' },
  { device: 'laptop', add: 'earbuds' },
  { device: 'phone', add: 'power bank' },
];

export interface StepResult {
  step: CartStep;
  /** What the device sent. */
  sent: string[];
  /** Version the device sent with the write (null for LWW). */
  baseVersion: number | null;
  state: CartState;
  /** Items written so far that are not in any surviving value. */
  lost: string[];
}

/**
 * Replay the script. Each device keeps what the server returned to it last time (all siblings and
 * the version number). Before writing it merges those siblings, adds its item, and sends the base version.
 * In LWW mode the device just sends what it last saw plus its item.
 */
export function runCartScript(mode: 'lww' | 'versions', script: CartStep[] = CART_SCRIPT): StepResult[] {
  let state = EMPTY;
  const seen: Record<Device, { version: number; siblings: Sibling[] } | null> = { phone: null, laptop: null };
  const added: string[] = [];
  const out: StepResult[] = [];
  for (const step of script) {
    const last = seen[step.device];
    const base = last ? unionMerge(last.siblings) : [];
    const sent = [...base, step.add];
    added.push(step.add);
    const baseVersion = mode === 'versions' ? (last ? last.version : null) : null;
    state = mode === 'versions' ? writeWithVersion(state, sent, baseVersion) : writeLww(state, sent);
    seen[step.device] = { version: state.version, siblings: state.siblings };
    const alive = unionMerge(state.siblings);
    out.push({ step, sent, baseVersion, state, lost: added.filter((a) => !alive.includes(a)) });
  }
  return out;
}

// ---------- Version vectors ----------

export type VersionVector = Record<string, number>;
export type Relation = 'equal' | 'before' | 'after' | 'concurrent';

/** How `a` relates to `b`: before means b has seen everything a has, and more. */
export function compareVectors(a: VersionVector, b: VersionVector): Relation {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let aBigger = false;
  let bBigger = false;
  for (const k of keys) {
    const x = a[k] ?? 0;
    const y = b[k] ?? 0;
    if (x > y) aBigger = true;
    if (y > x) bBigger = true;
  }
  if (aBigger && bBigger) return 'concurrent';
  if (aBigger) return 'after';
  if (bBigger) return 'before';
  return 'equal';
}

/** Pointwise maximum: the state that has seen both. */
export function mergeVectors(a: VersionVector, b: VersionVector): VersionVector {
  const out: VersionVector = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
  return out;
}

/** A replica processing a write increments its own counter on top of what the client had seen. */
export function bump(vector: VersionVector, replica: string): VersionVector {
  return { ...vector, [replica]: (vector[replica] ?? 0) + 1 };
}
