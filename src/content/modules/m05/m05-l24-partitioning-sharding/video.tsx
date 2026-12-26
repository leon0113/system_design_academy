import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFade, VideoChip, VideoTitle } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { TimelineScene } from '@/components/video/timeline';
import type { LessonVideoCompositionProps } from '@/components/video/types';

/*
 * Video: partitioning (sharding). One overloaded database, range partitioning and its hot spot,
 * hash partitioning and scattered range queries, a hot key, partitions combined with replication.
 * 1920x1080. Visuals stay between y=140 and y=800; captions sit below.
 */

type Tone = 'plain' | 'db' | 'ok' | 'error' | 'warn' | 'leader' | 'follower';

const TONES: Record<Tone, { border: string; bg: string }> = {
  plain: { border: 'var(--border)', bg: 'var(--surface-2)' },
  db: { border: 'var(--c-database)', bg: 'var(--c-database-soft)' },
  ok: { border: 'var(--ok)', bg: 'var(--ok-soft)' },
  error: { border: 'var(--error)', bg: 'var(--error-soft)' },
  warn: { border: 'var(--warn)', bg: 'var(--warn-soft)' },
  leader: { border: 'var(--c-database)', bg: 'var(--c-database-soft)' },
  follower: { border: 'var(--accent)', bg: 'var(--accent-soft)' },
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t);

function Box({ x, y, w, h, tone = 'plain', children, opacity = 1, size = 32 }: { x: number; y: number; w: number; h: number; tone?: Tone; children: ReactNode; opacity?: number; size?: number }) {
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
        padding: '0 10px',
        boxSizing: 'border-box',
      }}
    >
      {children}
    </div>
  );
}

