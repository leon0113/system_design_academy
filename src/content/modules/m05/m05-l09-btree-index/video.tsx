import type { CSSProperties, ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFade, VideoChip, VideoTitle } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { TimelineScene } from '@/components/video/timeline';
import type { LessonVideoCompositionProps } from '@/components/video/types';

/*
 * Video: the B-tree index, drawn at 1920x1080.
 * Visuals stay between y=140 and y=800; captions sit below.
 */

type Tone = 'plain' | 'internal' | 'leaf' | 'path' | 'hit' | 'warn' | 'dead' | 'faint';

const TONES: Record<Tone, { border: string; bg: string }> = {
  plain: { border: 'var(--border)', bg: 'var(--surface-2)' },
  internal: { border: 'var(--accent)', bg: 'var(--accent-soft)' },
  leaf: { border: 'var(--c-database)', bg: 'var(--c-database-soft)' },
  path: { border: 'var(--accent)', bg: 'var(--surface)' },
  hit: { border: 'var(--ok)', bg: 'var(--ok-soft)' },
  warn: { border: 'var(--warn)', bg: 'var(--warn-soft)' },
  dead: { border: 'var(--error)', bg: 'var(--error-soft)' },
  faint: { border: 'var(--border)', bg: 'var(--surface)' },
};

const KEY_W = 96;
const PAGE_H = 92;

/** One page drawn as a row of key slots. */
function PageBox({ x, y, keys, tone = 'plain', label, opacity = 1, highlight = [], slots }: { x: number; y: number; keys: (number | string)[]; tone?: Tone; label?: string; opacity?: number; highlight?: (number | string)[]; slots?: number }) {
  const t = TONES[tone];
  const n = Math.max(slots ?? keys.length, 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity }}>
      {label && <div style={{ position: 'absolute', top: -38, left: 0, fontSize: 26, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{label}</div>}
      <div style={{ display: 'flex', gap: 6, padding: 8, borderRadius: 14, border: `5px solid ${t.border}`, background: t.bg }}>
        {Array.from({ length: n }, (_, i) => {
          const k = keys[i];
          const hit = k !== undefined && highlight.includes(k);
          return (
            <div
              key={i}
              style={{
                width: KEY_W,
                height: PAGE_H - 26,
                borderRadius: 8,
                background: hit ? 'var(--ok)' : 'var(--surface)',
                color: hit ? 'var(--surface)' : 'var(--text)',
                fontSize: 34,
                fontWeight: 700,
                fontFamily: 'ui-monospace, monospace',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {k ?? '·'}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const pageWidth = (slots: number) => slots * KEY_W + (slots - 1) * 6 + 16 + 10;

function Label({ x, y, children, style }: { x: number; y: number; children: ReactNode; style?: CSSProperties }) {
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 34, fontWeight: 700, color: 'var(--text)', ...style }}>{children}</div>;
}

/** A straight connector between two points, drawn in one SVG layer. */
function Lines({ lines }: { lines: { x1: number; y1: number; x2: number; y2: number; color?: string; width?: number }[] }) {
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      {lines.map((l, i) => (
        <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={l.color ?? 'var(--border)'} strokeWidth={l.width ?? 4} strokeLinecap="round" />
      ))}
    </svg>
  );
}

const appear = (p: number, i: number, count: number, from = 0, span = 0.5) => Math.min(1, Math.max(0, ((p - from) / span) * count - i));

/* ---------------- scenes ---------------- */

function Intro({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const scanP = sceneProgress(frame, scene, 0.05, 0.4);
  const cursor = Math.floor(scanP * 12);
  const pagesP = sceneProgress(frame, scene, 0.55, 0.15);
  const rows = Array.from({ length: 12 }, (_, i) => i);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Index ছাড়া: প্রতিটা row পড়া</VideoTitle>
      <Label x={180} y={210} style={{ opacity: 1 - pagesP }}>
        products table (1 কোটি row)
      </Label>
      {rows.map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 180 + i * 130,
            top: 280,
            width: 112,
            height: 70,
            borderRadius: 10,
            border: `4px solid ${i === cursor ? 'var(--warn)' : 'var(--border)'}`,
            background: i < cursor ? 'var(--surface-2)' : 'var(--surface)',
            opacity: 1 - pagesP,
            fontSize: 26,
            color: 'var(--muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          row {i + 1}
        </div>
      ))}
      <VideoChip x={960} y={420} tone="error" opacity={sceneProgress(frame, scene, 0.3, 0.08) * (1 - pagesP)}>
        1টা SKU খুঁজতে 1 কোটি row পড়া
      </VideoChip>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 190 + i * 400, top: 500, opacity: pagesP }}>
          <div style={{ fontSize: 28, color: 'var(--muted)', marginBottom: 10 }}>page {i + 1} · 8 KB</div>
          <div style={{ display: 'flex', gap: 8, padding: 10, border: '5px solid var(--c-database)', borderRadius: 14, background: 'var(--c-database-soft)' }}>
            {[0, 1, 2].map((j) => (
              <div key={j} style={{ width: 92, height: 60, borderRadius: 8, background: 'var(--surface)' }} />
            ))}
          </div>
        </div>
      ))}
      <VideoChip x={960} y={740} tone="ok" opacity={sceneProgress(frame, scene, 0.75, 0.08)}>
        B-tree: সমান মাপের page, এক বারে এক page
      </VideoChip>
    </SceneFade>
  );
}

