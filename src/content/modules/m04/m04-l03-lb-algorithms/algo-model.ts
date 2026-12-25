/**
 * Load balancing algorithm simulation for lesson m04-l03.
 *
 * Simplified model, not a benchmark:
 * - 3 servers, each with a fixed number of worker slots; extra requests wait in a FIFO queue.
 * - Requests arrive at random gaps around the chosen rate; most are fast, a share is slow.
 * - The "old" server takes twice as long for every request.
 * - The "broken" server answers every request with an error in 2 ms.
 * - With IP hash, one client IP (a mobile carrier NAT) sends 30% of all requests.
 * The same seeded request stream is used for every algorithm, so results are comparable.
 */

export type Algo = 'rr' | 'wrr' | 'random' | 'leastconn' | 'p2c' | 'iphash';
export type PoolKind = 'equal' | 'old' | 'broken';

export const ALGOS: { value: Algo; label: string }[] = [
  { value: 'rr', label: 'Round robin' },
  { value: 'wrr', label: 'Weighted round robin' },
  { value: 'random', label: 'Random' },
  { value: 'leastconn', label: 'Least connections' },
  { value: 'p2c', label: 'Power of two choices' },
  { value: 'iphash', label: 'IP hash' },
];

export const POOLS: { value: PoolKind; label: string }[] = [
  { value: 'equal', label: 'তিনটাই সমান' },
  { value: 'old', label: 's3 পুরনো machine: অর্ধেক গতি' },
  { value: 'broken', label: 's3 ভাঙা: সাথে সাথে 500 দেয়' },
];

export const SERVERS = 3;
export const SLOTS = 6;
export const FAST_MS = 40;
export const SLOW_MS = 800;
export const NAT_SHARE = 0.3;
export const CLIENTS = 60;

/** MINSTD linear congruential generator; integer-exact in JS and Python. */
export function lcg(seed: number): () => number {
  let x = seed % 2147483647;
  if (x <= 0) x += 2147483646;
  return () => {
    x = (x * 48271) % 2147483647;
    return x / 2147483647;
  };
}

/** FNV-1a 32-bit followed by a murmur3 finalizer, so similar strings spread well. */
export function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

export function clientIp(i: number): string {
  return i === 0 ? '203.0.113.200' : `198.51.100.${i}`;
}

/** Smooth weighted round robin (the variant Nginx uses): no bursts on the heavy server. */
export function smoothWeighted(weights: number[], count: number): number[] {
  const current = weights.map(() => 0);
  const total = weights.reduce((a, b) => a + b, 0);
  const out: number[] = [];
  for (let n = 0; n < count; n++) {
    let best = 0;
    weights.forEach((w, i) => {
      current[i] = (current[i] ?? 0) + w;
      if ((current[i] ?? 0) > (current[best] ?? 0)) best = i;
    });
    current[best] = (current[best] ?? 0) - total;
    out.push(best);
  }
  return out;
}

export function weightsFor(pool: PoolKind): number[] {
  return pool === 'old' ? [2, 2, 1] : [1, 1, 1];
}

export interface SimInput {
  algo: Algo;
  pool: PoolKind;
  rps: number;
  slowPct: number;
  seconds?: number;
  seed?: number;
}

export interface SimResult {
  requests: number;
  share: number[];
  p50: number;
  p95: number;
  p99: number;
  errorPct: number;
  maxQueue: number[];
}

interface Req {
  t: number;
  slow: boolean;
  client: number;
  pick: number;
}

function makeRequests(rps: number, slowPct: number, seconds: number, seed: number): Req[] {
  const rnd = lcg(seed);
  const gap = 1000 / rps;
  const out: Req[] = [];
  let t = 0;
  const end = seconds * 1000;
  for (;;) {
    t += rnd() * 2 * gap;
    if (t >= end) break;
    const slow = rnd() * 100 < slowPct;
    const c = rnd();
    const client = c < NAT_SHARE ? 0 : 1 + Math.floor(((c - NAT_SHARE) / (1 - NAT_SHARE)) * (CLIENTS - 1));
    out.push({ t, slow, client, pick: rnd() });
  }
  return out;
}

export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1));
  return sorted[idx] ?? 0;
}

