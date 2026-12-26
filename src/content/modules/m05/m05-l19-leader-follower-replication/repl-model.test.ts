import { describe, expect, it } from 'vitest';
import { createCluster, failover, lagOf, nd, tick, toggleNode, write, type Cluster } from './repl-model';

const ids = (c: Cluster, i: number) => nd(c, i).log.map((e) => e.id);
const times = (c: Cluster, n: number, f: (c: Cluster) => Cluster) => {
  for (let k = 0; k < n; k++) c = f(c);
  return c;
};

describe('async replication', () => {
  it('acknowledges at once and followers catch up after their delay', () => {
    let c = createCluster('async', [1, 3]);
    c = write(c);
    expect(c.acked.map((e) => e.id)).toEqual([1]);
    expect(ids(c, 1)).toEqual([]);
    c = tick(c);
    expect(ids(c, 1)).toEqual([1]);
    expect(lagOf(c, 2)).toBe(1);
    c = times(c, 2, tick);
    expect(ids(c, 2)).toEqual([1]);
  });
  it('failover loses acknowledged writes and reuses their ids', () => {
    let c = createCluster('async', [2, 4]);
    c = write(c);
    c = times(c, 2, tick); // #1 reaches B
    c = write(c);
    c = write(c); // #2, #3 only on A
    c = failover(c);
    expect(nd(c, c.leader).name).toBe('Node B');
    expect(c.lost.map((e) => e.id)).toEqual([2, 3]);
    expect(c.nextId).toBe(2);
    expect(c.reused).toEqual([2, 3]);
    c = write(c); // a new, different #2
    c = toggleNode(c, 0); // old leader returns as a follower
    expect(c.events.some((e) => e.includes('বাদ দেওয়া'))).toBe(true);
    c = times(c, 3, tick);
    expect(ids(c, 0)).toEqual([1, 2]);
    expect(nd(c, 0).log[1]?.term).toBe(2);
  });
});

describe('sync replication', () => {
  it('waits for the sync follower before acknowledging', () => {
    let c = createCluster('sync', [2, 0]);
    c = write(c);
    expect(c.acked).toEqual([]);
    expect(c.pending.map((e) => e.id)).toEqual([1]);
    c = times(c, 2, tick);
    expect(c.acked.map((e) => e.id)).toEqual([1]);
  });
  it('a dead sync follower blocks every acknowledgement', () => {
    let c = createCluster('sync', [1, 1]);
    c = toggleNode(c, 1);
    c = write(c);
    c = times(c, 5, tick);
    expect(c.acked).toEqual([]);
    expect(c.pending.length).toBe(1);
  });
  it('failover after a synced write loses nothing', () => {
    let c = createCluster('sync', [1, 5]);
    c = write(c);
    c = tick(c);
    c = failover(c);
    expect(c.lost).toEqual([]);
  });
});

describe('semi-sync', () => {
  it('promotes the other follower to sync when the sync one dies', () => {
    let c = createCluster('semi-sync', [1, 1]);
    c = toggleNode(c, 1);
    expect(nd(c, 2).sync).toBe(true);
    c = write(c);
    c = tick(c);
    expect(c.acked.map((e) => e.id)).toEqual([1]);
  });
});

describe('catch-up recovery', () => {
  it('a restarted follower asks for what it missed', () => {
    let c = createCluster('async', [0, 1]);
    c = toggleNode(c, 2);
    c = write(c);
    c = write(c);
    expect(ids(c, 2)).toEqual([]);
    c = toggleNode(c, 2);
    c = tick(c);
    expect(ids(c, 2)).toEqual([1, 2]);
  });
});
