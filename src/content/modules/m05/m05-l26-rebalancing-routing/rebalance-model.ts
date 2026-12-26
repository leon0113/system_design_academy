// Rebalancing partitions across nodes, and routing requests to the right node.
// Pure functions only, used by the labs and tests. Every key carries the same amount of data.

export type Strategy = 'mod' | 'fixed' | 'vnode';

export const KEYS = 12000;
export const FIXED_PARTITIONS = 64;

/** FNV-1a 32-bit followed by the murmur3 finalizer. */
export function hash32(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

let keyHashes: number[] | null = null;
function hashes(): number[] {
  if (!keyHashes) keyHashes = Array.from({ length: KEYS }, (_, i) => hash32(`key:${i}`));
  return keyHashes;
}

/** Partition -> node for a fixed number of partitions, built by adding nodes one at a time from one node.
 *  Each new node steals partitions from whichever node currently has the most, until it has its fair share. */
export function fixedAssignment(nodes: number, partitions = FIXED_PARTITIONS): number[] {
  const owner = Array.from({ length: partitions }, () => 0);
  for (let n = 1; n < nodes; n++) {
    const target = Math.floor(partitions / (n + 1));
    for (let taken = 0; taken < target; taken++) {
      const counts = Array.from({ length: n }, (_, i) => owner.filter((o) => o === i).length);
      const richest = counts.indexOf(Math.max(...counts));
      const p = owner.lastIndexOf(richest);
      owner[p] = n;
    }
  }
  return owner;
}

/** Ring of tokens: each node places `tokensPerNode` tokens; a key belongs to the first token at or after its hash. */
export function ring(nodes: number, tokensPerNode: number): { token: number; node: number }[] {
  const out: { token: number; node: number }[] = [];
  for (let n = 0; n < nodes; n++) for (let t = 0; t < tokensPerNode; t++) out.push({ token: hash32(`node:${n}:token:${t}`), node: n });
  return out.sort((a, b) => a.token - b.token);
}

function ringOwner(r: { token: number; node: number }[], h: number): number {
  let lo = 0;
  let hi = r.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((r[mid]?.token ?? 0) < h) lo = mid + 1;
    else hi = mid;
  }
  return (r[lo] ?? r[0])?.node ?? 0;
}

/** Owner node of every key under a strategy. */
export function owners(strategy: Strategy, nodes: number, tokensPerNode = 16): number[] {
  const hs = hashes();
  if (strategy === 'mod') return hs.map((h) => h % nodes);
  if (strategy === 'fixed') {
    const a = fixedAssignment(nodes);
    return hs.map((h) => a[Math.floor((h * FIXED_PARTITIONS) / 2 ** 32)] ?? 0);
  }
  const r = ring(nodes, tokensPerNode);
  return hs.map((h) => ringOwner(r, h));
}

export type RebalanceResult = {
  /** Share of all data on each node, 0..1. */
  share: number[];
  /** Busiest node's share divided by the fair share 1/nodes. */
  skew: number;
  /** Fraction of keys whose node changed compared with `fromNodes`. */
  moved: number;
  /** The least that has to move: the data the new node must receive, or the removed node held. */
  ideal: number;
};

export function rebalance(strategy: Strategy, fromNodes: number, toNodes: number, tokensPerNode = 16): RebalanceResult {
  const before = owners(strategy, fromNodes, tokensPerNode);
  const after = owners(strategy, toNodes, tokensPerNode);
  const counts = Array.from({ length: toNodes }, () => 0);
  let moved = 0;
  after.forEach((o, i) => {
    counts[o] = (counts[o] ?? 0) + 1;
    if (o !== before[i]) moved++;
  });
  const share = counts.map((c) => c / KEYS);
  return {
    share,
    skew: Math.max(...share) * toNodes,
    moved: moved / KEYS,
    ideal: Math.abs(toNodes - fromNodes) / Math.max(toNodes, fromNodes),
  };
}

/** Keys that stay put under hash mod N when going from a to b nodes, counted over one full period lcm(a, b). */
export function modStayFraction(a: number, b: number): number {
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  const lcm = (a * b) / gcd(a, b);
  let stay = 0;
  for (let h = 0; h < lcm; h++) if (h % a === h % b) stay++;
  return stay / lcm;
}

/** Dynamic partitioning: start with `preSplit` partitions, split every partition in half while it is over `maxGb`. */
export function dynamicPartitions(dataGb: number, maxGb: number, preSplit: number): { count: number; sizeGb: number } {
  let count = Math.max(1, preSplit);
  while (dataGb / count > maxGb) count *= 2;
  return { count, sizeGb: dataGb / count };
}

export type Approach = 'any-node' | 'routing-tier' | 'client';

export type RouteStep = { text: string; hop: boolean };

/** Steps until the request reaches the owner of partition 7, which just moved from node B to node C.
 *  `stale` means the component deciding the route has not heard about the move yet.
 *  `hop` marks a message carrying the request towards the data. */
export function routePath(approach: Approach, stale: boolean): RouteStep[] {
  const hop = (text: string): RouteStep => ({ text, hop: true });
  const note = (text: string): RouteStep => ({ text, hop: false });
  if (approach === 'any-node') {
    // the load balancer picked node A at random
    return stale
      ? [hop('client → A (load balancer যেকোনো node দিল)'), hop('A → B (A-র খবর পুরোনো)'), hop('B → C (B জানে সে partition 7 ছেড়ে দিয়েছে)')]
      : [hop('client → A (load balancer যেকোনো node দিল)'), hop('A → C')];
  }
  if (approach === 'routing-tier') {
    return stale
      ? [hop('client → router'), hop('router → B'), note('B উত্তর দেয়: "partition 7 আর আমার না"'), note('router coordination service থেকে নতুন map আনে'), hop('router → C')]
      : [hop('client → router'), hop('router → C')];
  }
  return stale
    ? [hop('client → B (client-এর map পুরোনো)'), note('B উত্তর দেয়: "MOVED, এখন C-তে"'), note('client নিজের map বদলায়'), hop('client → C')]
    : [hop('client → C (client নিজেই map জানে)')];
}

export function hopsTo(approach: Approach, stale: boolean): number {
  return routePath(approach, stale).filter((s) => s.hop).length;
}
