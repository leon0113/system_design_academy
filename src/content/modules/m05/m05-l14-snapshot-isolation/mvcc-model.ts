// A small MVCC store in the PostgreSQL style: every row version carries
// xmin (the transaction that created it) and xmax (the transaction that deleted it).

export type TxStatus = 'active' | 'committed' | 'aborted';

export interface Version {
  key: string;
  value: number;
  xmin: number;
  xmax: number | null;
}

export interface Snapshot {
  next: number; // first txid that had not started yet
  active: number[]; // txids in progress when the snapshot was taken
}

export interface Db {
  versions: Version[];
  status: Record<number, TxStatus>;
  nextTxid: number;
}

export function createDb(rows: Record<string, number>, creator = 1): Db {
  return {
    versions: Object.entries(rows).map(([key, value]) => ({ key, value, xmin: creator, xmax: null })),
    status: { [creator]: 'committed' },
    nextTxid: creator + 1,
  };
}

export function begin(db: Db): number {
  const id = db.nextTxid++;
  db.status[id] = 'active';
  return id;
}

export function takeSnapshot(db: Db): Snapshot {
  return {
    next: db.nextTxid,
    active: Object.entries(db.status)
      .filter(([, s]) => s === 'active')
      .map(([id]) => Number(id)),
  };
}

/** Did transaction `id` commit before this snapshot was taken? */
export function committedBefore(db: Db, snap: Snapshot, id: number): boolean {
  return id < snap.next && !snap.active.includes(id) && db.status[id] === 'committed';
}

/** The visibility rules: creator visible and deleter not visible (own writes always count). */
export function isVisible(db: Db, snap: Snapshot, self: number, v: Version): boolean {
  const created = v.xmin === self || committedBefore(db, snap, v.xmin);
  if (!created) return false;
  if (v.xmax === null) return true;
  const deleted = v.xmax === self || committedBefore(db, snap, v.xmax);
  return !deleted;
}

export function read(db: Db, snap: Snapshot, self: number, key: string): number | null {
  const v = db.versions.find((x) => x.key === key && isVisible(db, snap, self, x));
  return v ? v.value : null;
}

/** An update is a delete of the visible version plus an insert of a new one. */
export function update(db: Db, snap: Snapshot, self: number, key: string, value: number): void {
  const v = db.versions.find((x) => x.key === key && isVisible(db, snap, self, x));
  if (!v) throw new Error(`no visible row ${key}`);
  v.xmax = self;
  db.versions.push({ key, value, xmin: self, xmax: null });
}

export function finish(db: Db, id: number, commit: boolean): void {
  db.status[id] = commit ? 'committed' : 'aborted';
  if (!commit) {
    // xmax set by an aborted tx does not count; PostgreSQL leaves it and ignores it, we clear it for clarity.
    for (const v of db.versions) if (v.xmax === id) v.xmax = null;
  }
}

/** A version is dead when no running or future transaction can ever see it. */
export function isDead(db: Db, v: Version): boolean {
  if (db.status[v.xmin] === 'aborted') return true;
  if (v.xmax === null || db.status[v.xmax] !== 'committed') return false;
  // Every active transaction (and every future one) must already see the delete.
  const active = Object.entries(db.status)
    .filter(([, s]) => s === 'active')
    .map(([id]) => Number(id));
  return active.every((a) => v.xmax! < a);
}

export function vacuum(db: Db): number {
  const before = db.versions.length;
  db.versions = db.versions.filter((v) => !isDead(db, v));
  return before - db.versions.length;
}

/* ------------------------------------------------------------------ */
/* The wallet scenario for the lab                                    */
/* ------------------------------------------------------------------ */

export type Mode = 'per-statement' | 'per-transaction';

export interface LabStep {
  actor: 'report' | 'transfer' | 'vacuum';
  text: string;
  versions: (Version & { visibleToReport: boolean | null; dead: boolean })[];
  status: Record<number, TxStatus>;
  reportSaw: { w1: number | null; w2: number | null };
}

