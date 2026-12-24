/** Availability arithmetic for the nines lesson. Numbers are teaching assumptions, not vendor figures. */

export const MINUTES = {
  year: 365 * 24 * 60, // 525,600
  month: 30 * 24 * 60, // 43,200
  week: 7 * 24 * 60, // 10,080
  day: 24 * 60, // 1,440
} as const;

export type Period = keyof typeof MINUTES;

/** Minutes of allowed downtime in a period for an availability between 0 and 1. */
export function downtimeMinutes(availability: number, period: Period): number {
  return (1 - availability) * MINUTES[period];
}

/** "Number of nines": 0.999 → 3, 0.9995 → about 3.3. */
export function nines(availability: number): number {
  if (availability >= 1) return Infinity;
  return -Math.log10(1 - availability);
}

/** Every part must work: availabilities multiply. */
export function series(parts: readonly number[]): number {
  return parts.reduce((a, b) => a * b, 1);
}

/** Any one of n independent copies is enough. */
export function parallel(availability: number, copies: number): number {
  return 1 - (1 - availability) ** copies;
}

/** Availability from mean time between failures and mean time to repair (same unit). */
export function fromRepair(mtbf: number, mttr: number): number {
  return mtbf / (mtbf + mttr);
}

/** Human-friendly duration from minutes. */
export function formatMinutes(min: number): string {
  if (!Number.isFinite(min)) return '∞';
  if (min >= 2 * 24 * 60) return `${(min / (24 * 60)).toFixed(1)} দিন`;
  if (min >= 120) return `${(min / 60).toFixed(1)} ঘণ্টা`;
  if (min >= 1) return `${min.toFixed(1)} মিনিট`;
  return `${(min * 60).toFixed(1)} সেকেন্ড`;
}

export interface ShopConfig {
  appServers: number; // 1-4 copies behind the load balancer
  databaseReplica: boolean; // standby database with automatic failover
  smsInQueue: boolean; // SMS is sent later from a queue, so checkout does not depend on it
  secondPayment: boolean; // a second payment gateway is tried when the first one is down
}

export const PARTS = {
  loadBalancer: 0.9999,
  appServer: 0.995,
  database: 0.999,
  payment: 0.999,
  sms: 0.995,
} as const;

/** Fraction of time a failed primary database is replaced by the replica (failover is not instant or perfect). */
export const FAILOVER_SUCCESS = 0.9;

export interface ShopResult {
  parts: { key: string; label: string; availability: number }[];
  total: number;
}

/** Checkout path of the shop: load balancer → app servers → database → payment (→ SMS). */
export function shopAvailability(config: ShopConfig): ShopResult {
  const lbOn = config.appServers > 1;
  const app = parallel(PARTS.appServer, config.appServers);
  // With a replica: down only if the primary is down AND (replica also down OR failover fails).
  const db = config.databaseReplica
    ? 1 - (1 - PARTS.database) * (1 - PARTS.database * FAILOVER_SUCCESS)
    : PARTS.database;
  const parts = [
    ...(lbOn ? [{ key: 'lb', label: 'Load Balancer', availability: PARTS.loadBalancer }] : []),
    { key: 'app', label: config.appServers > 1 ? `${config.appServers}টা App Server` : 'App Server', availability: app },
    { key: 'db', label: config.databaseReplica ? 'Database + replica' : 'Database', availability: db },
    {
      key: 'payment',
      label: config.secondPayment ? '2টা Payment Gateway' : 'Payment Gateway',
      availability: config.secondPayment ? parallel(PARTS.payment, 2) : PARTS.payment,
    },
    ...(config.smsInQueue ? [] : [{ key: 'sms', label: 'SMS Provider', availability: PARTS.sms }]),
  ];
  return { parts, total: series(parts.map((p) => p.availability)) };
}
