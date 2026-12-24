/**
 * Pure helpers for the latency lesson. Every number they produce is a teaching model,
 * not a benchmark.
 */

/** Arithmetic mean. */
export function mean(values: readonly number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/**
 * Nearest-rank percentile: sort, then take the value at rank ceil(p/100 × n).
 * p50 of 10 values is the 5th value, p95 of 10 values is the 10th.
 */
export function percentile(values: readonly number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.max(1, Math.ceil((p / 100) * sorted.length));
  return sorted[Math.min(rank, sorted.length) - 1]!;
}

export interface SampleInput {
  /** How many of the 100 requests are slow (0-20). */
  slowCount: number;
  /** Typical duration of a slow request, in ms. */
  slowMs: number;
}

/**
 * 100 response times, sorted fastest first. Fast requests are spread evenly between 80 and 239 ms;
 * the slow ones are spread around slowMs (from 0.8× to 1.2×). Deterministic so the lesson text can quote it.
 */
export function makeSample({ slowCount, slowMs }: SampleInput): number[] {
  const slow = Math.max(0, Math.min(100, Math.round(slowCount)));
  const fastCount = 100 - slow;
  const values: number[] = [];
  for (let i = 0; i < fastCount; i++) values.push(80 + Math.round((i * 160) / Math.max(fastCount, 1)));
  for (let i = 0; i < slow; i++) {
    const spread = slow === 1 ? 1 : 0.8 + (0.4 * i) / (slow - 1);
    values.push(Math.round(slowMs * spread));
  }
  return values.sort((a, b) => a - b);
}

export interface QueueInput {
  /** Requests arriving per second. */
  arrivalRate: number;
  /** Requests the server can finish per second when always busy. */
  serviceRate: number;
}

export interface QueueResult {
  utilization: number;
  /** Requests finished per second (can never exceed serviceRate). */
  throughput: number;
  /** False when arrivals reach capacity: the queue grows without limit. */
  stable: boolean;
  meanMs: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
}

/**
 * Single-queue model (M/M/1): random arrivals, random service times, one worker.
 * Response time is exponential with rate (serviceRate − arrivalRate), so the p-th percentile is
 * −ln(1 − p) / (serviceRate − arrivalRate).
 */
export function queueStats({ arrivalRate, serviceRate }: QueueInput): QueueResult {
  const utilization = arrivalRate / serviceRate;
  const throughput = Math.min(arrivalRate, serviceRate);
  if (arrivalRate >= serviceRate) {
    return { utilization, throughput, stable: false, meanMs: Infinity, p50Ms: Infinity, p95Ms: Infinity, p99Ms: Infinity };
  }
  const rate = serviceRate - arrivalRate;
  const pct = (p: number) => (-Math.log(1 - p) / rate) * 1000;
  return { utilization, throughput, stable: true, meanMs: 1000 / rate, p50Ms: pct(0.5), p95Ms: pct(0.95), p99Ms: pct(0.99) };
}

/** Chance that at least one of n independent calls is slow, when each is slow with probability slowFraction. */
export function tailAmplification(calls: number, slowFraction: number): number {
  return 1 - (1 - slowFraction) ** calls;
}
