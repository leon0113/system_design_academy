/**
 * Four ways to show "4.3 stars from 1,248 reviews" on a product page, compared by database work,
 * staleness and what a crash leaves behind. Rows read and written per second only; no timing.
 */

export type Strategy = 'compute' | 'appNoTx' | 'sameTx' | 'async';

export const STRATEGIES: { value: Strategy; label: string }[] = [
  { value: 'compute', label: 'প্রতিবার হিসাব (normalized)' },
  { value: 'appNoTx', label: 'Counter, দুটো আলাদা লেখা' },
  { value: 'sameTx', label: 'Counter, একই transaction-এ' },
  { value: 'async', label: 'Counter, পরে worker দিয়ে' },
];

export interface DenormInputs {
  /** Product page views per second for this product. */
  viewsPerSec: number;
  /** New reviews per second for this product. */
  reviewsPerSec: number;
  /** Reviews the product already has. */
  totalReviews: number;
  /** How often the background worker recomputes, in seconds. */
  workerEverySec: number;
}

export interface DenormResult {
  strategy: Strategy;
  /** Rows the database reads per second to serve the pages. */
  rowsReadPerSec: number;
  /** Rows written per second, reviews included. */
  rowsWrittenPerSec: number;
  /** Writes per second that hit the single product row. */
  hotRowWritesPerSec: number;
  /** Worst-case age of the number a visitor sees, in seconds. */
  staleSec: number;
  /** What a crash between steps leaves behind. */
  crash: 'none' | 'drift' | 'self-heals';
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function simulateDenorm(strategy: Strategy, i: DenormInputs): DenormResult {
  switch (strategy) {
    case 'compute':
      // AVG and COUNT over every review of the product, on every page view.
      return { strategy, rowsReadPerSec: i.viewsPerSec * i.totalReviews, rowsWrittenPerSec: i.reviewsPerSec, hotRowWritesPerSec: 0, staleSec: 0, crash: 'none' };
    case 'appNoTx':
      // Insert the review, then update the counter in a second, separate statement.
      return { strategy, rowsReadPerSec: i.viewsPerSec, rowsWrittenPerSec: 2 * i.reviewsPerSec, hotRowWritesPerSec: i.reviewsPerSec, staleSec: 0, crash: 'drift' };
    case 'sameTx':
      return { strategy, rowsReadPerSec: i.viewsPerSec, rowsWrittenPerSec: 2 * i.reviewsPerSec, hotRowWritesPerSec: i.reviewsPerSec, staleSec: 0, crash: 'none' };
    case 'async': {
      // The worker recounts from the reviews table on a timer, so it repairs any drift.
      const recountReads = i.totalReviews / i.workerEverySec;
      return {
        strategy,
        rowsReadPerSec: r2(i.viewsPerSec + recountReads),
        rowsWrittenPerSec: r2(i.reviewsPerSec + 1 / i.workerEverySec),
        hotRowWritesPerSec: r2(1 / i.workerEverySec),
        staleSec: i.workerEverySec,
        crash: 'self-heals',
      };
    }
  }
}

export function compareDenorm(i: DenormInputs): DenormResult[] {
  return STRATEGIES.map((s) => simulateDenorm(s.value, i));
}
