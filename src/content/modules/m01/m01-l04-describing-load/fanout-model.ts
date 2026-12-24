/**
 * Fan-out model for the marketplace "followed sellers" feed. All numbers are assumptions for
 * teaching; they are chosen to be easy to check by hand.
 */

export type FeedStrategy = 'pull' | 'push' | 'hybrid';

/** Sellers each customer follows, on average. */
export const FOLLOWS_PER_CUSTOMER = 50;
/** Of those, how many are very large sellers (only matters for the hybrid strategy). */
export const BIG_SELLERS_FOLLOWED = 2;
/** Feed entries the feed store can write per second. */
export const FEED_WRITE_CAPACITY = 50_000;
/** Sellers with more followers than this are not pushed in the hybrid strategy. */
export const HYBRID_THRESHOLD = 100_000;

export interface FanoutInput {
  strategy: FeedStrategy;
  /** New products posted per second by ordinary sellers. */
  postsPerSecond: number;
  /** Home feed opens per second. */
  feedReadsPerSecond: number;
  /** Average followers of an ordinary seller. */
  avgFollowers: number;
  /** Followers of the big brand that posts once (0 = no big post). */
  bigSellerFollowers: number;
}

export interface FanoutResult {
  /** Seller lists read per second to build feeds. */
  readOps: number;
  /** Feed entries written per second for ordinary posts. */
  writeOps: number;
  /** Extra feed entries one big post creates. */
  bigPostWrites: number;
  /** Seconds until every follower's feed has the big post (0 when it is merged at read time). */
  bigPostDeliverySeconds: number;
  /** Ordinary writes exceed what the feed store can write. */
  writeOverloaded: boolean;
}

export function simulateFanout(input: FanoutInput): FanoutResult {
  const { strategy, postsPerSecond, feedReadsPerSecond, avgFollowers, bigSellerFollowers } = input;

  if (strategy === 'pull') {
    // Each post is stored once; each feed open reads every followed seller's latest products.
    return {
      readOps: feedReadsPerSecond * FOLLOWS_PER_CUSTOMER,
      writeOps: postsPerSecond,
      bigPostWrites: bigSellerFollowers > 0 ? 1 : 0,
      bigPostDeliverySeconds: 0,
      writeOverloaded: postsPerSecond > FEED_WRITE_CAPACITY,
    };
  }

  const writeOps = postsPerSecond * avgFollowers;
  const spare = FEED_WRITE_CAPACITY - writeOps;
  const pushBig = strategy === 'push' || bigSellerFollowers <= HYBRID_THRESHOLD;
  const bigPostWrites = pushBig ? bigSellerFollowers : 0;
  const bigPostDeliverySeconds = !pushBig || bigSellerFollowers === 0 ? 0 : spare > 0 ? bigSellerFollowers / spare : Infinity;

  return {
    // Push: one precomputed list per feed open. Hybrid: plus the big sellers merged at read time.
    readOps: feedReadsPerSecond * (strategy === 'push' ? 1 : 1 + BIG_SELLERS_FOLLOWED),
    writeOps,
    bigPostWrites,
    bigPostDeliverySeconds,
    writeOverloaded: writeOps > FEED_WRITE_CAPACITY,
  };
}
