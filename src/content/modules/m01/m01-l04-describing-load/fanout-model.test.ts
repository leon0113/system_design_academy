import { describe, expect, it } from 'vitest';
import { simulateFanout } from './fanout-model';

const base = { postsPerSecond: 2, feedReadsPerSecond: 3000, avgFollowers: 5000, bigSellerFollowers: 0 } as const;

describe('fan-out', () => {
  it('pull: cheap writes, expensive reads', () => {
    const r = simulateFanout({ ...base, strategy: 'pull' });
    expect(r.writeOps).toBe(2);
    expect(r.readOps).toBe(150_000);
  });

  it('push: writes multiply by followers, reads become one list each', () => {
    const r = simulateFanout({ ...base, strategy: 'push' });
    expect(r.writeOps).toBe(10_000);
    expect(r.readOps).toBe(3000);
    expect(r.writeOverloaded).toBe(false);
  });

  it('push: a brand with 400,000 followers takes 10 s to reach everyone', () => {
    const r = simulateFanout({ ...base, strategy: 'push', bigSellerFollowers: 400_000 });
    // Spare write capacity: 50,000 - 10,000 = 40,000 per second.
    expect(r.bigPostWrites).toBe(400_000);
    expect(r.bigPostDeliverySeconds).toBeCloseTo(10);
  });

  it('hybrid: the big brand is merged at read time instead', () => {
    const r = simulateFanout({ ...base, strategy: 'hybrid', bigSellerFollowers: 400_000 });
    expect(r.bigPostWrites).toBe(0);
    expect(r.bigPostDeliverySeconds).toBe(0);
    expect(r.readOps).toBe(9000);
    // A seller under the threshold is still pushed.
    expect(simulateFanout({ ...base, strategy: 'hybrid', bigSellerFollowers: 80_000 }).bigPostWrites).toBe(80_000);
  });

  it('push overloads when ordinary writes exceed capacity', () => {
    const r = simulateFanout({ ...base, strategy: 'push', postsPerSecond: 12, bigSellerFollowers: 100 });
    expect(r.writeOps).toBe(60_000);
    expect(r.writeOverloaded).toBe(true);
    expect(r.bigPostDeliverySeconds).toBe(Infinity);
  });
});
