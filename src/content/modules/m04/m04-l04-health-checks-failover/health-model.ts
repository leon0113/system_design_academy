/**
 * Health check and failover model for lesson m04-l04.
 *
 * Simplified model, not a benchmark:
 * - 300 request/s spread evenly over 3 servers; only app-3 ever has a problem.
 * - app-3 breaks at t = 20 s and is fixed at t = 80 s; the run lasts 120 s.
 * - One load balancer runs active checks; the first check is at t = 3 s, then every `interval`.
 * - A check that gets no answer gives up after 2 s. A real request gives up after 10 s.
 * - Passive checking ejects a server after 5 failed real requests in a row, for 30 s.
 * - Retry sends a failed request once to another server: always when the connection was
 *   refused (the server never saw it), otherwise only for the 80% of requests that are idempotent.
 */

export type Failure = 'crash' | 'hung' | 'error500' | 'pauses';
export type CheckKind = 'tcp' | 'http';

export const FAILURES: { value: Failure; label: string }[] = [
  { value: 'crash', label: 'Process crash (connection refused)' },
  { value: 'hung', label: 'Event loop আটকে গেছে (উত্তর নেই)' },
  { value: 'error500', label: 'Database password ভুল (দ্রুত 500)' },
  { value: 'pauses', label: 'সুস্থ, তবে মাঝে মাঝে 3 s থমকে যায়' },
];

export const CHECKS: { value: CheckKind; label: string }[] = [
  { value: 'tcp', label: 'TCP connect' },
  { value: 'http', label: 'HTTP GET /health' },
];

export const TOTAL_RPS = 300;
export const SERVERS = 3;
export const FAIL_AT = 20;
export const RECOVER_AT = 80;
export const DURATION = 120;
export const FIRST_CHECK = 3;
export const CHECK_TIMEOUT = 2;
export const REQUEST_TIMEOUT = 10;
export const CONSECUTIVE_FAILS = 5;
export const EJECT_S = 30;
export const IDEMPOTENT = 0.8;
export const PAUSE_S = 3;
const DT = 0.05;

export interface DetectionInput {
  failure: Failure;
  check: CheckKind;
  interval: number;
  fall: number;
  rise: number;
  passive: boolean;
  retry: boolean;
}

export type SecondPoint = {
  t: number;
  failed: number;
  slow: number;
  inPool: number;
};

export interface DetectionResult {
  /** Seconds from the failure until app-3 stops getting traffic; null if it never does. */
  detectS: number | null;
  /** Seconds from the fix until app-3 gets traffic again; null if it never left or never came back. */
  returnS: number | null;
  failed: number;
  slow: number;
  falseRemovals: number;
  /** Seconds app-3 got no traffic during the whole run. */
  outS: number;
  checksPerSecond: number;
  series: SecondPoint[];
}

/** MINSTD generator, the same one used in the m04-l03 model. */
function lcg(seed: number): () => number {
  let x = seed;
  return () => {
    x = (x * 48271) % 2147483647;
    return x / 2147483647;
  };
}

function broken(failure: Failure, t: number): boolean {
  return failure !== 'pauses' && t >= FAIL_AT && t < RECOVER_AT;
}

interface CheckResult {
  /** When the check was sent. */
  sent: number;
  /** When the load balancer learns the result. */
  at: number;
  ok: boolean;
}

/** Health check results for app-3, in the order the load balancer learns them. */
export function checkResults(failure: Failure, check: CheckKind, interval: number): CheckResult[] {
  const rnd = lcg(11);
  const out: CheckResult[] = [];
  let pauseUntil = -1;
  for (let tc = FIRST_CHECK; tc < DURATION; tc += interval) {
    // A pause (a long garbage collection, a blocked event loop) lasts PAUSE_S and fails every check inside it.
    if (failure === 'pauses' && tc >= pauseUntil && rnd() < 0.15) pauseUntil = tc + PAUSE_S;
    const paused = tc < pauseUntil;
    let ok = true;
    let at = tc;
    if (broken(failure, tc)) {
      if (failure === 'crash') ok = false;
      else if (check === 'http') {
        ok = false;
        if (failure === 'hung') at = tc + CHECK_TIMEOUT;
      }
    } else if (paused && check === 'http') {
      ok = false;
      at = tc + CHECK_TIMEOUT;
    }
    out.push({ sent: tc, at, ok });
  }
  return out.sort((a, b) => a.at - b.at);
}

