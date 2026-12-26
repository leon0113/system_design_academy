// Multi-leader replication, simplified for teaching.
// Two leaders (Singapore, Frankfurt) each accept a write to the same product title,
// replicate it asynchronously to the other, and resolve the conflict by a chosen rule.

export type Region = 'sg' | 'fra';
export type Resolution = 'arrival' | 'lww' | 'priority' | 'keep-both';

export interface TitleWrite {
  id: 'A' | 'B';
  region: Region;
  /** Real time of the write, in ms. */
  realMs: number;
  value: string;
}

export interface ConflictInput {
  /** Admin B's write time (Frankfurt) relative to admin A's write (Singapore, at 0 ms). */
  bOffsetMs: number;
  /** One-way replication delay between the two leaders. */
  linkDelayMs: number;
  /** How far Frankfurt's clock is ahead (+) or behind (-) real time. Singapore's clock is exact. */
  fraClockSkewMs: number;
  resolution: Resolution;
}

export interface LeaderEvent {
  atMs: number;
  leader: Region;
  text: string;
}

export interface ConflictResult {
  writes: TitleWrite[];
  /** Timestamp each leader stamped on its write (its own clock). */
  stamps: Record<'A' | 'B', number>;
  /** True if neither write had reached the other leader when the other was written. */
  concurrent: boolean;
  /** Final value shown by each leader after everything has replicated. */
  final: Record<Region, string>;
  converged: boolean;
  /** Write whose value is gone, if any. */
  lost: 'A' | 'B' | null;
  /** LWW only: the write that really happened later lost because of clock skew. */
  laterLostToClock: boolean;
  /** keep-both only: the app must pick or merge later. */
  needsResolution: boolean;
  events: LeaderEvent[];
}

export const TITLE_A = 'Charger 65W';
export const TITLE_B = 'Charger 65W USB-C';

const REGION_NAME: Record<Region, string> = { sg: 'Singapore', fra: 'Frankfurt' };

export function resolveConflict(input: ConflictInput): ConflictResult {
  const { bOffsetMs, linkDelayMs, fraClockSkewMs, resolution } = input;
  const a: TitleWrite = { id: 'A', region: 'sg', realMs: 0, value: TITLE_A };
  const b: TitleWrite = { id: 'B', region: 'fra', realMs: bOffsetMs, value: TITLE_B };
  const stamps = { A: a.realMs, B: b.realMs + fraClockSkewMs };

  const aArrivesFra = a.realMs + linkDelayMs;
  const bArrivesSg = b.realMs + linkDelayMs;
  // B "knows" A if A reached Frankfurt before B was written, and vice versa.
  const bSawA = aArrivesFra <= b.realMs;
  const aSawB = bArrivesSg <= a.realMs;
  const concurrent = !bSawA && !aSawB;
  const causalLater: 'A' | 'B' = bSawA ? 'B' : 'A';

  const events: LeaderEvent[] = [
    { atMs: a.realMs, leader: 'sg', text: `A লেখা হলো: "${a.value}" (stamp ${stamps.A} ms)` },
    { atMs: b.realMs, leader: 'fra', text: `B লেখা হলো: "${b.value}" (stamp ${stamps.B} ms)` },
    { atMs: aArrivesFra, leader: 'fra', text: 'Singapore থেকে A এসে পৌঁছাল' },
    { atMs: bArrivesSg, leader: 'sg', text: 'Frankfurt থেকে B এসে পৌঁছাল' },
  ];

  let final: Record<Region, string>;
  let lost: 'A' | 'B' | null = null;
  let laterLostToClock = false;
  let needsResolution = false;

  const valueOf = (id: 'A' | 'B') => (id === 'A' ? a.value : b.value);
  const other = (id: 'A' | 'B'): 'A' | 'B' => (id === 'A' ? 'B' : 'A');

  if (resolution === 'arrival') {
    // Each leader just applies writes in the order it receives them.
    const sgLast: 'A' | 'B' = bArrivesSg >= a.realMs ? 'B' : 'A';
    const fraLast: 'A' | 'B' = aArrivesFra >= b.realMs ? 'A' : 'B';
    final = { sg: valueOf(sgLast), fra: valueOf(fraLast) };
    if (final.sg === final.fra) lost = other(sgLast);
  } else if (resolution === 'lww') {
    // Highest timestamp wins on every leader, whether or not the writes were concurrent.
    const winner: 'A' | 'B' = stamps.B > stamps.A ? 'B' : stamps.B < stamps.A ? 'A' : 'B';
    final = { sg: valueOf(winner), fra: valueOf(winner) };
    lost = other(winner);
    const reallyLater: 'A' | 'B' | null = concurrent ? (b.realMs > a.realMs ? 'B' : b.realMs < a.realMs ? 'A' : null) : causalLater;
    laterLostToClock = reallyLater !== null && reallyLater !== winner;
  } else if (resolution === 'priority') {
    // Only a detected conflict uses the rule; otherwise the causally later write wins.
    const winner: 'A' | 'B' = concurrent ? 'A' : causalLater;
    final = { sg: valueOf(winner), fra: valueOf(winner) };
    lost = concurrent ? 'B' : other(winner);
  } else {
    if (concurrent) {
      const both = `${a.value} | ${b.value}`;
      final = { sg: both, fra: both };
      needsResolution = true;
    } else {
      final = { sg: valueOf(causalLater), fra: valueOf(causalLater) };
      lost = other(causalLater);
    }
  }

  // A causally overwritten value is a normal update, not data loss.
  if (!concurrent && resolution !== 'lww' && lost === other(causalLater)) lost = null;
  if (!concurrent && resolution === 'lww' && !laterLostToClock) lost = null;

  if (concurrent) {
    const detectAt = Math.max(aArrivesFra, bArrivesSg);
    events.push({ atMs: detectAt, leader: bArrivesSg >= aArrivesFra ? 'sg' : 'fra', text: 'দুই leader-এ আলাদা মান: conflict' });
  }
  // Stable sort by time; at equal times keep insertion order, so the conflict line comes last.
  events.sort((x, y) => x.atMs - y.atMs);

  return {
    writes: [a, b],
    stamps,
    concurrent,
    final,
    converged: final.sg === final.fra,
    lost,
    laterLostToClock,
    needsResolution,
    events,
  };
}

