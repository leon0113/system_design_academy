import { interpolate, useCurrentFrame } from 'remotion';
import { PacketStream, SceneFade, VideoBox, VideoChip, VideoTitle, WaitingLine } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { TimelineScene } from '@/components/video/timeline';
import type { LessonVideoCompositionProps } from '@/components/video/types';

/*
 * Video: vertical vs horizontal scaling, drawn at 1920x1080.
 * Visuals stay between y=140 and y=780; captions sit below.
 */

const ROW = 470;
const USER_X = 230;
const DB_X = 1690;

/** Frames of the scene from its start, for streams that run the whole scene. */
function whole(scene: TimelineScene, every: number, travel: number, endAt = 1) {
  return { start: scene.from, end: scene.from + Math.round(scene.durationInFrames * endAt) - travel, every, travel };
}

function OneServer({ scene }: { scene: TimelineScene }) {
  return (
    <SceneFade scene={scene}>
      <VideoTitle>একটা server, সাধারণ দিন</VideoTitle>
      <VideoBox type="user" label="Customer" x={USER_X} y={ROW} width={260} />
      <VideoBox type="server" label="App Server" x={960} y={ROW} width={360} detail="Capacity 500 req/s" state="active" />
      <VideoBox type="database" label="Database" x={DB_X} y={ROW} width={280} />
      <PacketStream points={[[380, ROW], [770, ROW]]} {...whole(scene, 14, 30)} />
      <PacketStream points={[[1150, ROW], [1540, ROW]]} {...whole(scene, 28, 30)} color="var(--c-database)" />
      <VideoChip x={960} y={650} tone="ok">আসছে 300 req/s · 60% ব্যস্ত</VideoChip>
    </SceneFade>
  );
}

function Spike({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const grow = sceneProgress(frame, scene, 0.1, 0.7);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Eid sale: 2,000 req/s</VideoTitle>
      <VideoBox type="user" label="Customer" x={USER_X} y={ROW} width={260} />
      <VideoBox type="server" label="App Server" x={960} y={ROW} width={360} detail="Capacity 500 req/s" state={grow > 0.15 ? 'overloaded' : 'busy'} />
      <VideoBox type="database" label="Database" x={DB_X} y={ROW} width={280} />
      <PacketStream points={[[380, ROW], [770, ROW]]} {...whole(scene, 4, 24)} color="var(--warn)" />
      <PacketStream points={[[1150, ROW], [1540, ROW]]} {...whole(scene, 14, 30)} color="var(--c-database)" />
      <WaitingLine x={740} y={570} count={40 * grow} perRow={10} label="লাইনে 1,500 req/s" />
      <VideoChip x={1400} y={650} tone="error" opacity={grow}>নিচ্ছে 500 · বাকি অপেক্ষায়</VideoChip>
    </SceneFade>
  );
}

function ScaleUp({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const grow = sceneProgress(frame, scene, 0.05, 0.35);
  const drain = sceneProgress(frame, scene, 0.35, 0.4);
  const big = grow > 0.5;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Vertical scaling: scale up</VideoTitle>
      <VideoBox type="user" label="Customer" x={USER_X} y={ROW} width={260} />
      <VideoBox
        type="server"
        label={big ? 'App Server XL' : 'App Server'}
        x={960}
        y={ROW}
        width={big ? 440 : 360}
        scale={interpolate(grow, [0, 1], [1, 1.15])}
        detail={big ? '16 vCPU · 3,600 req/s' : '2 vCPU · 500 req/s'}
        state={drain > 0.6 ? 'active' : 'overloaded'}
      />
      <VideoBox type="database" label="Database" x={DB_X} y={ROW} width={280} />
      <PacketStream points={[[380, ROW], [700, ROW]]} {...whole(scene, 4, 22)} />
      <PacketStream points={[[1200, ROW], [1540, ROW]]} {...whole(scene, 8, 26)} color="var(--c-database)" />
      <WaitingLine x={700} y={580} count={40 * (1 - drain)} perRow={10} />
      <VideoChip x={960} y={700} tone={drain > 0.6 ? 'ok' : 'warn'}>{drain > 0.6 ? 'সব 2,000 req/s উত্তর পাচ্ছে' : 'বেশি CPU, বেশি RAM'}</VideoChip>
    </SceneFade>
  );
}

