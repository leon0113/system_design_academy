/**
 * Back-of-the-envelope capacity model. Every input is an assumption that the learner can change;
 * the output is an order-of-magnitude estimate, not a sizing guarantee.
 */

export const SECONDS_PER_DAY = 86_400;

export interface CapacityInput {
  mau: number; // monthly active users
  dauRatio: number; // share of MAU active on a given day, 0-1
  readsPerUser: number; // API reads per active user per day
  writesPerUser: number; // writes (cart, order, review) per active user per day
  peakFactor: number; // busiest hour / average
  responseKB: number; // average read response size
  recordKB: number; // average stored size of one write
  retentionYears: number;
  replication: number; // copies of each record
  serverRps: number; // requests one app server handles at full CPU
  targetUtil: number; // how full we let servers run, 0-1
  hotItems: number; // items worth caching (e.g. popular products)
  itemKB: number; // cached size of one item
}

export interface CapacityResult {
  dau: number;
  readQps: number;
  writeQps: number;
  peakReadQps: number;
  peakWriteQps: number;
  storagePerDayGB: number;
  storageTotalTB: number;
  peakEgressGbps: number;
  cacheGB: number;
  servers: number;
}

export function estimateCapacity(i: CapacityInput): CapacityResult {
  const dau = i.mau * i.dauRatio;
  const readQps = (dau * i.readsPerUser) / SECONDS_PER_DAY;
  const writeQps = (dau * i.writesPerUser) / SECONDS_PER_DAY;
  const peakReadQps = readQps * i.peakFactor;
  const peakWriteQps = writeQps * i.peakFactor;
  // Decimal units for estimation: 1 GB = 10^6 KB, 1 TB = 10^3 GB.
  const storagePerDayGB = (dau * i.writesPerUser * i.recordKB) / 1e6;
  const storageTotalTB = (storagePerDayGB * 365 * i.retentionYears * i.replication) / 1e3;
  const peakEgressGbps = (peakReadQps * i.responseKB * 8) / 1e6; // KB/s -> kilobits/s -> Gbps
  const cacheGB = (i.hotItems * i.itemKB) / 1e6;
  const perServer = i.serverRps * i.targetUtil;
  const servers = Math.ceil((peakReadQps + peakWriteQps) / perServer) + 1; // +1 so one can fail
  return { dau, readQps, writeQps, peakReadQps, peakWriteQps, storagePerDayGB, storageTotalTB, peakEgressGbps, cacheGB, servers };
}

export const MARKETPLACE: CapacityInput = {
  mau: 10_000_000,
  dauRatio: 0.3,
  readsPerUser: 40,
  writesPerUser: 2,
  peakFactor: 5,
  responseKB: 20,
  recordKB: 1,
  retentionYears: 5,
  replication: 3,
  serverRps: 500,
  targetUtil: 0.6,
  hotItems: 400_000,
  itemKB: 5,
};

/** Practice drill: is a guess within a factor of `tolerance` of the answer? */
export function withinFactor(guess: number, answer: number, tolerance = 2): boolean {
  if (guess <= 0 || answer <= 0) return false;
  const ratio = guess / answer;
  return ratio <= tolerance && ratio >= 1 / tolerance;
}

/** Round to 1-2 significant figures the way you would say it aloud. */
export function roughly(n: number): number {
  if (n === 0) return 0;
  const magnitude = 10 ** Math.floor(Math.log10(Math.abs(n)));
  const lead = n / magnitude;
  const rounded = lead < 3 ? Math.round(lead * 2) / 2 : Math.round(lead);
  return rounded * magnitude;
}
