import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramGroup, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Readout, Slider } from '@/components/simulation/controls';
import { LazyLineChart } from '@/components/simulation/LazyLineChart';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { makeSample, mean, percentile, queueStats, tailAmplification } from './latency-model';

const ms = (v: number) => (Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : '∞');

/* ------------------------------------------------------------------ */
/* Diagram: where the time of one request goes                          */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'client', type: 'client', label: 'Browser', x: 0, y: 100,
    info: {
      what: 'Customer যেখানে "Add to cart" চাপে, আর উত্তর না আসা পর্যন্ত অপেক্ষা করে।',
      why: 'Customer যে সময়টা টের পায় (response time), সেটা এখান থেকেই মাপা উচিত। Server-এর log এই সময়ের একটা অংশই দেখে।',
      ifFails: 'Customer-এর network ধীর হলে server ঠিক থাকলেও তার অভিজ্ঞতা ধীর।',
    },
  },
  {
    id: 'queue', type: 'queue', label: 'অপেক্ষার লাইন', x: 240, y: 100,
    info: {
      what: 'Server আগের request-গুলো নিয়ে ব্যস্ত থাকলে নতুন request এখানে অপেক্ষা করে। Node.js-এ এটা event loop-এর কাজের তালিকা, বা OS-এর connection backlog।',
      why: 'Server একসাথে অল্প কয়েকটা কাজই করতে পারে (CPU core সীমিত)। বাকিদের লাইনে দাঁড়াতে হয়।',
      ifFails: 'লাইন বাড়তে থাকলে অপেক্ষাই response time-এর বড় অংশ হয়ে যায়, আর শেষে request timeout হয়।',
    },
  },
  {
    id: 'api', type: 'server', label: 'Node.js API', x: 470, y: 100,
    info: {
      what: 'Request-এর আসল কাজ: cart পড়া, দাম মেলানো, database-এ লেখা।',
      why: 'এই অংশের সময়কে service time বলে। Server-এর log সাধারণত শুধু এটুকু মাপে।',
      ifFails: 'API বন্ধ হলে request লাইনেই আটকে থাকে, বা সাথে সাথে error।',
    },
  },
  {
    id: 'db', type: 'database', label: 'Database', x: 470, y: 270,
    info: {
      what: 'Cart আর product-এর data রাখে।',
      why: 'API-র service time-এর ভেতরে database-এর query-র সময়ও আছে।',
      ifFails: 'Database ধীর হলে service time বাড়ে, তাতে লাইনও লম্বা হয়।',
    },
  },
];

const groups: DiagramGroup[] = [
  { id: 'machine', label: 'Server machine', x: 215, y: 55, width: 470, height: 140 },
];

const edges: DiagramEdge[] = [
  { id: 'c-q', from: 'client', to: 'queue', label: 'network' },
  { id: 'q-a', from: 'queue', to: 'api' },
  { id: 'a-d', from: 'api', to: 'db', fromSide: 'bottom', toSide: 'top' },
  { id: 'a-c', from: 'api', to: 'client', label: 'response', fromSide: 'top', toSide: 'top', dashed: true },
];

const steps: DiagramStep[] = [
  {
    text: 'Customer "Add to cart" চাপল। Request network দিয়ে server-এ পৌঁছাতে 40 ms। ঘড়ি চলছে: 40 ms।',
    activeNodes: ['client'],
    activeEdges: ['c-q'],
  },
  {
    text: 'Server তখন আগের request-গুলো নিয়ে ব্যস্ত। এই request লাইনে দাঁড়াল, অপেক্ষা 120 ms। এটা queueing delay। কেউ এর ওপর কাজ করছে না, তবু সময় যাচ্ছে। ঘড়ি: 160 ms।',
    activeNodes: ['queue'],
    states: { queue: 'busy' },
  },
  {
    text: 'এবার API কাজ শুরু করল: cart পড়ল, database-এ লিখল। কাজের আসল সময় (service time) 30 ms। ঘড়ি: 190 ms।',
    activeNodes: ['api', 'db'],
    activeEdges: ['q-a', 'a-d'],
  },
  {
    text: 'Response network দিয়ে ফিরল, আরও 40 ms। Customer উত্তর পেল 230 ms পরে। এটাই response time: network + অপেক্ষা + কাজ + network।',
    activeNodes: ['client', 'api'],
    activeEdges: ['a-c'],
  },
  {
    text: 'Server-এর log লিখল: "request took 30 ms"। কারণ log শুধু কাজের সময় দেখে। Customer-এর 230 ms-এর মধ্যে 200 ms log-এর চোখের আড়ালে। তাই response time customer-এর দিক থেকে মাপতে হয়।',
    activeNodes: ['client', 'queue', 'api'],
    states: { queue: 'busy' },
  },
];

