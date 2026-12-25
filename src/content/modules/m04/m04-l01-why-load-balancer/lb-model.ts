// Pure model for the lesson: what happens when one of the servers dies,
// with one server, with DNS round robin, and with a load balancer.

export type Method = 'single' | 'dns' | 'lb';

export interface FailoverInput {
  method: Method;
  servers: number;
  /** DNS TTL in seconds (only for dns) */
  ttlSeconds: number;
  /** One big ISP resolver sends 65% of users to the same server (only for dns) */
  bigResolver: boolean;
  /** How busy each server is before the failure, in percent */
  utilization: number;
}

export const DIES_AT_S = 60;
export const WINDOW_S = 600;
/** Time for a person to notice and act (restart, edit DNS) */
export const NOTICE_S = 120;
/** Restarting a crashed single server */
export const RESTART_S = 60;
/** Load balancer health check: 2 failed checks, 5 s apart */
export const DETECT_S = 10;

export interface FailoverOutcome {
  /** Share of requests that hit the dead server, 0..1 */
  deadShare: number;
  /** Seconds during which those requests fail */
  failSeconds: number;
  /** Failed requests as a share of the whole 10-minute window, 0..1 */
  failedInWindow: number;
  /** Utilization of each surviving server after traffic moves, percent (null if nothing moves) */
  survivorUtilization: number | null;
  points: { t: number; failed: number }[];
}

export function failover(input: FailoverInput): FailoverOutcome {
  const servers = input.method === 'single' ? 1 : Math.max(1, input.servers);
  const deadShare =
    input.method === 'single' ? 1 : input.method === 'dns' && input.bigResolver ? Math.max(0.65, 1 / servers) : 1 / servers;
  const failSeconds =
    input.method === 'single' ? NOTICE_S + RESTART_S : input.method === 'dns' ? NOTICE_S + input.ttlSeconds : DETECT_S;
  const end = Math.min(WINDOW_S, DIES_AT_S + failSeconds);
  const points: { t: number; failed: number }[] = [];
  for (let t = 0; t <= WINDOW_S; t += 10) {
    points.push({ t, failed: t >= DIES_AT_S && t < end ? Math.round(deadShare * 100) : 0 });
  }
  const failedInWindow = (deadShare * (end - DIES_AT_S)) / WINDOW_S;
  const survivorUtilization =
    input.method === 'lb' && servers > 1 ? (input.utilization * servers) / (servers - 1) : null;
  return { deadShare, failSeconds, failedInWindow, survivorUtilization, points };
}

/* ------------------------------------------------------------------ */
/* DNS round robin with caching resolvers (same as code sample 2)       */
/* ------------------------------------------------------------------ */

export interface Resolver {
  name: string;
  users: number;
}

/** Share of users per server in each TTL window. Each resolver asks once per window; the answer rotates per query. */
export function dnsShares(resolvers: Resolver[], servers: number, windows: number): number[][] {
  const total = resolvers.reduce((s, r) => s + r.users, 0);
  let query = 0;
  const out: number[][] = [];
  for (let w = 0; w < windows; w++) {
    const load = new Array<number>(servers).fill(0);
    for (const r of resolvers) {
      const first = query % servers;
      query++;
      load[first] = (load[first] ?? 0) + r.users;
    }
    out.push(load.map((l) => l / total));
  }
  return out;
}