/* Shared small tree: root, one internal level, three leaves under the middle child */
const ROOT = { x: 760, y: 200, keys: [40, 60] };
const MIDS = [
  { x: 180, y: 400, keys: [15, 30] },
  { x: 760, y: 400, keys: [45, 52] },
  { x: 1340, y: 400, keys: [70, 85] },
];
const LEAVES = [
  { x: 420, y: 620, keys: [40, 43] },
  { x: 760, y: 620, keys: [45, 47, 50] },
  { x: 1180, y: 620, keys: [52, 55, 58] },
];

function Lookup({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const step = p < 0.35 ? 0 : p < 0.6 ? 1 : p < 0.8 ? 2 : 3; // 0 build, 1 root, 2 internal, 3 leaf
  const w2 = pageWidth(2);
  const w3 = pageWidth(3);
  const lines = [
    ...MIDS.map((m, i) => ({ x1: ROOT.x + 20 + i * ((w2 - 40) / 2), y1: ROOT.y + PAGE_H, x2: m.x + w2 / 2, y2: m.y, color: i === 1 && step >= 2 ? 'var(--accent)' : undefined, width: i === 1 && step >= 2 ? 7 : 4 })),
    ...LEAVES.map((l, i) => ({ x1: MIDS[1]!.x + 20 + i * ((w2 - 40) / 2), y1: MIDS[1]!.y + PAGE_H, x2: l.x + (i === 0 ? w2 : w3) / 2, y2: l.y, color: i === 1 && step >= 3 ? 'var(--accent)' : undefined, width: i === 1 && step >= 3 ? 7 : 4 })),
  ];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>get(47): root থেকে leaf পর্যন্ত</VideoTitle>
      <div style={{ opacity: sceneProgress(frame, scene, 0.05, 0.15) }}>
        <Lines lines={lines} />
      </div>
      <PageBox x={ROOT.x} y={ROOT.y} keys={ROOT.keys} tone={step >= 1 ? 'internal' : 'plain'} label="root" />
      {MIDS.map((m, i) => (
        <PageBox key={i} x={m.x} y={m.y} keys={m.keys} tone={i === 1 && step >= 2 ? 'internal' : 'plain'} opacity={appear(p, i, 3, 0.05, 0.15)} label={i === 0 ? 'internal' : undefined} />
      ))}
      {LEAVES.map((l, i) => (
        <PageBox key={i} x={l.x} y={l.y} keys={l.keys} tone={i === 1 && step >= 3 ? 'hit' : 'leaf'} highlight={i === 1 && step >= 3 ? [47] : []} opacity={appear(p, i, 3, 0.12, 0.15)} label={i === 0 ? 'leaf' : undefined} />
      ))}
      <VideoChip x={1500} y={240} tone="neutral" opacity={step === 1 ? 1 : 0}>
        40 ≤ 47 &lt; 60 → মাঝের ঘর
      </VideoChip>
      <VideoChip x={1500} y={240} tone="neutral" opacity={step === 2 ? 1 : 0}>
        45 ≤ 47 &lt; 52 → মাঝের leaf
      </VideoChip>
      <VideoChip x={1500} y={240} tone="ok" opacity={step === 3 ? 1 : 0}>
        3টা page পড়েই পাওয়া গেল
      </VideoChip>
    </SceneFade>
  );
}

