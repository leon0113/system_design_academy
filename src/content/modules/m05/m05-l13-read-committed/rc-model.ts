// A tiny transaction engine that runs two transactions in a fixed interleaving.
// Levels:
//   'none'             no locks, every write is visible at once (no isolation at all)
//   'read-uncommitted' row write locks (no dirty writes), but reads see uncommitted values
//   'read-committed'   row write locks + reads see only the last committed value

export type Level = 'none' | 'read-uncommitted' | 'read-committed';
export type Tx = 'T1' | 'T2';
export type Value = number | string;

export interface Op {
  tx: Tx;
  kind: 'read' | 'write' | 'commit' | 'abort';
  row?: string;
  value?: Value; // fixed value to write
  delta?: number; // write = (this tx's last read of the row) + delta
  note?: string; // what this op means in the story
}

export interface RowState {
  name: string;
  committed: Value;
  pending: { tx: Tx; value: Value } | null; // uncommitted write (locked rows)
}

export interface Step {
  tx: Tx;
  status: 'ran' | 'waits' | 'resumed' | 'deadlock' | 'skipped';
  text: string;
  rows: RowState[];
  locks: Record<string, Tx>;
  waiting: Partial<Record<Tx, string>>; // tx -> row it waits for
}

export interface RunResult {
  steps: Step[];
  final: Record<string, Value>;
  reads: { tx: Tx; row: string; value: Value; dirty: boolean }[];
  aborted: Tx[];
}

interface Engine {
  committed: Record<string, Value>;
  pending: Record<string, { tx: Tx; value: Value }>;
  locks: Record<string, Tx>;
  lastRead: Record<Tx, Record<string, Value>>;
  done: Set<Tx>;
  aborted: Tx[];
}

const other = (t: Tx): Tx => (t === 'T1' ? 'T2' : 'T1');

function snapshot(e: Engine, names: string[]): RowState[] {
  return names.map((name) => ({ name, committed: e.committed[name]!, pending: e.pending[name] ?? null }));
}

