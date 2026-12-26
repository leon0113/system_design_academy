import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFade, VideoChip, VideoTitle } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { TimelineScene } from '@/components/video/timeline';
import type { LessonVideoCompositionProps } from '@/components/video/types';

/*
 * Video: replication lag anomalies (read-your-writes, monotonic reads, consistent prefix)
 * and their fixes. 1920x1080. Visuals stay between y=140 and y=800; captions sit below.
 */

type Tone = 'plain' | 'db' | 'replica' | 'ok' | 'error' | 'user' | 'warn';

const TONES: Record<Tone, { border: string; bg: string }> = {
  plain: { border: 'var(--border)', bg: 'var(--surface-2)' },
  db: { border: 'var(--c-database)', bg: 'var(--c-database-soft)' },
  replica: { border: 'var(--accent)', bg: 'var(--accent-soft)' },
  ok: { border: 'var(--ok)', bg: 'var(--ok-soft)' },
  error: { border: 'var(--error)', bg: 'var(--error-soft)' },
  user: { border: 'var(--muted)', bg: 'var(--surface)' },
  warn: { border: 'var(--warn)', bg: 'var(--warn-soft)' },
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t);

function Box({ x, y, w, h, tone = 'plain', children, opacity = 1, size = 34 }: { x: number; y: number; w: number; h: number; tone?: Tone; children: ReactNode; opacity?: number; size?: number }) {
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
        border: `5px solid ${t.border}`,
        background: t.bg,
        color: 'var(--text)',
        fontSize: size,
        fontWeight: 700,
        display: 'flex',
        flexDirection: 'column',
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

/** A small moving packet (a write or a read request). */
function Dot({ x, y, tone, label, opacity = 1 }: { x: number; y: number; tone: Tone; label: string; opacity?: number }) {
  const t = TONES[tone];
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 70,
        top: y - 28,
        width: 140,
        height: 56,
        borderRadius: 28,
        border: `4px solid ${t.border}`,
        background: t.bg,
        color: 'var(--text)',
        fontSize: 26,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
      }}
    >
      {label}
    </div>
  );
}

/** The cluster: user on the left, leader in the middle, two replicas on the right. */
function Cluster({ r1, r2, leader = 'review ✓' }: { r1: string; r2: string; leader?: string }) {
  return (
    <>
      <Box x={120} y={380} w={260} h={140} tone="user">
        User
      </Box>
      <Box x={760} y={220} w={400} h={150} tone="db">
        <div>Leader</div>
        <div style={{ fontSize: 28, fontWeight: 600 }}>{leader}</div>
      </Box>
      <Box x={1420} y={260} w={400} h={150} tone="replica">
        <div>Replica 1 (lag কম)</div>
        <div style={{ fontSize: 28, fontWeight: 600 }}>{r1}</div>
      </Box>
      <Box x={1420} y={520} w={400} h={150} tone="replica">
        <div>Replica 2 (lag বেশি)</div>
        <div style={{ fontSize: 28, fontWeight: 600 }}>{r2}</div>
      </Box>
    </>
  );
}

function Intro({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const w = clamp((p - 0.1) / 0.3);
  const c1 = clamp((p - 0.4) / 0.15);
  const c2 = clamp((p - 0.6) / 0.3);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>লেখা leader-এ, পড়া replica থেকে</VideoTitle>
      <Cluster leader={w >= 1 ? 'review ✓' : '…'} r1={c1 >= 1 ? 'review ✓' : 'এখনো নেই'} r2={c2 >= 1 ? 'review ✓' : 'এখনো নেই'} />
      <Dot x={lerp(380, 760, w)} y={450 - 120 * w} tone="ok" label="লেখা" opacity={w < 1 ? 1 : 0} />
      <Dot x={lerp(1160, 1420, c1)} y={lerp(295, 335, c1)} tone="db" label="copy" opacity={c1 > 0 && c1 < 1 ? 1 : 0} />
      <Dot x={lerp(1160, 1420, c2)} y={lerp(295, 595, c2)} tone="db" label="copy" opacity={c2 > 0 && c2 < 1 ? 1 : 0} />
      <VideoChip x={960} y={740} tone="warn" opacity={clamp((p - 0.55) / 0.15)}>
        এই দেরিটাই replication lag
      </VideoChip>
    </SceneFade>
  );
}

function Own({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const read = clamp((p - 0.3) / 0.25);
  const bad = clamp((p - 0.6) / 0.12);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>নিজের লেখা নিজেই দেখতে পায় না</VideoTitle>
      <Cluster r1="review ✓" r2="এখনো নেই" />
      <VideoChip x={250} y={300} tone="ok" opacity={clamp(p / 0.15)}>
        &quot;Review saved&quot;
      </VideoChip>
      <Dot x={lerp(380, 1420, read)} y={lerp(450, 595, read)} tone="user" label="read" opacity={read > 0 && read < 1 ? 1 : 0} />
      <Box x={120} y={560} w={260} h={110} tone="error" opacity={bad} size={28}>
        My review: নেই!
      </Box>
      <VideoChip x={960} y={740} tone="error" opacity={bad}>
        Read-your-writes ভাঙল
      </VideoChip>
    </SceneFade>
  );
}

