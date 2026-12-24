/**
 * Teaching model for vertical vs horizontal scaling. All numbers are assumptions chosen to show the
 * shape of the trade-off, not real cloud prices or benchmarks:
 * - price grows linearly with vCPU ($20 per vCPU per month), like most cloud machine families;
 * - throughput grows less than linearly with vCPU, because shared parts (locks, memory bus,
 *   single-threaded work) stop a bigger machine from using every extra core fully;
 * - there is a biggest machine, so vertical scaling has a ceiling.
 */

export interface MachineSize {
  id: string;
  label: string;
  vcpu: number;
  ramGb: number;
  /** Requests per second one machine of this size can serve (assumed). */
  capacityRps: number;
  monthlyUsd: number;
}

export const MACHINE_SIZES: readonly MachineSize[] = [
  { id: 's', label: 'Small', vcpu: 2, ramGb: 4, capacityRps: 500, monthlyUsd: 40 },
  { id: 'm', label: 'Medium', vcpu: 4, ramGb: 8, capacityRps: 980, monthlyUsd: 80 },
  { id: 'l', label: 'Large', vcpu: 8, ramGb: 16, capacityRps: 1900, monthlyUsd: 160 },
  { id: 'xl', label: 'XL', vcpu: 16, ramGb: 32, capacityRps: 3600, monthlyUsd: 320 },
  { id: '2xl', label: '2XL', vcpu: 32, ramGb: 64, capacityRps: 6500, monthlyUsd: 640 },
  { id: '3xl', label: '3XL', vcpu: 64, ramGb: 128, capacityRps: 11000, monthlyUsd: 1280 },
];

/** The machine every horizontal server uses. */
export const SMALL_MACHINE: MachineSize = MACHINE_SIZES[0]!;
/** Load balancer cost per month (assumed). */
export const LOAD_BALANCER_USD = 20;
/** Keep each machine at or below this share of its capacity, so a spike or a failure has room. */
export const TARGET_UTILIZATION = 0.7;

export type Strategy = 'vertical' | 'horizontal';
export type ScalingStatus = 'ok' | 'busy' | 'overloaded' | 'down';

export interface ScalingInput {
  strategy: Strategy;
  incomingRps: number;
  /** Index into MACHINE_SIZES (vertical only). */
  sizeIndex: number;
  /** Number of small servers (horizontal only). */
  servers: number;
  /** One machine has failed. */
  oneFailed: boolean;
}

export interface ScalingResult {
  totalMachines: number;
  aliveMachines: number;
  capacityRps: number;
  servedRps: number;
  waitingRps: number;
  /** Incoming divided by capacity of the machines still alive. Above 1 means overloaded. */
  utilization: number;
  monthlyUsd: number;
  status: ScalingStatus;
}

export function statusFor(utilization: number, capacityRps: number): ScalingStatus {
  if (capacityRps === 0) return 'down';
  if (utilization > 1) return 'overloaded';
  if (utilization > TARGET_UTILIZATION) return 'busy';
  return 'ok';
}

export function simulateScaling(input: ScalingInput): ScalingResult {
  const incoming = Math.max(0, input.incomingRps);
  const vertical = input.strategy === 'vertical';
  const machine = vertical ? MACHINE_SIZES[clampIndex(input.sizeIndex)]! : SMALL_MACHINE;
  const totalMachines = vertical ? 1 : Math.max(1, Math.floor(input.servers));
  const aliveMachines = Math.max(0, totalMachines - (input.oneFailed ? 1 : 0));
  const capacityRps = aliveMachines * machine.capacityRps;
  const servedRps = Math.min(incoming, capacityRps);
  const utilization = capacityRps === 0 ? (incoming > 0 ? Infinity : 0) : incoming / capacityRps;
  // A failed machine is still paid for until it is replaced.
  const monthlyUsd = vertical ? machine.monthlyUsd : totalMachines * machine.monthlyUsd + LOAD_BALANCER_USD;
  return {
    totalMachines,
    aliveMachines,
    capacityRps,
    servedRps,
    waitingRps: incoming - servedRps,
    utilization,
    monthlyUsd,
    status: statusFor(utilization, capacityRps),
  };
}

function clampIndex(index: number): number {
  return Math.min(MACHINE_SIZES.length - 1, Math.max(0, Math.floor(index)));
}

/** Smallest single machine that serves `rps` at or below the target utilization, or null if none can. */
export function smallestVerticalMachine(rps: number, target = TARGET_UTILIZATION): MachineSize | null {
  return MACHINE_SIZES.find((size) => size.capacityRps * target >= rps) ?? null;
}

/**
 * Small servers needed for `rps`: enough to stay at or below the target utilization, plus `spare`
 * extra servers so one can fail without overloading the rest (N+1 when spare is 1).
 */
export function horizontalServersNeeded(rps: number, perServerRps = SMALL_MACHINE.capacityRps, target = TARGET_UTILIZATION, spare = 1): number {
  const usable = perServerRps * target;
  return Math.max(1, Math.ceil(rps / usable)) + spare;
}

export function horizontalMonthlyUsd(servers: number): number {
  return servers * SMALL_MACHINE.monthlyUsd + LOAD_BALANCER_USD;
}

export interface CostPoint extends Record<string, number> {
  rps: number;
  horizontal: number;
}

/**
 * Monthly cost to serve each traffic level, both ways. `vertical` is absent where no single machine
 * is big enough, so the chart line stops at the ceiling.
 */
export function costCurve(maxRps = 12000, step = 500): CostPoint[] {
  const points: CostPoint[] = [];
  for (let rps = step; rps <= maxRps; rps += step) {
    const machine = smallestVerticalMachine(rps);
    const point: CostPoint = { rps, horizontal: horizontalMonthlyUsd(horizontalServersNeeded(rps)) };
    if (machine) point.vertical = machine.monthlyUsd;
    points.push(point);
  }
  return points;
}
