/**
 * A CDN edge in front of one origin: hit ratio, origin load and time to first byte. Pure functions.
 *
 * Model:
 * - Requests for one file arrive at random (Poisson) at rate r per second at an edge.
 *   A miss fetches the file and keeps it for TTL seconds; requests in that window are hits;
 *   the first request after expiry is a miss again. So hit ratio = r·T / (1 + r·T).
 * - File popularity follows a Zipf curve: the i-th most popular file gets a share proportional to 1/i.
 *
 * Simplifications (also listed in the lab):
 * - The edge has unlimited space; nothing is evicted before its TTL.
 * - Each edge has its own cache; no tiered cache or origin shield.
 * - RTT values are example numbers, not measurements.
 */

export function ttlHitRatio(ratePerSec: number, ttlSec: number): number {
  const x = ratePerSec * ttlSec;
  return x / (1 + x);
}

export interface EdgeStats {
  hitRatio: number;
  /** Requests per second that this edge sends to the origin. */
  originRps: number;
}

/** Hit ratio of one edge that serves `files` different files with Zipf popularity. */
export function edgeStats(totalRps: number, ttlSec: number, files: number): EdgeStats {
  let harmonic = 0;
  for (let i = 1; i <= files; i++) harmonic += 1 / i;
  let misses = 0;
  for (let i = 1; i <= files; i++) {
    const r = (totalRps * (1 / i)) / harmonic;
    misses += r * (1 - ttlHitRatio(r, ttlSec));
  }
  return { hitRatio: totalRps === 0 ? 0 : 1 - misses / totalRps, originRps: misses };
}

export interface Region {
  id: string;
  label: string;
  /** Round trip from the user to the nearest edge. */
  edgeRttMs: number;
  /** Round trip from that edge (or the user) to the origin in Singapore. */
  originRttMs: number;
}

export const REGIONS: Region[] = [
  { id: 'dhaka', label: 'Dhaka', edgeRttMs: 10, originRttMs: 60 },
  { id: 'singapore', label: 'Singapore', edgeRttMs: 5, originRttMs: 5 },
  { id: 'london', label: 'London', edgeRttMs: 10, originRttMs: 170 },
];

/**
 * Time until the first byte of a static file on a new connection (TCP + TLS 1.3 + request = 3 round trips).
 * - No CDN: all three round trips go to the origin.
 * - CDN hit: all three go to the nearby edge.
 * - CDN miss: as a hit, plus one round trip from the edge to the origin over a connection the edge keeps open.
 */
export function firstByteMs(region: Region, cdn: boolean, hit: boolean): number {
  if (!cdn) return 3 * region.originRttMs;
  return 3 * region.edgeRttMs + (hit ? 0 : region.originRttMs);
}

/** Average over hits and misses. */
export function averageFirstByteMs(region: Region, cdn: boolean, hitRatio: number): number {
  if (!cdn) return firstByteMs(region, false, false);
  return hitRatio * firstByteMs(region, true, true) + (1 - hitRatio) * firstByteMs(region, true, false);
}

/** GB per day that leave the origin. */
export function originGbPerDay(pageViews: number, mbPerPage: number, hitRatio: number, cdn: boolean): number {
  const total = (pageViews * mbPerPage) / 1000;
  return cdn ? total * (1 - hitRatio) : total;
}

/** GB per day for a steady request rate and an average file size. */
export function dailyGb(rps: number, kbPerFile: number): number {
  return (rps * 86_400 * kbPerFile) / 1_000_000;
}
