import { describe, expect, it } from 'vitest';
import { attemptTimes, formatDuration, hmacHex, pollingCost, simulateDelivery, verifyWebhook } from './webhook-model';

describe('attempt schedule (same as code sample 3)', () => {
  it('starts at 0, then 30 s, 1.5 min, 3.5 min', () => {
    expect(attemptTimes().slice(0, 4)).toEqual([0, 30, 90, 210]);
  });
  it('stays within 3 days and the last wait is the 6 h cap', () => {
    const t = attemptTimes();
    expect(t.at(-1)).toBeLessThanOrEqual(72 * 3600);
    expect((t.at(-1) ?? 0) - (t.at(-2) ?? 0)).toBe(6 * 3600);
    expect(t).toHaveLength(21);
  });
});

describe('delivery', () => {
  const base = { outageMinutes: 0, workSeconds: 2, respondFirst: false, dedupe: false };
  it('a fast handler is delivered on the first attempt', () => {
    expect(simulateDelivery(base)).toMatchObject({ processed: 1, deliveredAt: 0, missed: false });
  });
  it('a slow handler without dedupe runs the work on every retry', () => {
    const o = simulateDelivery({ ...base, workSeconds: 15 });
    expect(o.missed).toBe(true);
    expect(o.processed).toBe(attemptTimes().length);
  });
  it('a slow handler with dedupe runs once, and the next retry succeeds', () => {
    const o = simulateDelivery({ ...base, workSeconds: 15, dedupe: true });
    expect(o.processed).toBe(1);
    expect(o.deliveredAt).toBe(30);
  });
  it('respond-first answers in time even with slow work', () => {
    expect(simulateDelivery({ ...base, workSeconds: 15, respondFirst: true })).toMatchObject({ processed: 1, deliveredAt: 0 });
  });
  it('a 2 hour outage is recovered by the first retry after it', () => {
    const o = simulateDelivery({ ...base, outageMinutes: 120 });
    expect(o.deliveredAt).toBe(attemptTimes().find((t) => t >= 7200));
    expect(o.attempts.filter((a) => a.result === 'down').length).toBeGreaterThan(5);
  });
  it('an outage longer than the retry window misses the event', () => {
    expect(simulateDelivery({ ...base, outageMinutes: 73 * 60 }).missed).toBe(true);
  });
});

describe('signature', () => {
  it('matches the HMAC printed by code sample 1', async () => {
    const raw = '{\n  "id": "evt_1",\n  "type": "payment.succeeded",\n  "data": { "orderId": 9001, "amount": 2499 }\n}';
    expect((await hmacHex('whsec_test_5f2a9c', `1767000000.${raw}`)).slice(0, 14)).toBe('146805fac6505e');
  });
  it('rejects a changed body, an old timestamp and a wrong secret', async () => {
    const sig = await hmacHex('s1', '100.body');
    expect(await verifyWebhook('body', 100, sig, 's1', 102)).toBe('ok');
    expect(await verifyWebhook('b0dy', 100, sig, 's1', 102)).toBe('bad-signature');
    expect(await verifyWebhook('body', 100, sig, 's1', 100 + 3600)).toBe('too-old');
    expect(await verifyWebhook('body', 100, sig, 's2', 102)).toBe('bad-signature');
  });
});

describe('polling vs webhook (worked example)', () => {
  it('1,000 pending payments polled every 5 s', () => {
    expect(pollingCost(1000, 5, 60)).toEqual({ requestsPerSecond: 200, callsPerPayment: 12, wastedPerPayment: 11, avgExtraDelay: 2.5 });
  });
  it('formats durations', () => {
    expect(formatDuration(90)).toBe('1.5 min');
    expect(formatDuration(21600)).toBe('6 h');
  });
});
