// Partitioning (sharding) an orders table, simplified for teaching.
// One minute of new orders is assigned to shards by a chosen strategy; we count the load per shard
// and how many shards two common queries must touch.

export type Strategy = 'range-time' | 'range-id' | 'hash-order' | 'hash-seller';
export type Workload = 'normal' | 'flash';

export interface Order {
  orderId: number;
  sellerId: number;
}

export const ORDERS_PER_MINUTE = 6000;
export const SELLERS = 300;
export const HOT_SELLER = 42;
export const HOT_SHARE = 0.4;

/** FNV-1a 32-bit: stable across processes and languages, good enough for spreading keys. */
export function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** Murmur3's final mixing step: spreads the bits so similar keys ("1001", "1002") land far apart. */
export function mix32(h: number): number {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/** Hash partitioning by ranges of the 32-bit hash space, evenly split into n partitions. */
export function hashPartition(key: string, n: number): number {
  return Math.floor((mix32(fnv1a(key)) / 2 ** 32) * n);
}

/** One minute of new orders. Order ids continue from the 30 days already stored. */
export function generateOrders(workload: Workload, count = ORDERS_PER_MINUTE, firstId = 1_000_001): Order[] {
  const orders: Order[] = [];
  const hotEvery = Math.round(1 / HOT_SHARE * 10); // 25 -> 10 of every 25 orders
  for (let i = 0; i < count; i++) {
    const hot = workload === 'flash' && i % hotEvery < 10;
    const sellerId = hot ? HOT_SELLER : ((i * 7919) % SELLERS) + 1;
    orders.push({ orderId: firstId + i, sellerId });
  }
  return orders;
}

/**
 * Which shard a new order goes to. Range strategies split the existing 30 days (or ids 1..1,000,000)
 * into equal ranges; every new order is newer than all of them, so it lands in the last range.
 */
export function shardOf(order: Order, strategy: Strategy, shards: number): number {
  switch (strategy) {
    case 'range-time':
    case 'range-id':
      return shards - 1;
    case 'hash-order':
      return hashPartition(String(order.orderId), shards);
    case 'hash-seller':
      return hashPartition(String(order.sellerId), shards);
  }
}

export interface ShardResult {
  load: number[];
  maxShare: number;
  /** Busiest shard divided by the average. 1 means perfectly even. */
  skew: number;
  /** Shards touched by "orders of seller 42 in the last hour". */
  sellerQueryShards: number;
  /** Shards touched by "all orders in the last hour" (a range scan). */
  recentQueryShards: number;
}

export function simulateShards(strategy: Strategy, workload: Workload, shards: number): ShardResult {
  const load = Array.from({ length: shards }, () => 0);
  for (const o of generateOrders(workload)) {
    const s = shardOf(o, strategy, shards);
    load[s] = (load[s] ?? 0) + 1;
  }
  const total = load.reduce((a, b) => a + b, 0);
  const max = Math.max(...load);
  const avg = total / shards;
  // Range strategies keep the last hour on one shard; hashing the order id scatters a seller's orders.
  const sellerQueryShards = strategy === 'hash-order' ? shards : 1;
  const recentQueryShards = strategy === 'range-time' ? 1 : shards;
  return { load, maxShare: max / total, skew: max / avg, sellerQueryShards, recentQueryShards };
}

/** Chance that at least one of k shards answers slower than its own p99. */
export function slowFanout(k: number, p99 = 0.99): number {
  return 1 - p99 ** k;
}
