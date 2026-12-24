import { describe, expect, it } from 'vitest';
import { pointOnPath, streamDots } from './scene-time.ts';

describe('pointOnPath', () => {
  const path = [[0, 0], [100, 0], [100, 100]] as const;
  it('walks the polyline by length', () => {
    expect(pointOnPath(path, 0)).toEqual([0, 0]);
    expect(pointOnPath(path, 0.25)).toEqual([50, 0]);
    expect(pointOnPath(path, 0.75)).toEqual([100, 50]);
    expect(pointOnPath(path, 1)).toEqual([100, 100]);
    expect(pointOnPath(path, 2)).toEqual([100, 100]);
  });
});

describe('streamDots', () => {
  const opts = { start: 10, end: 40, every: 10, travel: 15 };
  it('shows dots that are moving at this frame', () => {
    expect(streamDots(5, opts)).toEqual([]);
    expect(streamDots(10, opts)).toEqual([{ index: 0, progress: 0 }]);
    expect(streamDots(22, opts).map((d) => d.index)).toEqual([0, 1]);
  });
  it('starts no dot at or after end, but lets moving dots finish', () => {
    expect(streamDots(44, opts)).toEqual([{ index: 2, progress: 14 / 15 }]); // born at 30; 40 is not started
    expect(streamDots(60, opts)).toEqual([]);
  });
});
