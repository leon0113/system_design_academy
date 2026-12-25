import { describe, expect, it } from 'vitest';
import { NAT_IP, makeUsers, newServerShare, simulateSticky } from './sticky-model';

describe('population', () => {
  it('is deterministic and has a big NAT group and a few power users', () => {
    const users = makeUsers();
    expect(users).toEqual(makeUsers());
    const nat = users.filter((u) => u.ip === NAT_IP).length / users.length;
    expect(nat).toBeGreaterThan(0.15);
    expect(nat).toBeLessThan(0.25);
    expect(users.some((u) => u.weight > 1)).toBe(true);
  });
});

describe('simulateSticky', () => {
  it('memory sessions without stickiness break on most requests', () => {
    expect(simulateSticky('memory', 'none').brokenRequestPct).toBeCloseTo(66.7, 1);
    expect(simulateSticky('memory', 'scaleout').brokenRequestPct).toBe(75);
  });

  it('cookie stickiness loses only the crashed server users; IP hash loses far more', () => {
    expect(simulateSticky('cookie', 'crash').loggedOutPct).toBeCloseTo(33.3, 0);
    expect(simulateSticky('iphash', 'crash').loggedOutPct).toBeGreaterThan(60);
  });

  it('a rolling deploy logs out everyone with memory sessions and nobody with a shared store', () => {
    for (const mode of ['memory', 'cookie', 'iphash'] as const) expect(simulateSticky(mode, 'deploy').loggedOutPct).toBe(100);
    expect(simulateSticky('shared', 'deploy').loggedOutPct).toBe(0);
  });

  it('after scale out, cookie stickiness gives the new server nothing at first', () => {
    const cookie = simulateSticky('cookie', 'scaleout');
    expect(cookie.share[3]).toBe(0);
    expect(cookie.imbalance).toBeGreaterThan(1.3);
    expect(simulateSticky('shared', 'scaleout').share[3]).toBe(0.25);
    expect(simulateSticky('iphash', 'scaleout').loggedOutPct).toBeGreaterThan(70);
  });

  it('IP hash is uneven because of the NAT address', () => {
    expect(simulateSticky('iphash', 'none').imbalance).toBeGreaterThan(1.15);
    expect(simulateSticky('shared', 'none').imbalance).toBe(1);
  });
});

describe('newServerShare', () => {
  it('grows as old sessions end', () => {
    expect(newServerShare(0, 20, 4)).toBe(0);
    expect(newServerShare(5, 20, 4)).toBeCloseTo(0.0625, 4);
    expect(newServerShare(20, 20, 4)).toBe(0.25);
    expect(newServerShare(60, 20, 4)).toBe(0.25);
  });
});