export function walletScenario(mode: Mode): { steps: LabStep[]; total: number; reportTx: number; transferTx: number } {
  const db = createDb({ w1: 500, w2: 500 }, 10);
  const steps: LabStep[] = [];
  let reportSnap: Snapshot | null = null;
  let reportTx = 0;

  const saw: { w1: number | null; w2: number | null } = { w1: null, w2: null };

  const snapFor = (): Snapshot => (mode === 'per-transaction' ? reportSnap! : takeSnapshot(db));
  const push = (actor: LabStep['actor'], text: string, snap: Snapshot | null) => {
    steps.push({
      actor,
      text,
      versions: db.versions.map((v) => ({ ...v, visibleToReport: snap && db.status[reportTx] === 'active' ? isVisible(db, snap, reportTx, v) : null, dead: isDead(db, v) })),
      status: { ...db.status },
      reportSaw: { ...saw },
    });
  };

  reportTx = begin(db);
  reportSnap = takeSnapshot(db);
  push('report', `Report BEGIN, txid ${reportTx}। ${mode === 'per-transaction' ? `Snapshot নিল: ${reportTx}-এর আগে commit হওয়া সব দেখবে, পরের কিছু না।` : 'Read committed: প্রতিটা SELECT নিজের snapshot নেবে।'}`, reportSnap);

  let s = snapFor();
  saw.w1 = read(db, s, reportTx, 'w1');
  push('report', `Report পড়ল w1 = ${saw.w1}`, s);

  const transferTx = begin(db);
  const ts = takeSnapshot(db);
  push('transfer', `Transfer BEGIN, txid ${transferTx}: w2 থেকে 100 টাকা w1-এ নেবে`, snapFor());
  update(db, ts, transferTx, 'w1', 600);
  push('transfer', `Transfer: w1-এর পুরোনো version-এ xmax = ${transferTx}, নতুন version 600 (xmin = ${transferTx})`, snapFor());
  update(db, ts, transferTx, 'w2', 400);
  push('transfer', `Transfer: w2-এর পুরোনো version-এ xmax = ${transferTx}, নতুন version 400`, snapFor());
  finish(db, transferTx, true);
  push('transfer', `Transfer COMMIT (txid ${transferTx})`, snapFor());

  s = snapFor();
  saw.w2 = read(db, s, reportTx, 'w2');
  push(
    'report',
    mode === 'per-transaction'
      ? `Report পড়ল w2 = ${saw.w2}: তার snapshot-এ txid ${transferTx} তখনো শুরুই হয়নি, তাই পুরোনো version দেখল`
      : `Report পড়ল w2 = ${saw.w2}: এই SELECT-এর নতুন snapshot-এ transfer commit হয়ে গেছে`,
    s,
  );

  const removedEarly = vacuum(db);
  push('vacuum', `VACUUM, report এখনো খোলা: ${removedEarly}টা version মুছল${removedEarly === 0 ? '; পুরোনো 500-গুলো report-এর হয়তো এখনো লাগবে' : ''}`, snapFor());

  finish(db, reportTx, true);
  push('report', `Report COMMIT। মোট দেখল ${saw.w1! + saw.w2!}`, null);

  const removed = vacuum(db);
  push('vacuum', `VACUUM আবার: ${removed}টা পুরোনো version মুছল, কেউ আর এগুলো দেখতে পারে না`, null);

  return { steps, total: saw.w1! + saw.w2!, reportTx, transferTx };
}

/* ------------------------------------------------------------------ */
/* Bloat estimate                                                     */
/* ------------------------------------------------------------------ */

export interface BloatInput {
  updatesPerSecond: number;
  versionBytes: number;
  openSeconds: number; // how long the oldest transaction stays open
}

export function bloat({ updatesPerSecond, versionBytes, openSeconds }: BloatInput): { deadVersions: number; bytes: number } {
  const deadVersions = updatesPerSecond * openSeconds;
  return { deadVersions, bytes: deadVersions * versionBytes };
}
