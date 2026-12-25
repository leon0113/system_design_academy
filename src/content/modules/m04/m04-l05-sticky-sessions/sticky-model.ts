/**
 * Sticky session model for lesson m04-l05.
 *
 * Simplified model, not a benchmark:
 * - 3,000 logged-in users on 3 servers. 2% are power users (admins, resellers) who send 25x more requests.
 * - 20% of users sit behind one mobile-operator NAT address; everyone else has their own IP.
 * - "Memory" modes keep the session only in the memory of the server where the user logged in.
 * - Cookie stickiness places each new session on servers in turn (round robin over the arrival order).
 * - IP hash uses hash(IP) % N over the servers that are up.
 * - An event happens once; the numbers show the moment right after it.
 */

export type Mode = 'memory' | 'cookie' | 'iphash' | 'shared';
export type StickyEvent = 'none' | 'crash' | 'deploy' | 'scaleout';

export const MODES: { value: Mode; label: string }[] = [
  { value: 'memory', label: 'Sticky নেই, session memory-তে' },
  { value: 'cookie', label: 'Load balancer cookie, session memory-তে' },
  { value: 'iphash', label: 'IP hash, session memory-তে' },
  { value: 'shared', label: 'Sticky নেই, session Redis-এ' },
];

export const EVENTS: { value: StickyEvent; label: string }[] = [
  { value: 'none', label: 'স্বাভাবিক দিন' },
  { value: 'crash', label: 'app-2 crash' },
  { value: 'deploy', label: 'Rolling deploy (তিনটাই restart)' },
  { value: 'scaleout', label: 'Sale-এ 4র্থ server যোগ' },
];

export const USERS = 3000;
export const START_SERVERS = 3;
export const POWER_SHARE = 0.02;
export const POWER_WEIGHT = 25;
export const NAT_SHARE = 0.2;
export const NAT_IP = '203.0.113.200';

/** MINSTD generator, the same one used in the m04-l03 model. */
function lcg(seed: number): () => number {
  let x = seed;
  return () => {
    x = (x * 48271) % 2147483647;
    return x / 2147483647;
  };
}

/** FNV-1a 32-bit with a murmur3 finalizer (same as m04-l03). */
export function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

export interface User {
  ip: string;
  weight: number;
}

export function makeUsers(seed = 5): User[] {
  const rnd = lcg(seed);
  return Array.from({ length: USERS }, (_, i) => {
    const nat = rnd() < NAT_SHARE;
    const power = rnd() < POWER_SHARE;
    return { ip: nat ? NAT_IP : `10.${(i >> 8) & 255}.${i & 255}.7`, weight: power ? POWER_WEIGHT : 1 };
  });
}

export interface StickyResult {
  servers: number;
  /** Share of all requests each server gets right after the event. */
  share: number[];
  /** Busiest server compared with an even split. */
  imbalance: number;
  /** Users whose session disappeared because of the event, in percent. */
  loggedOutPct: number;
  /** Requests that land on a server that does not hold the session, in percent, from now on. */
  brokenRequestPct: number;
}

function shares(load: number[]): { share: number[]; imbalance: number } {
  const total = load.reduce((a, b) => a + b, 0);
  const share = load.map((l) => (total === 0 ? 0 : l / total));
  return { share, imbalance: Math.max(...share) * load.length };
}

export function simulateSticky(mode: Mode, event: StickyEvent, users: User[] = makeUsers()): StickyResult {
  const n = START_SERVERS;
  const rnd = lcg(17);
  // Where each user's session was created (cookie: round robin over a shuffled arrival order).
  const order = users.map((_, i) => ({ i, k: rnd() })).sort((a, b) => a.k - b.k);
  const home = new Array<number>(users.length).fill(0);
  if (mode === 'iphash') users.forEach((u, i) => (home[i] = hash32(u.ip) % n));
  else order.forEach((o, pos) => (home[o.i] = pos % n));

  const after = event === 'scaleout' ? n + 1 : event === 'crash' ? n - 1 : n;
  const alive = event === 'crash' ? [0, 2] : Array.from({ length: after }, (_, s) => s);
  const load = new Array<number>(n + 1).fill(0);
  let lost = 0;

  users.forEach((u, i) => {
    const was = home[i] ?? 0;
    let now = was;
    if (mode === 'shared') return;
    if (mode === 'iphash') now = alive[hash32(u.ip) % alive.length] ?? 0;
    else if (event === 'crash' && was === 1) now = alive[i % alive.length] ?? 0;
    const sessionGone = event === 'deploy' || (event === 'crash' && was === 1) || (mode === 'iphash' && now !== was);
    if (sessionGone) lost++;
    if (mode !== 'memory') load[now] = (load[now] ?? 0) + u.weight;
  });

  let finalLoad: number[];
  if (mode === 'memory' || mode === 'shared') {
    // Every request is spread evenly over the servers that are up.
    finalLoad = alive.map(() => 1);
  } else {
    finalLoad = alive.map((s) => load[s] ?? 0);
  }
  const { share, imbalance } = shares(finalLoad);
  return {
    servers: alive.length,
    share,
    imbalance: Math.round(imbalance * 100) / 100,
    loggedOutPct: Math.round((lost / users.length) * 1000) / 10,
    brokenRequestPct: mode === 'memory' ? Math.round(((alive.length - 1) / alive.length) * 1000) / 10 : 0,
  };
}

/**
 * Share of traffic a server added at minute 0 gets after `minutes`, with cookie stickiness.
 * Sessions last `sessionMinutes` and start evenly over time; only new sessions can choose the new server.
 */
export function newServerShare(minutes: number, sessionMinutes: number, serversAfter: number): number {
  const renewed = Math.min(1, Math.max(0, minutes / sessionMinutes));
  return renewed / serversAfter;
}
