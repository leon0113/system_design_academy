import { useCurrentFrame } from 'remotion';
import type { ComponentState } from '@/components/diagram/component-types';
import { PacketStream, SceneFade, VideoBox, VideoChip, VideoTitle, WaitingLine } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { TimelineScene } from '@/components/video/timeline';
import type { LessonVideoCompositionProps } from '@/components/video/types';
import { simulateDetection } from './health-model';

/*
 * Video: health checks and failover, drawn at 1920x1080.
 * Detection numbers come from health-model (crash at 20 s, HTTP check every 10 s, fall 3, rise 2).
 * Visuals stay between y=140 and y=780; captions sit below.
 */

const ACTIVE = simulateDetection({ failure: 'crash', check: 'http', interval: 10, fall: 3, rise: 2, passive: false, retry: false });
const DETECT_S = ACTIVE.detectS ?? 0;
const FAILED = ACTIVE.failed;

const X = { users: 175, lb: 590, app: 1300, db: 1730 };
const Y = { a1: 300, a2: 495, a3: 690, mid: 495 };
const APPS = [
  { id: 'a1', label: 'app-1', y: Y.a1 },
  { id: 'a2', label: 'app-2', y: Y.a2 },
  { id: 'a3', label: 'app-3', y: Y.a3 },
] as const;
type AppId = (typeof APPS)[number]['id'];

function span(scene: TimelineScene, from: number, to: number, travel: number) {
  return { start: scene.from + Math.round(scene.durationInFrames * from), end: scene.from + Math.round(scene.durationInFrames * to) - travel, travel };
}

function between(p: number, a: number, b: number): boolean {
  return p >= a && p < b;
}

/** Users, the load balancer and three servers; per-server state, detail and opacity can change. */
function Stage({ states = {}, details = {}, dim = [] }: { states?: Partial<Record<AppId, ComponentState>>; details?: Partial<Record<AppId, string>>; dim?: AppId[] }) {
  return (
    <>
      <VideoBox type="user" label="Customer" x={X.users} y={Y.mid} width={300} />
      <VideoBox type="loadBalancer" label="Load balancer" x={X.lb} y={Y.mid} width={340} />
      {APPS.map((a) => (
        <VideoBox key={a.id} type="server" label={a.label} x={X.app} y={a.y} width={300} state={states[a.id] ?? 'normal'} detail={details[a.id]} opacity={dim.includes(a.id) ? 0.35 : 1} />
      ))}
    </>
  );
}

const LB_OUT = X.lb + 170;
const APP_IN = X.app - 150;

function toApp(y: number): [number, number][] {
  return [[LB_OUT, Y.mid], [APP_IN, y]];
}

const USERS_TO_LB: [number, number][] = [[X.users + 150, Y.mid], [X.lb - 170, Y.mid]];

/** Request streams from the load balancer to the given servers, for a part of the scene. */
function Traffic({ scene, to, from = 0, until = 1, color = 'var(--c-server)', broken = [] }: { scene: TimelineScene; to: AppId[]; from?: number; until?: number; color?: string; broken?: AppId[] }) {
  return (
    <>
      <PacketStream points={USERS_TO_LB} {...span(scene, from, until, 20)} every={8} color="var(--c-client)" size={18} />
      {APPS.filter((a) => to.includes(a.id)).map((a) => (
        <PacketStream key={a.id} points={toApp(a.y)} {...span(scene, from, until, 24)} every={24} color={broken.includes(a.id) ? 'var(--error)' : color} size={20} />
      ))}
    </>
  );
}

/** One round of health checks: small dots from the load balancer to each server and back. */
function CheckRound({ scene, at, to }: { scene: TimelineScene; at: number; to: AppId[] }) {
  return (
    <>
      {APPS.filter((a) => to.includes(a.id)).map((a) => (
        <PacketStream key={a.id} points={[[LB_OUT, Y.mid + 30], [APP_IN, a.y + 30]]} {...span(scene, at, at + 0.06, 18)} every={40} color="var(--ok)" size={16} />
      ))}
    </>
  );
}

function Intro({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const crashed = sceneProgress(frame, scene, 0.62, 0.02) > 0.5;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Health check: মরা server কীভাবে টের পায়</VideoTitle>
      <Stage states={crashed ? { a3: 'down' } : {}} details={{ a1: '100 req/s', a2: '100 req/s', a3: crashed ? 'crash' : '100 req/s' }} />
      <Traffic scene={scene} to={['a1', 'a2', 'a3']} until={crashed ? 1 : 0.62} />
      {crashed && <Traffic scene={scene} to={['a3']} from={0.62} broken={['a3']} />}
      <VideoChip x={1700} y={Y.a3} tone="error" opacity={crashed ? 1 : 0}>process crash</VideoChip>
    </SceneFade>
  );
}

