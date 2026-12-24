/**
 * Model for moving the database to its own machine. It reuses the CPU costs of the one-server lesson
 * and adds the network round trip that every query pays once the database is on another machine.
 * Every number is an assumption chosen for teaching, not a benchmark.
 */

export const NODE_MAX_CPU_MS = 1000; // one Node.js process runs JavaScript on one core
export const APP_MS_PER_REQUEST = 2;
export const DB_MS_PER_QUERY = 0.2;
export const REPORT_DB_MS = 800; // heavy monthly report, CPU ms per second while it runs
export const REQUESTS_PER_USER_PER_SECOND = 0.1;
export const NETWORK_MS = { sameMachine: 0.05, privateNetwork: 0.5 } as const;

export type Layout = 'together' | 'separate';

export interface SeparateInput {
  layout: Layout;
  onlineUsers: number;
  queriesPerRequest: number;
  reportRunning: boolean;
  /** vCPU of the single machine (together) or of the app machine (separate). */
  appVcpu: number;
  /** vCPU of the database machine; ignored when together. */
  dbVcpu: number;
}

export interface SeparateResult {
  rps: number;
  /** Busy share of the app's limit: the Node core or the CPU it shares, whichever is fuller. */
  appUtil: number;
  /** Busy share of the CPU the database runs on. */
  dbUtil: number;
  /** Average response time in ms, or Infinity when something is overloaded. */
  responseMs: number;
  /** Part of the response time spent on network round trips to the database. */
  networkMs: number;
  /** Most online users before the first limit is reached. */
  maxUsers: number;
  /** Which limit is reached first. */
  bottleneck: 'node' | 'app-machine' | 'db-machine' | 'shared-machine';
  vcpuTotal: number;
}

/** Waiting grows as a resource fills up: time = service / (1 - utilization), Infinity at or above 100%. */
export function withQueue(serviceMs: number, util: number): number {
  return util >= 1 ? Number.POSITIVE_INFINITY : serviceMs / (1 - util);
}

export function simulateSeparate(i: SeparateInput): SeparateResult {
  const rps = i.onlineUsers * REQUESTS_PER_USER_PER_SECOND;
  const appMs = rps * APP_MS_PER_REQUEST;
  const dbMsPerRequest = i.queriesPerRequest * DB_MS_PER_QUERY;
  const dbMs = rps * dbMsPerRequest + (i.reportRunning ? REPORT_DB_MS : 0);
  const nodeShare = appMs / NODE_MAX_CPU_MS;
  const reportMs = i.reportRunning ? REPORT_DB_MS : 0;

  let appUtil: number;
  let dbUtil: number;
  let net: number;
  let maxRps: number;
  let bottleneck: SeparateResult['bottleneck'];

  if (i.layout === 'together') {
    const capacity = i.appVcpu * 1000;
    const machineShare = (appMs + dbMs) / capacity;
    appUtil = Math.max(nodeShare, machineShare);
    dbUtil = machineShare;
    net = NETWORK_MS.sameMachine;
    const nodeLimit = NODE_MAX_CPU_MS / APP_MS_PER_REQUEST;
    const machineLimit = (capacity - reportMs) / (APP_MS_PER_REQUEST + dbMsPerRequest);
    maxRps = Math.min(nodeLimit, machineLimit);
    bottleneck = nodeLimit <= machineLimit ? 'node' : 'shared-machine';
  } else {
    const appCapacity = i.appVcpu * 1000;
    const dbCapacity = i.dbVcpu * 1000;
    appUtil = Math.max(nodeShare, appMs / appCapacity);
    dbUtil = dbMs / dbCapacity;
    net = NETWORK_MS.privateNetwork;
    const nodeLimit = Math.min(NODE_MAX_CPU_MS, appCapacity) / APP_MS_PER_REQUEST;
    const dbLimit = dbMsPerRequest > 0 ? (dbCapacity - reportMs) / dbMsPerRequest : Number.POSITIVE_INFINITY;
    maxRps = Math.min(nodeLimit, dbLimit);
    bottleneck = nodeLimit <= dbLimit ? (appCapacity < NODE_MAX_CPU_MS ? 'app-machine' : 'node') : 'db-machine';
  }

  const networkMs = i.queriesPerRequest * net;
  const responseMs =
    withQueue(APP_MS_PER_REQUEST, appUtil) + i.queriesPerRequest * withQueue(DB_MS_PER_QUERY, dbUtil) + networkMs;

  return {
    rps,
    appUtil,
    dbUtil,
    responseMs,
    networkMs,
    maxUsers: Math.max(0, Math.floor(maxRps / REQUESTS_PER_USER_PER_SECOND)),
    bottleneck,
    vcpuTotal: i.layout === 'together' ? i.appVcpu : i.appVcpu + i.dbVcpu,
  };
}