export function run(level: Level, initial: Record<string, Value>, schedule: Op[]): RunResult {
  const names = Object.keys(initial);
  const e: Engine = { committed: { ...initial }, pending: {}, locks: {}, lastRead: { T1: {}, T2: {} }, done: new Set(), aborted: [] };
  const steps: Step[] = [];
  const reads: RunResult['reads'] = [];
  const queue: Record<Tx, Op[]> = { T1: [], T2: [] };
  const waiting: Partial<Record<Tx, string>> = {};

  const push = (tx: Tx, status: Step['status'], text: string) =>
    steps.push({ tx, status, text, rows: snapshot(e, names), locks: { ...e.locks }, waiting: { ...waiting } });

  const release = (tx: Tx) => {
    for (const [row, owner] of Object.entries(e.locks)) if (owner === tx) delete e.locks[row];
  };

  const finish = (tx: Tx, commit: boolean) => {
    for (const [row, p] of Object.entries(e.pending)) {
      if (p.tx !== tx) continue;
      if (commit) e.committed[row] = p.value;
      delete e.pending[row];
    }
    release(tx);
    e.done.add(tx);
    if (!commit) e.aborted.push(tx);
  };

  // Try to run one op. Returns false if the tx must wait.
  const exec = (op: Op, resumed: boolean): boolean => {
    const { tx } = op;
    const tag = op.note ? ` (${op.note})` : '';
    if (e.done.has(tx)) {
      push(tx, 'skipped', `${tx} আগেই abort হয়েছে: এই ধাপ চলবে না`);
      return true;
    }
    if (op.kind === 'read') {
      const row = op.row!;
      const p = e.pending[row];
      let value: Value;
      let dirty = false;
      if (level === 'none') value = e.committed[row]!;
      else if (p && p.tx === tx) value = p.value;
      else if (p && level === 'read-uncommitted') {
        value = p.value;
        dirty = true;
      } else value = e.committed[row]!;
      e.lastRead[tx][row] = value;
      reads.push({ tx, row, value, dirty });
      push(tx, 'ran', `${tx} পড়ল ${row} = ${value}${dirty ? ': এটা commit না হওয়া মান, dirty read' : ''}${tag}`);
      return true;
    }
    if (op.kind === 'write') {
      const row = op.row!;
      const value = op.delta !== undefined ? Number(e.lastRead[tx][row] ?? e.committed[row]) + op.delta : op.value!;
      if (level === 'none') {
        e.committed[row] = value;
        push(tx, 'ran', `${tx} লিখল ${row} = ${value}, lock ছাড়া, সবাই সাথে সাথে দেখছে${tag}`);
        return true;
      }
      const owner = e.locks[row];
      if (owner && owner !== tx) {
        // Would waiting create a cycle? The owner is itself waiting for a row we hold.
        const ownerWaitsFor = waiting[owner];
        if (ownerWaitsFor && e.locks[ownerWaitsFor] === tx) {
          finish(tx, false);
          delete waiting[tx];
          push(tx, 'deadlock', `${tx} চাইছে ${row}-এর lock, যেটা ${owner}-এর হাতে, আর ${owner} অপেক্ষা করছে ${tx}-এর ${ownerWaitsFor}-এর জন্য: deadlock! Database ${tx}-কে abort করল, তার lock ছেড়ে দিল`);
          return true;
        }
        waiting[tx] = row;
        push(tx, 'waits', `${tx} লিখতে চায় ${row} = ${value}, কিন্তু ${row}-এর lock ${owner}-এর হাতে: ${tx} অপেক্ষা করছে${tag}`);
        return false;
      }
      e.locks[row] = tx;
      e.pending[row] = { tx, value };
      delete waiting[tx];
      push(tx, resumed ? 'resumed' : 'ran', `${resumed ? `অপেক্ষা শেষ, ${tx} lock পেল আর ` : `${tx} ${row}-এর lock নিল আর `}লিখল ${row} = ${value} (এখনো commit হয়নি)${tag}`);
      return true;
    }
    if (op.kind === 'commit') {
      finish(tx, true);
      push(tx, 'ran', `${tx} COMMIT${level === 'none' ? '' : ': তার লেখা এখন সবার জন্য, lock ছেড়ে দিল'}`);
      return true;
    }
    finish(tx, false);
    push(tx, 'ran', `${tx} ROLLBACK${level === 'none' ? ': কিন্তু lock ছাড়া লেখা আগেই সবাই দেখেছে, ফেরানোর কিছু নেই' : ': তার সব লেখা বাতিল, lock ছেড়ে দিল'}${tag}`);
    return true;
  };

  const drain = (tx: Tx) => {
    // Run queued ops of tx while they do not block.
    let first = true;
    while (queue[tx].length > 0) {
      const op = queue[tx][0]!;
      if (!exec(op, first)) return;
      queue[tx].shift();
      first = false;
    }
  };

  for (const op of schedule) {
    if (queue[op.tx].length > 0) {
      queue[op.tx].push(op); // tx is blocked: keep the order
      continue;
    }
    const ok = exec(op, false);
    if (!ok) {
      queue[op.tx].push(op);
      continue;
    }
    // A commit, abort or deadlock may have freed locks for the other tx.
    const o = other(op.tx);
    if (queue[o].length > 0 && waiting[o] && !e.locks[waiting[o]!]) drain(o);
  }
  // Anything still queued runs at the end (its lock is free by now).
  for (const tx of ['T1', 'T2'] as const) if (queue[tx].length > 0) drain(tx);

  return { steps, final: { ...e.committed }, reads, aborted: e.aborted };
}

/* ------------------------------------------------------------------ */
/* Scenarios used by the lab                                           */
/* ------------------------------------------------------------------ */

export type ScenarioId = 'dirty-read' | 'dirty-write' | 'lost-update' | 'deadlock' | 'deadlock-sorted';

