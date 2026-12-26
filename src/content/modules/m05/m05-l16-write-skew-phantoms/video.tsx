import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFade, VideoChip, VideoTitle } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { TimelineScene } from '@/components/video/timeline';
import type { LessonVideoCompositionProps } from '@/components/video/types';

/*
 * Video: write skew with a phantom, on the delivery-slot example. 1920x1080.
 * Visuals stay between y=140 and y=800; captions sit below.
 */

type Tone = 'plain' | 'a' | 'b' | 'ok' | 'error' | 'ghost' | 'db';

const TONES: Record<Tone, { border: string; bg: string }> = {
  plain: { border: 'var(--border)', bg: 'var(--surface-2)' },
  a: { border: 'var(--accent)', bg: 'var(--accent-soft)' },
  b: { border: 'var(--warn)', bg: 'var(--warn-soft)' },
  ok: { border: 'var(--ok)', bg: 'var(--ok-soft)' },
  error: { border: 'var(--error)', bg: 'var(--error-soft)' },
  ghost: { border: 'var(--muted)', bg: 'var(--surface)' },
  db: { border: 'var(--c-database)', bg: 'var(--c-database-soft)' },
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));

function Box({ x, y, w, h, tone = 'plain', children, opacity = 1, dashed = false, size = 34 }: { x: number; y: number; w: number; h: number; tone?: Tone; children: ReactNode; opacity?: number; dashed?: boolean; size?: number }) {
  const t = TONES[tone];
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        opacity,
        borderRadius: 16,
        border: `5px ${dashed ? 'dashed' : 'solid'} ${t.border}`,
        background: t.bg,
        color: 'var(--text)',
        fontSize: size,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '0 12px',
        boxSizing: 'border-box',
      }}
    >
      {children}
    </div>
  );
}

/** The slot panel with its order rows. */
function SlotPanel({ x, y, orders }: { x: number; y: number; orders: { label: string; tone: Tone; opacity?: number; dashed?: boolean }[] }) {
  return (
    <>
      <Box x={x} y={y} w={560} h={90} tone="db" size={36}>
        Slot: শুক্র 18:00 · সর্বোচ্চ 3
      </Box>
      {orders.map((o, i) => (
        <Box key={i} x={x + 40} y={y + 120 + i * 100} w={480} h={80} tone={o.tone} opacity={o.opacity ?? 1} dashed={o.dashed}>
          {o.label}
        </Box>
      ))}
    </>
  );
}

function Intro({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const people = clamp((p - 0.45) / 0.2);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>নিয়ম: একটা delivery slot-এ সর্বোচ্চ 3টা order</VideoTitle>
      <SlotPanel
        x={680}
        y={190}
        orders={[
          { label: 'order #1', tone: 'plain', opacity: clamp(p / 0.15) },
          { label: 'order #2', tone: 'plain', opacity: clamp((p - 0.1) / 0.15) },
        ]}
      />
      <Box x={140} y={330} w={380} h={120} tone="a" opacity={people}>
        Customer A: checkout
      </Box>
      <Box x={1400} y={330} w={380} h={120} tone="b" opacity={people}>
        Customer B: checkout
      </Box>
      <VideoChip x={960} y={690} tone="warn" opacity={clamp((p - 0.7) / 0.15)}>
        একই মুহূর্তে দুজন
      </VideoChip>
    </SceneFade>
  );
}

function Read({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const a = clamp((p - 0.05) / 0.2);
  const b = clamp((p - 0.2) / 0.2);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>দুজনেই আগে গোনে: COUNT(*) = 2</VideoTitle>
      <SlotPanel x={680} y={190} orders={[{ label: 'order #1', tone: 'plain' }, { label: 'order #2', tone: 'plain' }]} />
      <Box x={140} y={300} w={420} h={200} tone="a" size={32}>
        A: SELECT COUNT(*) → 2
        <br />2 &lt; 3, জায়গা আছে
      </Box>
      <Box x={1360} y={300} w={420} h={200} tone="b" size={32}>
        B: SELECT COUNT(*) → 2
        <br />2 &lt; 3, জায়গা আছে
      </Box>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={680} y1={400} x2={680 - 120 * a} y2={400} stroke="var(--accent)" strokeWidth={7} strokeLinecap="round" opacity={a} />
        <line x1={1240} y1={400} x2={1240 + 120 * b} y2={400} stroke="var(--warn)" strokeWidth={7} strokeLinecap="round" opacity={b} />
      </svg>
      <VideoChip x={960} y={690} tone="neutral" opacity={clamp((p - 0.55) / 0.15)}>
        একই snapshot, কেউ কারো জন্য অপেক্ষা করে না
      </VideoChip>
    </SceneFade>
  );
}