function Backward({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const first = clamp((p - 0.1) / 0.2);
  const saw = clamp((p - 0.3) / 0.1);
  const second = clamp((p - 0.45) / 0.2);
  const lost = clamp((p - 0.65) / 0.1);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Reload করতেই সময় পিছিয়ে গেল</VideoTitle>
      <Cluster r1="comment 5টা" r2="comment 3টা" leader="comment 5টা" />
      <Dot x={lerp(380, 1420, first)} y={lerp(450, 335, first)} tone="user" label="read 1" opacity={first > 0 && first < 1 ? 1 : 0} />
      <Box x={120} y={570} w={260} h={90} tone="ok" opacity={saw * (1 - lost)} size={30}>
        5টা comment
      </Box>
      <Dot x={lerp(380, 1420, second)} y={lerp(450, 595, second)} tone="user" label="read 2" opacity={second > 0 && second < 1 ? 1 : 0} />
      <Box x={120} y={570} w={260} h={90} tone="error" opacity={lost} size={30}>
        3টা comment
      </Box>
      <VideoChip x={960} y={740} tone="error" opacity={lost}>
        Monotonic reads ভাঙল
      </VideoChip>
    </SceneFade>
  );
}

function Prefix({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const a = clamp((p - 0.2) / 0.2);
  const q = clamp((p - 0.7) / 0.2);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>উত্তর এল প্রশ্নের আগে</VideoTitle>
      <Box x={160} y={220} w={620} h={130} tone="replica" size={30}>
        <div>Partition 1 (lag বেশি)</div>
        <div style={{ fontWeight: 600 }}>প্রশ্ন: charger কি 65W?</div>
      </Box>
      <Box x={160} y={430} w={620} h={130} tone="replica" size={30}>
        <div>Partition 2 (lag কম)</div>
        <div style={{ fontWeight: 600 }}>উত্তর: হ্যাঁ, 65W</div>
      </Box>
      <Box x={1080} y={200} w={680} h={460} tone="user" size={30}>
        <div style={{ position: 'absolute', top: 24 }}>পাঠকের page</div>
      </Box>
      <Box x={1130} y={300} w={580} h={110} tone="warn" opacity={a} size={30}>
        উত্তর: হ্যাঁ, 65W
      </Box>
      <Box x={1130} y={440} w={580} h={110} tone="plain" opacity={q} size={30}>
        প্রশ্ন: charger কি 65W?
      </Box>
      <VideoChip x={960} y={740} tone="error" opacity={clamp((p - 0.4) / 0.15)}>
        Consistent prefix ভাঙল
      </VideoChip>
    </SceneFade>
  );
}

function Fix({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const fixes = [
    { title: 'নিজের data', line: 'leader থেকে, বা LSN মিলিয়ে' },
    { title: 'এক user, এক replica', line: 'hash(userId) দিয়ে বাঁধা' },
    { title: 'সম্পর্কিত লেখা', line: 'একই partition-এ' },
  ];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>তিনটা সমস্যা, তিনটা সমাধান</VideoTitle>
      {fixes.map((f, i) => {
        const a = clamp(((p - 0.05) / 0.6) * fixes.length - i);
        return (
          <div
            key={f.title}
            style={{ position: 'absolute', left: 160 + i * 540, top: 300, width: 500, padding: '32px 24px', borderRadius: 22, border: '5px solid var(--ok)', background: 'var(--ok-soft)', opacity: a, transform: `translateY(${(1 - a) * 30}px)`, boxSizing: 'border-box', textAlign: 'center' }}
          >
            <div style={{ fontSize: 44, fontWeight: 700, color: 'var(--text)' }}>{f.title}</div>
            <div style={{ fontSize: 32, marginTop: 14, color: 'var(--text)' }}>{f.line}</div>
          </div>
        );
      })}
    </SceneFade>
  );
}

function Recap({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const a = clamp((p - 0.05) / 0.3);
  const b = clamp((p - 0.4) / 0.3);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>মনে রাখো: replication lag</VideoTitle>
      <Box x={260} y={260} w={1400} h={150} tone="replica" opacity={a} size={40}>
        Async replica একদিন ঠিক হয় (eventual consistency), কিন্তু কবে, নিশ্চয়তা নেই
      </Box>
      <Box x={260} y={470} w={1400} h={150} tone="ok" opacity={b} size={40}>
        কোন read-এ পুরোনো data চলবে না, সেটা আগে ঠিক করো
      </Box>
    </SceneFade>
  );
}

export default function ReplicationLagVideo({ timeline }: LessonVideoCompositionProps) {
  return (
    <>
      <Intro scene={getScene(timeline, 'intro')} />
      <Own scene={getScene(timeline, 'own')} />
      <Backward scene={getScene(timeline, 'backward')} />
      <Prefix scene={getScene(timeline, 'prefix')} />
      <Fix scene={getScene(timeline, 'fix')} />
      <Recap scene={getScene(timeline, 'recap')} />
    </>
  );
}
