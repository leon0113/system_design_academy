import { describe, expect, it } from 'vitest';
import { addServer, addToCart, deployAll, initialState, sameServerChance, stopServer, type Policy } from './session-model';

const run = (policy: Policy, servers: number, users: string[]) => users.reduce(addToCart, initialState(policy, servers));

describe('memory policy', () => {
  it('breaks as soon as round robin sends a user to a different server', () => {
    const s = run('memory', 3, ['A', 'A', 'A']);
    expect(s.last.A).toEqual({ server: 3, shown: 1, ok: false });
    expect(s.ok).toBe(1);
    expect(s.broken).toBe(2);
  });
});

describe('sticky policy', () => {
  it('keeps a user on one server, so carts survive', () => {
    const s = run('sticky', 3, ['A', 'B', 'A', 'B', 'A']);
    expect(s.broken).toBe(0);
    expect(s.servers.map((x) => x.requests)).toEqual([3, 2, 0]);
  });

  it('loses the cart when the pinned server stops', () => {
    let s = run('sticky', 3, ['A', 'A']);
    s = stopServer(s, 1);
    s = addToCart(s, 'A');
    expect(s.last.A).toEqual({ server: 2, shown: 1, ok: false });
  });

  it('loses every cart on a deploy', () => {
    const s = addToCart(deployAll(run('sticky', 2, ['A', 'A'])), 'A');
    expect(s.last.A!.ok).toBe(false);
  });
});

describe('shared policy', () => {
  it('survives round robin, a stopped server, a new server and a deploy', () => {
    let s = run('shared', 3, ['A', 'A', 'A']);
    s = stopServer(s, 2);
    s = addServer(s);
    s = deployAll(s);
    s = ['A', 'A', 'B'].reduce(addToCart, s);
    expect(s.broken).toBe(0);
    expect(s.store).toEqual({ A: 5, B: 1 });
    expect(s.servers[1]!.requests).toBe(1);
  });
});

describe('edge cases', () => {
  it('does nothing when every server is down', () => {
    let s = initialState('shared', 1);
    s = stopServer(s, 1);
    s = addToCart(s, 'A');
    expect(s.ok + s.broken).toBe(0);
  });

  it('computes the chance of staying on one server', () => {
    expect(sameServerChance(7, 1)).toBe(1);
    expect(sameServerChance(7, 2)).toBeCloseTo(1 / 7);
    expect(sameServerChance(7, 5)).toBeCloseTo(1 / 2401);
  });
});
