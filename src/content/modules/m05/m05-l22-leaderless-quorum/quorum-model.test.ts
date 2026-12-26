import { describe, expect, it } from 'vitest';
import { atLeastUp, binomial, kthFastest, runQuorum, staleChance } from './quorum-model';

describe('quorum math', () => {
  it('binomial and stale chance', () => {
    expect(binomial(5, 2)).toBe(10);
    expect(staleChance(3, 1, 1)).toBeCloseTo(2 / 3);
    expect(staleChance(3, 2, 1)).toBeCloseTo(1 / 3);
    expect(staleChance(3, 2, 2)).toBe(0);
    expect(staleChance(5, 2, 2)).toBeCloseTo(0.3);
  });

  it('availability of a quorum with 99% nodes', () => {
    expect(atLeastUp(3, 2, 0.99)).toBeCloseTo(0.999702, 6);
    expect(atLeastUp(3, 3, 0.99)).toBeCloseTo(0.970299, 6);
  });

  it('waits for the k-th fastest replica', () => {
    expect(kthFastest([150, 4, 6], 2)).toBe(6);
    expect(kthFastest([150, 4, 6], 3)).toBe(150);
  });
});

describe('runQuorum', () => {
  it('n=3 w=2 r=2 with one node down still reads fresh and repairs', () => {
    const q = runQuorum({ n: 3, w: 2, r: 2, upDuringWrite: [true, true, false], readOrder: 'stale-first' });
    expect(q.acks).toBe(2);
    expect(q.writeOk).toBe(true);
    expect(q.overlapGuaranteed).toBe(true);
    expect(q.readVersion).toBe(7);
    expect(q.replicas[2]?.repaired).toBe(true);
    expect(q.staleAfterRead).toBe(0);
  });

  it('w + r <= n can read only stale copies', () => {
    const q = runQuorum({ n: 3, w: 1, r: 1, upDuringWrite: [true, false, false], readOrder: 'stale-first' });
    expect(q.writeOk).toBe(true);
    expect(q.readFresh).toBe(false);
    expect(q.staleProbability).toBeCloseTo(2 / 3);
  });

  it('a failed write is not rolled back on the nodes that took it', () => {
    const q = runQuorum({ n: 3, w: 2, r: 2, upDuringWrite: [true, false, false], readOrder: 'fresh-first' });
    expect(q.writeOk).toBe(false);
    expect(q.leftoverOnFailure).toBe(1);
    expect(q.readVersion).toBe(7);
  });
});
