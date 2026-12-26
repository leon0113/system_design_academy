import type { CSSProperties, ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFade, VideoChip, VideoTitle } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { TimelineScene } from '@/components/video/timeline';
import type { LessonVideoCompositionProps } from '@/components/video/types';

/*
 * Video: SSTables and the LSM tree, drawn at 1920x1080.
 * Visuals stay between y=140 and y=800; captions sit below.
 */

const CELL_W = 150;
const CELL_H = 84;
const GAP = 18;

type Tone = 'plain' | 'memory' | 'disk' | 'hit' | 'miss' | 'skip' | 'dead';

const TONES: Record<Tone, { border: string; bg: string }> = {
  plain: { border: 'var(--border)', bg: 'var(--surface-2)' },
  memory: { border: 'var(--accent)', bg: 'var(--accent-soft)' },
  disk: { border: 'var(--c-database)', bg: 'var(--c-database-soft)' },
  hit: { border: 'var(--ok)', bg: 'var(--ok-soft)' },
  miss: { border: 'var(--warn)', bg: 'var(--warn-soft)' },
  skip: { border: 'var(--border)', bg: 'var(--surface)' },
  dead: { border: 'var(--error)', bg: 'var(--error-soft)' },
};

function Cell({ x, y, children, tone = 'plain', opacity = 1, width = CELL_W }: { x: number; y: number; children: ReactNode; tone?: Tone; opacity?: number; width?: number }) {
  const t = TONES[tone];
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height: CELL_H,
        borderRadius: 14,
        border: `5px solid ${t.border}`,
        background: t.bg,
        color: 'var(--text)',
        fontSize: 36,
        fontWeight: 700,
        fontFamily: 'ui-monospace, monospace',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
      }}
    >
      {children}
    </div>
  );
}

function Label({ x, y, children, style }: { x: number; y: number; children: ReactNode; style?: CSSProperties }) {
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 34, fontWeight: 700, color: 'var(--text)', ...style }}>{children}</div>;
}

function Area({ x, y, w, h, title, color }: { x: number; y: number; w: number; h: number; title: string; color: string }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 22, border: `4px dashed ${color}` }}>
      <div style={{ position: 'absolute', top: -26, left: 24, padding: '0 14px', background: 'var(--surface)', color, fontSize: 32, fontWeight: 700 }}>{title}</div>
    </div>
  );
}

const cellX = (left: number, i: number) => left + i * (CELL_W + GAP);
const appear = (p: number, i: number, count: number, from = 0, span = 0.5) => Math.min(1, Math.max(0, ((p - from) / span) * count - i));

/* ---------------- scenes ---------------- */

const UNSORTED = ['p7', 'p2', 'p9', 'p2', 'p5', 'p1'];

function Intro({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const left = 960 - (UNSORTED.length * (CELL_W + GAP) - GAP) / 2;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Hash index-এর দুটো সীমা</VideoTitle>
      <Label x={left} y={220}>Segment: আসার ক্রমে</Label>
      {UNSORTED.map((k, i) => (
        <Cell key={i} x={cellX(left, i)} y={280} tone="disk" opacity={appear(p, i, UNSORTED.length, 0, 0.3)}>
          {k}
        </Cell>
      ))}
      <Label x={left} y={430} style={{ opacity: sceneProgress(frame, scene, 0.3, 0.1) }}>
        Memory-তে hash map: প্রতিটা key
      </Label>
      {['p1', 'p2', 'p5', 'p7', 'p9'].map((k, i) => (
        <Cell key={k} x={cellX(left, i)} y={490} tone="memory" opacity={appear(p, i, 5, 0.32, 0.2)}>
          {k}
        </Cell>
      ))}
      <VideoChip x={600} y={720} tone="error" opacity={sceneProgress(frame, scene, 0.55, 0.08)}>
        কোটি key = memory শেষ
      </VideoChip>
      <VideoChip x={1320} y={720} tone="error" opacity={sceneProgress(frame, scene, 0.72, 0.08)}>
        p2 থেকে p5? range চলে না
      </VideoChip>
    </SceneFade>
  );
}

const SORTED = ['p1', 'p2', 'p3', 'p5', 'p6', 'p7', 'p8', 'p9'];
const SPARSE = [0, 3, 6]; // p1, p5, p8

