import { describe, expect, it } from 'vitest';
import { DEFAULT_DESIGN, MAX_DOC_BYTES, REVIEW_BYTES, evaluate, evaluateDesign, type Design } from './schema-model';

const scale = { reviewsOnTopProduct: 50000, sellerCopies: 3000, wishlistersOfTopProduct: 8000 };

describe('evaluate', () => {
  it('embedding order items is the natural choice', () => {
    expect(evaluate('orderItems', 'embed', scale).verdict).toBe('ok');
    expect(evaluate('orderItems', 'reference', scale).verdict).toBe('warn');
  });

  it('embedded reviews break the 16 MB limit at 50,000 reviews', () => {
    expect(50000 * REVIEW_BYTES).toBeGreaterThan(MAX_DOC_BYTES);
    const o = evaluate('productReviews', 'embed', scale);
    expect(o.verdict).toBe('bad');
    expect(o.metric).toBe('23.8 MB > 16 MB');
  });

  it('a few reviews fit, a few thousand are a warning', () => {
    expect(evaluate('productReviews', 'embed', { ...scale, reviewsOnTopProduct: 500 }).verdict).toBe('ok');
    expect(evaluate('productReviews', 'embed', { ...scale, reviewsOnTopProduct: 5000 }).verdict).toBe('warn');
  });

  it('copied seller details cost one write per copy', () => {
    expect(evaluate('productSeller', 'embed', scale).metric).toBe('নাম বদলে 3,000 লেখা');
    expect(evaluate('productSeller', 'embed', { ...scale, sellerCopies: 20 }).verdict).toBe('warn');
    expect(evaluate('productSeller', 'reference', scale).verdict).toBe('ok');
  });

  it('district as copied text is always bad', () => {
    expect(evaluate('customerDistrict', 'embed', scale).verdict).toBe('bad');
  });
});

describe('evaluateDesign', () => {
  it('the all-embed design gets one relation right', () => {
    expect(evaluateDesign(DEFAULT_DESIGN, scale).good).toBe(1);
  });

  it('the recommended design gets all five right', () => {
    const best: Design = { orderItems: 'embed', productReviews: 'reference', productSeller: 'reference', wishlist: 'reference', customerDistrict: 'reference' };
    expect(evaluateDesign(best, scale).good).toBe(5);
  });
});