export function simulateDetection(input: DetectionInput): DetectionResult {
  const { failure, check, interval, fall, rise, passive, retry } = input;
  const results = checkResults(failure, check, interval);
  let next = 0;
  let healthy = true;
  let fails = 0;
  let passes = 0;
  let falseRemovals = 0;

  // Passive checking: real request outcomes arrive later than they are sent when the server hangs.
  const observations: { at: number; count: number; error: boolean }[] = [];
  let errorRun = 0;
  let ejectedUntil = -1;

  let detectS: number | null = null;
  let leftAt: number | null = null;
  let returnS: number | null = null;
  let failed = 0;
  let slow = 0;
  const perSecond = Array.from({ length: DURATION }, (_, t) => ({ t, failed: 0, slow: 0, inPool: 0 }));
  const perServer = TOTAL_RPS / SERVERS;

  const steps = Math.round(DURATION / DT);
  for (let i = 0; i < steps; i++) {
    const t = i * DT;

    // 1. Active check results that arrived by now.
    while (next < results.length && (results[next]?.at ?? Infinity) <= t) {
      const r = results[next]!;
      next++;
      if (r.ok) {
        passes++;
        fails = 0;
        if (!healthy && passes >= rise) healthy = true;
      } else {
        fails++;
        passes = 0;
        if (healthy && fails >= fall) {
          healthy = false;
          if (!broken(failure, r.sent)) falseRemovals++;
        }
      }
    }

    // 2. Passive observations that arrived by now.
    if (passive) {
      observations.sort((a, b) => a.at - b.at);
      while (observations.length > 0 && (observations[0]?.at ?? Infinity) <= t) {
        const o = observations.shift()!;
        if (o.error) {
          errorRun += o.count;
          if (errorRun >= CONSECUTIVE_FAILS && t >= ejectedUntil) {
            ejectedUntil = t + EJECT_S;
            errorRun = 0;
          }
        } else errorRun = 0;
      }
    }

    const receiving = healthy && t >= ejectedUntil;
    const isBroken = broken(failure, t);
    if (!receiving && isBroken && detectS === null) detectS = t - FAIL_AT;
    if (!receiving && leftAt === null && t >= FAIL_AT) leftAt = t;
    if (receiving && leftAt !== null && t >= RECOVER_AT && returnS === null) returnS = t - RECOVER_AT;

    const bucket = perSecond[Math.min(DURATION - 1, Math.floor(t))]!;
    if (receiving) bucket.inPool += DT;
    if (!receiving) continue;

    const sent = perServer * DT;
    if (!isBroken) {
      if (passive) observations.push({ at: t, count: sent, error: false });
      continue;
    }
    let lost = sent;
    let waited = 0;
    if (failure === 'crash') {
      if (retry) lost = 0;
    } else if (retry) lost = sent * (1 - IDEMPOTENT);
    if (failure === 'hung') waited = sent;
    failed += lost;
    slow += waited;
    bucket.failed += lost;
    bucket.slow += waited;
    if (passive) observations.push({ at: failure === 'hung' ? t + REQUEST_TIMEOUT : t, count: sent, error: true });
  }

  return {
    detectS: detectS === null ? null : Math.round(detectS * 10) / 10,
    returnS: returnS === null ? null : Math.round(returnS * 10) / 10,
    failed: Math.round(failed),
    slow: Math.round(slow),
    falseRemovals,
    outS: Math.max(0, Math.round((DURATION - perSecond.reduce((sum, p) => sum + p.inPool, 0)) * 10) / 10),
    checksPerSecond: SERVERS / interval,
    series: perSecond.map((p) => ({ t: p.t, failed: Math.round(p.failed), slow: Math.round(p.slow), inPool: Math.round(p.inPool * 100) / 100 })),
  };
}

/* ------------------------------------------------------------------ */
/* Draining: how many in-flight requests a deploy cuts off              */
/* ------------------------------------------------------------------ */

export interface RequestClass {
  label: string;
  share: number;
  seconds: number;
}

export const REQUEST_MIX: RequestClass[] = [
  { label: 'সাধারণ API', share: 0.85, seconds: 0.05 },
  { label: 'Checkout, payment', share: 0.1, seconds: 3 },
  { label: 'ছবি upload', share: 0.04, seconds: 30 },
  { label: 'Order export', share: 0.01, seconds: 600 },
];

export const DRAIN_RPS = 100;
export const STARTUP_S = 20;

export interface DrainResult {
  inFlight: number;
  cut: number;
  waitS: number;
  deployMinutes: number;
}

/**
 * Requests in flight when a server is taken out, and how many a drain of `delay` seconds cuts off.
 * A request of length d that is in flight at a random moment has remaining time spread evenly over
 * [0, d], so the number still running after `delay` is rate x share x max(0, d - delay).
 */
export function drain(delay: number, exportsInQueue: boolean, servers = 10): DrainResult {
  const mix = REQUEST_MIX.filter((c) => !(exportsInQueue && c.seconds >= 600));
  let inFlight = 0;
  let cut = 0;
  let longest = 0;
  for (const c of mix) {
    inFlight += DRAIN_RPS * c.share * c.seconds;
    cut += DRAIN_RPS * c.share * Math.max(0, c.seconds - delay);
    longest = Math.max(longest, c.seconds);
  }
  const waitS = Math.min(delay, longest);
  return {
    inFlight: Math.round(inFlight * 100) / 100,
    cut: Math.round(cut * 100) / 100,
    waitS,
    deployMinutes: Math.round(((servers * (waitS + STARTUP_S)) / 60) * 10) / 10,
  };
}
