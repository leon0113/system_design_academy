import { describe, expect, it } from 'vitest';
import { begin, bloat, createDb, finish, isVisible, read, takeSnapshot, update, vacuum, walletScenario } from './mvcc-model';

describe('mvcc store', () => {
  it('a snapshot ignores transactions that were active when it was taken, even after they commit', () => {
    const db = createDb({ a: 1 });
    const writer = begin(db);
    const reader = begin(db);
    const snap = takeSnapshot(db);
    update(db, takeSnapshot(db), writer, 'a', 2);
    finish(db, writer, true);
    expect(read(db, snap, reader, 'a')).toBe(1);
    expect(read(db, takeSnapshot(db), reader, 'a')).toBe(2);
  });

  it('ignores transactions that started later, and aborted ones', () => {
    const db = createDb({ a: 1 });
    const reader = begin(db);
    const snap = takeSnapshot(db);
    const later = begin(db);
    update(db, takeSnapshot(db), later, 'a', 5);
    finish(db, later, true);
    expect(read(db, snap, reader, 'a')).toBe(1);
    const bad = begin(db);
    update(db, takeSnapshot(db), bad, 'a', 9);
    finish(db, bad, false);
    expect(read(db, takeSnapshot(db), reader, 'a')).toBe(5);
  });

  it('a transaction sees its own uncommitted writes', () => {
    const db = createDb({ a: 1 });
    const t = begin(db);
    const snap = takeSnapshot(db);
    update(db, snap, t, 'a', 7);
    expect(read(db, snap, t, 'a')).toBe(7);
    expect(db.versions.filter((v) => isVisible(db, snap, t, v))).toHaveLength(1);
  });

  it('update = old version marked with xmax + new version', () => {
    const db = createDb({ a: 1 });
    const t = begin(db);
    update(db, takeSnapshot(db), t, 'a', 2);
    expect(db.versions).toEqual([
      { key: 'a', value: 1, xmin: 1, xmax: t },
      { key: 'a', value: 2, xmin: t, xmax: null },
    ]);
  });

  it('vacuum keeps versions an open transaction may need, removes them later', () => {
    const db = createDb({ a: 1 });
    const old = begin(db);
    const w = begin(db);
    update(db, takeSnapshot(db), w, 'a', 2);
    finish(db, w, true);
    expect(vacuum(db)).toBe(0);
    finish(db, old, true);
    expect(vacuum(db)).toBe(1);
    expect(db.versions).toHaveLength(1);
  });

  it('wallet: read committed sees 900, snapshot isolation sees 1000', () => {
    expect(walletScenario('per-statement').total).toBe(900);
    expect(walletScenario('per-transaction').total).toBe(1000);
    const steps = walletScenario('per-transaction').steps;
    expect(steps[steps.length - 1]!.versions).toHaveLength(2);
    expect(steps.find((s) => s.actor === 'vacuum')!.versions).toHaveLength(4);
  });

  it('bloat = updates per second x seconds open', () => {
    expect(bloat({ updatesPerSecond: 500, versionBytes: 200, openSeconds: 7200 })).toEqual({ deadVersions: 3_600_000, bytes: 720_000_000 });
  });
});