const SIZES = [
  { label: 'S', vcpu: 2 },
  { label: 'M', vcpu: 4 },
  { label: 'L', vcpu: 8 },
  { label: 'XL', vcpu: 16 },
  { label: '2XL', vcpu: 32 },
  { label: '3XL', vcpu: 64 },
];

function ScaleUpLimits({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const bars = sceneProgress(frame, scene, 0.05, 0.4);
  const fail = sceneProgress(frame, scene, 0.55, 0.05) >= 1;
  const showSecond = sceneProgress(frame, scene, 0.5, 0.1);
  const baseY = 680;
  const barHeight = (vcpu: number) => 30 + vcpu * 6;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Scale up-এর দুটো সীমা</VideoTitle>
      {SIZES.map((size, i) => {
        const appear = Math.min(1, Math.max(0, bars * SIZES.length - i));
        const height = barHeight(size.vcpu);
        return (
          <div key={size.label} style={{ position: 'absolute', left: 170 + i * 115, top: baseY - height * appear, width: 90, height: height * appear, background: 'var(--c-server-soft)', border: '4px solid var(--c-server)', borderRadius: 10, opacity: appear }}>
            <div style={{ position: 'absolute', bottom: -50, width: '100%', textAlign: 'center', fontSize: 30, fontWeight: 700, color: 'var(--text)' }}>{size.label}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 150, top: baseY - barHeight(64) - 24, width: 720, borderTop: '6px dashed var(--error)', opacity: bars }} />
      <VideoChip x={510} y={205} tone="error" opacity={bars}>সীমা 1: সবচেয়ে বড় machine-এর পরে কিছু নেই</VideoChip>

      <VideoBox type="user" label="Customer" x={1080} y={ROW} width={260} opacity={showSecond} />
      <VideoBox type="server" label="App Server XL" x={1540} y={ROW} width={440} detail="একমাত্র machine" state={fail ? 'down' : 'active'} opacity={showSecond} />
      {!fail && showSecond > 0.5 && <PacketStream points={[[1220, ROW], [1320, ROW]]} {...whole(scene, 6, 14, 0.55)} />}
      <VideoChip x={1400} y={680} tone="error" opacity={fail ? 1 : 0}>সীমা 2: এটা বন্ধ = পুরো app বন্ধ</VideoChip>
    </SceneFade>
  );
}

const LB_X = 650;
const OUT_X = 1170;
const OUT_YS = [230, 350, 470, 590, 710];

function ScaleOutLayout({ scene, failed }: { scene: TimelineScene; failed: boolean }) {
  const frame = useCurrentFrame();
  const appear = failed ? 1 : sceneProgress(frame, scene, 0.05, 0.4);
  const failAt = failed ? sceneProgress(frame, scene, 0.15, 0.05) >= 1 : false;
  const alive = OUT_YS.map((_, i) => !(failAt && i === 1));
  const aliveIdx = alive.flatMap((ok, i) => (ok ? [i] : []));
  const every = 5;
  const firstLeg = 18;
  const secondLeg = 22;
  return (
    <>
      <VideoBox type="user" label="Customer" x={USER_X} y={ROW} width={260} />
      <VideoBox type="loadBalancer" label="Load Balancer" x={LB_X} y={ROW} width={410} detail="পালা করে ভাগ" opacity={Math.min(1, appear * 4)} />
      {OUT_YS.map((y, i) => {
        const shown = Math.min(1, Math.max(0, appear * OUT_YS.length - i));
        return (
          <VideoBox key={y} type="server" label={`Server ${i + 1}`} x={OUT_X} y={y} width={290} opacity={shown} scale={0.85 + 0.15 * shown} state={alive[i] ? 'normal' : 'down'} />
        );
      })}
      <VideoBox type="database" label="Database" x={DB_X} y={ROW} width={280} />
      <PacketStream points={[[395, ROW], [435, ROW]]} {...whole(scene, every, firstLeg)} />
      {aliveIdx.map((serverIndex, k) => (
        <PacketStream
          key={serverIndex}
          points={[[865, ROW], [1020, OUT_YS[serverIndex]!]]}
          start={scene.from + firstLeg + k * every}
          end={scene.from + scene.durationInFrames - secondLeg}
          every={every * aliveIdx.length}
          travel={secondLeg}
        />
      ))}
    </>
  );
}

function ScaleOut({ scene }: { scene: TimelineScene }) {
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Horizontal scaling: scale out</VideoTitle>
      <ScaleOutLayout scene={scene} failed={false} />
      <VideoChip x={1690} y={640} tone="ok">প্রতিটা 500 req/s</VideoChip>
      <VideoChip x={1690} y={720} tone="ok">5 × 500 = 2,500</VideoChip>
    </SceneFade>
  );
}

function Failover({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const after = sceneProgress(frame, scene, 0.25, 0.1);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>একটা server বন্ধ হলো</VideoTitle>
      <ScaleOutLayout scene={scene} failed />
      <VideoChip x={1690} y={640} tone="warn" opacity={after}>Capacity 2,500 → 2,000</VideoChip>
      <VideoChip x={1690} y={720} tone="ok" opacity={after}>দোকান খোলা</VideoChip>
    </SceneFade>
  );
}

function Price({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const second = sceneProgress(frame, scene, 0.45, 0.1);
  const cross = sceneProgress(frame, scene, 0.15, 0.1);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Scale out-এর দাম</VideoTitle>
      <VideoBox type="server" label="Server 3" x={480} y={330} width={320} />
      <div style={{ position: 'absolute', left: 480, top: 470, transform: 'translate(-50%, -50%)', padding: '12px 26px', borderRadius: 14, border: '4px dashed var(--border)', fontSize: 34, color: 'var(--text)', whiteSpace: 'nowrap', textDecoration: cross > 0.5 ? 'line-through' : 'none', textDecorationColor: 'var(--error)', textDecorationThickness: 6 }}>
        memory-তে user-এর cart
      </div>
      <VideoChip x={480} y={600} tone="warn" opacity={cross}>User data server-এর memory-তে নয়</VideoChip>

      {OUT_YS.slice(0, 4).map((y, i) => (
        <VideoBox key={y} type="server" label={`Server ${i + 1}`} x={1080} y={y} width={300} opacity={second} />
      ))}
      <VideoBox type="database" label="Database" x={1640} y={410} width={300} state={second > 0.5 ? 'busy' : 'normal'} opacity={second} />
      {OUT_YS.slice(0, 4).map((y, i) => (
        <PacketStream key={y} points={[[1230, y], [1490, 410]]} start={scene.from + Math.round(scene.durationInFrames * 0.5) + i * 3} end={scene.from + scene.durationInFrames - 20} every={10} travel={20} color="var(--c-database)" />
      ))}
      <VideoChip x={1640} y={720} tone="error" opacity={second}>Database এখনো একটাই</VideoChip>
    </SceneFade>
  );
}

function Recap({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const left = sceneProgress(frame, scene, 0.05, 0.15);
  const right = sceneProgress(frame, scene, 0.35, 0.15);
  const card = (title: string, lines: string[], x: number, opacity: number, color: string) => (
    <div style={{ position: 'absolute', left: x, top: 200, width: 720, padding: '30px 40px', borderRadius: 24, border: `5px solid ${color}`, background: 'var(--surface)', opacity, transform: `translateY(${(1 - opacity) * 30}px)` }}>
      <div style={{ fontSize: 50, fontWeight: 700, color }}>{title}</div>
      {lines.map((line) => (
        <div key={line} style={{ fontSize: 38, marginTop: 18, color: 'var(--text)' }}>{line}</div>
      ))}
    </div>
  );
  return (
    <SceneFade scene={scene}>
      {card('Scale up: শুরুতে', ['Code বদলায় না', 'সবচেয়ে বড় machine-এ সীমা', 'Machine একটা, backup নেই'], 180, left, 'var(--c-server)')}
      {card('Scale out: যখন দরকার', ['সীমা অনেক দূরে', 'একটা বন্ধ হলেও চলে', 'Stateless server, database-এ চাপ'], 1020, right, 'var(--c-lb)')}
    </SceneFade>
  );
}

export default function ScalingVideo({ timeline }: LessonVideoCompositionProps) {
  return (
    <>
      <OneServer scene={getScene(timeline, 'one-server')} />
      <Spike scene={getScene(timeline, 'spike')} />
      <ScaleUp scene={getScene(timeline, 'scale-up')} />
      <ScaleUpLimits scene={getScene(timeline, 'scale-up-limits')} />
      <ScaleOut scene={getScene(timeline, 'scale-out')} />
      <Failover scene={getScene(timeline, 'failover')} />
      <Price scene={getScene(timeline, 'price')} />
      <Recap scene={getScene(timeline, 'recap')} />
    </>
  );
}
