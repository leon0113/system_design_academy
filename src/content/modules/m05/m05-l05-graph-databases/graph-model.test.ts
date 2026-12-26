import { describe, expect, it } from 'vitest';
import { BAD_ACCOUNT, SUPERNODE_EXTRA, fanout, traverse } from './graph-model';

describe('traverse', () => {
  it('finds the fraud ring link by link', () => {
    const t = traverse(BAD_ACCOUNT, 4, false);
    expect(t.byLink).toEqual([['A3', 'A8'], ['A21', 'A30'], ['A42'], ['A55']]);
  });

  it('stops at the requested depth', () => {
    const t = traverse(BAD_ACCOUNT, 2, false);
    expect(t.byLink.flat()).toEqual(['A3', 'A8', 'A21', 'A30']);
  });

  it('never reaches the isolated account without the supernode', () => {
    expect(traverse(BAD_ACCOUNT, 4, false).visited.has('A60')).toBe(false);
  });

  it('a public Wi-Fi supernode floods link 3 with unrelated accounts', () => {
    const t = traverse(BAD_ACCOUNT, 3, true);
    expect(t.byLink[2]).toHaveLength(1 + 1 + SUPERNODE_EXTRA);
    expect(t.byLink[2]).toContain('A60');
  });
});

describe('fanout', () => {
  it('grows as a geometric series', () => {
    expect(fanout(50, 3, 10_000_000)).toEqual([51, 2551, 127551]);
  });

  it('is capped at the population', () => {
    expect(fanout(200, 4, 1_000_000).at(-1)).toBe(1_000_000);
  });
});
