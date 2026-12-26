import { describe, expect, it } from 'vitest';
import { prefixView, simulateReads, staleShare, type LagInput } from './lag-model';

const base: LagInput = {
  strategy: 'rotate',
  lagMs: [200, 1500],
  firstReadMs: 100,
  reloadEveryMs: 300,
  reads: 6,
  waitLimitMs: 200,
  stickyReplica: 1,
};

describe('simulateReads', () => {
  it('rotating replicas: own write missing, then time goes backward', () => {
    const r = simulateReads(base);
    // reads at 100 (r1), 400 (r2), 700 (r1), 1000 (r2), 1300 (r1), 1600 (r2)
    expect(r.reads.map((x) => x.sees)).toEqual([false, false, true, false, true, true]);
    expect(r.ownWriteMissing).toBe(2);
    expect(r.wentBackward).toBe(1);
  });
  it('reading own data from the leader avoids both', () => {
    const r = simulateReads({ ...base, strategy: 'leader-own' });
    expect(r.ownWriteMissing + r.wentBackward).toBe(0);
    expect(r.leaderReads).toBe(6);
  });
  it('sticky replica never goes backward but can still miss the own write', () => {
    const r = simulateReads({ ...base, strategy: 'sticky' });
    expect(r.wentBackward).toBe(0);
    expect(r.ownWriteMissing).toBe(5);
  });
  it('log-position check waits briefly or falls back to the leader', () => {
    const r = simulateReads({ ...base, strategy: 'lsn' });
    expect(r.ownWriteMissing + r.wentBackward).toBe(0);
    expect(r.reads[0]).toMatchObject({ node: 'replica 1', waitedMs: 100 });
    expect(r.reads[1]?.node).toBe('leader'); // replica 2 needs 1,100 ms more
    expect(r.leaderReads).toBe(2); // at 400 and 1,000 ms replica 2 is too far behind
    expect(r.totalWaitMs).toBe(100);
  });
});

describe('prefixView', () => {
  it('answer visible before question when the question partition lags more', () => {
    expect(prefixView(2000, 100, 500, 800)).toEqual({ question: false, answer: true, answerBeforeQuestion: true });
    expect(prefixView(2000, 100, 500, 2100).answerBeforeQuestion).toBe(false);
  });
});

describe('staleShare', () => {
  it('lag 200 ms, reads within 2 s of the write', () => {
    expect(staleShare(200, 2000)).toBeCloseTo(0.1, 10);
    expect(staleShare(5000, 2000)).toBe(1);
  });
});