function Blind({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const seconds = sceneProgress(frame, scene, 0.05, 0.9) * 11;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Load balancer জানে না: প্রতি 3টার 1টা মরা server-এ</VideoTitle>
      <Stage states={{ a3: 'down' }} details={{ a3: 'refused' }} />
      <Traffic scene={scene} to={['a1', 'a2', 'a3']} broken={['a3']} />
      <VideoChip x={960} y={185} tone="error">ব্যর্থ request: {Math.round(seconds * 100).toLocaleString('en-US')}</VideoChip>
      <VideoChip x={1700} y={Y.a3} tone="error">100 / s ব্যর্থ</VideoChip>
    </SceneFade>
  );
}

function Active({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const rounds = [0.28, 0.48, 0.68];
  const fails = rounds.filter((r) => p >= r + 0.06).length;
  const removed = fails >= 3;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Active check: প্রতি 10 s-এ GET /health</VideoTitle>
      <Stage states={{ a3: 'down' }} details={{ a1: '200 OK', a2: '200 OK', a3: removed ? 'pool থেকে বাদ' : 'refused' }} dim={removed ? ['a3'] : []} />
      <Traffic scene={scene} to={['a1', 'a2']} />
      <Traffic scene={scene} to={['a3']} until={0.74} broken={['a3']} />
      {rounds.map((r) => (
        <CheckRound key={r} scene={scene} at={r} to={['a1', 'a2', 'a3']} />
      ))}
      <VideoChip x={1700} y={Y.a3} tone={removed ? 'ok' : 'warn'} opacity={fails > 0 ? 1 : 0}>
        {removed ? 'বাদ' : `ব্যর্থ ${fails}/3`}
      </VideoChip>
      <VideoChip x={960} y={185} tone="error" opacity={sceneProgress(frame, scene, 0.78, 0.06)}>
        টের পেতে {DETECT_S} s · ব্যর্থ {FAILED.toLocaleString('en-US')} request
      </VideoChip>
    </SceneFade>
  );
}

function Passive({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const errors = Math.min(5, Math.floor(sceneProgress(frame, scene, 0.12, 0.2) * 6));
  const ejected = errors >= 5;
  const hung = p >= 0.55;
  const waiting = hung ? sceneProgress(frame, scene, 0.58, 0.35) * 40 : 0;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>{hung ? 'আটকে থাকা server: timeout পর্যন্ত অপেক্ষা' : 'Passive check: আসল request-এর ফল দেখা'}</VideoTitle>
      <Stage states={{ a3: hung ? 'busy' : 'down' }} details={{ a3: hung ? 'উত্তর নেই' : ejected ? 'বাদ (30 s)' : '500' }} dim={ejected && !hung ? ['a3'] : []} />
      <Traffic scene={scene} to={['a1', 'a2']} />
      <Traffic scene={scene} to={['a3']} from={0.05} until={0.3} broken={['a3']} />
      {!hung && (
        <VideoChip x={1700} y={Y.a3} tone={ejected ? 'ok' : 'error'} opacity={errors > 0 ? 1 : 0}>
          {ejected ? '50 ms-এ বাদ' : `ব্যর্থ ${errors}/5`}
        </VideoChip>
      )}
      {hung && (
        <>
          <Traffic scene={scene} to={['a3']} from={0.55} until={0.95} color="var(--warn)" />
          <WaitingLine x={1860} y={Y.a3 - 40} count={waiting} perRow={8} color="var(--warn)" label="অপেক্ষায়" />
          <VideoChip x={960} y={185} tone="warn">উত্তর না এলে 10 s পরে তবে ব্যর্থ</VideoChip>
        </>
      )}
    </SceneFade>
  );
}

function Deep({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const allOut = between(p, 0.45, 0.78);
  const fixed = p >= 0.78;
  const states: Partial<Record<AppId, ComponentState>> = allOut ? { a1: 'down', a2: 'down', a3: 'down' } : {};
  const detail = fixed ? 'নিজের অবস্থা: 200' : allOut ? 'check ব্যর্থ' : 'check: DB?';
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Deep check-এর ফাঁদ: ভাগের database ধীর</VideoTitle>
      <Stage states={states} details={{ a1: detail, a2: detail, a3: detail }} dim={allOut ? ['a1', 'a2', 'a3'] : []} />
      <VideoBox type="database" label="Database" x={X.db} y={Y.mid} width={280} state={p >= 0.25 && !fixed ? 'busy' : 'normal'} detail={p >= 0.25 && !fixed ? 'ধীর' : undefined} />
      {APPS.map((a) => (
        <PacketStream key={a.id} points={[[X.app + 150, a.y], [X.db - 140, Y.mid]]} {...span(scene, 0.1, 0.45, 20)} every={30} color="var(--c-database)" size={16} />
      ))}
      <Traffic scene={scene} to={['a1', 'a2', 'a3']} until={0.45} />
      {fixed && <Traffic scene={scene} to={['a1', 'a2', 'a3']} from={0.78} />}
      <VideoChip x={960} y={185} tone="error" opacity={allOut ? 1 : 0}>সব server বাদ → পুরো দোকান বন্ধ</VideoChip>
      <VideoChip x={960} y={185} tone="ok" opacity={fixed ? 1 : 0}>Check-এ শুধু নিজের অবস্থা · সবাই বাদ হলে fail open</VideoChip>
    </SceneFade>
  );
}

