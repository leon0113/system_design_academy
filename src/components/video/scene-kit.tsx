/**
 * Building blocks for lesson videos, drawn at 1920x1080. Same component colors and icons as diagrams.
 */
import type { CSSProperties, ReactNode } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COMPONENT_TYPES, STATE_STYLES, type ComponentState, type ComponentType } from '@/components/diagram/component-types';
import { Icon } from '@/components/ui/Icon';
import { isInScene, pointOnPath, streamDots, type StreamOptions } from './scene-time';
import type { TimelineScene } from './timeline';

interface VideoBoxProps {
  type: ComponentType;
  label: string;
  x: number;
  y: number;
  width?: number;
  state?: ComponentState;
  /** Extra line, e.g. "500 req/s". */
  detail?: string;
  opacity?: number;
  scale?: number;
}

/** A component box at video scale. */
export function VideoBox({ type, label, x, y, width = 300, state = 'normal', detail, opacity = 1, scale = 1 }: VideoBoxProps) {
  const style = COMPONENT_TYPES[type];
  const badge = STATE_STYLES[state];
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '18px 22px',
        borderRadius: 18,
        border: `5px solid ${state === 'down' || state === 'overloaded' ? 'var(--error)' : style.color}`,
        background: style.soft,
        color: 'var(--text)',
        boxShadow: badge ? `0 0 0 10px ${badge.soft}` : 'none',
      }}
    >
      <div style={{ color: style.color, display: 'flex' }}>
        <Icon name={style.icon} size={64} strokeWidth={1.6} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.2 }}>{label}</div>
        {detail && <div style={{ fontSize: 28, color: 'var(--muted)', lineHeight: 1.3 }}>{detail}</div>}
      </div>
      {badge && (
        <div style={{ position: 'absolute', top: -26, right: 16, background: badge.color, color: 'var(--surface)', fontSize: 26, fontWeight: 700, padding: '2px 14px', borderRadius: 10 }}>
          {badge.label}
        </div>
      )}
    </div>
  );
}

/** A request dot moving from (x1,y1) to (x2,y2) as progress goes 0 to 1. */
export function Packet({ x1, y1, x2, y2, progress, color = 'var(--accent)', size = 26 }: { x1: number; y1: number; x2: number; y2: number; progress: number; color?: string; size?: number }) {
  if (progress <= 0 || progress >= 1) return null;
  const x = x1 + (x2 - x1) * progress;
  const y = y1 + (y2 - y1) * progress;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, border: '4px solid var(--surface)' }} />;
}

export function VideoTitle({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', fontSize: 64, fontWeight: 700, color: 'var(--text)', ...style }}>{children}</div>;
}

/** Fades content in at the start of a scene and out at its end. */
export function SceneFade({ scene, children }: { scene: TimelineScene; children: ReactNode }) {
  const frame = useCurrentFrame();
  const fadeFrames = Math.min(12, scene.durationInFrames / 4);
  const opacity = interpolate(
    frame,
    [scene.from, scene.from + fadeFrames, scene.from + scene.durationInFrames - fadeFrames, scene.from + scene.durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  if (!isInScene(frame, scene)) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity }}>{children}</div>;
}

interface PacketStreamProps extends StreamOptions {
  /** Path the requests follow, as [x, y] points at video scale. */
  points: readonly (readonly [number, number])[];
  color?: string;
  size?: number;
}

/** A steady stream of requests along a path: one dot every `every` frames, each taking `travel` frames. */
export function PacketStream({ points, color = 'var(--accent)', size = 24, ...timing }: PacketStreamProps) {
  const frame = useCurrentFrame();
  return (
    <>
      {streamDots(frame, timing).map(({ index, progress }) => {
        const [x, y] = pointOnPath(points, progress);
        return (
          <div
            key={index}
            style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, border: '4px solid var(--surface)' }}
          />
        );
      })}
    </>
  );
}

/** Requests waiting in line: `count` dots in rows of `perRow`, growing leftwards from (x, y). */
export function WaitingLine({ x, y, count, perRow = 10, color = 'var(--error)', label }: { x: number; y: number; count: number; perRow?: number; color?: string; label?: string }) {
  const dots = Math.max(0, Math.round(count));
  return (
    <>
      {Array.from({ length: dots }, (_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x - (i % perRow) * 30 - 12,
            top: y + Math.floor(i / perRow) * 30 - 12,
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: color,
            opacity: 0.85,
          }}
        />
      ))}
      {label && dots > 0 && (
        <div style={{ position: 'absolute', left: x - perRow * 30, width: perRow * 30 + 12, top: y + Math.ceil(dots / perRow) * 30, textAlign: 'center', fontSize: 30, fontWeight: 700, color }}>{label}</div>
      )}
    </>
  );
}

/** Short on-screen text chip. */
export function VideoChip({ x, y, children, tone = 'neutral', opacity = 1 }: { x: number; y: number; children: ReactNode; tone?: 'neutral' | 'ok' | 'warn' | 'error'; opacity?: number }) {
  const colors = {
    neutral: ['var(--text)', 'var(--surface-2)'],
    ok: ['var(--ok)', 'var(--ok-soft)'],
    warn: ['var(--warn)', 'var(--warn-soft)'],
    error: ['var(--error)', 'var(--error-soft)'],
  }[tone];
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        opacity,
        padding: '10px 24px',
        borderRadius: 14,
        fontSize: 34,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        color: colors[0],
        background: colors[1],
      }}
    >
      {children}
    </div>
  );
}
