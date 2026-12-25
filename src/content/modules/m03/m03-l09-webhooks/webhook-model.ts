// Pure model of webhook delivery and signature checks.
// Numbers follow code sample 3 (sender) and the lesson text; they are not any provider's real schedule.

export const PROVIDER_TIMEOUT_S = 10;
const BASE_S = 30;
const CAP_S = 6 * 3600;
const GIVE_UP_AFTER_S = 72 * 3600;

/** Seconds after the event when each attempt happens: first at 0, then waits of 30 s doubling, capped at 6 h, for 3 days. */
export function attemptTimes(): number[] {
  const times = [0];
  let t = 0;
  for (let n = 0; ; n++) {
    t += Math.min(CAP_S, BASE_S * 2 ** n);
    if (t > GIVE_UP_AFTER_S) break;
    times.push(t);
  }
  return times;
}

export interface DeliveryInput {
  /** Our endpoint is down from the event time for this many minutes */
  outageMinutes: number;
  /** How long our handler takes to do the real work */
  workSeconds: number;
  /** Save the event, answer 200, and do the work in a background worker */
  respondFirst: boolean;
  /** Skip events whose id was already processed */
  dedupe: boolean;
}

export type AttemptResult = 'down' | 'timeout' | 'ok';

export interface DeliveryOutcome {
  attempts: { at: number; result: AttemptResult }[];
  /** How many times the real work ran (stock reduced, email sent) */
  processed: number;
  /** Seconds after the event when the provider saw a 2xx, or null if never */
  deliveredAt: number | null;
  /** True when every attempt failed and only a reconciliation job can recover the event */
  missed: boolean;
}

export function simulateDelivery(input: DeliveryInput): DeliveryOutcome {
  const attempts: DeliveryOutcome['attempts'] = [];
  let processed = 0;
  let deliveredAt: number | null = null;
  for (const at of attemptTimes()) {
    if (at < input.outageMinutes * 60) {
      attempts.push({ at, result: 'down' });
      continue;
    }
    const seenBefore = processed > 0;
    if (input.respondFirst) {
      // The worker runs the job once per new event; a duplicate is dropped when dedupe is on
      if (!seenBefore || !input.dedupe) processed += 1;
      attempts.push({ at, result: 'ok' });
      deliveredAt = at;
      break;
    }
    // Work happens inside the request
    if (seenBefore && input.dedupe) {
      attempts.push({ at, result: 'ok' }); // known id, answered at once
      deliveredAt = at;
      break;
    }
    processed += 1; // the work completes even if the provider stopped waiting
    if (input.workSeconds > PROVIDER_TIMEOUT_S) {
      attempts.push({ at, result: 'timeout' });
      continue;
    }
    attempts.push({ at, result: 'ok' });
    deliveredAt = at;
    break;
  }
  return { attempts, processed, deliveredAt, missed: deliveredAt === null };
}

export function formatDuration(s: number): string {
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${+(s / 60).toFixed(1)} min`;
  return `${+(s / 3600).toFixed(1)} h`;
}

/* ------------------------------------------------------------------ */
/* Signatures (Web Crypto, works in the browser and in Node)            */
/* ------------------------------------------------------------------ */

export async function hmacHex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export type Verdict = 'ok' | 'too-old' | 'bad-signature';

/** Same rule as code sample 1: signature over "timestamp.rawBody", 300 s tolerance. */
export async function verifyWebhook(rawBody: string, timestamp: number, signature: string, secret: string, now: number, toleranceS = 300): Promise<Verdict> {
  if (Math.abs(now - timestamp) > toleranceS) return 'too-old';
  const expected = await hmacHex(secret, `${timestamp}.${rawBody}`);
  // The real server uses a constant-time compare (timingSafeEqual / hmac.compare_digest)
  return expected === signature ? 'ok' : 'bad-signature';
}

/** How much work polling does compared with webhooks. */
export function pollingCost(pendingPayments: number, pollEverySeconds: number, avgWaitSeconds: number) {
  const requestsPerSecond = pendingPayments / pollEverySeconds;
  const callsPerPayment = Math.ceil(avgWaitSeconds / pollEverySeconds);
  return { requestsPerSecond, callsPerPayment, wastedPerPayment: callsPerPayment - 1, avgExtraDelay: pollEverySeconds / 2 };
}
