/** Dev gallery demo model: requests per second against a fixed per-server capacity. */
export interface CapacityResult {
  capacity: number;
  served: number;
  waiting: number;
  utilization: number;
}

export function capacityModel(incoming: number, servers: number, perServer: number): CapacityResult {
  const capacity = servers * perServer;
  const served = Math.min(incoming, capacity);
  return { capacity, served, waiting: incoming - served, utilization: capacity === 0 ? 0 : served / capacity };
}