export function simulate(input: SimInput): SimResult {
  const { algo, pool, rps, slowPct, seconds = 60, seed = 7 } = input;
  const reqs = makeRequests(rps, slowPct, seconds, seed);
  const srv = Array.from({ length: SERVERS }, () => ({
    free: new Array<number>(SLOTS).fill(0),
    active: [] as { start: number; end: number }[],
    count: 0,
    maxQueue: 0,
  }));
  const weights = weightsFor(pool);
  const wrrOrder = smoothWeighted(weights, weights.reduce((a, b) => a + b, 0));
  const pickRnd = lcg(seed + 1000);
  const latencies: number[] = [];
  let errors = 0;
  let rr = 0;

  for (const r of reqs) {
    for (const x of srv) x.active = x.active.filter((a) => a.end > r.t);
    const inflight = srv.map((x) => x.active.length);
    let s = 0;
    switch (algo) {
      case 'rr':
        s = rr % SERVERS;
        rr++;
        break;
      case 'wrr':
        s = wrrOrder[rr % wrrOrder.length] ?? 0;
        rr++;
        break;
      case 'random':
        s = Math.floor(r.pick * SERVERS);
        break;
      case 'leastconn': {
        const min = Math.min(...inflight);
        const tied = inflight.map((v, i) => (v === min ? i : -1)).filter((i) => i >= 0);
        s = tied[rr % tied.length] ?? 0;
        rr++;
        break;
      }
      case 'p2c': {
        const a = Math.floor(pickRnd() * SERVERS);
        let b = Math.floor(pickRnd() * (SERVERS - 1));
        if (b >= a) b++;
        s = (inflight[b] ?? 0) < (inflight[a] ?? 0) ? b : a;
        break;
      }
      case 'iphash':
        s = hash32(clientIp(r.client)) % SERVERS;
        break;
    }
    const target = srv[s]!;
    target.count++;
    const broken = pool === 'broken' && s === 2;
    const factor = pool === 'old' && s === 2 ? 2 : 1;
    const service = broken ? 2 : (r.slow ? SLOW_MS : FAST_MS) * factor;
    const earliest = Math.min(...target.free);
    const k = target.free.indexOf(earliest);
    const start = Math.max(r.t, earliest);
    const end = start + service;
    target.free[k] = end;
    const waiting = target.active.filter((a) => a.start > r.t).length + (start > r.t ? 1 : 0);
    if (waiting > target.maxQueue) target.maxQueue = waiting;
    target.active.push({ start, end });
    if (broken) errors++;
    else latencies.push(end - r.t);
  }
  latencies.sort((a, b) => a - b);
  const n = reqs.length;
  return {
    requests: n,
    share: srv.map((x) => x.count / n),
    p50: percentile(latencies, 0.5),
    p95: percentile(latencies, 0.95),
    p99: percentile(latencies, 0.99),
    errorPct: (errors / n) * 100,
    maxQueue: srv.map((x) => x.maxQueue),
  };
}

/* ------------------------------------------------------------------ */
/* Hash remapping: hash mod N vs a consistent-hash ring                 */
/* ------------------------------------------------------------------ */

export type HashMode = 'mod' | 'ring';

export const VNODES = 100;

function ring(n: number): { pos: number; server: number }[] {
  const points: { pos: number; server: number }[] = [];
  for (let s = 0; s < n; s++) for (let v = 0; v < VNODES; v++) points.push({ pos: hash32(`server-${s}#${v}`), server: s });
  return points.sort((a, b) => a.pos - b.pos);
}

export function keyOf(i: number): string {
  return `10.${(i >> 16) & 255}.${(i >> 8) & 255}.${i & 255}`;
}

export function assign(keys: string[], n: number, mode: HashMode): number[] {
  if (mode === 'mod') return keys.map((k) => hash32(k) % n);
  const pts = ring(n);
  return keys.map((k) => {
    const h = hash32(k);
    let lo = 0;
    let hi = pts.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (pts[mid]!.pos < h) lo = mid + 1;
      else hi = mid;
    }
    return pts[lo % pts.length]!.server;
  });
}

export interface RemapResult {
  before: number[];
  after: number[];
  movedPct: number;
}

export function remap(from: number, to: number, mode: HashMode, count = 10000): RemapResult {
  const keys = Array.from({ length: count }, (_, i) => keyOf(i + 1));
  const before = assign(keys, from, mode);
  const after = assign(keys, to, mode);
  let moved = 0;
  for (let i = 0; i < count; i++) if (before[i] !== after[i]) moved++;
  return { before, after, movedPct: (moved / count) * 100 };
}
