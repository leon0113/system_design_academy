import { describe, expect, it } from 'vitest';
import { partitions, retentionStorage, runWideQuery } from './store-model';

describe('wide-column table', () => {
  it('groups rows by customer and sorts them by day', () => {
    const p = partitions();
    expect([...p.keys()]).toEqual(['C1', 'C2', 'C3']);
    expect(p.get('C2')!.map((r) => r.day)).toEqual([3, 11, 14, 18, 27]);
  });

  it('a range query reads one contiguous slice of one partition', () => {
    const r = runWideQuery('range');
    expect(r.partitionsTouched).toEqual(['C2']);
    expect(r.rowsRead).toEqual(['o5', 'o6', 'o7']);
    expect(r.rowsReturned).toEqual(r.rowsRead);
  });

  it('latest-N reads the end of the partition in reverse', () => {
    expect(runWideQuery('latest').rowsReturned).toEqual(['o8', 'o7', 'o6']);
  });

  it('a filter without the partition key reads every row', () => {
    const r = runWideQuery('filter');
    expect(r.partitionsTouched).toHaveLength(3);
    expect(r.rowsRead).toHaveLength(11);
    expect(r.rowsReturned).toEqual(['o2', 'o6', 'o9']);
  });
});

describe('retentionStorage', () => {
  const base = { series: 1_000, intervalSec: 10, bytesPerValue: 16, rawDays: 15, minuteDays: 90, hourDays: 730 };

  it('computes each tier', () => {
    const r = retentionStorage(base);
    expect(r.rawPointsPerDay).toBe(8_640_000);
    expect(r.rawBytes).toBe(2_073_600_000);
    expect(r.minuteBytes).toBe(8_294_400_000);
    expect(r.hourBytes).toBe(1_121_280_000);
    expect(r.totalBytes).toBe(11_489_280_000);
  });

  it('is far smaller than keeping raw points for two years', () => {
    const r = retentionStorage(base);
    expect(r.keepAllRawBytes).toBe(100_915_200_000);
    expect(r.keepAllRawBytes / r.totalBytes).toBeGreaterThan(8);
  });
});