function Branching({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const rows = [
    { label: 'root', pages: '1 page', count: 1 },
    { label: 'internal', pages: '79 page', count: 6 },
    { label: 'leaf', pages: '27,933 page', count: 14 },
  ];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>এক page-এ কয়েকশো child: 3 level-এ 1 কোটি key</VideoTitle>
      {rows.map((r, row) => {
        const a = sceneProgress(frame, scene, 0.08 + row * 0.2, 0.15);
        const y = 220 + row * 180;
        const width = 1200 / r.count;
        return (
          <div key={r.label} style={{ opacity: a }}>
            <Label x={120} y={y + 10}>
              {r.label}
            </Label>
            {Array.from({ length: r.count }, (_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 360 + i * width + (r.count === 1 ? 500 : 0),
                  top: y,
                  width: r.count === 1 ? 200 : width - 12,
                  height: 70,
                  borderRadius: 10,
                  border: `5px solid ${row === 2 ? 'var(--c-database)' : 'var(--accent)'}`,
                  background: row === 2 ? 'var(--c-database-soft)' : 'var(--accent-soft)',
                }}
              />
            ))}
            <Label x={1600} y={y + 10} style={{ fontFamily: 'ui-monospace, monospace' }}>
              {r.pages}
            </Label>
          </div>
        );
      })}
      <VideoChip x={960} y={760} tone="neutral" opacity={sceneProgress(frame, scene, 0.7, 0.08)}>
        8 KB page · প্রতি page-এ প্রায় 358 child · এক খোঁজা = 3 page
      </VideoChip>
    </SceneFade>
  );
}

function Split({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const phase = p < 0.2 ? 0 : p < 0.4 ? 1 : p < 0.6 ? 2 : 3; // 0 start, 1 placed (overfull), 2 split, 3 parent updated
  const w2 = pageWidth(2);
  const w4 = pageWidth(4);
  const rootKeys = phase >= 3 ? [35, 50] : [50];
  const left = phase >= 2 ? null : phase === 1 ? [20, 30, 35, 40] : [20, 30, 40];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>ভরা page-এ নতুন key: দুই ভাগ</VideoTitle>
      <PageBox x={760} y={210} keys={rootKeys} slots={3} tone={phase >= 3 ? 'warn' : 'internal'} label="root (সীমানা)" />
      <VideoChip x={300} y={250} tone="neutral" opacity={phase === 0 ? 1 - sceneProgress(frame, scene, 0.15, 0.05) : 0}>
        ঢোকাও 35
      </VideoChip>
      {left ? (
        <PageBox x={300} y={520} keys={left} slots={phase === 1 ? 4 : 3} tone={phase === 1 ? 'dead' : 'leaf'} highlight={[35]} label={phase === 1 ? 'leaf: 4টা key, জায়গা 3টার' : 'leaf (ভরা)'} />
      ) : (
        <>
          <PageBox x={200} y={520} keys={[20, 30]} slots={3} tone="warn" label="বাঁ অর্ধেক" />
          <PageBox x={620} y={520} keys={[35, 40]} slots={3} tone="warn" highlight={[35]} label="নতুন page" />
        </>
      )}
      <PageBox x={1200} y={520} keys={[50, 60]} slots={3} tone="leaf" label="leaf" />
      <Lines
        lines={[
          { x1: 860, y1: 210 + PAGE_H, x2: phase >= 2 ? 200 + w2 : 300 + w4 / 2, y2: 520 },
          ...(phase >= 3 ? [{ x1: 960, y1: 210 + PAGE_H, x2: 620 + w2 / 2, y2: 520, color: 'var(--warn)', width: 6 }] : []),
          { x1: 1060, y1: 210 + PAGE_H, x2: 1200 + w2 / 2, y2: 520 },
        ]}
      />
      <VideoChip x={960} y={700} tone="warn" opacity={phase === 3 ? 1 : 0}>
        35 সীমানা হয়ে parent-এ উঠল
      </VideoChip>
      <VideoChip x={960} y={780} tone="neutral" opacity={sceneProgress(frame, scene, 0.82, 0.08)}>
        Root ভাগ হলে উপরে নতুন root → সব leaf একই গভীরতায়
      </VideoChip>
    </SceneFade>
  );
}

function Wal({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const withWal = p >= 0.48;
  const local = withWal ? sceneProgress(frame, scene, 0.5, 0.45) : sceneProgress(frame, scene, 0.02, 0.28);
  const writes = ['leaf (বাঁ অর্ধেক)', 'নতুন page', 'parent'];
  const done = Math.min(2, Math.floor(local * 3.2)); // crash after 2 writes
  const crashed = local > 0.7;
  const replayed = withWal && local > 0.9;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>{withWal ? 'আগে WAL, তারপর page' : 'একটা ভাগ = 3টা page লেখা'}</VideoTitle>
      {withWal && (
        <div style={{ position: 'absolute', left: 300, top: 210, width: 1320, padding: 18, borderRadius: 16, border: '4px dashed var(--c-database)', fontSize: 32, color: 'var(--text)' }}>
          WAL: [leaf, নতুন page, parent-এর নতুন রূপ] ✓ commit
        </div>
      )}
      {writes.map((w, i) => {
        const written = i < done || (replayed && i === 2);
        const tone: Tone = written ? (replayed ? 'hit' : 'warn') : crashed && !withWal ? 'dead' : 'plain';
        return (
          <div key={w} style={{ position: 'absolute', left: 300 + i * 460, top: 380, width: 400, height: 120, borderRadius: 16, border: `5px solid ${TONES[tone].border}`, background: TONES[tone].bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 700, color: 'var(--text)' }}>
            {written ? '✓ ' : ''}
            {w}
          </div>
        );
      })}
      <VideoChip x={1450} y={580} tone="error" opacity={crashed && !replayed ? 1 : 0}>
        Crash!
      </VideoChip>
      <VideoChip x={960} y={680} tone="error" opacity={!withWal && crashed ? 1 : 0}>
        Parent পুরোনো → নতুন page কেউ চেনে না, 30 আর 40 হারাল
      </VideoChip>
      <VideoChip x={960} y={680} tone="ok" opacity={replayed ? 1 : 0}>
        Restart-এ WAL আবার চালানো → তিনটা page-ই ঠিক
      </VideoChip>
    </SceneFade>
  );
}

