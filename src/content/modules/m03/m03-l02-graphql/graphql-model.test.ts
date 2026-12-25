import { describe, expect, it } from 'vitest';
import { buildQuery, compare, nPlusOne, nestedCost, nestedQuery } from './graphql-model';

/** Selection-set depth of a query: the deepest brace nesting. Also checks that braces are balanced. */
function braceDepth(q: string): number {
  let d = 0;
  let max = 0;
  for (const ch of q) {
    if (ch === '{') max = Math.max(max, ++d);
    if (ch === '}') d--;
    if (d < 0) throw new Error('unbalanced');
  }
  if (d !== 0) throw new Error('unbalanced');
  return max;
}

describe('field picker', () => {
  it('builds a valid query from the chosen fields', () => {
    const q = buildQuery(['name', 'price', 'seller']);
    expect(q).toBe('{ product(id: 42) { name price seller { name rating } } }');
    expect(braceDepth(q)).toBe(3);
  });
  it('mobile list: one request either way, but far fewer bytes', () => {
    const c = compare(['name', 'price']);
    expect(c.restRequests).toBe(1);
    expect(c.graphqlBytes).toBe(65);
    expect(c.restBytes).toBe(2000);
  });
  it('web page: REST needs three requests', () => {
    const c = compare(['name', 'price', 'seller', 'reviews']);
    expect(c.restRequests).toBe(3);
    expect(c.restBytes).toBe(8200);
    expect(c.graphqlBytes).toBe(293);
  });
});

describe('nPlusOne', () => {
  it('20 products, pool of 5, 20 ms per query', () => {
    expect(nPlusOne(20, false, 5, 20)).toEqual({ queries: 21, rounds: 5, ms: 100 });
    expect(nPlusOne(20, true, 5, 20)).toEqual({ queries: 2, rounds: 2, ms: 40 });
  });
  it('the gap grows with the list', () => {
    expect(nPlusOne(100, false, 10, 20).queries).toBe(101);
    expect(nPlusOne(100, true, 10, 20).queries).toBe(2);
  });
});

describe('nested queries', () => {
  it('cost grows as a power of the page size', () => {
    expect(nestedCost(4, 10)).toEqual({ depth: 9, objects: 11110 });
    expect(nestedCost(1, 10).objects).toBe(10);
  });
  it('the query text has the depth the model reports', () => {
    for (const levels of [1, 2, 3, 4]) {
      expect(braceDepth(nestedQuery(levels, 10))).toBe(nestedCost(levels, 10).depth);
    }
  });
});
