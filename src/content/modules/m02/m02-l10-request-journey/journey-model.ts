/**
 * Where the time goes when a customer opens the shop: DNS, connection, HTML, files, API. Pure functions.
 *
 * Simplifications (also listed in the lab):
 * - Bandwidth, HTML parsing and JavaScript run time are left out; only waiting for round trips and servers.
 * - Files and the API call each take one round trip once the connection is open (HTTP/2 or HTTP/3 sends files together).
 * - Round trip values are example numbers, not measurements.
 */

export type Protocol = 'h2' | 'h3';
export type DnsState = 'browser' | 'resolver' | 'full';
export type PlaceId = 'dhaka' | 'london';

export interface Place {
  id: PlaceId;
  label: string;
  /** Round trip from the customer to the nearest CDN edge. */
  edgeRttMs: number;
  /** Round trip to the origin in Singapore (from the customer, or from the edge). */
  originRttMs: number;
}

export const PLACES: Place[] = [
  { id: 'dhaka', label: 'Dhaka', edgeRttMs: 10, originRttMs: 60 },
  { id: 'london', label: 'London', edgeRttMs: 10, originRttMs: 170 },
];

/** DNS answer times, the same values as the DNS lesson: from the resolver's cache, or a full lookup. */
export const DNS_MS: Record<DnsState, number> = { browser: 0, resolver: 10, full: 130 };
/** Nginx sending index.html from disk. */
export const STATIC_SERVER_MS = 5;
/** Node.js and the database answering /api/products. */
export const APP_SERVER_MS = 40;

export interface JourneyOptions {
  place: PlaceId;
  cdn: boolean;
  protocol: Protocol;
  dns: DnsState;
  /** A returning visitor whose browser still has the hashed JS and CSS. */
  repeatVisit: boolean;
}

export type PhaseId = 'dns' | 'connect' | 'html' | 'assets' | 'api';

export interface Phase {
  id: PhaseId;
  label: string;
  startMs: number;
  durationMs: number;
  /** Bangla explanation of what this phase waits for. */
  note: string;
}

export function placeById(id: PlaceId): Place {
  return PLACES.find((p) => p.id === id) ?? PLACES[0]!;
}

export function journey(o: JourneyOptions): Phase[] {
  const place = placeById(o.place);
  const near = o.cdn ? place.edgeRttMs : place.originRttMs;
  const viaEdgeToOrigin = o.cdn ? place.originRttMs : 0;
  const handshakeRtts = o.protocol === 'h3' ? 1 : 2;

  const parts: Omit<Phase, 'startMs'>[] = [
    {
      id: 'dns',
      label: 'DNS',
      durationMs: DNS_MS[o.dns],
      note: o.dns === 'browser' ? 'Browser-এর নিজের cache-এ IP আছে।' : o.dns === 'resolver' ? 'Resolver-এর cache থেকে উত্তর।' : 'Root, TLD আর authoritative server পর্যন্ত পুরো খোঁজ।',
    },
    {
      id: 'connect',
      label: o.protocol === 'h3' ? 'QUIC + TLS' : 'TCP + TLS',
      durationMs: handshakeRtts * near,
      note: `${handshakeRtts} round trip, ${o.cdn ? 'কাছের edge-এর' : 'Singapore-এর origin-এর'} সাথে।`,
    },
    {
      id: 'html',
      label: 'HTML',
      durationMs: near + viaEdgeToOrigin + STATIC_SERVER_MS,
      note: o.cdn ? 'HTML-এর cache ছোট, তাই edge origin-কে জিজ্ঞেস করে (খোলা connection দিয়ে)।' : 'সরাসরি origin-এর Nginx থেকে।',
    },
    {
      id: 'assets',
      label: 'JS আর CSS',
      durationMs: o.repeatVisit ? 0 : near,
      note: o.repeatVisit ? 'Browser-এর cache-এ আছে (immutable), request-ই যায় না।' : o.cdn ? 'Edge-এর cache-এ hit, একই connection-এ সব একসাথে।' : 'Origin থেকে, একই connection-এ সব একসাথে।',
    },
    {
      id: 'api',
      label: 'API',
      durationMs: near + viaEdgeToOrigin + APP_SERVER_MS,
      note: 'ব্যক্তিভেদে আলাদা হতে পারে, তাই cache হয় না: origin-এর Node.js আর database পর্যন্ত।',
    },
  ];

  let t = 0;
  return parts.map((p) => {
    const phase = { ...p, startMs: t };
    t += p.durationMs;
    return phase;
  });
}

export function totalMs(phases: Phase[]): number {
  const last = phases.at(-1);
  return last ? last.startMs + last.durationMs : 0;
}

/** How many of the total milliseconds were spent on long trips to the origin (DNS included separately). */
export function originShareMs(o: JourneyOptions): number {
  const place = placeById(o.place);
  const phases = journey(o);
  const html = phases.find((p) => p.id === 'html');
  const api = phases.find((p) => p.id === 'api');
  if (!o.cdn) return totalMs(phases) - DNS_MS[o.dns];
  return (html ? place.originRttMs : 0) + (api ? place.originRttMs : 0);
}
