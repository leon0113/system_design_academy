// Replication lag anomalies and the routing rules that prevent them. Pure functions.
// One leader, two async replicas with fixed lag. A user writes a review at t = 0,
// then reloads the page several times; each read is routed by a strategy.

export type Strategy = 'rotate' | 'leader-own' | 'sticky' | 'lsn';

export type LagInput = {
  strategy: Strategy;
  lagMs: [number, number]; // replica 1 and replica 2
  firstReadMs: number; // redirect after submitting
  reloadEveryMs: number;
  reads: number;
  waitLimitMs: number; // lsn strategy: wait this long for a replica, else go to the leader
  stickyReplica: 0 | 1; // which replica hash(userId) picks
};

export type ReadResult = {
  at: number; // ms after the write
  node: 'leader' | 'replica 1' | 'replica 2';
  waitedMs: number;
  sees: boolean; // the user's own review is visible
  problem: 'none' | 'own-write-missing' | 'went-backward';
};

export type LagResult = {
  reads: ReadResult[];
  ownWriteMissing: number;
  wentBackward: number;
  leaderReads: number;
  totalWaitMs: number;
};

/** A replica with lag L has applied a write made at time 0 once t >= L. */
export const replicaHas = (lagMs: number, t: number) => t >= lagMs;

export function simulateReads(i: LagInput): LagResult {
  const reads: ReadResult[] = [];
  let sawBefore = false;
  for (let k = 0; k < i.reads; k++) {
    const t = i.firstReadMs + k * i.reloadEveryMs;
    let node: ReadResult['node'];
    let waitedMs = 0;
    let sees: boolean;
    const rotating = (k % 2) as 0 | 1;

    if (i.strategy === 'leader-own') {
      node = 'leader'; // the review is the user's own data, written within the last minute
      sees = true;
    } else if (i.strategy === 'sticky') {
      node = i.stickyReplica === 0 ? 'replica 1' : 'replica 2';
      sees = replicaHas(i.lagMs[i.stickyReplica], t);
    } else if (i.strategy === 'lsn') {
      // the client sends the log position of its last write; a replica serves only once it has reached it
      const lag = i.lagMs[rotating];
      const need = Math.max(0, lag - t);
      if (need <= i.waitLimitMs) {
        node = rotating === 0 ? 'replica 1' : 'replica 2';
        waitedMs = need;
        sees = true;
      } else {
        node = 'leader';
        sees = true;
      }
    } else {
      node = rotating === 0 ? 'replica 1' : 'replica 2';
      sees = replicaHas(i.lagMs[rotating], t);
    }

    let problem: ReadResult['problem'] = 'none';
    if (!sees) problem = sawBefore ? 'went-backward' : 'own-write-missing';
    if (sees) sawBefore = true;
    reads.push({ at: t, node, waitedMs, sees, problem });
  }
  return {
    reads,
    ownWriteMissing: reads.filter((r) => r.problem === 'own-write-missing').length,
    wentBackward: reads.filter((r) => r.problem === 'went-backward').length,
    leaderReads: reads.filter((r) => r.node === 'leader').length,
    totalWaitMs: reads.reduce((a, r) => a + r.waitedMs, 0),
  };
}

/**
 * Consistent prefix: a question goes to partition P1, its answer to P2.
 * A reader sees each write once its partition's replica has applied it.
 */
export function prefixView(questionLagMs: number, answerLagMs: number, answerWrittenAtMs: number, readAtMs: number) {
  const question = readAtMs >= questionLagMs;
  const answer = readAtMs >= answerWrittenAtMs + answerLagMs;
  return { question, answer, answerBeforeQuestion: answer && !question };
}

/** Share of reads served stale when lag is L and reads come uniformly within W ms of a write. */
export function staleShare(lagMs: number, windowMs: number): number {
  if (windowMs <= 0) return 0;
  return Math.min(1, Math.max(0, lagMs / windowMs));
}
