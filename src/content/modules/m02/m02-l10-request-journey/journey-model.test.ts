import { describe, expect, it } from 'vitest';
import { journey, originShareMs, totalMs, type JourneyOptions } from './journey-model';

const first: JourneyOptions = { place: 'dhaka', cdn: true, protocol: 'h2', dns: 'full', repeatVisit: false };
const byId = (o: JourneyOptions) => Object.fromEntries(journey(o).map((p) => [p.id, p.durationMs]));

describe('journey', () => {
  it('Dhaka, first visit, CDN, HTTP/2: 130 + 20 + 75 + 10 + 110 = 345 ms', () => {
    expect(byId(first)).toEqual({ dns: 130, connect: 20, html: 75, assets: 10, api: 110 });
    expect(totalMs(journey(first))).toBe(345);
  });

  it('phases follow each other without gaps', () => {
    const phases = journey(first);
    for (let i = 1; i < phases.length; i++) {
      const prev = phases[i - 1];
      expect(phases[i]?.startMs).toBe((prev?.startMs ?? 0) + (prev?.durationMs ?? 0));
    }
  });

  it('London pays the long trip twice (HTML and API) even with a CDN', () => {
    expect(totalMs(journey({ ...first, place: 'london' }))).toBe(565);
  });

  it('without a CDN every round trip goes to Singapore', () => {
    expect(totalMs(journey({ ...first, cdn: false }))).toBe(475);
    expect(totalMs(journey({ ...first, cdn: false, place: 'london' }))).toBe(1025);
  });

  it('HTTP/3 saves one round trip on the connection', () => {
    expect(byId({ ...first, protocol: 'h3' }).connect).toBe(10);
  });

  it('a repeat visit skips the files and mostly the DNS lookup', () => {
    const repeat = { ...first, dns: 'resolver' as const, repeatVisit: true };
    expect(byId(repeat).assets).toBe(0);
    expect(totalMs(journey(repeat))).toBe(215);
  });

  it('with a CDN, the long part is two trips to the origin', () => {
    expect(originShareMs(first)).toBe(120);
  });
});
