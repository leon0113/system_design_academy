import { describe, expect, it } from 'vitest';
import {
  catalog,
  docPartition,
  expectedDistinctPartitions,
  loadPerPartition,
  planRead,
  planWrite,
  search,
  termPartition,
  visibleInIndex,
} from './index-model';

const products = catalog();

describe('secondary index model', () => {
  it('catalog mixes categories and colors', () => {
    expect(products).toHaveLength(24);
    expect(new Set(products.map((p) => p.category)).size).toBe(4);
    expect(new Set(products.map((p) => p.color)).size).toBe(4);
    expect(search(products, ['color:red']).length).toBeGreaterThan(2);
  });

  it('local index: reads ask every partition, writes touch one', () => {
    const r = planRead('local', products, ['color:red'], 4);
    expect(r.requests).toBe(4);
    expect(r.fetchPartitions).toEqual([]);
    const p = products[0]!;
    expect(planWrite('local', p, 4)).toEqual([docPartition(p.id, 4)]);
  });

  it('global index: one index partition per term, write touches the doc and each term', () => {
    const r = planRead('global', products, ['color:red'], 8, true);
    expect(r.indexPartitions).toEqual([termPartition('color:red', 8)]);
    expect(r.requests).toBe(1);
    const w = planWrite('global', { id: 99, category: 'shoe', color: 'red' }, 8);
    expect(w.length).toBeGreaterThanOrEqual(1);
    expect(w.length).toBeLessThanOrEqual(3);
    expect(w).toContain(docPartition(99, 8));
    expect(w).toContain(termPartition('color:red', 8));
  });

  it('global index without stored fields fetches documents from their partitions', () => {
    const r = planRead('global', products, ['color:red'], 8, false);
    const expected = new Set(r.results.map((id) => docPartition(id, 8)));
    expect(r.fetchPartitions.length).toBe(expected.size);
    expect(r.requests).toBe(r.indexPartitions.length + expected.size);
  });

  it('load per partition matches the hand calculation', () => {
    expect(loadPerPartition('local', 8, 3000, 1000, 3)).toEqual({ search: 3000, write: 125 });
    expect(loadPerPartition('global', 8, 3000, 1000, 3)).toEqual({ search: 375, write: 500 });
  });

  it('distinct partitions for k ids, and async visibility', () => {
    expect(expectedDistinctPartitions(40, 8)).toBeCloseTo(7.96, 2);
    expect(expectedDistinctPartitions(5, 8)).toBeCloseTo(3.9, 1);
    expect(visibleInIndex('local', 500, 0)).toBe(true);
    expect(visibleInIndex('global', 500, 100)).toBe(false);
    expect(visibleInIndex('global', 500, 500)).toBe(true);
  });
});
