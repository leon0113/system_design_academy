import { describe, expect, it } from 'vitest';
import { headingId } from './heading-id.ts';

describe('headingId', () => {
  it('keeps Bangla letters and marks', () => {
    expect(headingId('আজকের সমস্যা')).toBe('আজকের-সমস্যা');
    expect(headingId('এক লাইনে উত্তর')).toBe('এক-লাইনে-উত্তর');
  });
  it('drops punctuation and lowercases English', () => {
    expect(headingId('Trade-off: কোনটা কখন?')).toBe('trade-off-কোনটা-কখন');
  });
});