function Recover({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const rounds = [0.25, 0.5];
  const passes = rounds.filter((r) => p >= r + 0.06).length;
  const back = passes >= 2;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>ফেরত: পরপর 2টা সফল check, তারপর slow start</VideoTitle>
      <Stage states={{ a3: back ? 'active' : 'busy' }} details={{ a3: back ? 'slow start' : 'restart হচ্ছে' }} dim={back ? [] : ['a3']} />
      <Traffic scene={scene} to={['a1', 'a2']} />
      {rounds.map((r) => (
        <CheckRound key={r} scene={scene} at={r} to={['a3']} />
      ))}
      {back && <PacketStream points={toApp(Y.a3)} {...span(scene, 0.58, 1, 24)} every={Math.round(72 - 48 * sceneProgress(frame, scene, 0.58, 0.35))} color="var(--c-server)" size={20} />}
      <VideoChip x={1700} y={Y.a3} tone="ok" opacity={passes > 0 ? 1 : 0}>{back ? 'pool-এ ফেরত' : `সফল ${passes}/2`}</VideoChip>
    </SceneFade>
  );
}

function Drain({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const inFlight = p < 0.25 ? 6 : Math.max(0, Math.round(6 - sceneProgress(frame, scene, 0.3, 0.35) * 6));
  const stopped = p >= 0.7;
  const fresh = p >= 0.82;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Deploy: আগে বাদ, তারপর drain, শেষে বন্ধ</VideoTitle>
      <Stage
        states={{ a2: fresh ? 'active' : stopped ? 'down' : p >= 0.2 ? 'busy' : 'normal' }}
        details={{ a2: fresh ? 'নতুন version' : stopped ? 'process বন্ধ' : p >= 0.2 ? `চলমান: ${inFlight}` : 'SIGTERM' }}
      />
      <Traffic scene={scene} to={['a1', 'a3']} />
      <Traffic scene={scene} to={['a2']} until={0.2} />
      {fresh && <Traffic scene={scene} to={['a2']} from={0.86} />}
      {!stopped && <WaitingLine x={1700} y={Y.a2 - 20} count={p >= 0.2 ? inFlight : 0} perRow={6} color="var(--c-server)" />}
      <VideoChip x={960} y={185} tone="ok" opacity={sceneProgress(frame, scene, 0.62, 0.06)}>কোনো request মাঝপথে কাটেনি</VideoChip>
    </SceneFade>
  );
}

function Recap({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const cards = [
    { title: 'নিয়মিত check', line: 'GET /health' },
    { title: 'পরপর কয়েকবার', line: 'তারপর বাদ' },
    { title: 'আসল traffic', line: 'passive check' },
    { title: 'নিজের অবস্থা', line: 'ভাগের জিনিস না' },
    { title: 'বন্ধের আগে', line: 'drain' },
  ];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>মনে রাখো</VideoTitle>
      {cards.map((c, i) => {
        const appear = Math.min(1, Math.max(0, sceneProgress(frame, scene, 0.05, 0.5) * cards.length - i));
        return (
          <div key={c.title} style={{ position: 'absolute', left: 120 + i * 350, top: 300, width: 310, padding: '28px 24px', borderRadius: 22, border: '5px solid var(--c-lb)', background: 'var(--surface)', opacity: appear, transform: `translateY(${(1 - appear) * 30}px)` }}>
            <div style={{ fontSize: 32, color: 'var(--muted)' }}>{i + 1}</div>
            <div style={{ fontSize: 42, fontWeight: 700, color: 'var(--text)' }}>{c.title}</div>
            <div style={{ fontSize: 34, marginTop: 12, color: 'var(--text)' }}>{c.line}</div>
          </div>
        );
      })}
    </SceneFade>
  );
}

export default function HealthChecksVideo({ timeline }: LessonVideoCompositionProps) {
  return (
    <>
      <Intro scene={getScene(timeline, 'intro')} />
      <Blind scene={getScene(timeline, 'blind')} />
      <Active scene={getScene(timeline, 'active')} />
      <Passive scene={getScene(timeline, 'passive')} />
      <Deep scene={getScene(timeline, 'deep')} />
      <Recover scene={getScene(timeline, 'recover')} />
      <Drain scene={getScene(timeline, 'drain')} />
      <Recap scene={getScene(timeline, 'recap')} />
    </>
  );
}
