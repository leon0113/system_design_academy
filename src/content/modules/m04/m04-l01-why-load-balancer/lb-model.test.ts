import { describe, expect, it } from 'vitest';
import { DETECT_S, NOTICE_S, RESTART_S, dnsShares, failover } from './lb-model';

const base = { servers: 3, ttlSeconds: 300, bigResolver: false, utilization: 60 };

describe('failover', () => {
  it('one server: everyone fails until it is restarted', () => {
    const o = failover({ ...base, method: 'single' });
    expect(o.deadShare).toBe(1);
    expect(o.failSeconds).toBe(NOTICE_S + RESTART_S);
    expect(o.failedInWindow).toBeCloseTo(180 / 600);
  });
  it('DNS: a third of users fail for notice + TTL', () => {
    const o = failover({ ...base, method: 'dns' });
    expect(o.deadShare).toBeCloseTo(1 / 3);
    expect(o.failSeconds).toBe(420);
    expect(o.failedInWindow).toBeCloseTo((420 / 600) / 3);
  });
  it('DNS with a big resolver: 65% of users fail', () => {
    expect(failover({ ...base, method: 'dns', bigResolver: true }).deadShare).toBe(0.65);
  });
  it('load balancer: a third of users fail only for the detection time', () => {
    const o = failover({ ...base, method: 'lb' });
    expect(o.failSeconds).toBe(DETECT_S);
    expect(o.failedInWindow).toBeCloseTo(10 / 600 / 3);
  });
  it('survivors take the dead server share: 60% on 3 servers becomes 90% on 2', () => {
    expect(failover({ ...base, method: 'lb' }).survivorUtilization).toBe(90);
    expect(failover({ ...base, method: 'lb', servers: 2 }).survivorUtilization).toBe(120);
  });
  it('the chart has a point every 10 seconds', () => {
    expect(failover({ ...base, method: 'lb' }).points).toHaveLength(61);
  });
});

describe('dnsShares (same as code sample 2)', () => {
  const resolvers = [
    { name: 'ISP-A', users: 6000 },
    { name: 'ISP-B', users: 2500 },
    { name: 'ISP-C', users: 1000 },
    { name: 'office', users: 500 },
  ];
  it('rotates 65 / 25 / 10 percent between the three servers', () => {
    const w = dnsShares(resolvers, 3, 3);
    expect(w[0]).toEqual([0.65, 0.25, 0.1]);
    expect(w[1]).toEqual([0.1, 0.65, 0.25]);
    expect(w[2]).toEqual([0.25, 0.1, 0.65]);
  });
});
