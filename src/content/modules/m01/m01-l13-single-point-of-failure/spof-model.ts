/**
 * Model for finding and removing single points of failure in the shop's request path.
 * Availability assumes independent copies and instant failover; both are simplifications.
 */

export type PartId = 'lb' | 'app' | 'redis' | 'db' | 'payment';

export interface PartSpec {
  id: PartId;
  /** Availability of one copy. */
  availability: number;
  /** Most copies the lab allows. */
  maxCopies: number;
}

export const PARTS: PartSpec[] = [
  { id: 'lb', availability: 0.999, maxCopies: 2 },
  { id: 'app', availability: 0.995, maxCopies: 6 },
  { id: 'redis', availability: 0.999, maxCopies: 2 },
  { id: 'db', availability: 0.999, maxCopies: 2 },
  { id: 'payment', availability: 0.999, maxCopies: 2 },
];

export const ZONE_AVAILABILITY = 0.999;
/** App servers needed to carry peak traffic. */
export const APP_NEEDED = 3;

export interface SpofInput {
  copies: Record<PartId, number>;
  failed: Record<PartId, number>;
  twoZones: boolean;
  zoneDown: boolean;
}

export interface SpofResult {
  /** Long-run availability from the copies. */
  availability: number;
  downtimeHoursPerYear: number;
  spofs: (PartId | 'zone')[];
  /** Working copies right now. */
  working: Record<PartId, number>;
  status: 'up' | 'degraded' | 'down';
  /** Parts with no working copy right now. */
  broken: PartId[];
  copiesTotal: number;
}

export const parallel = (a: number, n: number) => 1 - (1 - a) ** n;

/** App tier counts as up only if enough servers remain to carry the load; otherwise it is overloaded. */
export function appTierAvailability(copies: number, a = PARTS[1]!.availability, needed = APP_NEEDED): number {
  // P(at least `needed` of `copies` are up), binomial
  let p = 0;
  for (let k = needed; k <= copies; k++) p += binom(copies, k) * a ** k * (1 - a) ** (copies - k);
  return p;
}

function binom(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

export function evaluate(i: SpofInput): SpofResult {
  let availability = 1;
  const spofs: SpofResult['spofs'] = [];
  for (const p of PARTS) {
    const n = i.copies[p.id];
    availability *= p.id === 'app' ? appTierAvailability(n) : parallel(p.availability, n);
    if (p.id === 'app' ? n <= APP_NEEDED : n === 1) spofs.push(p.id);
  }
  // Copies only survive a zone outage if every part has a copy in the other zone.
  const everyPartDoubled = PARTS.every((p) => i.copies[p.id] >= (p.id === 'app' ? APP_NEEDED * 2 : 2));
  const zonesEffective = i.twoZones && everyPartDoubled ? 2 : 1;
  availability *= parallel(ZONE_AVAILABILITY, zonesEffective);
  if (zonesEffective === 1) spofs.push('zone');

  const working = {} as Record<PartId, number>;
  for (const p of PARTS) {
    let w = Math.max(0, i.copies[p.id] - i.failed[p.id]);
    if (i.zoneDown) w = zonesEffective === 2 ? Math.floor(w / 2) : 0;
    working[p.id] = w;
  }
  const broken = PARTS.filter((p) => working[p.id] === 0).map((p) => p.id);
  const overloaded = working.app > 0 && working.app < APP_NEEDED;
  const status = broken.length > 0 ? 'down' : overloaded ? 'degraded' : 'up';

  return {
    availability,
    downtimeHoursPerYear: ((1 - availability) * 525_600) / 60,
    spofs,
    working,
    status,
    broken,
    copiesTotal: PARTS.reduce((s, p) => s + i.copies[p.id], 0),
  };
}

export const START: SpofInput = {
  copies: { lb: 1, app: 3, redis: 1, db: 1, payment: 1 },
  failed: { lb: 0, app: 0, redis: 0, db: 0, payment: 0 },
  twoZones: false,
  zoneDown: false,
};

/** Load on each remaining app server when some fail: total load is fixed. */
export function loadPerServer(totalUtilAtNormal: number, servers: number, failed: number): number {
  const left = servers - failed;
  return left <= 0 ? Number.POSITIVE_INFINITY : (totalUtilAtNormal * servers) / left;
}
