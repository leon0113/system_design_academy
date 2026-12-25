import { useCurrentFrame } from 'remotion';
import { PacketStream, SceneFade, VideoBox, VideoChip, VideoTitle } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { TimelineScene } from '@/components/video/timeline';
import type { LessonVideoCompositionProps } from '@/components/video/types';
import { journey, totalMs, type JourneyOptions, type Phase, type PhaseId } from './journey-model';

/*
 * Video: what happens between Enter and a rendered page, drawn at 1920x1080.
 * Numbers come from journey-model (Dhaka customer, CDN on, HTTP/2).
 * Visuals stay between y=140 and y=780; captions sit below.
 */

const FIRST: JourneyOptions = { place: 'dhaka', cdn: true, protocol: 'h2', dns: 'full', repeatVisit: false };
const REPEAT: JourneyOptions = { ...FIRST, dns: 'resolver', repeatVisit: true };
const FIRST_PHASES = journey(FIRST);
const REPEAT_PHASES = journey(REPEAT);
const FIRST_TOTAL = totalMs(FIRST_PHASES);
const REPEAT_TOTAL = totalMs(REPEAT_PHASES);

const ROW = 440;
const X = { browser: 190, resolver: 540, edge: 640, nginx: 1080, node: 1420, db: 1740 };
const RESOLVER_Y = 230;

const PHASE_COLOR: Record<PhaseId, string> = {
  dns: 'var(--c-network)',
  connect: 'var(--c-security)',
  html: 'var(--c-lb)',
  assets: 'var(--c-cache)',
  api: 'var(--c-server)',
};

type Focus = 'browser' | 'resolver' | 'edge' | 'nginx' | 'node' | 'db';

/** The cast of the whole video; boxes not in focus are dimmed. */
function Stage({ focus, edgeDetail, nginxDetail }: { focus: Focus[]; edgeDetail?: string; nginxDetail?: string }) {
  const o = (id: Focus) => (focus.includes(id) ? 1 : 0.35);
  const s = (id: Focus) => (focus.includes(id) ? 'active' : 'normal');
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: 300, width: 1000, height: 270, border: '4px dashed var(--border)', borderRadius: 24 }} />
      <div style={{ position: 'absolute', left: 930, top: 312, fontSize: 28, color: 'var(--muted)' }}>Origin · Singapore</div>
      <div style={{ position: 'absolute', left: X.edge - 150, top: 535, fontSize: 28, color: 'var(--muted)' }}>Dhaka-র কাছে</div>
      <VideoBox type="client" label="Browser" x={X.browser} y={ROW} width={270} opacity={o('browser')} state={s('browser')} />
      <VideoBox type="dns" label="Resolver" x={X.resolver} y={RESOLVER_Y} width={290} opacity={o('resolver')} state={s('resolver')} />
      <VideoBox type="cdn" label="CDN edge" x={X.edge} y={ROW} width={340} detail={edgeDetail} opacity={o('edge')} state={s('edge')} />
      <VideoBox type="proxy" label="Nginx" x={X.nginx} y={ROW} width={280} detail={nginxDetail} opacity={o('nginx')} state={s('nginx')} />
      <VideoBox type="server" label="Node.js" x={X.node} y={ROW} width={280} opacity={o('node')} state={s('node')} />
      <VideoBox type="database" label="Database" x={X.db} y={ROW} width={300} opacity={o('db')} state={s('db')} />
    </>
  );
}

const BAR_X = 160;
const BAR_WIDTH = 1600;
const PX_PER_MS = BAR_WIDTH / FIRST_TOTAL;

const LABEL_CHAR_PX = 15;

/** Labels alternate above and below the bar; a label that would touch its neighbour moves one line further out. */
function labelLevels(phases: Phase[]): { above: boolean; level: number }[] {
  const lastEnd = { above: [-Infinity, -Infinity], below: [-Infinity, -Infinity] };
  return phases.map((p, i) => {
    const above = i % 2 === 0;
    const side = above ? lastEnd.above : lastEnd.below;
    const left = BAR_X + p.startMs * PX_PER_MS;
    const width = `${p.label} ${p.durationMs} ms`.length * LABEL_CHAR_PX;
    const level = left < (side[0] ?? -Infinity) + 12 ? 1 : 0;
    side[level] = left + width;
    return { above, level };
  });
}

/**
 * A time bar. `shown` counts phases: 2.5 means the first two are full and the third is half drawn.
 */
