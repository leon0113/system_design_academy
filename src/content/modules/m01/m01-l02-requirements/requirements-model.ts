/**
 * Turns non-functional targets into what they cost: allowed downtime and the design pieces they
 * usually force. The thresholds are rules of thumb for teaching, not industry standards.
 */

export const MINUTES_PER_MONTH = 30 * 24 * 60; // a 30-day month: 43,200 minutes
export const MINUTES_PER_YEAR = 365 * 24 * 60; // 525,600 minutes

/** Requests per second one small app server handles in this course (see m01-l11). */
export const ONE_SERVER_RPS = 500;

export const AVAILABILITY_TARGETS = [0.99, 0.999, 0.9995, 0.9999] as const;
export const LATENCY_TARGETS_MS = [1000, 500, 300, 100] as const;

export interface Targets {
  availability: number;
  /** p95 latency target for the checkout page, in ms. */
  latencyMs: number;
  peakRps: number;
  /** The same item must never be sold twice. */
  exactStock: boolean;
}

export type NeedId = 'second-server' | 'auto-failover' | 'db-replica' | 'multi-zone' | 'scale-out' | 'cache' | 'transactions' | 'backup';

export interface Need {
  id: NeedId;
  /** Which target forced it. */
  because: 'availability' | 'latency' | 'traffic' | 'stock' | 'always';
}

export function downtimeMinutes(availability: number, periodMinutes: number): number {
  if (availability < 0 || availability > 1) throw new RangeError('availability must be between 0 and 1');
  return (1 - availability) * periodMinutes;
}

/** Formats minutes as Bangla-friendly text: "7.2 ঘণ্টা", "43.2 মিনিট", "26 সেকেন্ড". */
export function formatDuration(minutes: number): string {
  if (minutes >= 120) return `${round1(minutes / 60)} ঘণ্টা`;
  if (minutes >= 1) return `${round1(minutes)} মিনিট`;
  return `${Math.round(minutes * 60)} সেকেন্ড`;
}

function round1(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString('en-US');
}

export function serversForPeak(peakRps: number): number {
  return Math.max(1, Math.ceil(peakRps / (ONE_SERVER_RPS * 0.7)));
}

/** Design pieces the targets usually require, in the order a team would add them. */
export function designNeeds(targets: Targets): Need[] {
  const needs: Need[] = [{ id: 'backup', because: 'always' }];
  const monthlyDowntime = downtimeMinutes(targets.availability, MINUTES_PER_MONTH);
  // One machine is restarted for updates and fails now and then; a few hours a month is realistic.
  if (monthlyDowntime < 120) needs.push({ id: 'second-server', because: 'availability' });
  // Under about 30 minutes a month there is no time for a person to wake up and fix things by hand.
  if (monthlyDowntime < 30) needs.push({ id: 'auto-failover', because: 'availability' }, { id: 'db-replica', because: 'availability' });
  // Under about 5 minutes a month even a whole data center going down must be survivable.
  if (monthlyDowntime < 5) needs.push({ id: 'multi-zone', because: 'availability' });
  if (serversForPeak(targets.peakRps) > 1) needs.push({ id: 'scale-out', because: 'traffic' });
  if (targets.latencyMs <= 100) needs.push({ id: 'cache', because: 'latency' });
  if (targets.exactStock) needs.push({ id: 'transactions', because: 'stock' });
  return needs;
}
