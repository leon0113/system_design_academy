/**
 * Page-load model comparing HTTP/1.1, HTTP/2 and HTTP/3. Pure functions; randomness only through a seed.
 *
 * Simplifications (also listed in the lab):
 * - Bandwidth is large: packets of a response leave GAP_MS apart. Server think time is zero.
 * - The same packets are lost in every version, so the comparison is fair. A resent packet arrives
 *   RESEND_AFTER_RTT round trips late and is never lost again.
 * - HTTP/2 and HTTP/3 send all requests at once and interleave the responses packet by packet.
 * - Handshakes: TCP + TLS 1.3 = 2 round trips for HTTP/1.1 and HTTP/2, QUIC = 1 round trip for HTTP/3.
 */

export type Version = 'h1' | 'h2' | 'h3';

export const GAP_MS = 0.2;
export const RESEND_AFTER_RTT = 1.5;
export const H1_CONNECTIONS = 6;

export interface LoadInput {
  files: number;
  packetsPerFile: number;
  lossPct: number;
  rttMs: number;
  newConnection: boolean;
  seed: number;
}

export interface LoadResult {
  /** When each file was fully available to the page, ms from the start. */
  fileDone: number[];
  /** Whether each file had one of its own packets lost. */
  ownLoss: boolean[];
  /** Per file: no loss of its own, but it still waited for another file's lost packet. */
  blocked: boolean[];
  blockedByOthers: number;
  totalMs: number;
  handshakeMs: number;
}

/** mulberry32: small seeded random generator. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** lost[file][packet], drawn once so every version sees the same losses. */
export function lossPattern(files: number, packetsPerFile: number, lossPct: number, seed: number): boolean[][] {
  const random = rng(seed);
  const p = Math.min(Math.max(lossPct, 0), 100) / 100;
  return Array.from({ length: files }, () => Array.from({ length: packetsPerFile }, () => random() < p));
}

export function handshakeRtts(version: Version, newConnection: boolean): number {
  if (!newConnection) return 0;
  return version === 'h3' ? 1 : 2;
}

export function loadPage(version: Version, input: LoadInput): LoadResult {
  const { files, packetsPerFile: ppf, rttMs: rtt } = input;
  const lost = lossPattern(files, ppf, input.lossPct, input.seed);
  const penalty = RESEND_AFTER_RTT * rtt;
  const handshakeMs = handshakeRtts(version, input.newConnection) * rtt;
  const ownLoss = lost.map((row) => row.some(Boolean));
  const fileDone = new Array<number>(files).fill(0);
  const blocked = new Array<boolean>(files).fill(false);

  if (version === 'h1') {
    for (let c = 0; c < H1_CONNECTIONS; c++) {
      let t = handshakeMs;
      let earlierLoss = false;
      for (let f = c; f < files; f += H1_CONNECTIONS) {
        let done = 0;
        for (let k = 0; k < ppf; k++) {
          const arrival = t + rtt + k * GAP_MS + (lost[f]?.[k] ? penalty : 0);
          done = Math.max(done, arrival);
        }
        fileDone[f] = done;
        blocked[f] = !ownLoss[f] && earlierLoss;
        if (ownLoss[f]) earlierLoss = true;
        t = done;
      }
    }
  } else {
    // Interleave responses: packet 0 of every file, then packet 1 of every file, and so on.
    let g = 0;
    let delivered = 0;
    const ownArrival = new Array<number>(files).fill(0);
    for (let k = 0; k < ppf; k++) {
      for (let f = 0; f < files; f++) {
        const arrival = handshakeMs + rtt + g * GAP_MS + (lost[f]?.[k] ? penalty : 0);
        g++;
        ownArrival[f] = Math.max(ownArrival[f] ?? 0, arrival);
        // HTTP/2 rides on one TCP byte stream: nothing is handed over past a gap.
        delivered = version === 'h2' ? Math.max(delivered, arrival) : arrival;
        fileDone[f] = Math.max(fileDone[f] ?? 0, delivered);
      }
    }
    for (let f = 0; f < files; f++) {
      blocked[f] = !ownLoss[f] && (fileDone[f] ?? 0) > (ownArrival[f] ?? 0) + 1e-9;
    }
  }

  return { fileDone, ownLoss, blocked, blockedByOthers: blocked.filter(Boolean).length, totalMs: Math.max(0, ...fileDone), handshakeMs };
}
