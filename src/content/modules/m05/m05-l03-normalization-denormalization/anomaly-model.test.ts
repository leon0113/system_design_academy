import { describe, expect, it } from 'vitest';
import { NEW_PHONE, applyFlat, applyNorm, initialFlat, initialNorm } from './anomaly-model';

describe('flat table anomalies', () => {
  it('editing one row gives the seller two phone numbers', () => {
    const r = applyFlat(initialFlat(), 'phone');
    expect(r.anomaly).toBe(true);
    expect(r.next.filter((x) => x.sellerPhone === NEW_PHONE)).toHaveLength(1);
  });

  it('deleting the only product loses the seller', () => {
    const r = applyFlat(initialFlat(), 'delete');
    expect(r.anomaly).toBe(true);
    expect(r.next.some((x) => x.sellerName === 'Rong Fashion')).toBe(false);
  });

  it('a seller without products cannot be stored', () => {
    const r = applyFlat(initialFlat(), 'insertSeller');
    expect(r.anomaly).toBe(true);
    expect(r.next).toHaveLength(3);
  });
});

describe('normalized tables', () => {
  it('handle all three actions without anomalies', () => {
    let s = initialNorm();
    for (const a of ['phone', 'delete', 'insertSeller'] as const) {
      const r = applyNorm(s, a);
      expect(r.anomaly).toBe(false);
      s = r.next;
    }
    expect(s.sellers.map((x) => x.name)).toEqual(['Dhaka Gadgets', 'Rong Fashion', 'Nakshi Craft']);
    expect(s.sellers[0]!.phone).toBe(NEW_PHONE);
    expect(s.products).toHaveLength(2);
  });

  it('adding the same seller twice is a no-op', () => {
    const once = applyNorm(initialNorm(), 'insertSeller').next;
    expect(applyNorm(once, 'insertSeller').next.sellers).toHaveLength(3);
  });
});
