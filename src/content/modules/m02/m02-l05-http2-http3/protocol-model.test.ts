import { describe, expect, it } from 'vitest';
import { GAP_MS, H1_CONNECTIONS, handshakeRtts, loadPage, lossPattern, type LoadInput } from './protocol-model';

const base: LoadInput = { files: 60, packetsPerFile: 2, lossPct: 0, rttMs: 70, newConnection: true, seed: 5 };

describe('handshakes', () => {
  it('TCP + TLS 1.3 takes 2 round trips, QUIC 1, a reused connection 0', () => {
    expect(handshakeRtts('h1', true)).toBe(2);
    expect(handshakeRtts('h2', true)).toBe(2);
    expect(handshakeRtts('h3', true)).toBe(1);
    expect(handshakeRtts('h2', false)).toBe(0);
  });
});

describe('loadPage without loss', () => {
  it('HTTP/1.1 needs one round trip per file on each of 6 connections', () => {
    const r = loadPage('h1', base);
    // 60 files / 6 connections = 10 files in a row, each 70 ms + one packet gap, after a 140 ms handshake
    expect(r.totalMs).toBeCloseTo(140 + 10 * (70 + GAP_MS), 6);
    expect(H1_CONNECTIONS).toBe(6);
  });

  it('HTTP/2 sends everything at once: handshake + one round trip + the packets', () => {
    const r = loadPage('h2', base);
    expect(r.totalMs).toBeCloseTo(140 + 70 + (60 * 2 - 1) * GAP_MS, 6);
  });

  it('HTTP/3 saves one handshake round trip on a new connection', () => {
    expect(loadPage('h2', base).totalMs - loadPage('h3', base).totalMs).toBeCloseTo(70, 6);
    const reused = { ...base, newConnection: false };
    expect(loadPage('h2', reused).totalMs).toBeCloseTo(loadPage('h3', reused).totalMs, 6);
  });
});

describe('loadPage with loss', () => {
  const lossy = { ...base, lossPct: 3, seed: 11 };

  it('uses the same losses for every version', () => {
    expect(lossPattern(60, 2, 3, 11)).toEqual(lossPattern(60, 2, 3, 11));
    expect(lossPattern(60, 2, 3, 11).flat().some(Boolean)).toBe(true);
  });

  it('in HTTP/2 a lost packet holds back other files; in HTTP/3 it does not', () => {
    const h2 = loadPage('h2', { ...lossy, newConnection: false });
    const h3 = loadPage('h3', { ...lossy, newConnection: false });
    expect(h2.blockedByOthers).toBeGreaterThan(0);
    expect(h3.blockedByOthers).toBe(0);
    h3.fileDone.forEach((t, f) => expect(t).toBeLessThanOrEqual(h2.fileDone[f] ?? Infinity));
  });

  it('a file with its own loss finishes 1.5 RTT late in HTTP/3', () => {
    const h3 = loadPage('h3', { ...lossy, newConnection: false });
    const clean = loadPage('h3', { ...lossy, newConnection: false, lossPct: 0 });
    const f = h3.ownLoss.indexOf(true);
    expect(f).toBeGreaterThanOrEqual(0);
    expect(h3.fileDone[f]).toBeGreaterThanOrEqual((clean.fileDone[f] ?? 0) + 1.5 * 70 - 1);
  });
});
