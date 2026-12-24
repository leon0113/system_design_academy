/**
 * Model for where user state lives when several app servers sit behind a round-robin load balancer.
 * Each request adds one item to the user's cart and shows the cart back.
 */

export type Policy = 'memory' | 'sticky' | 'shared';

export interface ServerState {
  id: number;
  up: boolean;
  requests: number;
  /** Carts held in this server's memory (memory and sticky policies). */
  carts: Record<string, number>;
}

export interface SessionState {
  policy: Policy;
  servers: ServerState[];
  /** Carts in the shared store (Redis or a database), used by the shared policy. */
  store: Record<string, number>;
  /** How many items each user believes is in the cart. */
  expected: Record<string, number>;
  /** Sticky mapping user -> server id. */
  sticky: Record<string, number>;
  rr: number;
  ok: number;
  broken: number;
  last: Record<string, { server: number; shown: number; ok: boolean }>;
}

export function initialState(policy: Policy, serverCount: number): SessionState {
  return {
    policy,
    servers: Array.from({ length: serverCount }, (_, i) => ({ id: i + 1, up: true, requests: 0, carts: {} })),
    store: {},
    expected: {},
    sticky: {},
    rr: 0,
    ok: 0,
    broken: 0,
    last: {},
  };
}

function nextRoundRobin(s: SessionState): { server: ServerState | undefined; rr: number } {
  const n = s.servers.length;
  for (let k = 0; k < n; k++) {
    const idx = (s.rr + k) % n;
    const server = s.servers[idx]!;
    if (server.up) return { server, rr: (idx + 1) % n };
  }
  return { server: undefined, rr: s.rr };
}

/** Pure: returns a new state after one "add to cart" request from `user`. */
export function addToCart(prev: SessionState, user: string): SessionState {
  const s: SessionState = structuredClone(prev);
  let server: ServerState | undefined;

  if (s.policy === 'sticky' && s.sticky[user] !== undefined) {
    const pinned = s.servers.find((x) => x.id === s.sticky[user]);
    if (pinned?.up) server = pinned;
  }
  if (!server) {
    const pick = nextRoundRobin(s);
    server = pick.server;
    s.rr = pick.rr;
    if (server && s.policy === 'sticky') s.sticky[user] = server.id;
  }
  if (!server) return s; // every server is down

  server.requests += 1;
  const expected = (s.expected[user] ?? 0) + 1;
  s.expected[user] = expected;

  let shown: number;
  if (s.policy === 'shared') {
    shown = (s.store[user] ?? 0) + 1;
    s.store[user] = shown;
  } else {
    shown = (server.carts[user] ?? 0) + 1;
    server.carts[user] = shown;
  }

  const ok = shown === expected;
  if (ok) s.ok += 1;
  else {
    s.broken += 1;
    // The user now sees the server's cart; this becomes what they believe.
    s.expected[user] = shown;
  }
  s.last[user] = { server: server.id, shown, ok };
  return s;
}

/** A server stops: its memory is gone. */
export function stopServer(prev: SessionState, id: number): SessionState {
  const s: SessionState = structuredClone(prev);
  const server = s.servers.find((x) => x.id === id);
  if (server) {
    server.up = false;
    server.carts = {};
  }
  return s;
}

export function startServer(prev: SessionState, id: number): SessionState {
  const s: SessionState = structuredClone(prev);
  const server = s.servers.find((x) => x.id === id);
  if (server) server.up = true;
  return s;
}

export function addServer(prev: SessionState): SessionState {
  const s: SessionState = structuredClone(prev);
  s.servers.push({ id: s.servers.length + 1, up: true, requests: 0, carts: {} });
  return s;
}

/** A deploy restarts every server one by one: all in-memory state is lost, the shared store is untouched. */
export function deployAll(prev: SessionState): SessionState {
  const s: SessionState = structuredClone(prev);
  for (const server of s.servers) server.carts = {};
  return s;
}

/** Chance that n requests in a row all land on the same server with plain round robin over k servers, random start. */
export function sameServerChance(servers: number, requests: number): number {
  return requests <= 1 ? 1 : (1 / servers) ** (requests - 1);
}
