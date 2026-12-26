// Leaderless replication with quorums, simplified for teaching.
// One key lives on n replicas. A write goes to all n; it succeeds if w acknowledge.
// A read asks all n and uses the first r answers; the highest version wins.

export interface QuorumInput {
  n: number;
  w: number;
  r: number;
  /** Which replicas were up when the new write (v7) was sent. Length n. */
  upDuringWrite: boolean[];
  /** Which answers arrive first on the read: the stale copies or the fresh ones. */
  readOrder: 'stale-first' | 'fresh-first';
  /** Version every replica had before the write. */
  oldVersion?: number;
}

export interface ReplicaState {
  index: number;
  versionBefore: number;
  versionAfterWrite: number;
  /** True if this replica's answer was among the first r on the read. */
  inRead: boolean;
  /** True if read repair sent it the newest version. */
  repaired: boolean;
  versionAfterRead: number;
}

export interface QuorumResult {
  acks: number;
  writeOk: boolean;
  /** Replicas holding v7 even though the client was told the write failed. */
  leftoverOnFailure: number;
  overlapGuaranteed: boolean;
  readVersion: number;
  readFresh: boolean;
  /** Probability a read of r random replicas sees no fresh copy, given this write. */
  staleProbability: number;
  replicas: ReplicaState[];
  staleAfterRead: number;
}

export function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let out = 1;
  for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i;
  return Math.round(out);
}

/** Chance that r replicas chosen at random include none of the `fresh` ones out of n. */
export function staleChance(n: number, fresh: number, r: number): number {
  return binomial(n - fresh, r) / binomial(n, r);
}

/** Chance that at least k of n independent replicas are up, each up with probability p. */
export function atLeastUp(n: number, k: number, p: number): number {
  let sum = 0;
  for (let i = k; i <= n; i++) sum += binomial(n, i) * p ** i * (1 - p) ** (n - i);
  return sum;
}

/** Waiting for k answers means waiting for the k-th fastest replica. */
export function kthFastest(latenciesMs: number[], k: number): number {
  const sorted = [...latenciesMs].sort((a, b) => a - b);
  return sorted[Math.min(k, sorted.length) - 1] ?? 0;
}

export function runQuorum(input: QuorumInput): QuorumResult {
  const { n, w, r, upDuringWrite, readOrder } = input;
  const oldV = input.oldVersion ?? 6;
  const newV = oldV + 1;
  const after = Array.from({ length: n }, (_, i) => (upDuringWrite[i] ?? true ? newV : oldV));
  const acks = after.filter((v) => v === newV).length;
  const writeOk = acks >= w;

  // Read: all replicas are up again; the first r answers are used.
  const order = after
    .map((v, i) => ({ v, i }))
    .sort((a, b) => (readOrder === 'stale-first' ? a.v - b.v : b.v - a.v) || a.i - b.i);
  const readSet = new Set(order.slice(0, r).map((x) => x.i));
  const readVersion = Math.max(...order.slice(0, r).map((x) => x.v));

  const replicas: ReplicaState[] = after.map((v, i) => {
    const inRead = readSet.has(i);
    const repaired = inRead && v < readVersion;
    return { index: i, versionBefore: oldV, versionAfterWrite: v, inRead, repaired, versionAfterRead: repaired ? readVersion : v };
  });

  return {
    acks,
    writeOk,
    leftoverOnFailure: writeOk ? 0 : acks,
    overlapGuaranteed: w + r > n,
    readVersion,
    readFresh: readVersion === newV && acks > 0,
    staleProbability: acks === 0 ? 1 : staleChance(n, acks, r),
    replicas,
    staleAfterRead: replicas.filter((x) => x.versionAfterRead < newV).length,
  };
}
