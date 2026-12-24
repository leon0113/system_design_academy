import { interpolate } from 'remotion';
import type { Timeline, TimelineScene } from './timeline';

export function getScene(timeline: Timeline, id: string): TimelineScene {
  const scene = timeline.scenes.find((s) => s.id === id);
  if (!scene) throw new Error(`Scene "${id}" is not in narration.ts`);
  return scene;
}

/** 0 before the scene, 1 after it, linear in between. `delay` and `span` are fractions of the scene. */
export function sceneProgress(frame: number, scene: TimelineScene, delay = 0, span = 1): number {
  const start = scene.from + scene.durationInFrames * delay;
  const end = start + Math.max(1, scene.durationInFrames * span);
  return interpolate(frame, [start, end], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
}

export function isInScene(frame: number, scene: TimelineScene): boolean {
  return frame >= scene.from && frame < scene.from + scene.durationInFrames;
}

/** A point along a polyline, `t` from 0 (first point) to 1 (last point), by length. */
export function pointOnPath(points: readonly (readonly [number, number])[], t: number): [number, number] {
  if (points.length === 0) return [0, 0];
  if (points.length === 1 || t <= 0) return [points[0]![0], points[0]![1]];
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1]!;
    const [bx, by] = points[i]!;
    const length = Math.hypot(bx - ax, by - ay);
    lengths.push(length);
    total += length;
  }
  let distance = Math.min(1, t) * total;
  for (let i = 0; i < lengths.length; i++) {
    const length = lengths[i]!;
    if (distance <= length || i === lengths.length - 1) {
      const [ax, ay] = points[i]!;
      const [bx, by] = points[i + 1]!;
      const f = length === 0 ? 1 : Math.min(1, distance / length);
      return [ax + (bx - ax) * f, ay + (by - ay) * f];
    }
    distance -= length;
  }
  const last = points[points.length - 1]!;
  return [last[0], last[1]];
}

export interface StreamOptions {
  /** First frame a dot may start. */
  start: number;
  /** No new dot starts at or after this frame; dots already moving finish. */
  end: number;
  /** Frames between two dots. */
  every: number;
  /** Frames one dot needs for the whole path. */
  travel: number;
}

/** Progress (0-1) of every dot of a request stream that is on screen at `frame`, with its index. */
export function streamDots(frame: number, { start, end, every, travel }: StreamOptions): { index: number; progress: number }[] {
  const dots: { index: number; progress: number }[] = [];
  if (every <= 0 || travel <= 0) return dots;
  const first = Math.max(0, Math.ceil((frame - travel - start) / every));
  for (let index = first; start + index * every <= frame; index++) {
    const born = start + index * every;
    if (born >= end) break;
    const progress = (frame - born) / travel;
    if (progress >= 0 && progress < 1) dots.push({ index, progress });
  }
  return dots;
}