/** A small order packet. */
function Dot({ x, y, tone, label, opacity = 1 }: { x: number; y: number; tone: Tone; label: string; opacity?: number }) {
  const t = TONES[tone];
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 55,
        top: y - 24,
        width: 110,
        height: 48,
        borderRadius: 24,
        border: `4px solid ${t.border}`,
        background: t.bg,
        color: 'var(--text)',
        fontSize: 24,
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

/** A vertical load bar under a shard. */
function Bar({ x, y, value, max, tone }: { x: number; y: number; value: number; max: number; tone: Tone }) {
  const h = 180 * clamp(value / max);
  return (
    <div style={{ position: 'absolute', left: x, top: y + 180 - h, width: 80, height: h, borderRadius: 8, background: TONES[tone].border, opacity: 0.85 }} />
  );
}

const SHARD_X = [300, 680, 1060, 1440];
const SHARD_Y = 250;
const SHARD_W = 260;

function Shards({ labels, tones }: { labels: string[]; tones: Tone[] }) {
  return (
    <>
      {SHARD_X.map((x, i) => (
        <Box key={i} x={x} y={SHARD_Y} w={SHARD_W} h={130} tone={tones[i] ?? 'db'} size={30}>
          <div>Shard {i + 1}</div>
          <div style={{ fontSize: 24, fontWeight: 600 }}>{labels[i]}</div>
        </Box>
      ))}
    </>
  );
}

/** Orders flowing from the top into the given shard indexes, staggered. */
function Flow({ p, targets, tone, label }: { p: number; targets: number[]; tone: Tone; label: string }) {
  return (
    <>
      {targets.map((s, k) => {
        const t = clamp((p - k * 0.06) / 0.25);
        const x = (SHARD_X[s] ?? 0) + SHARD_W / 2;
        return <Dot key={k} x={lerp(960, x, t)} y={lerp(170, SHARD_Y + 20, t)} tone={tone} label={label} opacity={t > 0 && t < 1 ? 1 : 0} />;
      })}
    </>
  );
}

function Intro({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const strain = clamp((p - 0.1) / 0.3);
  const split = clamp((p - 0.62) / 0.2);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>এক machine-এ আর ধরে না</VideoTitle>
      <Box x={760} y={260} w={400} h={200} tone={strain > 0.5 ? 'error' : 'db'} opacity={1 - split} size={34}>
        <div>Orders DB</div>
        <div style={{ fontSize: 26, fontWeight: 600 }}>2 TB · সব লেখা এখানে</div>
      </Box>
      <div style={{ opacity: split }}>
        <Shards labels={['¼ data', '¼ data', '¼ data', '¼ data']} tones={['db', 'db', 'db', 'db']} />
      </div>
      <VideoChip x={960} y={560} tone="error" opacity={strain * (1 - split)}>
        Replica পড়া ভাগ করে, লেখা না
      </VideoChip>
      <VideoChip x={960} y={560} tone="ok" opacity={split}>
        Partitioning: প্রতিটা machine-এ data-র একটা অংশ
      </VideoChip>
    </SceneFade>
  );
}

function Range({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const flow = clamp((p - 0.35) / 0.4);
  const done = flow >= 1;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Key range: তারিখ দিয়ে ভাগ</VideoTitle>
      <Shards labels={['1-8 তারিখ', '9-16 তারিখ', '17-24 তারিখ', '25-আজ']} tones={['db', 'db', 'db', done ? 'error' : 'db']} />
      <Flow p={flow} targets={[3, 3, 3, 3, 3, 3]} tone="warn" label="আজ" />
      {SHARD_X.map((x, i) => (
        <Bar key={i} x={x + 90} y={420} value={i === 3 ? 6000 * flow : 0} max={6000} tone={i === 3 ? 'error' : 'db'} />
      ))}
      <VideoChip x={540} y={700} tone="ok" opacity={clamp((p - 0.1) / 0.1)}>
        এক মাসের order: একটা shard-এ পরপর
      </VideoChip>
      <VideoChip x={1460} y={700} tone="error" opacity={done ? 1 : 0}>
        সব নতুন লেখা শেষ shard-এ: hot spot
      </VideoChip>
    </SceneFade>
  );
}

function Hash({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const flow = clamp((p - 0.1) / 0.4);
  const scan = clamp((p - 0.6) / 0.2);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Hash: পাশাপাশি key দূরে দূরে</VideoTitle>
      <Shards labels={['hash 0-¼', 'hash ¼-½', 'hash ½-¾', 'hash ¾-1']} tones={['ok', 'ok', 'ok', 'ok']} />
      <Flow p={flow} targets={[1, 2, 3, 3, 0, 1, 2, 0]} tone="ok" label="order" />
      {SHARD_X.map((x, i) => (
        <Bar key={i} x={x + 90} y={420} value={1500 * flow} max={6000} tone="ok" />
      ))}
      {SHARD_X.map((x, i) => (
        <Dot key={`q${i}`} x={lerp(960 + (i - 1.5) * 130, x + SHARD_W / 2, scan)} y={lerp(620, SHARD_Y + 110, scan)} tone="warn" label="query" opacity={scan > 0 && scan < 1 ? 1 : 0} />
      ))}
      <VideoChip x={960} y={700} tone="warn" opacity={scan}>
        লেখা সমান, কিন্তু "এই মাসের order" সব shard-এ যায়
      </VideoChip>
    </SceneFade>
  );
}

function Hot({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const flow = clamp((p - 0.15) / 0.45);
  const done = flow >= 1;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Hot key: একই key, একই shard</VideoTitle>
      <Shards labels={['', 'seller 42', '', '']} tones={['ok', done ? 'error' : 'ok', 'ok', 'ok']} />
      <Flow p={flow} targets={[1, 1, 1, 1, 1, 1, 1]} tone="error" label="42" />
      {SHARD_X.map((x, i) => (
        <Bar key={i} x={x + 90} y={420} value={(i === 1 ? 3300 : 900) * flow} max={3600} tone={i === 1 ? 'error' : 'ok'} />
      ))}
      <VideoChip x={960} y={700} tone="error" opacity={done ? 1 : 0}>
        hash(42) সবসময় একই: hash এক key-কে ভাগ করতে পারে না
      </VideoChip>
    </SceneFade>
  );
}

function Combined({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const a = clamp((p - 0.1) / 0.25);
  const b = clamp((p - 0.45) / 0.25);
  const nodes = [
    { x: 260, cells: [{ s: 'P1', leader: true }, { s: 'P2', leader: false }, { s: 'P3', leader: false }] },
    { x: 780, cells: [{ s: 'P2', leader: true }, { s: 'P3', leader: false }, { s: 'P1', leader: false }] },
    { x: 1300, cells: [{ s: 'P3', leader: true }, { s: 'P1', leader: false }, { s: 'P2', leader: false }] },
  ];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Partition + replication একসাথে</VideoTitle>
      {nodes.map((n, i) => (
        <div key={i}>
          <Box x={n.x} y={200} w={360} h={440} tone="plain" size={30}>
            <div style={{ position: 'absolute', top: 18 }}>Node {i + 1}</div>
          </Box>
          {n.cells.map((c, k) => (
            <Box key={k} x={n.x + 40} y={280 + k * 115} w={280} h={95} tone={c.leader ? 'leader' : 'follower'} size={26} opacity={c.leader ? a : b}>
              {c.s} {c.leader ? 'leader' : 'follower'}
            </Box>
          ))}
        </div>
      ))}
      <VideoChip x={960} y={720} tone="ok" opacity={b}>
        প্রতিটা node কিছু partition-এর leader, কিছুর follower
      </VideoChip>
    </SceneFade>
  );
}

function Recap({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const a = clamp((p - 0.05) / 0.25);
  const b = clamp((p - 0.35) / 0.25);
  const c = clamp((p - 0.6) / 0.25);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>মনে রাখো: shard key-ই আসল সিদ্ধান্ত</VideoTitle>
      <Box x={260} y={210} w={1400} h={130} tone="db" opacity={a} size={38}>
        Range: পরিসরের query দ্রুত, কিন্তু hot spot-এর ঝুঁকি
      </Box>
      <Box x={260} y={380} w={1400} h={130} tone="ok" opacity={b} size={38}>
        Hash: সমান ভাগ, কিন্তু পরিসরের query সব shard-এ
      </Box>
      <Box x={260} y={550} w={1400} h={130} tone="warn" opacity={c} size={38}>
        সব shard ঘোরা query ধীর আর দামি; hot key hash-এও থাকে
      </Box>
    </SceneFade>
  );
}

export default function PartitioningVideo({ timeline }: LessonVideoCompositionProps) {
  return (
    <>
      <Intro scene={getScene(timeline, 'intro')} />
      <Range scene={getScene(timeline, 'range')} />
      <Hash scene={getScene(timeline, 'hash')} />
      <Hot scene={getScene(timeline, 'hot')} />
      <Combined scene={getScene(timeline, 'combined')} />
      <Recap scene={getScene(timeline, 'recap')} />
    </>
  );
}
