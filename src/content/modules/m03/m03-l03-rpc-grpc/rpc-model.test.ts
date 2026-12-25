import { describe, expect, it } from 'vitest';
import { retryOutcomes, serverShares } from './rpc-model';

const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

describe('retryOutcomes', () => {
  it('a perfect network: every call works once', () => {
    expect(retryOutcomes({ requestLoss: 0, responseLoss: 0, retries: 2, dedupe: false })).toEqual({ okOnce: 10000, okDuplicated: 0, failedNotDone: 0, failedButDone: 0 });
  });
  it('no retries: lost answers become "failed but done"', () => {
    const o = retryOutcomes({ requestLoss: 0.01, responseLoss: 0.02, retries: 0, dedupe: false });
    expect(o.failedButDone).toBe(198); // 0.99 × 0.02
    expect(o.failedNotDone).toBe(100);
    expect(o.okDuplicated).toBe(0);
  });
  it('retries without dedupe turn lost answers into duplicates', () => {
    const o = retryOutcomes({ requestLoss: 0.01, responseLoss: 0.02, retries: 2, dedupe: false });
    expect(o.okDuplicated).toBeGreaterThan(190);
    expect(o.failedButDone).toBeLessThan(5);
    expect(sum({ ...o })).toBeGreaterThanOrEqual(9999);
  });
  it('dedupe removes duplicates', () => {
    const o = retryOutcomes({ requestLoss: 0.01, responseLoss: 0.02, retries: 2, dedupe: true });
    expect(o.okDuplicated).toBe(0);
    expect(o.okOnce).toBeGreaterThan(9990);
  });
});

describe('serverShares', () => {
  it('L4 with long-lived connections: new servers stay idle', () => {
    expect(serverShares('l4', 2, 4, 0)).toEqual([50, 50, 0, 0]);
  });
  it('L4 after half the clients reconnect', () => {
    expect(serverShares('l4', 2, 4, 0.5)).toEqual([37.5, 37.5, 12.5, 12.5]);
  });
  it('L7 balances each request', () => {
    expect(serverShares('l7', 2, 4, 0)).toEqual([25, 25, 25, 25]);
  });
});
