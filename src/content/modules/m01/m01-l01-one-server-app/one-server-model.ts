/**
 * Model for "everything on one server": the Node.js app and the database share one machine's CPU.
 * Every number here is an assumption chosen for teaching, not a benchmark.
 */

/** The machine: 2 vCPU, so 2,000 ms of CPU time per second in total. */
export const MACHINE = { vcpu: 2, ramGb: 4, diskGb: 50 } as const;
export const CPU_MS_PER_SECOND = MACHINE.vcpu * 1000;
/** One Node.js process runs JavaScript on one thread, so it can use at most one core. */
export const NODE_MAX_CPU_MS = 1000;

/** Assumed CPU cost of one API request. */
export const APP_MS_PER_REQUEST = 2;
export const DB_MS_PER_REQUEST = 1;
/** A heavy monthly sales report keeps the database busy for this much CPU every second while it runs. */
export const REPORT_DB_MS = 800;
/** While browsing, one online user sends one request every 10 seconds on average. */
export const REQUESTS_PER_USER_PER_SECOND = 0.1;
/** Busier than this, a sudden burst has nowhere to go. */
export const SAFE_UTILIZATION = 0.7;

export type ServerStatus = 'ok' | 'busy' | 'overloaded' | 'down';
export type Limit = 'node' | 'machine';

export interface OneServerInput {
  onlineUsers: number;
  reportRunning: boolean;
  serverDown: boolean;
}

export interface OneServerResult {
  rps: number;
  /** CPU time each part asks for, in ms per second. */
  appMs: number;
  dbMs: number;
  reportMs: number;
  /** Share of the limiting resource in use: the Node core or the whole machine, whichever is fuller. */
  utilization: number;
  /** Which limit is fuller. */
  limit: Limit;
  status: ServerStatus;
  /** Online users this setup can take before the limit is reached. */
  maxUsers: number;
}

export function statusFor(utilization: number): Exclude<ServerStatus, 'down'> {
  if (utilization > 1) return 'overloaded';
  if (utilization > SAFE_UTILIZATION) return 'busy';
  return 'ok';
}

/** Highest number of online users before the Node core or the machine CPU runs out. */
export function maxOnlineUsers(reportRunning: boolean): number {
  const reportMs = reportRunning ? REPORT_DB_MS : 0;
  const nodeLimitRps = NODE_MAX_CPU_MS / APP_MS_PER_REQUEST;
  const machineLimitRps = (CPU_MS_PER_SECOND - reportMs) / (APP_MS_PER_REQUEST + DB_MS_PER_REQUEST);
  return Math.floor(Math.min(nodeLimitRps, machineLimitRps) / REQUESTS_PER_USER_PER_SECOND);
}

export function simulateOneServer({ onlineUsers, reportRunning, serverDown }: OneServerInput): OneServerResult {
  const rps = onlineUsers * REQUESTS_PER_USER_PER_SECOND;
  const appMs = rps * APP_MS_PER_REQUEST;
  const reportMs = reportRunning ? REPORT_DB_MS : 0;
  const dbMs = rps * DB_MS_PER_REQUEST;
  const nodeShare = appMs / NODE_MAX_CPU_MS;
  const machineShare = (appMs + dbMs + reportMs) / CPU_MS_PER_SECOND;
  const limit: Limit = nodeShare >= machineShare ? 'node' : 'machine';
  const utilization = Math.max(nodeShare, machineShare);
  return {
    rps,
    appMs,
    dbMs,
    reportMs,
    utilization,
    limit,
    status: serverDown ? 'down' : statusFor(utilization),
    maxUsers: maxOnlineUsers(reportRunning),
  };
}
