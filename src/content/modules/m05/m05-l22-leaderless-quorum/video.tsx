import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFade, VideoChip, VideoTitle } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { TimelineScene } from '@/components/video/timeline';
import type { LessonVideoCompositionProps } from '@/components/video/types';

/*
 * Video: leaderless replication. Writes and reads go to all replicas; quorums w and r,
 * a node that misses a write, read repair, why w + r > n overlaps, sloppy quorum and hinted handoff.
 * 1920x1080. Visuals stay between y=140 and y=800; captions sit below.
 */

type Tone = 'plain' | 'db' | 'ok' | 'error' | 'user' | 'warn' | 'off';

const TONES: Record<Tone, { border: string; bg: string }> = {
  plain: { border: 'var(--border)', bg: 'var(--surface-2)' },
  db: { border: 'var(--c-database)', bg: 'var(--c-database-soft)' },
  ok: { border: 'var(--ok)', bg: 'var(--ok-soft)' },
  error: { border: 'var(--error)', bg: 'var(--error-soft)' },
  user: { border: 'var(--muted)', bg: 'var(--surface)' },
  warn: { border: 'var(--warn)', bg: 'var(--warn-soft)' },
  off: { border: 'var(--border)', bg: 'var(--surface)' },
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
        border: `5px ${tone === 'off' ? 'dashed' : 'solid'} ${t.border}`,
        background: t.bg,
        color: tone === 'off' ? 'var(--muted)' : 'var(--text)',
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

function Dot({ x, y, tone, label, opacity = 1 }: { x: number; y: number; tone: Tone; label: string; opacity?: number }) {
  const t = TONES[tone];
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 60,
        top: y - 26,
        width: 120,
        height: 52,
        borderRadius: 26,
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

const CLIENT = { x: 140, y: 380, w: 280, h: 140 };
const REPLICA_X = 1380;
const REPLICA_Y = [190, 400, 610];
const REPLICA_W = 420;
const REPLICA_H = 140;
const midY = (i: number) => (REPLICA_Y[i] ?? 0) + REPLICA_H / 2;
const CLIENT_RIGHT = CLIENT.x + CLIENT.w;
const CLIENT_MID = CLIENT.y + CLIENT.h / 2;

function Replicas({ labels, tones }: { labels: string[]; tones: Tone[] }) {
  return (
    <>
      {REPLICA_Y.map((y, i) => (
        <Box key={i} x={REPLICA_X} y={y} w={REPLICA_W} h={REPLICA_H} tone={tones[i] ?? 'db'}>
          <div>Replica {i + 1}</div>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{labels[i]}</div>
        </Box>
      ))}
    </>
  );
}

function Client({ children }: { children?: ReactNode }) {
  return (
    <Box x={CLIENT.x} y={CLIENT.y} w={CLIENT.w} h={CLIENT.h} tone="user">
      <div>Client</div>
      {children && <div style={{ fontSize: 26, fontWeight: 600 }}>{children}</div>}
    </Box>
  );
}

/** A packet from the client to replica i (t: 0..1), or back when `back` is set. */
function Trip({ i, t, label, tone, back = false }: { i: number; t: number; label: string; tone: Tone; back?: boolean }) {
  const k = back ? 1 - t : t;
  return <Dot x={lerp(CLIENT_RIGHT + 60, REPLICA_X - 60, k)} y={lerp(CLIENT_MID, midY(i), k)} tone={tone} label={label} opacity={t > 0 && t < 1 ? 1 : 0} />;
}

function Intro({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const go = clamp((p - 0.25) / 0.25);
  const ack1 = clamp((p - 0.55) / 0.15);
  const ack2 = clamp((p - 0.62) / 0.15);
  const acks = (ack1 >= 1 ? 1 : 0) + (ack2 >= 1 ? 1 : 0);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>কোনো leader নেই: সব replica লেখা নেয়</VideoTitle>
      <Client>ack {acks} / 2</Client>
      <Replicas labels={go >= 1 ? ['v1', 'v1', 'v1'] : ['—', '—', '—']} tones={['db', 'db', 'db']} />
      {[0, 1, 2].map((i) => (
        <Trip key={i} i={i} t={go} label="v1" tone="ok" />
      ))}
      <Trip i={0} t={ack1} label="ack" tone="db" back />
      <Trip i={1} t={ack2} label="ack" tone="db" back />
      <VideoChip x={960} y={760} tone="ok" opacity={acks >= 2 ? 1 : 0}>
        w = 2: দুটো ack, লেখা সফল
      </VideoChip>
    </SceneFade>
  );
}

function Down({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const go = clamp((p - 0.15) / 0.25);
  const ok = clamp((p - 0.45) / 0.1);
  const back = clamp((p - 0.72) / 0.12);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>একটা replica বন্ধ, তবু লেখা সফল</VideoTitle>
      <Client>{ok >= 1 ? 'ack 2 / 2' : 'ack 0 / 2'}</Client>
      <Replicas
        labels={[go >= 1 ? 'v2' : 'v1', go >= 1 ? 'v2' : 'v1', back >= 1 ? 'v1 (পুরোনো)' : 'restart হচ্ছে']}
        tones={['db', 'db', back >= 1 ? 'warn' : 'off']}
      />
      <Trip i={0} t={go} label="v2" tone="ok" />
      <Trip i={1} t={go} label="v2" tone="ok" />
      <Dot x={lerp(CLIENT_RIGHT + 60, 1180, go)} y={lerp(CLIENT_MID, midY(2) - 40, go)} tone="error" label="v2 ✗" opacity={go > 0 && go < 1 ? 1 : 0} />
      <VideoChip x={760} y={250} tone="ok" opacity={ok}>
        Failover লাগেনি
      </VideoChip>
      <VideoChip x={960} y={790} tone="warn" opacity={back}>
        Replica 3 ফিরল পুরোনো v1 নিয়ে
      </VideoChip>
    </SceneFade>
  );
}

function Read({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const ask = clamp((p - 0.1) / 0.2);
  const r3 = clamp((p - 0.32) / 0.15);
  const r1 = clamp((p - 0.4) / 0.15);
  const win = clamp((p - 0.58) / 0.1);
  const repair = clamp((p - 0.7) / 0.18);
  const repaired = repair >= 1;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Read-ও সবার কাছে, তারপর read repair</VideoTitle>
      <Client>{win >= 1 ? 'পেল v2' : 'r = 2'}</Client>
      <Replicas labels={['v2', 'v2', repaired ? 'v2 (ঠিক হলো)' : 'v1']} tones={['db', 'db', repaired ? 'ok' : 'warn']} />
      {[0, 1, 2].map((i) => (
        <Trip key={i} i={i} t={ask} label="read" tone="user" />
      ))}
      <Trip i={2} t={r3} label="v1" tone="warn" back />
      <Trip i={0} t={r1} label="v2" tone="ok" back />
      <VideoChip x={760} y={250} tone="ok" opacity={win}>
        বড় version জেতে: v2
      </VideoChip>
      <Trip i={2} t={repair} label="v2" tone="ok" />
      <VideoChip x={960} y={790} tone="ok" opacity={repaired ? 1 : 0}>
        Read repair: পুরোনো copy ঠিক করা হলো
      </VideoChip>
    </SceneFade>
  );
}

function Overlap({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const wset = clamp((p - 0.1) / 0.15);
  const rset = clamp((p - 0.35) / 0.15);
  const both = clamp((p - 0.6) / 0.15);
  const xs = [360, 820, 1280];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>w + r &gt; n হলে দুই দল মিলবেই</VideoTitle>
      {/* write set: replicas 1 and 2 */}
      <div
        style={{
          position: 'absolute',
          left: 330,
          top: 250,
          width: 790,
          height: 260,
          borderRadius: 24,
          border: '6px solid var(--ok)',
          opacity: wset,
        }}
      />
      <div style={{ position: 'absolute', left: 340, top: 200, fontSize: 32, fontWeight: 700, color: 'var(--ok)', opacity: wset }}>লেখা গেছে (w = 2)</div>
      {/* read set: replicas 2 and 3 */}
      <div
        style={{
          position: 'absolute',
          left: 790,
          top: 290,
          width: 790,
          height: 260,
          borderRadius: 24,
          border: '6px dashed var(--accent)',
          opacity: rset,
        }}
      />
      <div style={{ position: 'absolute', left: 1240, top: 565, fontSize: 32, fontWeight: 700, color: 'var(--accent)', opacity: rset }}>পড়া হলো (r = 2)</div>
      {xs.map((x, i) => (
        <Box key={i} x={x} y={320} w={280} h={160} tone={i === 1 && both >= 1 ? 'ok' : 'db'}>
          <div>Replica {i + 1}</div>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{i < 2 ? 'v2' : 'v1'}</div>
        </Box>
      ))}
      <VideoChip x={960} y={700} tone="ok" opacity={both}>
        w + r = 4 &gt; n = 3: অন্তত একটা replica দুই দলেই, তার কাছে v2
      </VideoChip>
    </SceneFade>
  );
}

function Sloppy({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const cut = clamp((p - 0.05) / 0.12);
  const go = clamp((p - 0.25) / 0.2);
  const fixed = clamp((p - 0.62) / 0.1);
  const hand = clamp((p - 0.72) / 0.18);
  const home = [
    { x: 760, y: 190, name: 'A (নিজের)' },
    { x: 760, y: 400, name: 'B (নিজের)' },
    { x: 760, y: 610, name: 'C (নিজের)' },
  ];
  const cutOff = fixed < 1;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Sloppy quorum আর hinted handoff</VideoTitle>
      <Client />
      {home.map((h, i) => (
        <Box key={h.name} x={h.x} y={h.y} w={360} h={130} tone={i > 0 && cut >= 1 && cutOff ? 'off' : 'db'} size={30}>
          <div>{h.name}</div>
          <div style={{ fontSize: 26, fontWeight: 600 }}>{i === 0 && go >= 1 ? 'v2' : i === 1 && hand >= 1 ? 'v2 (ফেরত পেল)' : i > 0 && cutOff && cut >= 1 ? 'নাগালের বাইরে' : 'v1'}</div>
        </Box>
      ))}
      <Box x={1420} y={400} w={400} h={130} tone={go >= 1 && hand < 1 ? 'warn' : 'plain'} size={30}>
        <div>D (অন্য node)</div>
        <div style={{ fontSize: 24, fontWeight: 600 }}>{go >= 1 && hand < 1 ? 'v2 + নোট: B-এর জন্য' : '—'}</div>
      </Box>
      <Dot x={lerp(CLIENT_RIGHT + 60, 700, go)} y={lerp(CLIENT_MID, 255, go)} tone="ok" label="v2" opacity={go > 0 && go < 1 ? 1 : 0} />
      <Dot x={lerp(CLIENT_RIGHT + 60, 1360, go)} y={lerp(CLIENT_MID, 465, go)} tone="ok" label="v2" opacity={go > 0 && go < 1 ? 1 : 0} />
      <Dot x={lerp(1420, 1120, hand)} y={465} tone="warn" label="v2" opacity={hand > 0 && hand < 1 ? 1 : 0} />
      <VideoChip x={960} y={790} tone={hand >= 1 ? 'ok' : 'warn'} opacity={clamp((p - 0.3) / 0.1)}>
        {hand >= 1 ? 'Hinted handoff: B ফিরতেই D লেখাটা ফেরত দিল' : 'B আর C নাগালের বাইরে: D সাময়িকভাবে রাখল'}
      </VideoChip>
    </SceneFade>
  );
}

function Recap({ scene }: { scene: TimelineScene }) {
  const p = sceneProgress(useCurrentFrame(), scene);
  const a = clamp((p - 0.05) / 0.3);
  const b = clamp((p - 0.4) / 0.3);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>মনে রাখো: leaderless আর quorum</VideoTitle>
      <Box x={260} y={260} w={1400} h={150} tone="db" opacity={a} size={40}>
        Failover নেই: লেখা আর পড়া দুটোই কয়েকটা replica-তে যায়
      </Box>
      <Box x={260} y={470} w={1400} h={150} tone="ok" opacity={b} size={40}>
        w + r &gt; n হলে সাধারণত নতুন data মেলে, তবে পাকা নিশ্চয়তা না
      </Box>
    </SceneFade>
  );
}

export default function LeaderlessQuorumVideo({ timeline }: LessonVideoCompositionProps) {
  return (
    <>
      <Intro scene={getScene(timeline, 'intro')} />
      <Down scene={getScene(timeline, 'down')} />
      <Read scene={getScene(timeline, 'read')} />
      <Overlap scene={getScene(timeline, 'overlap')} />
      <Sloppy scene={getScene(timeline, 'sloppy')} />
      <Recap scene={getScene(timeline, 'recap')} />
    </>
  );
}
