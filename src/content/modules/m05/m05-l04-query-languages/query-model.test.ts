import { describe, expect, it } from 'vitest';
import { compareQueries, queryCost } from './query-model';
import { DASHBOARD_STAGES, SAMPLE_ORDERS, runPipeline, runStage, type Doc } from './mini-pipeline';

const base = { totalOrders: 2_000_000, matchingOrders: 4000 };

describe('queryCost', () => {
  it('the app loop moves every row over the network', () => {
    const c = queryCost('appLoop', base);
    expect(c.bytesToApp).toBe(400_000_000);
    expect(c.ms).toBe(9200);
  });

  it('a GROUP BY without an index scans everything but sends only the result', () => {
    const c = queryCost('sqlNoIndex', base);
    expect(c.rowsRead).toBe(2_000_000);
    expect(c.bytesToApp).toBe(1240);
    expect(c.ms).toBe(2000);
  });

  it('with an index only the matching rows are read', () => {
    expect(queryCost('sqlIndex', base).ms).toBe(4);
  });

  it('pipeline stage order matters as much as the language', () => {
    const [, noIdx, idx, groupFirst, matchFirst] = compareQueries(base);
    expect(groupFirst!.ms).toBe(noIdx!.ms);
    expect(matchFirst!.ms).toBe(idx!.ms);
  });
});

describe('mini pipeline', () => {
  it('computes daily delivered sales of seller 7', () => {
    const steps = runPipeline(SAMPLE_ORDERS as unknown as Doc[], DASHBOARD_STAGES);
    expect(steps.map((s) => s.length)).toEqual([8, 4, 3, 3]);
    expect(steps[3]).toEqual([
      { _id: 1, sales: 1500 },
      { _id: 2, sales: 2550 },
      { _id: 3, sales: 700 },
    ]);
  });

  it('sorts descending', () => {
    const out = runStage([{ a: 1 }, { a: 3 }, { a: 2 }], { $sort: { a: -1 } });
    expect(out.map((d) => d.a)).toEqual([3, 2, 1]);
  });
});
