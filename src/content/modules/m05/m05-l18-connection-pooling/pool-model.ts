// Connection pool sizing: Little's law, an M/M/c (Erlang C) wait estimate,
// the total connection count across servers, and leak exhaustion time. Pure functions.

/** Probability that an arriving request has to wait, for c servers and offered load a = λ/μ (Erlang C). */
export function erlangC(c: number, a: number): number {
  if (c <= 0) return 1;
  if (a >= c) return 1;
  // Erlang B by the stable recurrence, then convert to Erlang C
  let b = 1;
  for (let k = 1; k <= c; k++) b = (a * b) / (k + a * b);
  const rho = a / c;
  return b / (1 - rho + rho * b);
}

export type PoolInput = {
  servers: number; // app server processes, each with its own pool
  poolSize: number; // max connections per pool
  rps: number; // total requests per second across all servers
  holdMs: number; // how long one request keeps a connection
  maxConnections: number; // database limit (PostgreSQL default 100)
  dbCores: number;
  leakPercent: number; // share of requests that never release their connection
};

export type PoolResult = {
  perServerRps: number;
  inUse: number; // average connections busy per server (Little's law)
  utilization: number; // inUse / poolSize
  overloaded: boolean; // arrivals faster than the pool can serve
  waitProbability: number;
  avgWaitMs: number; // mean queue wait (only when not overloaded)
  backlogAfter10s: number; // requests queued per server after 10 s of overload
  totalConnections: number; // when every pool is full
  refused: number; // connections over the database limit
  activeOnDb: number; // queries running on the database at once (all servers)
  dbBusy: boolean; // more active queries than about 2 per core
  secondsToExhaustion: number | null; // with a leak
};

export function poolModel(i: PoolInput): PoolResult {
  const servers = Math.max(1, Math.round(i.servers));
  const c = Math.max(1, Math.round(i.poolSize));
  const perServerRps = i.rps / servers;
  const holdS = i.holdMs / 1000;
  const inUse = perServerRps * holdS;
  const utilization = inUse / c;
  const overloaded = inUse >= c;
  const capacityRps = c / holdS;

  let waitProbability = 1;
  let avgWaitMs = Infinity;
  let backlogAfter10s = 0;
  if (!overloaded) {
    waitProbability = erlangC(c, inUse);
    avgWaitMs = (waitProbability / (capacityRps - perServerRps)) * 1000;
  } else {
    backlogAfter10s = Math.round((perServerRps - capacityRps) * 10);
  }

  const totalConnections = servers * c;
  const activeOnDb = Math.min(inUse, c) * servers;
  const leaksPerSecond = (perServerRps * i.leakPercent) / 100;

  return {
    perServerRps,
    inUse,
    utilization,
    overloaded,
    waitProbability,
    avgWaitMs,
    backlogAfter10s,
    totalConnections,
    refused: Math.max(0, totalConnections - i.maxConnections),
    activeOnDb,
    dbBusy: activeOnDb > i.dbCores * 2,
    secondsToExhaustion: leaksPerSecond > 0 ? c / leaksPerSecond : null,
  };
}

/** Time spent per request when a new connection is opened every time, vs borrowing from a pool. */
export function perRequestCost(connectMs: number, queryMs: number, requests: number) {
  return {
    noPoolMs: requests * (connectMs + queryMs),
    poolMs: connectMs + requests * queryMs, // connect once, reuse
  };
}
