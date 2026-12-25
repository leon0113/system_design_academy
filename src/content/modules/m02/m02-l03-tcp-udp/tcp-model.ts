/**
 * TCP vs UDP models for the lesson's labs. Pure functions; randomness only through a seeded generator.
 *
 * Simplifications (also listed in the labs):
 * - Packets leave the sender SEND_GAP_MS apart and take half an RTT to arrive. No reordering.
 * - TCP notices a loss about RESEND_AFTER_RTT round trips after sending and resends; a resent packet can be lost again.
 * - Slow start: the window starts at INITIAL_WINDOW packets and doubles every round trip, with no loss.
 */

export const SEND_GAP_MS = 5;
export const RESEND_AFTER_RTT = 1.5;
export const MAX_ATTEMPTS = 8;
export const MSS = 1460;
export const INITIAL_WINDOW = 10;
export const WARM_WINDOW = 160;

export type Protocol = 'tcp' | 'udp';

/** mulberry32: small seeded random generator, so a run can be repeated exactly. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PacketFate {
  seq: number;
  sentAt: number;
  /** How many times it was sent (1 = no resend). */
  attempts: number;
  /** When it finally reached the receiver's machine, or null if it never did. */
  arrivedAt: number | null;
  /** When the application got it, or null if never. TCP hands data over strictly in order. */
  deliveredAt: number | null;
}

export interface TransferResult {
  packets: PacketFate[];
  delivered: number;
  missing: number[];
  resent: number;
  /** Time until the application had everything it will ever get, ms. */
  totalMs: number;
  /** Longest time a packet that had already arrived waited for an earlier missing one, ms. */
  maxWaitMs: number;
}

export interface TransferInput {
  protocol: Protocol;
  packets: number;
  lossPct: number;
  rttMs: number;
  seed: number;
}

export function simulateTransfer({ protocol, packets, lossPct, rttMs, seed }: TransferInput): TransferResult {
  const random = rng(seed);
  const loss = Math.min(Math.max(lossPct, 0), 100) / 100;
  const oneWay = rttMs / 2;
  const fates: PacketFate[] = [];

  for (let seq = 1; seq <= packets; seq++) {
    const sentAt = (seq - 1) * SEND_GAP_MS;
    let attempts = 1;
    let sendTime = sentAt;
    let arrivedAt: number | null = null;
    while (arrivedAt === null) {
      if (random() >= loss) {
        arrivedAt = sendTime + oneWay;
      } else if (protocol === 'udp' || attempts >= MAX_ATTEMPTS) {
        break;
      } else {
        attempts++;
        sendTime += RESEND_AFTER_RTT * rttMs;
      }
    }
    fates.push({ seq, sentAt, attempts, arrivedAt, deliveredAt: null });
  }

  let previous = 0;
  let maxWaitMs = 0;
  for (const p of fates) {
    if (protocol === 'udp') {
      p.deliveredAt = p.arrivedAt;
      continue;
    }
    if (p.arrivedAt === null || previous < 0) {
      previous = -1; // a TCP gap that never fills blocks everything after it
      continue;
    }
    p.deliveredAt = Math.max(p.arrivedAt, previous);
    maxWaitMs = Math.max(maxWaitMs, p.deliveredAt - p.arrivedAt);
    previous = p.deliveredAt;
  }

  const deliveredTimes = fates.map((p) => p.deliveredAt).filter((t): t is number => t !== null);
  return {
    packets: fates,
    delivered: deliveredTimes.length,
    missing: fates.filter((p) => p.deliveredAt === null).map((p) => p.seq),
    resent: fates.reduce((sum, p) => sum + p.attempts - 1, 0),
    totalMs: deliveredTimes.length ? Math.max(...deliveredTimes) : 0,
    maxWaitMs,
  };
}

export interface SlowStartRound {
  round: number;
  windowPackets: number;
  sentPackets: number;
  cumulativeBytes: number;
}

export interface SlowStartResult {
  packets: number;
  rounds: SlowStartRound[];
  handshakeRtts: number;
  totalRtts: number;
  totalMs: number;
}

/** Round trips to send sizeBytes over a new connection (handshake + slow start) or a warm reused one. */
export function slowStart(sizeBytes: number, rttMs: number, reuse: boolean): SlowStartResult {
  const packets = Math.max(1, Math.ceil(sizeBytes / MSS));
  const rounds: SlowStartRound[] = [];
  let window = reuse ? WARM_WINDOW : INITIAL_WINDOW;
  let sent = 0;
  while (sent < packets) {
    const now = Math.min(window, packets - sent);
    sent += now;
    rounds.push({ round: rounds.length + 1, windowPackets: window, sentPackets: now, cumulativeBytes: Math.min(sent * MSS, sizeBytes) });
    window *= 2;
  }
  const handshakeRtts = reuse ? 0 : 1;
  const totalRtts = handshakeRtts + rounds.length;
  return { packets, rounds, handshakeRtts, totalRtts, totalMs: totalRtts * rttMs };
}