function Write({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const a = clamp((p - 0.05) / 0.15);
  const b = clamp((p - 0.22) / 0.15);
  const commits = p > 0.42;
  const skew = clamp((p - 0.7) / 0.12);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>দুজনেই নিজের নতুন row লেখে, commit করে</VideoTitle>
      <SlotPanel
        x={680}
        y={170}
        orders={[
          { label: 'order #1', tone: 'plain' },
          { label: 'order #2', tone: 'plain' },
          { label: 'order #3 (A)', tone: 'a', opacity: a },
          { label: 'order #4 (B)', tone: skew > 0 ? 'error' : 'b', opacity: b },
        ]}
      />
      <Box x={140} y={330} w={400} h={110} tone="a" opacity={commits ? 1 : 0.4}>
        A: COMMIT ✓
      </Box>
      <Box x={1380} y={330} w={400} h={110} tone="b" opacity={commits ? 1 : 0.4}>
        B: COMMIT ✓
      </Box>
      <VideoChip x={960} y={700} tone="neutral" opacity={commits && skew === 0 ? 1 : 0}>
        আলাদা row: lock সংঘাত নেই, error নেই
      </VideoChip>
      <VideoChip x={960} y={700} tone="error" opacity={skew}>
        Slot-এ 4টা order, নিয়ম ভাঙল: write skew
      </VideoChip>
    </SceneFade>
  );
}

function Phantom({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const locks = clamp((p - 0.15) / 0.15);
  const ghost = clamp((p - 0.4) / 0.2);
  const msg = clamp((p - 0.72) / 0.12);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Phantom: খোঁজার ফল বদলে দেওয়া নতুন row</VideoTitle>
      <Box x={160} y={200} w={720} h={110} tone="b" size={30}>
        B-এর খোঁজা: WHERE slot = শুক্র 18:00
      </Box>
      <Box x={200} y={350} w={420} h={80} tone="plain">
        order #1 {locks > 0.5 ? '· lock' : ''}
      </Box>
      <Box x={200} y={450} w={420} h={80} tone="plain">
        order #2 {locks > 0.5 ? '· lock' : ''}
      </Box>
      <Box x={200 + (1 - ghost) * 900} y={550} w={420} h={80} tone="ghost" dashed opacity={ghost}>
        order #3 (A-এর নতুন)
      </Box>
      <Box x={1100} y={350} w={660} h={280} tone="error" opacity={msg} size={34}>
        খোঁজার সময় এই row ছিলই না,
        <br />
        তাই lock করার কিছু ছিল না
      </Box>
      <VideoChip x={960} y={720} tone="warn" opacity={locks * (1 - msg)}>
        থাকা row lock করা যায়
      </VideoChip>
    </SceneFade>
  );
}

function Fix({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const row = clamp((p - 0.08) / 0.15);
  const a = p > 0.45;
  const b = p > 0.65;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>সমাধান: সংঘাতকে একটা row-তে আনো</VideoTitle>
      <Box x={510} y={200} w={900} h={110} tone="db" opacity={row} size={36}>
        delivery_slots · শুক্র 18:00 · booked {a ? 3 : 2} / 3
      </Box>
      <Box x={110} y={400} w={820} h={150} tone="a" size={28} opacity={row}>
        UPDATE … SET booked = booked + 1
        <br />
        WHERE booked &lt; 3 {a ? '→ 1 row ✓' : ''}
      </Box>
      <Box x={990} y={400} w={820} h={150} tone={b ? 'ok' : 'b'} size={28} opacity={row}>
        একই UPDATE (B)
        <br />
        {b ? '→ 0 row: "slot full"' : 'অপেক্ষা…'}
      </Box>
      <VideoChip x={960} y={680} tone="ok" opacity={clamp((p - 0.75) / 0.12)}>
        3টাই order, নিয়ম টিকল
      </VideoChip>
    </SceneFade>
  );
}

function Recap({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const cards = [
    { title: 'সমস্যা', line: 'একই data পড়ে আলাদা row লেখা' },
    { title: 'Lock-এর row', line: 'slot বা রাতের row, তারপর atomic' },
    { title: 'Constraint', line: 'unique, exclusion' },
    { title: 'Serializable', line: 'database নিজেই abort করে' },
  ];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>মনে রাখো: write skew</VideoTitle>
      {cards.map((c, i) => {
        const a = clamp(((p - 0.05) / 0.5) * cards.length - i);
        return (
          <div
            key={c.title}
            style={{ position: 'absolute', left: 130 + i * 425, top: 290, width: 390, padding: '28px 24px', borderRadius: 22, border: `5px solid ${i === 0 ? 'var(--error)' : 'var(--ok)'}`, background: 'var(--surface)', opacity: a, transform: `translateY(${(1 - a) * 30}px)`, boxSizing: 'border-box' }}
          >
            <div style={{ fontSize: 42, fontWeight: 700, color: 'var(--text)' }}>{c.title}</div>
            <div style={{ fontSize: 32, marginTop: 12, color: 'var(--text)' }}>{c.line}</div>
          </div>
        );
      })}
    </SceneFade>
  );
}

export default function WriteSkewVideo({ timeline }: LessonVideoCompositionProps) {
  return (
    <>
      <Intro scene={getScene(timeline, 'intro')} />
      <Read scene={getScene(timeline, 'read')} />
      <Write scene={getScene(timeline, 'write')} />
      <Phantom scene={getScene(timeline, 'phantom')} />
      <Fix scene={getScene(timeline, 'fix')} />
      <Recap scene={getScene(timeline, 'recap')} />
    </>
  );
}