export interface Scenario {
  id: ScenarioId;
  title: string;
  story: string;
  initial: Record<string, Value>;
  schedule: Op[];
}

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  'dirty-read': {
    id: 'dirty-read',
    title: 'Dirty read: বাতিল হওয়া দাম',
    story: 'T1 (admin) phone-এর দাম 1,000 থেকে 900 করছে, পরে বাতিল করবে। T2 (customer-এর checkout) ঠিক মাঝে দাম পড়ে order বানায়।',
    initial: { price: 1000 },
    schedule: [
      { tx: 'T1', kind: 'write', row: 'price', value: 900, note: 'sale শুরু' },
      { tx: 'T2', kind: 'read', row: 'price', note: 'checkout দাম দেখল' },
      { tx: 'T1', kind: 'abort', note: 'admin sale বাতিল করল' },
      { tx: 'T2', kind: 'commit' },
    ],
  },
  'dirty-write': {
    id: 'dirty-write',
    title: 'Dirty write: product একজনের, invoice আরেকজনের',
    story: 'শেষ phone-টা Alice (T1) আর Bob (T2) একসাথে কিনছে। কেনা মানে দুটো লেখা: product-এর buyer আর invoice-এর নাম।',
    initial: { buyer: '-', invoice: '-' },
    schedule: [
      { tx: 'T1', kind: 'write', row: 'buyer', value: 'Alice' },
      { tx: 'T2', kind: 'write', row: 'buyer', value: 'Bob' },
      { tx: 'T2', kind: 'write', row: 'invoice', value: 'Bob' },
      { tx: 'T1', kind: 'write', row: 'invoice', value: 'Alice' },
      { tx: 'T1', kind: 'commit' },
      { tx: 'T2', kind: 'commit' },
    ],
  },
  'lost-update': {
    id: 'lost-update',
    title: 'Lost update: read committed যেটা আটকায় না',
    story: 'দুজন একসাথে কিনছে, stock 5। দুজনেই পড়ে, app-এ 1 কমিয়ে লেখে। প্রথমজন commit করার পর দ্বিতীয়জন লেখে।',
    initial: { stock: 5 },
    schedule: [
      { tx: 'T1', kind: 'read', row: 'stock' },
      { tx: 'T2', kind: 'read', row: 'stock' },
      { tx: 'T1', kind: 'write', row: 'stock', delta: -1 },
      { tx: 'T1', kind: 'commit' },
      { tx: 'T2', kind: 'write', row: 'stock', delta: -1 },
      { tx: 'T2', kind: 'commit' },
    ],
  },
  deadlock: {
    id: 'deadlock',
    title: 'Deadlock: উল্টো ক্রমে দুটো row',
    story: 'দুটো cart-এ একই দুটো product, কিন্তু উল্টো ক্রমে। T1 আগে p7 তারপর p9-এর stock কমায়; T2 আগে p9 তারপর p7।',
    initial: { p7: 10, p9: 10 },
    schedule: [
      { tx: 'T1', kind: 'write', row: 'p7', value: 9 },
      { tx: 'T2', kind: 'write', row: 'p9', value: 9 },
      { tx: 'T1', kind: 'write', row: 'p9', value: 9 },
      { tx: 'T2', kind: 'write', row: 'p7', value: 9 },
      { tx: 'T1', kind: 'commit' },
      { tx: 'T2', kind: 'commit' },
    ],
  },
  'deadlock-sorted': {
    id: 'deadlock-sorted',
    title: 'একই ক্রমে lock: deadlock নেই',
    story: 'একই দুটো cart, কিন্তু code লেখার আগে product id সাজিয়ে নেয়: দুজনেই আগে p7, তারপর p9।',
    initial: { p7: 10, p9: 10 },
    schedule: [
      { tx: 'T1', kind: 'write', row: 'p7', value: 9 },
      { tx: 'T2', kind: 'write', row: 'p7', value: 8 },
      { tx: 'T1', kind: 'write', row: 'p9', value: 9 },
      { tx: 'T2', kind: 'write', row: 'p9', value: 8 },
      { tx: 'T1', kind: 'commit' },
      { tx: 'T2', kind: 'commit' },
    ],
  },
};
