/**
 * RPC lesson model: what retries do when the network loses requests or responses, and how
 * long-lived HTTP/2 connections spread over servers behind L4 and L7 load balancers. Pure functions.
 */

export interface RetryInput {
  /** Chance that a request is lost before the server sees it. */
  requestLoss: number;
  /** Chance that the server did the work but the answer is lost or too late (timeout). */
  responseLoss: number;
  /** Extra attempts after the first. */
  retries: number;
  /** The server recognises a repeated request id and does the work only once. */
  dedupe: boolean;
}

export interface RetryOutcome {
  /** Client got an answer and the work happened exactly once. */
  okOnce: number;
  /** Client got an answer, but the work happened more than once. */
  okDuplicated: number;
  /** Client gave up; the work never happened. */
  failedNotDone: number;
  /** Client gave up, but the work did happen (it thinks it failed). */
  failedButDone: number;
}

/**
 * Exact expected counts per `calls` calls. Each attempt: request lost (no work), or work done and
 * answer lost, or work done and answer received. With dedupe, repeated work is not done again.
 */
export function retryOutcomes(input: RetryInput, calls = 10_000): RetryOutcome {
  const { requestLoss: q1, responseLoss: q2, retries, dedupe } = input;
  // probability of "still trying, work done k times so far"
  let trying = new Map<number, number>([[0, 1]]);
  const out: RetryOutcome = { okOnce: 0, okDuplicated: 0, failedNotDone: 0, failedButDone: 0 };
  for (let attempt = 0; attempt <= retries; attempt++) {
    const next = new Map<number, number>();
    for (const [done, p] of trying) {
      const after = dedupe ? Math.min(1, done + 1) : done + 1;
      next.set(done, (next.get(done) ?? 0) + p * q1); // request lost
      next.set(after, (next.get(after) ?? 0) + p * (1 - q1) * q2); // work done, answer lost
      const ok = p * (1 - q1) * (1 - q2); // work done, answer received
      if (after === 1) out.okOnce += ok;
      else out.okDuplicated += ok;
    }
    trying = next;
  }
  for (const [done, p] of trying) {
    if (done === 0) out.failedNotDone += p;
    else out.failedButDone += p;
  }
  const scale = (x: number) => Math.round(x * calls);
  return { okOnce: scale(out.okOnce), okDuplicated: scale(out.okDuplicated), failedNotDone: scale(out.failedNotDone), failedButDone: scale(out.failedButDone) };
}

export type LbMode = 'l4' | 'l7';

/**
 * 120 clients each keep one HTTP/2 connection. They connected when there were `before` servers;
 * then servers were added up to `after`. L4 balances connections (only reconnected ones move);
 * L7 balances every request across all servers. Returns the share of requests each server gets, in %.
 */
export function serverShares(mode: LbMode, before: number, after: number, reconnected: number, clients = 120): number[] {
  if (mode === 'l7') return Array.from({ length: after }, () => 100 / after);
  const counts = new Array<number>(after).fill(0);
  const moved = Math.round(clients * reconnected);
  for (let c = 0; c < clients - moved; c++) counts[c % before]! += 1; // still on their old connection
  for (let c = 0; c < moved; c++) counts[c % after]! += 1; // reconnected: spread over all servers
  return counts.map((n) => (n / clients) * 100);
}
