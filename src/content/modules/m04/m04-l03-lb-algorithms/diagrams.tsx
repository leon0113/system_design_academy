import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { ALGOS, POOLS, keyOf, remap, simulate, weightsFor, type Algo, type HashMode, type PoolKind } from './algo-model';

/* ------------------------------------------------------------------ */
/* Diagram: round robin, least connections and IP hash, request by request */
/* ------------------------------------------------------------------ */

const server = (id: string, label: string, y: number): DiagramNode => ({
  id, type: 'server', label, x: 560, y,
  info: {
    what: 'একই Node.js API-র একটা copy, 6টা request একসাথে চালাতে পারে।',
    why: 'Pool-এর সদস্য; load balancer এদের মধ্যে কাজ ভাগ করে।',
    ifFails: 'যে নিয়মই হোক, load balancer টের না পাওয়া পর্যন্ত এখানে request পাঠাতে থাকে।',
  },
});

const nodes: DiagramNode[] = [
  {
    id: 'users', type: 'user', label: 'Customer-রা', x: 0, y: 150,
    info: {
      what: 'হাজার হাজার browser আর app; বেশিরভাগ request ছোট, কিছু বড় (order export, report)।',
      why: 'কোন request কত বড়, load balancer আগে থেকে জানে না।',
      ifFails: 'একজন user চলে গেলে বাকিদের কিছু হয় না।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load balancer', x: 280, y: 150,
    info: {
      what: 'প্রতিটা request-এর জন্য একটা নিয়ম (algorithm) মেনে server বাছে।',
      why: 'নিয়মটাই ঠিক করে কাজ সমান ভাগ হবে কি না।',
      ifFails: 'সব request থেমে যায়; তাই একে জোড়ায় বা managed সেবা হিসেবে চালানো হয় (lesson 1)।',
    },
  },
  server('a1', 'app-1', 30),
  server('a2', 'app-2', 150),
  server('a3', 'app-3', 270),
];

const edges: DiagramEdge[] = [
  { id: 'u-lb', from: 'users', to: 'lb' },
  { id: 'lb-1', from: 'lb', to: 'a1' },
  { id: 'lb-2', from: 'lb', to: 'a2' },
  { id: 'lb-3', from: 'lb', to: 'a3' },
];

const steps: DiagramStep[] = [
  { text: 'Round robin: request 1 গেল app-1-এ, 2 গেল app-2-এ, 3 গেল app-3-এ। Load balancer শুধু একটা counter রাখে।', activeNodes: ['users', 'lb', 'a1', 'a2', 'a3'], activeEdges: ['u-lb', 'lb-1', 'lb-2', 'lb-3'], states: { a1: 'active', a2: 'active', a3: 'active' } },
  { text: 'কিন্তু request 2 ছিল একটা order export: 800 ms লাগবে। পরের পালাগুলোতেও app-2-এ export পড়ল। এখন app-2-এর 6টা slot-ই ব্যস্ত।', activeNodes: ['lb', 'a2'], activeEdges: ['lb-2'], states: { a2: 'overloaded' } },
  { text: 'Round robin এটা দেখে না। পালা এলে নতুন ছোট request-ও app-2-এ পাঠায়; সেটা লাইনে দাঁড়ায়, অথচ app-1 আর app-3 প্রায় খালি।', activeNodes: ['lb', 'a1', 'a2', 'a3'], activeEdges: ['lb-2'], states: { a2: 'overloaded', a1: 'normal', a3: 'normal' } },
  { text: 'Least connections: load balancer গুনে রাখে কার কাছে কতগুলো request চলছে। এখন app-1: 1, app-2: 6, app-3: 2। নতুন request যায় app-1-এ।', activeNodes: ['lb', 'a1', 'a2', 'a3'], activeEdges: ['lb-1'], states: { a1: 'active', a2: 'busy' } },
  { text: 'সাবধান: app-3-এ database-এর password ভুল, প্রতিটা request 2 ms-এ 500 দেয়। তার চলমান সংখ্যা সবসময় 0, তাই least connections সবচেয়ে বেশি request সেখানেই পাঠায়।', activeNodes: ['lb', 'a3'], activeEdges: ['lb-3'], states: { a3: 'down' } },
  { text: 'IP hash: একই IP সবসময় একই server-এ। কিন্তু একটা mobile operator-এর NAT IP-এর পেছনে হাজারো user; তাদের সবাই app-2-এ গিয়ে পড়ে।', activeNodes: ['users', 'lb', 'a2'], activeEdges: ['u-lb', 'lb-2'], states: { a2: 'overloaded' } },
];

export function AlgorithmFlowDiagram() {
  return <FlowDiagram title="একই pool, তিনটা নিয়ম" nodes={nodes} edges={edges} steps={steps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Lab: algorithms under slow requests, a slow server and a broken one  */
/* ------------------------------------------------------------------ */

function ms(v: number): string {
  return v >= 10000 ? `${(v / 1000).toFixed(0)} s` : v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${Math.round(v)} ms`;
}

function latencyTone(v: number): 'ok' | 'warn' | 'error' {
  return v > 2000 ? 'error' : v > 900 ? 'warn' : 'ok';
}

export function AlgorithmLab() {
  const [algo, setAlgo] = useState<Algo>('rr');
  const [pool, setPool] = useState<PoolKind>('equal');
  const [rps, setRps] = useState(100);
  const [slowPct, setSlowPct] = useState(10);
  const all = useMemo(
    () => ALGOS.map((a) => ({ ...a, r: simulate({ algo: a.value, pool, rps, slowPct }) })),
    [pool, rps, slowPct],
  );
  const cur = all.find((a) => a.value === algo)!.r;
  const weights = weightsFor(pool);
  return (
    <SimulationFrame
      title="Algorithm lab: কে কত কাজ পায়, কে কত অপেক্ষা করে"
      instruction="শুরুতে round robin, সমান server। Traffic 130 করো, তারপর least connections বাছো: p95 কতটা নামল? এরপর 's3 পুরনো' বাছো, তারপর 's3 ভাঙা'। প্রতিবার নিচের টেবিলে ছয়টা নিয়ম পাশাপাশি দেখো।"
      controls={
        <div className="space-y-3">
          <Choice label="নিয়ম" value={algo} onChange={setAlgo} options={ALGOS} />
          <Choice label="Server pool" value={pool} onChange={setPool} options={POOLS} />
          <Slider label="Traffic" value={rps} min={40} max={150} step={10} onChange={setRps} unit="rps" />
          <Slider label="ধীর request (800 ms)" value={slowPct} min={0} max={20} onChange={setSlowPct} unit="%" />
        </div>
      }
      simplifications={[
        '3টা server, প্রতিটায় 6টা slot; বাকি request লাইনে দাঁড়ায়। ছোট request 40 ms, ধীর request 800 ms। পুরনো server-এ সব কাজ দ্বিগুণ সময় নেয়।',
        `Weighted round robin-এর weight: ${weights.join(':')} (পুরনো server-এর বেলায় 2:2:1)। IP hash-এ একটা NAT IP থেকে 30% request আসে।`,
        '60 সেকেন্ডের একই বানানো traffic সব নিয়মে চালানো হয়। সংখ্যাগুলো তুলনার জন্য, আসল benchmark না।',
      ]}
    >
      <div className="space-y-4" aria-live="polite">
        <ul className="space-y-1">
          {cur.share.map((sh, i) => (
            <li key={i} className="flex items-center gap-2 text-sm">
              <span className="w-12 shrink-0">s{i + 1}</span>
              <span className="h-3 rounded bg-[var(--c-server)]" style={{ width: `${sh * 100}%`, minWidth: sh > 0 ? 2 : 0 }} aria-hidden />
              <span className="shrink-0 tabular-nums">{(sh * 100).toFixed(0)}%</span>
              <span className="shrink-0 text-muted tabular-nums">লাইনে সর্বোচ্চ {cur.maxQueue[i]}</span>
            </li>
          ))}
        </ul>
        <div className="grid gap-2 sm:grid-cols-2">
          <Readout label="p50 (সাধারণ request)" value={ms(cur.p50)} tone={latencyTone(cur.p50)} />
          <Readout label="p95" value={ms(cur.p95)} tone={latencyTone(cur.p95)} />
          <Readout label="p99" value={ms(cur.p99)} tone={latencyTone(cur.p99)} />
          <Readout label="Error (500)" value={cur.errorPct.toFixed(1)} unit="%" tone={cur.errorPct > 0 ? 'error' : 'ok'} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">একই traffic-এ ছয়টা নিয়মের তুলনা</caption>
            <thead>
              <tr className="border-b border-line text-left">
                <th className="py-1 pr-2 font-semibold">নিয়ম</th>
                <th className="py-1 pr-2 font-semibold">p95</th>
                <th className="py-1 pr-2 font-semibold">Error</th>
                <th className="py-1 font-semibold">সবচেয়ে বেশি ভাগ</th>
              </tr>
            </thead>
            <tbody>
              {all.map((a) => (
                <tr key={a.value} className={`border-b border-line ${a.value === algo ? 'bg-[var(--surface-2)] font-semibold' : ''}`}>
                  <td className="py-1 pr-2">{a.value === algo ? '▶ ' : ''}{a.label}</td>
                  <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{ms(a.r.p95)}</td>
                  <td className="whitespace-nowrap py-1 pr-2 tabular-nums">{a.r.errorPct.toFixed(0)}%</td>
                  <td className="py-1 tabular-nums">{(Math.max(...a.r.share) * 100).toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: which clients move when the pool size changes                   */
/* ------------------------------------------------------------------ */

const MODES: { value: HashMode; label: string }[] = [
  { value: 'mod', label: 'hash(IP) % N' },
  { value: 'ring', label: 'Consistent hashing (এক ঝলক)' },
];

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

const GRID = 24;

export function RemapLab() {
  const [from, setFrom] = useState(3);
  const [to, setTo] = useState(4);
  const [mode, setMode] = useState<HashMode>('mod');
  const r = useMemo(() => remap(from, to, mode), [from, to, mode]);
  const ideal =
    mode === 'mod'
      ? 100 - (Math.min(from, to) / ((from * to) / gcd(from, to))) * 100
      : (Math.abs(to - from) / Math.max(from, to)) * 100;
  return (
    <SimulationFrame
      title="Remap lab: server বাড়ালে কোন client সরে যায়"
      instruction="3 থেকে 4 server করো: কত % client নতুন server পেল? 10 থেকে 11 করো। তারপর 'Consistent hashing' বেছে একই কাজ করো।"
      controls={
        <div className="space-y-3">
          <Choice label="নিয়ম" value={mode} onChange={setMode} options={MODES} />
          <Slider label="আগে server" value={from} min={2} max={12} onChange={setFrom} unit="টা" />
          <Slider label="পরে server" value={to} min={2} max={12} onChange={setTo} unit="টা" />
        </div>
      }
      simplifications={[
        `10,000টা বানানো client IP; নিচে প্রথম ${GRID}টা দেখানো। Consistent hashing-এ প্রতিটা server ring-এ 100টা বিন্দু পায়; পুরো ব্যাখ্যা পরের module-এ।`,
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid gap-2 sm:grid-cols-2">
          <Readout label="যে client-দের server বদলাল" value={r.movedPct.toFixed(1)} unit="%" tone={r.movedPct > 50 ? 'error' : r.movedPct > ideal + 5 || r.movedPct > 30 ? 'warn' : 'ok'} />
          <Readout label={mode === 'mod' ? 'অঙ্কে যা হওয়ার কথা' : 'অন্তত যতটা সরতেই হবে'} value={ideal.toFixed(1)} unit="%" />
        </div>
        <ul className="grid grid-cols-2 gap-1 text-xs sm:grid-cols-4" aria-label="প্রথম কয়েকটা client-এর আগের আর পরের server">
          {Array.from({ length: GRID }, (_, i) => {
            const b = r.before[i] ?? 0;
            const a = r.after[i] ?? 0;
            const moved = b !== a;
            return (
              <li key={i} className={`rounded border px-1.5 py-1 tabular-nums ${moved ? 'border-[var(--warn)] font-semibold' : 'border-line text-muted'}`}>
                <span className="block">{keyOf(i + 1)}</span>
                <span>s{b + 1} → s{a + 1}{moved ? ' (সরেছে)' : ''}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </SimulationFrame>
  );
}
