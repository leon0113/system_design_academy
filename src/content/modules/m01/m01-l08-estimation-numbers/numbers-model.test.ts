import { describe, expect, it } from 'vitest';
import { OPERATIONS, formatNs, humanScale, minRoundTripMs, pageTime, transferNs, utf8Bytes } from './numbers-model';

describe('derived numbers', () => {
  it('1 KB over 1 Gbps takes 8 µs', () => {
    expect(transferNs(1000, 125_000_000)).toBeCloseTo(8000);
  });
  it('fiber round trip: 2,900 km ≥ 29 ms, 12,500 km ≥ 125 ms', () => {
    expect(minRoundTripMs(2900)).toBeCloseTo(29);
    expect(minRoundTripMs(12_500)).toBeCloseTo(125);
  });
  it('operations are sorted fastest first', () => {
    const ns = OPERATIONS.map((o) => o.ns);
    expect([...ns].sort((a, b) => a - b)).toEqual(ns);
  });
});

describe('formatting', () => {
  it('human scale: RAM read 100 ns -> 1.7 minutes, HDD seek -> 3.9 months', () => {
    expect(humanScale(100)).toBe('1.7 মিনিট');
    expect(humanScale(10_000_000)).toBe('3.9 মাস');
  });
  it('formats real units', () => {
    expect(formatNs(8000)).toBe('8 µs');
    expect(formatNs(29_000_000)).toBe('29 ms');
  });
});

describe('pageTime', () => {
  it('50 sequential database queries cost 100 ms', () => {
    expect(pageTime({ redisGets: 0, dbQueries: 50, remoteCalls: 0, parallel: false }).totalMs).toBe(110);
  });
  it('two remote calls in sequence vs in parallel', () => {
    expect(pageTime({ redisGets: 2, dbQueries: 5, remoteCalls: 2, parallel: false }).totalMs).toBe(381);
    expect(pageTime({ redisGets: 2, dbQueries: 5, remoteCalls: 2, parallel: true }).totalMs).toBe(190);
  });
});

describe('utf8Bytes', () => {
  it('English 1 byte, Bangla 3 bytes per character', () => {
    expect(utf8Bytes('shirt')).toBe(5);
    expect(utf8Bytes('জামা')).toBe(12);
  });
});
