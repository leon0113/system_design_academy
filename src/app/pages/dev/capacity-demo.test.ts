import { describe, expect, it } from 'vitest';
import { capacityModel } from './capacity-demo.ts';

describe('capacityModel', () => {
  it('serves up to capacity and leaves the rest waiting', () => {
    // 1 server x 500 req/s, 2,000 incoming: 500 served, 1,500 waiting.
    expect(capacityModel(2000, 1, 500)).toEqual({ capacity: 500, served: 500, waiting: 1500, utilization: 1 });
    // 4 servers: capacity 2,000, all served.
    expect(capacityModel(2000, 4, 500)).toEqual({ capacity: 2000, served: 2000, waiting: 0, utilization: 1 });
    expect(capacityModel(1000, 4, 500).utilization).toBe(0.5);
  });
});