export function regionName(r: Region): string {
  return REGION_NAME[r];
}

// ---------- Topologies ----------

export type Topology = 'circular' | 'star' | 'all';

export const NODES = ['Singapore', 'Frankfurt', 'Virginia', 'Mumbai'] as const;

/** Who each node sends its own and forwarded writes to. Star root is node 0. */
export function links(topology: Topology, n: number): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < n; i++) {
    if (topology === 'circular') out.push([(i + 1) % n]);
    else if (topology === 'all') out.push(Array.from({ length: n }, (_, j) => j).filter((j) => j !== i));
    else out.push(i === 0 ? Array.from({ length: n - 1 }, (_, j) => j + 1) : [0]);
  }
  return out;
}

export interface PropagationResult {
  /** Hops needed to reach each node, or null if never reached. Origin is 0. */
  hops: (number | null)[];
  /** Messages sent, including ones a node ignores because it already has the write. */
  messages: number;
  ignored: number;
  maxHops: number;
  unreached: number[];
}

/**
 * Send one write from `origin` through the topology. Each message carries the ids of nodes
 * it has passed; a node that sees its own id ignores it, which prevents endless loops.
 * Failed nodes neither receive nor forward.
 */
export function propagate(topology: Topology, n: number, origin: number, failed: number[]): PropagationResult {
  const graph = links(topology, n);
  const hops: (number | null)[] = Array.from({ length: n }, () => null);
  hops[origin] = 0;
  let messages = 0;
  let ignored = 0;
  let frontier: { node: number; path: number[] }[] = [{ node: origin, path: [origin] }];
  let step = 0;
  while (frontier.length > 0) {
    step += 1;
    const next: { node: number; path: number[] }[] = [];
    for (const { node, path } of frontier) {
      // All-to-all: the origin already sent to everyone, so nobody needs to forward.
      if (topology === 'all' && node !== origin) continue;
      for (const to of graph[node] ?? []) {
        if (failed.includes(to)) {
          messages += 1; // sent, but nobody answers
          continue;
        }
        messages += 1;
        if (path.includes(to) || hops[to] !== null) {
          ignored += 1;
          continue;
        }
        hops[to] = step;
        next.push({ node: to, path: [...path, to] });
      }
    }
    frontier = next;
  }
  const unreached = hops.flatMap((h, i) => (h === null && !failed.includes(i) ? [i] : []));
  const maxHops = Math.max(0, ...hops.filter((h): h is number => h !== null));
  return { hops, messages, ignored, maxHops, unreached };
}
