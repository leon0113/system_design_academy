import { describe, expect, it } from 'vitest';
import { allAtOnceBytes, browse, rowsTouched } from './pagination-model';

describe('rows touched', () => {
  it('offset walks every skipped row, cursor only the page', () => {
    expect(rowsTouched('offset', 1, 20)).toBe(20);
    expect(rowsTouched('offset', 9000, 20)).toBe(180_000);
    expect(rowsTouched('cursor', 9000, 20)).toBe(20);
  });
  it('rejects page 0', () => {
    expect(() => rowsTouched('offset', 0, 20)).toThrow();
  });
});

describe('browsing while the shop changes', () => {
  it('no change: both modes agree', () => {
    expect(browse('offset', 30, 10, 0, 0)).toEqual(browse('cursor', 30, 10, 0, 0));
  });
  it('two inserts make offset repeat two items (same as the code sample)', () => {
    const r = browse('offset', 30, 10, 2, 0);
    expect(r.page2).toEqual([22, 21, 20, 19, 18, 17, 16, 15, 14, 13]);
    expect(r.duplicates).toEqual([22, 21]);
    expect(browse('cursor', 30, 10, 2, 0).page2).toEqual([20, 19, 18, 17, 16, 15, 14, 13, 12, 11]);
  });
  it('a delete on page 1 makes offset skip one item', () => {
    const r = browse('offset', 30, 10, 0, 1);
    expect(r.skipped).toEqual([20]);
    expect(browse('cursor', 30, 10, 0, 1).skipped).toEqual([]);
  });
  it('cursor never repeats or skips', () => {
    for (let ins = 0; ins <= 5; ins++)
      for (let del = 0; del <= 3; del++) {
        const r = browse('cursor', 30, 10, ins, del);
        expect(r.duplicates).toEqual([]);
        expect(r.skipped).toEqual([]);
      }
  });
});

describe('everything at once', () => {
  it('50,000 products of 500 bytes is 25 MB', () => {
    expect(allAtOnceBytes(50_000, 500)).toBe(25_000_000);
  });
});