function Sorted({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const left = 960 - (SORTED.length * (CELL_W + GAP) - GAP) / 2;
  const searching = p >= 0.55;
  const cursor = searching ? Math.min(2, Math.floor(sceneProgress(frame, scene, 0.6, 0.3) * 3)) : -1; // 0: p5, 1: p6, 2: done
  return (
    <SceneFade scene={scene}>
      <VideoTitle>SSTable: key ধরে সাজানো segment</VideoTitle>
      <Label x={left} y={200} style={{ opacity: sceneProgress(frame, scene, 0.25, 0.1) }}>
        Sparse index (memory): শুধু কয়েকটা key
      </Label>
      {SPARSE.map((i, n) => (
        <Cell key={i} x={cellX(left, i)} y={260} tone="memory" opacity={sceneProgress(frame, scene, 0.28 + n * 0.06, 0.06)}>
          {SORTED[i]}
        </Cell>
      ))}
      <Label x={left} y={410}>
        SSTable (disk)
      </Label>
      {SORTED.map((k, i) => {
        const tone: Tone = searching && i === 3 && cursor >= 0 ? (cursor === 0 ? 'miss' : 'plain') : searching && i === 4 && cursor >= 1 ? 'hit' : 'disk';
        return (
          <Cell key={k} x={cellX(left, i)} y={470} tone={tone} opacity={appear(p, i, SORTED.length, 0, 0.22)}>
            {k}
          </Cell>
        );
      })}
      <VideoChip x={960} y={680} tone="neutral" opacity={searching ? 1 : 0}>
        get(p6): p5 ≤ p6 &lt; p8 → p5-এর জায়গা থেকে পড়ো
      </VideoChip>
      <VideoChip x={960} y={770} tone="ok" opacity={cursor >= 1 ? 1 : 0}>
        2টা record পড়েই পাওয়া গেল
      </VideoChip>
    </SceneFade>
  );
}

const INCOMING = ['p8', 'p3', 'p6', 'p1'];

function Memtable({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const arrived = Math.min(INCOMING.length, Math.floor(sceneProgress(frame, scene, 0.12, 0.7) * (INCOMING.length + 0.999)));
  const inMem = INCOMING.slice(0, arrived).sort();
  return (
    <SceneFade scene={scene}>
      <VideoTitle>লেখা: আগে WAL, তারপর memtable</VideoTitle>
      <Label x={120} y={220}>
        আসছে
      </Label>
      {INCOMING.map((k, i) => (
        <Cell key={k} x={120} y={280 + i * 100} tone="plain" opacity={i < arrived ? 0.25 : 1}>
          {k}
        </Cell>
      ))}
      <Area x={460} y={240} w={1340} h={200} title="Memory: memtable (সবসময় সাজানো)" color="var(--accent)" />
      {inMem.map((k, i) => (
        <Cell key={k} x={cellX(520, i)} y={300} tone="memory">
          {k}
        </Cell>
      ))}
      <Area x={460} y={530} w={1340} h={200} title="Disk: WAL (আসার ক্রমে, শুধু শেষে যোগ)" color="var(--c-database)" />
      {INCOMING.slice(0, arrived).map((k, i) => (
        <Cell key={k} x={cellX(520, i)} y={590} tone="disk">
          {k}
        </Cell>
      ))}
      <VideoChip x={1130} y={790} tone="ok" opacity={p > 0.85 ? 1 : 0}>
        Crash হলে WAL আবার চালিয়ে memtable ফেরত
      </VideoChip>
    </SceneFade>
  );
}

function Flush({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const move = sceneProgress(frame, scene, 0.15, 0.4);
  const keys = ['p1', 'p3', 'p6', 'p8'];
  const walOpacity = 1 - sceneProgress(frame, scene, 0.6, 0.1);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Memtable ভরলে: একটানা disk-এ, নতুন SSTable</VideoTitle>
      <Area x={160} y={220} w={760} h={180} title="Memory: memtable" color="var(--accent)" />
      <Area x={160} y={500} w={1600} h={300} title="Disk" color="var(--c-database)" />
      {keys.map((k, i) => (
        <Cell key={k} x={cellX(200, i)} y={268 + move * 300} tone={move >= 1 ? 'disk' : 'memory'}>
          {k}
        </Cell>
      ))}
      <Label x={200} y={530} style={{ opacity: sceneProgress(frame, scene, 0.5, 0.1) }}>
        SSTable 3 (নতুন)
      </Label>
      <Label x={1000} y={540} style={{ opacity: walOpacity }}>
        WAL: p8 p3 p6 p1
      </Label>
      <Label x={1000} y={600} style={{ opacity: sceneProgress(frame, scene, 0.62, 0.1) }}>
        WAL: খালি
      </Label>
      <Label x={1000} y={660} style={{ color: 'var(--muted)' }}>
        SSTable 2 · SSTable 1 (পুরোনো)
      </Label>
      <VideoChip x={1340} y={310} tone="ok" opacity={sceneProgress(frame, scene, 0.7, 0.1)}>
        লেখা সবসময় পরপর → দ্রুত
      </VideoChip>
    </SceneFade>
  );
}

const TABLES = [
  { id: 3, keys: ['p3', 'p4✝', 'p8'], has: false },
  { id: 2, keys: ['p2', 'p4', 'p7'], has: false },
  { id: 1, keys: ['p1', 'p4', 'p6', 'p9'], has: true },
];

function Read({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const p = sceneProgress(frame, scene);
  const step = Math.floor(sceneProgress(frame, scene, 0.1, 0.55) * 4.999); // 0 memtable, 1..3 tables, 4 done
  const missingPhase = p >= 0.72;
  return (
    <SceneFade scene={scene}>
      <VideoTitle>{missingPhase ? 'যে key নেই: Bloom filter disk read বাঁচায়' : 'খোঁজা: memtable, তারপর নতুন থেকে পুরোনো'}</VideoTitle>
      <VideoChip x={300} y={230} tone="neutral">
        {missingPhase ? 'get(p5)' : 'get(p6)'}
      </VideoChip>
      <Cell x={560} y={190} width={440} tone={step >= 0 ? 'miss' : 'memory'}>
        memtable: নেই
      </Cell>
      {TABLES.map((t, row) => {
        const y = 330 + row * 150;
        const reached = missingPhase || step >= row + 1;
        const bloomNo = missingPhase ? true : !t.has;
        const tone: Tone = !reached ? 'plain' : bloomNo ? 'skip' : 'hit';
        return (
          <div key={t.id}>
            <Label x={160} y={y + 20}>
              SSTable {t.id}
            </Label>
            <Cell x={440} y={y} width={300} tone={!reached ? 'plain' : bloomNo ? 'hit' : 'miss'}>
              {!reached ? 'Bloom' : bloomNo ? 'Bloom: নেই' : 'Bloom: হয়তো'}
            </Cell>
            {t.keys.map((k, i) => (
              <Cell key={k} x={cellX(800, i)} y={y} tone={tone === 'hit' && k === 'p6' ? 'hit' : tone === 'skip' ? 'skip' : k.endsWith('✝') ? 'dead' : 'disk'} opacity={tone === 'skip' ? 0.35 : 1}>
                {k}
              </Cell>
            ))}
          </div>
        );
      })}
      <VideoChip x={960} y={790} tone="ok" opacity={!missingPhase && step >= 3 ? 1 : 0}>
        দুটো SSTable disk না পড়েই বাদ · 1টা disk read
      </VideoChip>
      <VideoChip x={960} y={790} tone="ok" opacity={missingPhase ? 1 : 0}>
        তিনটা Bloom-ই বলল নেই → 0টা disk read
      </VideoChip>
    </SceneFade>
  );
}

const MERGED = ['p1', 'p2', 'p3', 'p6', 'p7', 'p8', 'p9'];

function Compact({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const fadeOld = sceneProgress(frame, scene, 0.15, 0.3);
  const build = sceneProgress(frame, scene, 0.4, 0.45);
  return (
    <SceneFade scene={scene}>
      <VideoTitle>Compaction: merge sort-এর মতো মেলানো</VideoTitle>
      {TABLES.map((t, row) => {
        const y = 200 + row * 120;
        return (
          <div key={t.id} style={{ opacity: 1 - fadeOld * 0.7 }}>
            <Label x={160} y={y + 20}>
              SSTable {t.id}
            </Label>
            {t.keys.map((k, i) => {
              const stale = (k === 'p4' && t.id < 3) || k.endsWith('✝');
              return (
                <Cell key={k} x={cellX(480, i)} y={y} tone={stale && fadeOld > 0.5 ? 'dead' : 'disk'} opacity={stale ? 1 - fadeOld * 0.6 : 1}>
                  {k}
                </Cell>
              );
            })}
          </div>
        );
      })}
      <Label x={160} y={622}>
        নতুন SSTable
      </Label>
      {MERGED.map((k, i) => (
        <Cell key={k} x={cellX(480, i)} y={600} tone="hit" opacity={appear(build, i, MERGED.length, 0, 1)}>
          {k}
        </Cell>
      ))}
      <VideoChip x={960} y={770} tone="ok" opacity={sceneProgress(frame, scene, 0.85, 0.08)}>
        p4 মুছে ফেলা: tombstone আর পুরোনো দুটো মান, সব বাদ
      </VideoChip>
    </SceneFade>
  );
}

function Recap({ scene }: { scene: TimelineScene }) {
  const frame = useCurrentFrame();
  const cards = [
    { title: 'লেখা', line: 'WAL + memtable' },
    { title: 'ভরলে', line: 'সাজানো SSTable' },
    { title: 'খোঁজা', line: 'Bloom filter আগে' },
    { title: 'Background', line: 'compaction' },
    { title: 'ফল', line: 'দ্রুত লেখা, range চলে' },
  ];
  return (
    <SceneFade scene={scene}>
      <VideoTitle>মনে রাখো: LSM tree</VideoTitle>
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

export default function LsmTreeVideo({ timeline }: LessonVideoCompositionProps) {
  return (
    <>
      <Intro scene={getScene(timeline, 'intro')} />
      <Sorted scene={getScene(timeline, 'sorted')} />
      <Memtable scene={getScene(timeline, 'memtable')} />
      <Flush scene={getScene(timeline, 'flush')} />
      <Read scene={getScene(timeline, 'read')} />
      <Compact scene={getScene(timeline, 'compact')} />
      <Recap scene={getScene(timeline, 'recap')} />
    </>
  );
}
