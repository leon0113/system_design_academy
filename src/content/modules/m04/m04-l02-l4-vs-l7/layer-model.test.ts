import { describe, expect, it } from 'vitest';
import { FEATURES, FIELDS, split } from './layer-model';

describe('split (same as code sample 3)', () => {
  const apps = { scenario: 'apps' as const, initialServers: 3, reconnected: false };
  it('3 servers: L4 500/350/150, L7 333 each', () => {
    const s = split({ ...apps, servers: 3 });
    expect(s.l4).toEqual([500, 350, 150]);
    expect(s.l7.map(Math.round)).toEqual([333, 333, 333]);
  });
  it('a new 4th server gets nothing from L4 until clients reconnect', () => {
    expect(split({ ...apps, servers: 4 }).l4).toEqual([500, 350, 150, 0]);
    expect(split({ ...apps, servers: 4, reconnected: true }).l4).toEqual([450, 350, 100, 100]);
  });
  it('after reconnect the busiest L4 server is 1.8x the fair share', () => {
    expect(split({ ...apps, servers: 4, reconnected: true }).l4Imbalance).toBeCloseTo(1.8);
  });
  it('many browsers spread well even with L4', () => {
    expect(split({ scenario: 'browsers', servers: 3, initialServers: 3, reconnected: false }).l4Imbalance).toBeLessThan(1.1);
  });
});

describe('visibility', () => {
  it('only L7 can route by path and retry on a 500', () => {
    expect(FEATURES.find((f) => f.id === 'route')?.can).toEqual({ l4: false, l4tls: false, l7: true });
    expect(FIELDS.find((f) => f.id === 'status')?.seen.l7).toBe('yes');
  });
  it('only passthrough keeps encryption to the server', () => {
    expect(FEATURES.find((f) => f.id === 'e2e')?.can.l4tls).toBe(true);
  });
});