function Waterfall({ phases, shown, y, opacity = 1, label, crossed = [] }: { phases: Phase[]; shown: number; y: number; opacity?: number; label?: string; crossed?: PhaseId[] }) {
  const drawnMs = phases.reduce((ms, p, i) => {
    const part = Math.min(1, Math.max(0, shown - i));
    return part > 0 ? p.startMs + p.durationMs * part : ms;
  }, 0);
  const levels = labelLevels(phases);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      {phases.map((p, i) => {
        const part = Math.min(1, Math.max(0, shown - i));
        const width = p.durationMs * PX_PER_MS * part;
        const { above, level } = levels[i] ?? { above: true, level: 0 };
        const left = BAR_X + p.startMs * PX_PER_MS;
        const isCrossed = crossed.includes(p.id);
        return (
          <div key={p.id}>
            {p.durationMs > 0 && (
              <div style={{ position: 'absolute', left, top: y, width, height: 40, background: PHASE_COLOR[p.id], borderRadius: 6 }} />
            )}
            {(part > 0 || isCrossed) && (
              <div style={{ position: 'absolute', left, top: above ? y - 42 - level * 32 : y + 46 + level * 32, fontSize: 26, fontWeight: 700, color: isCrossed ? 'var(--muted)' : 'var(--text)', whiteSpace: 'nowrap', textDecoration: isCrossed ? 'line-through' : 'none' }}>
                {p.label} {p.durationMs} ms
              </div>
            )}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: BAR_X - 4, top: y - 6, width: 4, height: 52, background: 'var(--muted)' }} />
      <div style={{ position: 'absolute', left: BAR_X + drawnMs * PX_PER_MS + 14, top: y + 2, fontSize: 30, fontWeight: 700, color: 'var(--text)', whiteSpace: 'nowrap' }}>
        {Math.round(drawnMs)} ms
      </div>
      {label && <div style={{ position: 'absolute', left: 20, top: y + 4, fontSize: 26, color: 'var(--muted)' }}>{label}</div>}
    </div>
  );
}

const WF_Y = 650;
const TOTAL_Y = 450;

/** Frames of the scene from its start, for streams that run the whole scene. */
function span(scene: TimelineScene, from: number, to: number, travel: number) {
  return { start: scene.from + Math.round(scene.durationInFrames * from), end: scene.from + Math.round(scene.durationInFrames * to) - travel, travel };
}

function Enter({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const typed = Math.round(sceneProgress(frame, scene, 0.05, 0.4) * 'shop.example.com'.length);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Enter থেকে page: কোথায় সময় যায়?</VideoTitle>
      <Stage focus={['browser']} />
      <div style={{ position: 'absolute', left: 780, top: 190, width: 620, padding: '14px 24px', borderRadius: 14, border: '4px solid var(--c-client)', background: 'var(--surface)', fontSize: 34, fontFamily: 'monospace', color: 'var(--text)' }}>
        https://{'shop.example.com'.slice(0, typed)}
      </div>
      <Waterfall phases={FIRST_PHASES} shown={0} y={WF_Y} />
    </SceneFade>
  );
}

function Dns({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const chain = sceneProgress(frame, scene, 0.2, 0.45);
  const answer = sceneProgress(frame, scene, 0.7, 0.1);
  const hops = ['root', 'TLD (.com)', 'authoritative'];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>ধাপ 1 · DNS: নাম থেকে IP</VideoTitle>
      <Stage focus={['browser', 'resolver']} />
      <PacketStream points={[[X.browser, ROW - 70], [X.resolver - 150, RESOLVER_Y]]} {...span(scene, 0.05, 0.25, 24)} every={60} color="var(--c-network)" />
      {hops.map((hop, i) => (
        <VideoChip key={hop} x={830 + i * 330} y={RESOLVER_Y - 20} opacity={Math.min(1, Math.max(0, chain * 3 - i))}>{hop}</VideoChip>
      ))}
      <div style={{ position: 'absolute', left: 700, top: RESOLVER_Y + 40, opacity: answer, fontSize: 30, fontFamily: 'monospace', color: 'var(--text)', whiteSpace: 'nowrap' }}>
        CNAME → shop.cdn.example.net → A 203.0.113.10
      </div>
      <PacketStream points={[[X.resolver - 150, RESOLVER_Y], [X.browser, ROW - 70]]} {...span(scene, 0.7, 0.95, 24)} every={60} color="var(--c-network)" />
      <Waterfall phases={FIRST_PHASES} shown={sceneProgress(frame, scene, 0.1, 0.75)} y={WF_Y} />
    </SceneFade>
  );
}

function Connect({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const tls = sceneProgress(frame, scene, 0.45, 0.1);
  const travel = 20;
  const go: [number, number][] = [[X.browser + 140, ROW], [X.edge - 175, ROW]];
  const back: [number, number][] = [[X.edge - 175, ROW + 30], [X.browser + 140, ROW + 30]];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>ধাপ 2 · Edge-এর সাথে TCP + TLS</VideoTitle>
      <Stage focus={['browser', 'edge']} />
      <PacketStream points={go} {...span(scene, 0.08, 0.2, travel)} every={40} color="var(--c-security)" />
      <PacketStream points={back} {...span(scene, 0.2, 0.32, travel)} every={40} color="var(--c-security)" />
      <PacketStream points={go} {...span(scene, 0.5, 0.62, travel)} every={40} color="var(--c-security)" />
      <PacketStream points={back} {...span(scene, 0.62, 0.74, travel)} every={40} color="var(--c-security)" />
      <VideoChip x={400} y={590} tone="neutral">TCP: 1 round trip</VideoChip>
      <VideoChip x={1350} y={190} tone="ok" opacity={tls}>TLS 1.3: SNI · certificate · ALPN → h2</VideoChip>
      <Waterfall phases={FIRST_PHASES} shown={1 + sceneProgress(frame, scene, 0.05, 0.75)} y={WF_Y} />
    </SceneFade>
  );
}

function Html({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const travel = 24;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>ধাপ 3 · HTML: edge যায় origin-এ</VideoTitle>
      <Stage focus={['browser', 'edge', 'nginx']} edgeDetail="HTML: MISS" nginxDetail="index.html" />
      <PacketStream points={[[X.browser + 140, ROW], [X.edge - 175, ROW]]} {...span(scene, 0.05, 0.2, travel)} every={50} color="var(--c-lb)" />
      <PacketStream points={[[X.edge + 175, ROW], [X.nginx - 145, ROW]]} {...span(scene, 0.2, 0.45, travel)} every={50} color="var(--c-lb)" />
      <PacketStream points={[[X.nginx - 145, ROW + 30], [X.edge + 175, ROW + 30]]} {...span(scene, 0.45, 0.65, travel)} every={50} color="var(--c-lb)" />
      <PacketStream points={[[X.edge - 175, ROW + 30], [X.browser + 140, ROW + 30]]} {...span(scene, 0.65, 0.85, travel)} every={50} color="var(--c-lb)" />
      <VideoChip x={1300} y={220}>আগে থেকে খোলা connection · 60 ms</VideoChip>
      <Waterfall phases={FIRST_PHASES} shown={2 + sceneProgress(frame, scene, 0.05, 0.8)} y={WF_Y} />
    </SceneFade>
  );
}

function Assets({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const files = ['app.3f9c2a.js', 'style.8e1d47.css', 'logo.svg'];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>ধাপ 4 · CSS আর JS: edge-এ HIT</VideoTitle>
      <Stage focus={['browser', 'edge']} edgeDetail="HIT" />
      <PacketStream points={[[X.browser + 140, ROW], [X.edge - 175, ROW]]} {...span(scene, 0.1, 0.4, 20)} every={6} color="var(--c-cache)" size={18} />
      <PacketStream points={[[X.edge - 175, ROW + 30], [X.browser + 140, ROW + 30]]} {...span(scene, 0.3, 0.7, 20)} every={6} color="var(--c-cache)" size={18} />
      <div style={{ position: 'absolute', left: 60, top: 560, fontSize: 28, fontFamily: 'monospace', color: 'var(--text)', lineHeight: 1.5 }}>
        {files.map((f, i) => (
          <div key={f} style={{ opacity: Math.min(1, Math.max(0, sceneProgress(frame, scene, 0.1, 0.3) * 3 - i)) }}>{f}</div>
        ))}
      </div>
      <VideoChip x={1350} y={200} tone="ok">একই HTTP/2 connection · একসাথে</VideoChip>
      <Waterfall phases={FIRST_PHASES} shown={3 + sceneProgress(frame, scene, 0.1, 0.6)} y={WF_Y} />
    </SceneFade>
  );
}

function Api({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const travel = 18;
  const path: [number, number][] = [[X.browser + 140, ROW], [X.edge - 175, ROW], [X.edge + 175, ROW], [X.nginx - 145, ROW], [X.nginx + 145, ROW], [X.node - 145, ROW], [X.node + 145, ROW], [X.db - 155, ROW]];
  const back = [...path].reverse().map(([x, y]) => [x, y + 30] as [number, number]);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>ধাপ 5 · /api/products: সরাসরি origin</VideoTitle>
      <Stage focus={['browser', 'edge', 'nginx', 'node', 'db']} edgeDetail="BYPASS" nginxDetail="proxy_pass" />
      <PacketStream points={path} {...span(scene, 0.05, 0.5, travel * 4)} every={45} color="var(--c-server)" />
      <PacketStream points={back} {...span(scene, 0.45, 0.92, travel * 4)} every={45} color="var(--c-database)" />
      <VideoChip x={1300} y={220}>User ভেদে আলাদা → cache হয় না</VideoChip>
      <Waterfall phases={FIRST_PHASES} shown={4 + sceneProgress(frame, scene, 0.05, 0.85)} y={WF_Y} />
    </SceneFade>
  );
}

function Total({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const mark = sceneProgress(frame, scene, 0.5, 0.15);
  const dns = FIRST_PHASES[0];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>সব মিলিয়ে {FIRST_TOTAL} ms</VideoTitle>
      <Waterfall phases={FIRST_PHASES} shown={5} y={TOTAL_Y} />
      {dns && (
        <div style={{ position: 'absolute', left: BAR_X - 8, top: TOTAL_Y - 60, width: dns.durationMs * PX_PER_MS + 4, height: 150, border: '5px solid var(--warn)', borderRadius: 12, opacity: mark }} />
      )}
      <VideoChip x={960} y={640} tone="warn" opacity={mark}>বড় অংশ: DNS আর origin পর্যন্ত যাওয়া-আসা (2 × 60 ms)</VideoChip>
      <VideoChip x={960} y={260} opacity={sceneProgress(frame, scene, 0.05, 0.1)}>Network: 300 ms · Server: 45 ms</VideoChip>
    </SceneFade>
  );
}

function SecondVisit({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const grow = sceneProgress(frame, scene, 0.15, 0.65);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>পরের দিন: {FIRST_TOTAL} → {REPEAT_TOTAL} ms</VideoTitle>
      <VideoChip x={640} y={260} tone="ok">DNS: resolver cache · 10 ms</VideoChip>
      <VideoChip x={1300} y={260} tone="ok">JS, CSS: browser cache, request নেই</VideoChip>
      <Waterfall phases={FIRST_PHASES} shown={5} y={440} opacity={0.4} label="আগে" />
      <Waterfall phases={REPEAT_PHASES} shown={grow * 5} y={640} label="এখন" crossed={grow > 0.7 ? ['assets'] : []} />
    </SceneFade>
  );
}

function Recap({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const steps = [
    { title: 'DNS', line: 'নাম → IP', id: 'dns' as const },
    { title: 'TCP + TLS', line: 'কাছের edge', id: 'connect' as const },
    { title: 'HTML', line: 'ছোট cache', id: 'html' as const },
    { title: 'JS, CSS', line: 'লম্বা cache', id: 'assets' as const },
    { title: 'API', line: 'origin পর্যন্ত', id: 'api' as const },
  ];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>পাঁচটা ধাপ: অপেক্ষা কমাও, নয়তো ধাপ বাদ দাও</VideoTitle>
      {steps.map((s, i) => {
        const appear = Math.min(1, Math.max(0, sceneProgress(frame, scene, 0.05, 0.5) * steps.length - i));
        return (
          <div key={s.id} style={{ position: 'absolute', left: 120 + i * 350, top: 300, width: 310, padding: '28px 24px', borderRadius: 22, border: `5px solid ${PHASE_COLOR[s.id]}`, background: 'var(--surface)', opacity: appear, transform: `translateY(${(1 - appear) * 30}px)` }}>
            <div style={{ fontSize: 32, color: 'var(--muted)' }}>{i + 1}</div>
            <div style={{ fontSize: 44, fontWeight: 700, color: 'var(--text)' }}>{s.title}</div>
            <div style={{ fontSize: 34, marginTop: 12, color: 'var(--text)' }}>{s.line}</div>
          </div>
        );
      })}
    </SceneFade>
  );
}

export default function RequestJourneyVideo({ timeline }: LessonVideoCompositionProps) {
  return (
    <>
      <Enter scene={getScene(timeline, 'enter')} />
      <Dns scene={getScene(timeline, 'dns')} />
      <Connect scene={getScene(timeline, 'connect')} />
      <Html scene={getScene(timeline, 'html')} />
      <Assets scene={getScene(timeline, 'assets')} />
      <Api scene={getScene(timeline, 'api')} />
      <Total scene={getScene(timeline, 'total')} />
      <SecondVisit scene={getScene(timeline, 'second-visit')} />
      <Recap scene={getScene(timeline, 'recap')} />
    </>
  );
}
