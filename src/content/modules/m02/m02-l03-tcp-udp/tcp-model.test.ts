import { describe, expect, it } from 'vitest';
import { INITIAL_WINDOW, RESEND_AFTER_RTT, SEND_GAP_MS, simulateTransfer, slowStart } from './tcp-model';

describe('simulateTransfer', () => {
  it('with no loss, TCP and UDP deliver everything at the same times', () => {
    const tcp = simulateTransfer({ protocol: 'tcp', packets: 20, lossPct: 0, rttMs: 80, seed: 1 });
    const udp = simulateTransfer({ protocol: 'udp', packets: 20, lossPct: 0, rttMs: 80, seed: 1 });
    expect(tcp.delivered).toBe(20);
    expect(udp.delivered).toBe(20);
    expect(tcp.resent).toBe(0);
    expect(tcp.totalMs).toBe(19 * SEND_GAP_MS + 40);
    expect(udp.totalMs).toBe(tcp.totalMs);
  });

  it('UDP loses packets for good, TCP resends and delivers them all', () => {
    const tcp = simulateTransfer({ protocol: 'tcp', packets: 20, lossPct: 20, rttMs: 80, seed: 7 });
    const udp = simulateTransfer({ protocol: 'udp', packets: 20, lossPct: 20, rttMs: 80, seed: 7 });
    expect(udp.missing.length).toBeGreaterThan(0);
    expect(udp.delivered + udp.missing.length).toBe(20);
    expect(tcp.delivered).toBe(20);
    expect(tcp.resent).toBeGreaterThanOrEqual(udp.missing.length);
    expect(tcp.totalMs).toBeGreaterThan(udp.totalMs);
  });

  it('TCP hands data to the app in order, so a lost packet holds back the ones after it', () => {
    const r = simulateTransfer({ protocol: 'tcp', packets: 20, lossPct: 20, rttMs: 80, seed: 7 });
    const times = r.packets.map((p) => p.deliveredAt ?? Infinity);
    for (let i = 1; i < times.length; i++) expect(times[i] ?? 0).toBeGreaterThanOrEqual(times[i - 1] ?? 0);
    const firstResent = r.packets.find((p) => p.attempts > 1);
    expect(firstResent).toBeDefined();
    // the resend happens 1.5 RTT later, then takes half an RTT to arrive
    expect(firstResent?.arrivedAt).toBe((firstResent?.sentAt ?? 0) + ((firstResent?.attempts ?? 1) - 1) * RESEND_AFTER_RTT * 80 + 40);
    expect(r.maxWaitMs).toBeGreaterThan(0);
  });

  it('is repeatable with the same seed', () => {
    const a = simulateTransfer({ protocol: 'tcp', packets: 20, lossPct: 10, rttMs: 50, seed: 42 });
    const b = simulateTransfer({ protocol: 'tcp', packets: 20, lossPct: 10, rttMs: 50, seed: 42 });
    expect(a).toEqual(b);
  });
});

describe('slowStart', () => {
  it('matches the lesson: 200 KB over a new connection takes 1 + 4 round trips', () => {
    const r = slowStart(200_000, 70, false);
    expect(r.packets).toBe(137);
    expect(r.rounds.map((x) => x.windowPackets)).toEqual([10, 20, 40, 80]);
    expect(r.rounds.map((x) => x.sentPackets)).toEqual([10, 20, 40, 67]);
    expect(r.totalRtts).toBe(5);
    expect(r.totalMs).toBe(350);
  });

  it('a small reply fits in the first window', () => {
    const r = slowStart(INITIAL_WINDOW * 1460, 70, false);
    expect(r.rounds.length).toBe(1);
    expect(r.totalRtts).toBe(2);
  });

  it('a warm reused connection skips the handshake and the small first windows', () => {
    const r = slowStart(200_000, 70, true);
    expect(r.handshakeRtts).toBe(0);
    expect(r.totalRtts).toBe(1);
    expect(r.totalMs).toBe(70);
  });
});