export function ResponseTimeDiagram() {
  return <FlowDiagram title="একটা request-এর সময় কোথায় যায়" nodes={nodes} edges={edges} groups={groups} steps={steps} height={380} />;
}

/* ------------------------------------------------------------------ */
/* Simulation 1: mean vs percentiles on 100 requests                    */
/* ------------------------------------------------------------------ */

export function PercentileLab() {
  const [slowCount, setSlowCount] = useState(5);
  const [slowMs, setSlowMs] = useState(3000);

  const sample = useMemo(() => makeSample({ slowCount, slowMs }), [slowCount, slowMs]);
  const stats = useMemo(
    () => ({ avg: mean(sample), p50: percentile(sample, 50), p95: percentile(sample, 95), p99: percentile(sample, 99), max: sample[sample.length - 1] ?? 0 }),
    [sample],
  );

  const W = 600;
  const H = 220;
  const top = Math.max(stats.max, 300);
  const barW = W / 100;
  const y = (v: number) => H - (v / top) * H;

  const controls = (
    <>
      <Slider label="100টার মধ্যে কয়টা request ধীর" value={slowCount} min={0} max={20} unit="টা" onChange={setSlowCount} />
      <Slider label="ধীর request মোটামুটি কত ধীর" value={slowMs} min={500} max={6000} step={100} unit="ms" onChange={setSlowMs} />
    </>
  );

  return (
    <SimulationFrame
      title="Percentile lab: গড় কী লুকায়"
      instruction="শুরুতে 100টার মধ্যে 5টা ধীর। গড় আর p50 তুলনা করো। এবার ধীর request 0 করো, তারপর 1, 2, 3 করে বাড়াও আর দেখো কোন সংখ্যা আগে নড়ে।"
      controls={controls}
      simplifications={[
        'দ্রুত request-গুলো 80 থেকে 240 ms-এর মধ্যে সমানভাবে ছড়ানো ধরা হয়েছে। বাস্তবের বণ্টন এমন পরিপাটি না।',
        'ধীর request-গুলো তোমার বেছে নেওয়া মানের 0.8 থেকে 1.2 গুণের মধ্যে।',
        'Percentile হিসাব nearest-rank পদ্ধতিতে: সাজিয়ে ceil(p/100 × n) নম্বর জায়গার মান। অন্য tool সামান্য আলাদা পদ্ধতি ব্যবহার করতে পারে।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="গড় (mean)" value={ms(stats.avg)} unit="ms" tone={stats.avg > stats.p50 * 1.5 ? 'warn' : 'neutral'} />
          <Readout label="p50 (median)" value={ms(stats.p50)} unit="ms" />
          <Readout label="p95" value={ms(stats.p95)} unit="ms" tone={stats.p95 > 1000 ? 'error' : 'neutral'} />
          <Readout label="p99" value={ms(stats.p99)} unit="ms" tone={stats.p99 > 1000 ? 'error' : 'neutral'} />
          <Readout label="সবচেয়ে ধীর" value={ms(stats.max)} unit="ms" />
        </div>

        <figure>
          <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full" role="img" aria-label={`100টা request দ্রুত থেকে ধীর সাজানো। গড় ${ms(stats.avg)} ms, p50 ${ms(stats.p50)} ms, p99 ${ms(stats.p99)} ms।`}>
            {sample.map((v, i) => (
              <rect key={i} x={i * barW + 0.5} y={y(v)} width={Math.max(barW - 1, 1)} height={H - y(v)} fill={v >= 1000 ? 'var(--error)' : 'var(--c-server)'} opacity={0.85} />
            ))}
            <line x1={0} x2={W} y1={y(stats.avg)} y2={y(stats.avg)} stroke="var(--warn)" strokeWidth={2} strokeDasharray="6 4" />
            <text x={4} y={Math.max(y(stats.avg) - 4, 12)} fontSize={12} fill="var(--warn)">গড় {ms(stats.avg)} ms</text>
            {[50, 95, 99].map((p) => (
              <g key={p}>
                <line x1={(p - 0.5) * barW} x2={(p - 0.5) * barW} y1={0} y2={H} stroke="var(--text)" strokeWidth={1} strokeDasharray="2 3" />
                <text x={(p - 0.5) * barW} y={H + 16} fontSize={12} textAnchor="middle" fill="var(--text)">p{p}</text>
              </g>
            ))}
          </svg>
          <figcaption className="text-xs text-muted">
            প্রতিটা দাগ একটা request, বাঁ দিকে সবচেয়ে দ্রুত। লাল দাগ মানে 1 সেকেন্ড বা বেশি। ডোরাকাটা হলুদ রেখা গড়। খাড়া রেখাগুলো দেখায় p50, p95, p99 কোন request-এর ওপর পড়ে।
          </figcaption>
        </figure>

        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          {slowCount === 0 && 'কোনো ধীর request নেই। গড় আর p50 প্রায় সমান, সব সংখ্যাই একই গল্প বলে।'}
          {slowCount > 0 && slowCount < 5 && `মাত্র ${slowCount}টা ধীর request গড়কে ${ms(stats.avg - percentile(makeSample({ slowCount: 0, slowMs }), 50))} ms টেনে তুলেছে, কিন্তু p50 প্রায় নড়েনি। p95-ও কিছু দেখাচ্ছে না, শুধু p99 আর সবচেয়ে ধীরটা সত্যিটা বলে।`}
          {slowCount === 5 && 'ঠিক 5টা ধীর, তাই p95 এখনো শেষ দ্রুত request-এর ওপর। একটা বাড়ালেই p95 লাফ দেবে। p99 আগে থেকেই বলছে প্রতি 100 জনে কয়েকজন কয়েক সেকেন্ড অপেক্ষা করছে।'}
          {slowCount > 5 && `${slowCount}% request ধীর, তাই p95-ও এখন সেকেন্ডের ঘরে। গড় ${ms(stats.avg)} ms দেখে কেউ বুঝবে না যে প্রতি 100 জনে ${slowCount} জন কয়েক সেকেন্ড বসে আছে।`}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Simulation 2: throughput, utilization and queueing                   */
/* ------------------------------------------------------------------ */

const SERVICE_RATE = 100;

export function QueueLab() {
  const [arrival, setArrival] = useState(50);
  const r = useMemo(() => queueStats({ arrivalRate: arrival, serviceRate: SERVICE_RATE }), [arrival]);

  const curve = useMemo(() => {
    const points: Record<string, number>[] = [];
    for (let a = 10; a <= 97; a += 3) {
      const q = queueStats({ arrivalRate: a, serviceRate: SERVICE_RATE });
      points.push({ load: a, mean: Math.round(q.meanMs), p99: Math.round(q.p99Ms) });
    }
    return points;
  }, []);

  const controls = <Slider label="প্রতি সেকেন্ডে আসা request" value={arrival} min={10} max={120} step={5} unit="req/s" onChange={setArrival} />;

  return (
    <SimulationFrame
      title="Queue lab: ব্যস্ততা বাড়লে অপেক্ষা কীভাবে বাড়ে"
      instruction="Server সেকেন্ডে সর্বোচ্চ 100টা request শেষ করতে পারে। 50 থেকে শুরু করে 80, 90, 95 করো। শেষে 100-এর ওপরে নাও।"
      controls={controls}
      simplifications={[
        'একটা worker, request আসে এলোমেলো সময়ে, প্রতিটার কাজের সময়ও এলোমেলো, গড়ে 10 ms (queueing theory-র M/M/1 model)।',
        'Timeout বা request বাদ দেওয়া ধরা হয়নি। বাস্তবে লাইন অসীম হয় না, তার আগেই request ব্যর্থ হয়।',
        'Network-এর সময় এখানে নেই, শুধু server-এ অপেক্ষা আর কাজ।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="Server কত ব্যস্ত" value={`${Math.round(Math.min(r.utilization, 1) * 100)}%`} tone={r.utilization >= 1 ? 'error' : r.utilization >= 0.85 ? 'warn' : 'ok'} />
          <Readout label="Throughput" value={ms(r.throughput)} unit="req/s" />
          <Readout label="গড় response time" value={ms(r.meanMs)} unit={r.stable ? 'ms' : undefined} />
          <Readout label="p50" value={ms(r.p50Ms)} unit={r.stable ? 'ms' : undefined} />
          <Readout label="p99" value={ms(r.p99Ms)} unit={r.stable ? 'ms' : undefined} tone={!r.stable || r.p99Ms > 1000 ? 'error' : r.p99Ms > 300 ? 'warn' : 'neutral'} />
        </div>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          {r.stable && r.utilization < 0.7 && 'Server-এর হাতে সময় আছে। বেশিরভাগ request এসেই কাজ পায়, লাইন ছোট।'}
          {r.stable && r.utilization >= 0.7 && r.utilization < 0.9 && 'ব্যস্ততা 70% পার হওয়ার পর থেকে অপেক্ষা দ্রুত বাড়ছে। Throughput এখনো বাড়ছে, কিন্তু প্রতিটা বাড়তি request সবার অপেক্ষা বাড়াচ্ছে।'}
          {r.stable && r.utilization >= 0.9 && `কাজের সময় এখনো গড়ে 10 ms, কিন্তু গড় response time ${ms(r.meanMs)} ms। বাকিটা পুরোটাই লাইনে দাঁড়ানো। p99 ${ms(r.p99Ms)} ms।`}
          {!r.stable && `Request আসছে ${arrival}/সেকেন্ড, শেষ হচ্ছে সর্বোচ্চ 100/সেকেন্ড। প্রতি সেকেন্ডে লাইনে ${arrival - SERVICE_RATE}টা করে জমছে, কখনো খালি হবে না। Throughput 100-এ আটকে গেছে, আর response time বাড়তেই থাকবে যতক্ষণ না request timeout হয়।`}
        </p>
        <div>
          <p className="text-sm font-semibold">ব্যস্ততা অনুযায়ী response time (ms)</p>
          <p className="text-xs text-muted">X অক্ষে প্রতি সেকেন্ডে আসা request (capacity 100)। রেখা প্রথমে প্রায় সমান, শেষে খাড়া হয়ে ওপরে ওঠে।</p>
          <LazyLineChart
            data={curve}
            xKey="load"
            xLabel="আসা request (req/s)"
            yLabel="Response time"
            formatY={(v) => `${v.toLocaleString('en-US')} ms`}
            marker={{ x: Math.min(97, Math.max(10, arrival)), label: 'এখন' }}
            series={[
              { key: 'mean', label: 'গড়', color: 'var(--c-server)' },
              { key: 'p99', label: 'p99', color: 'var(--error)', dashed: true },
            ]}
            height={240}
          />
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Simulation 3: tail latency amplification                             */
/* ------------------------------------------------------------------ */

export function TailLab() {
  const [calls, setCalls] = useState(10);
  const [slowTenths, setSlowTenths] = useState(10); // 10 = 1.0%

  const slowFraction = slowTenths / 1000;
  const pageSlow = tailAmplification(calls, slowFraction);
  const filled = Math.round(pageSlow * 100);

  const controls = (
    <>
      <Slider label="একটা page বানাতে কয়টা backend call" value={calls} min={1} max={100} unit="টা" onChange={setCalls} />
      <Slider label="প্রতিটা call ধীর হওয়ার সম্ভাবনা" value={slowTenths} min={1} max={50} onChange={setSlowTenths} format={(v) => `${(v / 10).toFixed(1)}%`} />
    </>
  );

  return (
    <SimulationFrame
      title="Tail lab: অনেক call মানে বেশি ধীর page"
      instruction="প্রতিটা call মাত্র 1% সময় ধীর। এবার call-এর সংখ্যা 1 থেকে 10, 50, 100 করো।"
      controls={controls}
      simplifications={[
        'Call-গুলো একসাথে (parallel) চলে, তাই page অপেক্ষা করে সবচেয়ে ধীরটার জন্য। একটা call ধীর হলেই page ধীর।',
        'প্রতিটা call স্বাধীনভাবে ধীর হয় ধরা হয়েছে। বাস্তবে একই ব্যস্ত server-এর call-গুলো একসাথে ধীর হতে পারে।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2" aria-live="polite">
          <Readout label="একটা call ধীর হওয়ার সম্ভাবনা" value={`${(slowFraction * 100).toFixed(1)}%`} />
          <Readout label="পুরো page ধীর হওয়ার সম্ভাবনা" value={`${(pageSlow * 100).toFixed(1)}%`} tone={pageSlow > 0.2 ? 'error' : pageSlow > 0.05 ? 'warn' : 'ok'} />
        </div>
        <figure>
          <svg viewBox="0 0 200 100" className="mx-auto w-full max-w-sm" role="img" aria-label={`100টা page load-এর মধ্যে প্রায় ${filled}টা ধীর`}>
            {Array.from({ length: 100 }, (_, i) => (
              <rect key={i} x={(i % 20) * 10 + 1} y={Math.floor(i / 20) * 20 + 2} width={8} height={16} rx={1.5} fill={i < filled ? 'var(--error)' : 'var(--c-server)'} opacity={i < filled ? 0.9 : 0.35} />
            ))}
          </svg>
          <figcaption className="text-center text-xs text-muted">প্রতিটা ঘর একটা page load। লাল ঘর মানে অন্তত একটা call ধীর ছিল, তাই customer-এর কাছে পুরো page ধীর। এখন 100-এ প্রায় {filled}টা।</figcaption>
        </figure>
      </div>
    </SimulationFrame>
  );
}