const RANGE_LEAVES = [
  [10, 20, 30],
  [40, 45, 50],
  [55, 60, 65],
  [70, 75, 80],
  [85, 90, 95],
];

function Range({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const down = sceneProgress(frame, scene, 0.1, 0.25);
  const across = sceneProgress(frame, scene, 0.4, 0.45);
  const reached = down >= 1 ? 1 + Math.min(2, Math.floor(across * 3)) : 0; // leaves 1..3 visited
  const w = pageWidth(3);
  const xs = RANGE_LEAVES.map((_, i) => 80 + i * (w + 40));
  const inRange = (k: number) => k >= 45 && k <= 75;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Range 45..75: একবার নামো, তারপর পাশে পাশে</VideoTitle>
      <PageBox x={810} y={220} keys={[40, 55, 70, 85]} tone={down > 0 ? 'internal' : 'plain'} label="root" />
      <Lines
        lines={[
          ...xs.map((x, i) => ({ x1: 860 + i * 80, y1: 220 + PAGE_H, x2: x + w / 2, y2: 520, color: i === 1 && down > 0.5 ? 'var(--accent)' : undefined, width: i === 1 && down > 0.5 ? 7 : 4 })),
          ...xs.slice(0, -1).map((x, i) => ({ x1: x + w, y1: 520 + PAGE_H / 2, x2: xs[i + 1]!, y2: 520 + PAGE_H / 2, color: i >= 1 && i + 1 <= reached ? 'var(--ok)' : 'var(--muted)', width: 5 })),
        ]}
      />
      {RANGE_LEAVES.map((keys, i) => {
        const visited = i >= 1 && i <= reached;
        return <PageBox key={i} x={xs[i]!} y={520} keys={keys} tone={visited ? 'hit' : 'leaf'} highlight={visited ? keys.filter(inRange) : []} label={i === 0 ? 'leaf → পাশের leaf' : undefined} />;
      })}
      <VideoChip x={960} y={740} tone="ok" opacity={reached >= 3 ? 1 : 0}>
        1 বার নামা + 2টা পাশের leaf = 4টা page
      </VideoChip>
    </SceneFade>
  );
}

function Recap({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const cards = [
    { title: 'গঠন', line: 'সমান মাপের page-এর tree' },
    { title: 'খোঁজা', line: 'root → leaf, 3-4 page' },
    { title: 'লেখা', line: 'জায়গায় বসে, ভরলে ভাগ' },
    { title: 'Crash', line: 'আগে WAL' },
    { title: 'Range', line: 'leaf → পাশের leaf' },
  ];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>মনে রাখো: B-tree</VideoTitle>
      {cards.map((c, i) => {
        const a = appear(sceneProgress(frame, scene), i, cards.length, 0.05, 0.5);
        return (
          <div
            key={c.title}
            style={{ position: 'absolute', left: 120 + i * 350, top: 300, width: 310, padding: '28px 24px', borderRadius: 22, border: '5px solid var(--c-database)', background: 'var(--surface)', opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}
          >
            <div style={{ fontSize: 32, color: 'var(--muted)' }}>{i + 1}</div>
            <div style={{ fontSize: 42, fontWeight: 700, color: 'var(--text)' }}>{c.title}</div>
            <div style={{ fontSize: 34, marginTop: 12, color: 'var(--text)' }}>{c.line}</div>
          </div>
        );
      })}
    </SceneFade>
  );
}

export default function BTreeVideo({ timeline }: LessonVideoCompositionProps) {
  return (
    <>
      <Intro scene={getScene(timeline, 'intro')} />
      <Lookup scene={getScene(timeline, 'lookup')} />
      <Branching scene={getScene(timeline, 'branching')} />
      <Split scene={getScene(timeline, 'split')} />
      <Wal scene={getScene(timeline, 'wal')} />
      <Range scene={getScene(timeline, 'range')} />
      <Recap scene={getScene(timeline, 'recap')} />
    </>
  );
}
