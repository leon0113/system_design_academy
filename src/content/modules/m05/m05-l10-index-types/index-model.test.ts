import { describe, expect, it } from 'vitest';
import { INDEXES, QUERIES, amplification, lsmLevels, planQuery } from './index-model';

const idx = (id: string) => INDEXES.find((i) => i.id === id)!;
const q = (id: string) => QUERIES.find((x) => x.id === id)!;

describe('write amplification model', () => {
  const base = { rowBytes: 100, pageBytes: 8192, writesPerPage: 4, dataGB: 100, memtableMB: 64, sizeRatio: 10, writesPerSec: 10_000, diskMBps: 200 };

  it('counts LSM levels from data and memtable size', () => {
    expect(lsmLevels(100, 64, 10)).toBe(4); // 1600x needs 10^4
    expect(lsmLevels(0.01, 64, 10)).toBe(1);
  });

  it('computes amplification for each engine', () => {
    const r = amplification(base);
    expect(r.btree.amplification).toBeCloseTo(1 + 8192 / 4 / 100, 6); // 21.48
    expect(r.leveled.amplification).toBe(2 + 4 * 5);
    expect(r.tiered.amplification).toBe(6);
  });

  it('flags an engine whose disk need exceeds the bandwidth', () => {
    const r = amplification({ ...base, writesPerSec: 100_000 });
    // 100k writes x 100 B = 10 MB/s logical; B-tree x21.48 = 214.8 MB/s > 200
    expect(r.btree.overloaded).toBe(true);
    expect(r.tiered.overloaded).toBe(false);
    expect(r.tiered.maxWritesPerSec).toBe(Math.floor(200e6 / 600));
  });
});

describe('index planner', () => {
  it('full scan without a usable index', () => {
    const p = planQuery(idx('user_date'), q('last_week'), 'heap');
    expect(p.usesIndex).toBe(false);
    expect(p.rowsFiltered).toBe(1_000_000);
  });

  it('leftmost prefix: (user_id, created_at) serves user_id lookups and the sort', () => {
    const p = planQuery(idx('user_date'), q('latest'), 'heap');
    expect(p.matched).toEqual(['user_id']);
    expect(p.sortAvoided).toBe(true);
    expect(p.indexEntries).toBe(20);
    expect(p.tableFetches).toBe(20);
    const single = planQuery(idx('user'), q('latest'), 'heap');
    expect(single.sortAvoided).toBe(false);
    expect(single.tableFetches).toBe(100);
  });

  it('covering index answers without touching the table', () => {
    const p = planQuery(idx('user_date_total'), q('user_week_total'), 'heap');
    expect(p.indexOnly).toBe(true);
    expect(p.tableFetches).toBe(0);
    expect(planQuery(idx('user_date'), q('user_week_total'), 'heap').indexOnly).toBe(false);
  });

  it('a low-selectivity index fetches a huge number of rows', () => {
    const p = planQuery(idx('status'), q('user_pending'), 'heap');
    expect(p.indexEntries).toBe(250_000);
    expect(p.tableFetches).toBe(250_000);
    expect(p.steps.some((s) => s.includes('full scan'))).toBe(true);
  });

  it('range on the first column stops the prefix', () => {
    const p = planQuery(idx('date_user'), q('user_week_total'), 'heap');
    expect(p.matched).toEqual(['created_at']);
    expect(p.indexEntries).toBe(19_178);
    expect(p.tableFetches).toBe(2);
  });

  it('clustered storage costs an extra tree walk per fetch', () => {
    const heap = planQuery(idx('user'), q('by_user'), 'heap');
    const clustered = planQuery(idx('user'), q('by_user'), 'clustered');
    expect(clustered.pageReads - heap.pageReads).toBe(100);
  });
});
