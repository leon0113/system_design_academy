import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { LazyLineChart } from '@/components/simulation/LazyLineChart';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import {
  CHECKS,
  CHECK_TIMEOUT,
  DRAIN_RPS,
  EJECT_S,
  FAILURES,
  FAIL_AT,
  RECOVER_AT,
  REQUEST_MIX,
  REQUEST_TIMEOUT,
  drain,
  simulateDetection,
  type CheckKind,
  type Failure,
} from './health-model';

/* ------------------------------------------------------------------ */
/* Diagram: active health checks remove and return a server              */
/* ------------------------------------------------------------------ */

const app = (id: string, label: string, y: number): DiagramNode => ({
  id, type: 'server', label, x: 560, y,
  info: {
    what: 'Node.js API-র একটা copy; /health-এ নিজের অবস্থা জানায়।',
    why: 'Pool-এর সদস্য; health check pass করলে তবেই traffic পায়।',
    ifFails: 'পরপর কয়েকটা check ব্যর্থ হলে load balancer তাকে বাদ দেয়, বাকিরা তার ভাগ নেয়।',
  },
});

const nodes: DiagramNode[] = [
  {
    id: 'users', type: 'user', label: 'Customer-রা', x: 0, y: 150,
    info: {
      what: 'প্রতি সেকেন্ডে 300টা request পাঠায়।',
      why: 'তারা জানে না পেছনে কোন server বেঁচে আছে।',
      ifFails: 'ব্যর্থ request পেলে কেউ আবার চেষ্টা করে, কেউ চলে যায়।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load balancer', x: 280, y: 150,
    info: {
      what: 'প্রতি 10 সেকেন্ডে প্রতিটা server-এ GET /health পাঠায়; পরপর 3টা ব্যর্থ হলে বাদ, পরপর 2টা সফল হলে ফেরত।',
      why: 'যাতে মরা বা অসুস্থ server-এ customer-এর request না যায়।',
      ifFails: 'নিজেই single point of failure; তাই জোড়ায় বা managed সেবা হিসেবে চলে (অংশ 9)।',
    },
  },
  app('a1', 'app-1', 30),
  app('a2', 'app-2', 150),
  app('a3', 'app-3', 270),
];

const edges: DiagramEdge[] = [
  { id: 'u-lb', from: 'users', to: 'lb' },
  { id: 'lb-1', from: 'lb', to: 'a1' },
  { id: 'lb-2', from: 'lb', to: 'a2' },
  { id: 'lb-3', from: 'lb', to: 'a3' },
];

const steps: DiagramStep[] = [
  { text: 'স্বাভাবিক অবস্থা: প্রতি 10 সেকেন্ডে load balancer তিনজনকেই GET /health পাঠায়। সবাই 200 দেয়, তাই তিনজনই 100 request/s করে পায়।', activeNodes: ['users', 'lb', 'a1', 'a2', 'a3'], activeEdges: ['u-lb', 'lb-1', 'lb-2', 'lb-3'], states: { a1: 'active', a2: 'active', a3: 'active' } },
  { text: 'app-3-এর process crash করল। Load balancer এখনো জানে না; পরের check আসা পর্যন্ত তার ভাগের request ব্যর্থ হচ্ছে।', activeNodes: ['lb', 'a3'], activeEdges: ['lb-3'], states: { a3: 'down' } },
  { text: 'Check 1: connection refused। ব্যর্থতা 1/3। একবারেই বাদ না, কারণ network-এর ক্ষণিক সমস্যাও হতে পারে।', activeNodes: ['lb', 'a3'], activeEdges: ['lb-3'], states: { a3: 'down', lb: 'busy' } },
  { text: 'Check 2 আর 3-ও ব্যর্থ। এবার app-3 pool থেকে বাদ। Crash থেকে এ পর্যন্ত 20 থেকে 30 সেকেন্ড গেছে।', activeNodes: ['lb', 'a3'], activeEdges: [], states: { a3: 'down' } },
  { text: 'এখন সব request app-1 আর app-2-তে, প্রতিটায় 150 request/s। তাদের খালি জায়গা না থাকলে তারাও ধীর হবে।', activeNodes: ['users', 'lb', 'a1', 'a2'], activeEdges: ['u-lb', 'lb-1', 'lb-2'], states: { a1: 'busy', a2: 'busy' } },
  { text: 'app-3 restart হলো। Load balancer বাদ দেওয়া server-কেও check করতে থাকে। পরপর 2টা check সফল হলে তবেই ফেরত, যাতে আধা-জাগা server না আসে।', activeNodes: ['lb', 'a3'], activeEdges: ['lb-3'], states: { a3: 'busy' } },
  { text: 'app-3 আবার pool-এ, ভাগ আবার 100 করে। Slow start থাকলে প্রথম কিছুক্ষণ সে কম পায়, যতক্ষণ cache গরম না হয়।', activeNodes: ['users', 'lb', 'a1', 'a2', 'a3'], activeEdges: ['u-lb', 'lb-1', 'lb-2', 'lb-3'], states: { a1: 'active', a2: 'active', a3: 'active' } },
];

export function HealthFlowDiagram() {
  return <FlowDiagram title="Health check: বাদ দেওয়া আর ফেরত আনা" nodes={nodes} edges={edges} steps={steps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Diagram: a graceful deploy of one server                              */
/* ------------------------------------------------------------------ */

const drainNodes: DiagramNode[] = [
  {
    id: 'orch', type: 'service', label: 'Deploy tool', x: 280, y: 0,
    info: {
      what: 'Kubernetes, ECS, PM2 বা একটা deploy script: পুরোনো process থামিয়ে নতুনটা চালায়।',
      why: 'একটা একটা করে server বদলায়, যাতে সবাই একসাথে বন্ধ না হয়।',
      ifFails: 'Deploy মাঝপথে থেমে যায়; পুরোনো আর নতুন version একসাথে চলে।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load balancer', x: 280, y: 200,
    info: {
      what: 'Drain চলা server-এ নতুন request পাঠায় না, কিন্তু চলমানগুলো শেষ হতে দেয়।',
      why: 'যাতে deploy-এর সময় customer-এর request মাঝপথে না কাটে।',
      ifFails: 'নতুন request ভুল করে বন্ধ হতে থাকা server-এ যায়।',
    },
  },
  {
    id: 'old', type: 'server', label: 'app-2 (পুরোনো)', x: 600, y: 120,
    info: {
      what: 'যে process বন্ধ হবে। SIGTERM পেয়ে readiness বন্ধ করে, চলমান কাজ শেষ করে, তারপর বের হয়।',
      why: 'Graceful shutdown ছাড়া চলমান checkout বা upload কেটে যায়।',
      ifFails: 'নির্দিষ্ট সময়ে শেষ না হলে deploy tool জোর করে মেরে ফেলে (SIGKILL)।',
    },
  },
  {
    id: 'new', type: 'server', label: 'app-2 (নতুন)', x: 600, y: 290,
    info: {
      what: 'নতুন version। Readiness pass করলে তবেই pool-এ ঢোকে।',
      why: 'Cache খালি, connection pool তৈরি হয়নি; তাই আগে তৈরি হয়ে নেয়।',
      ifFails: 'Readiness কখনো pass না করলে deploy থামে, পুরোনোগুলো চলতে থাকে।',
    },
  },
];

const drainEdges: DiagramEdge[] = [
  { id: 'o-old', from: 'orch', to: 'old' },
  { id: 'o-new', from: 'orch', to: 'new' },
  { id: 'lb-old', from: 'lb', to: 'old' },
  { id: 'lb-new', from: 'lb', to: 'new' },
];

const drainSteps: DiagramStep[] = [
  { text: 'Deploy শুরু: tool পুরোনো app-2-কে SIGTERM পাঠায়, মানে "ভদ্রভাবে বন্ধ হও"। সাথে load balancer-কে বলে তাকে বাদ দিতে (deregister)।', activeNodes: ['orch', 'old'], activeEdges: ['o-old'], states: { old: 'busy' } },
  { text: 'app-2 সাথে সাথে /health-এ 503 দিতে শুরু করে, আর load balancer নতুন request পাঠানো বন্ধ করে। কিন্তু একটা checkout আর একটা upload এখনো চলছে।', activeNodes: ['lb', 'old'], activeEdges: ['lb-old'], states: { old: 'busy' } },
  { text: 'Drain: চলমান request-গুলো শেষ হওয়ার সময় পায়, একটা সর্বোচ্চ সীমা পর্যন্ত (যেমন 30 s)। নতুন connection আর নেওয়া হয় না।', activeNodes: ['lb', 'old'], activeEdges: [], states: { old: 'busy' } },
  { text: 'শেষ request শেষ, process নিজে বের হয়ে যায়। সীমা পেরিয়ে গেলে tool জোর করে মারে; তখন যা চলছিল তা কেটে যায়।', activeNodes: ['orch', 'old'], activeEdges: [], states: { old: 'down' } },
  { text: 'নতুন app-2 চালু হয়, database connection খোলে, cache গরম করে। এই সময় readiness 503, তাই কোনো request আসে না।', activeNodes: ['orch', 'new'], activeEdges: ['o-new'], states: { new: 'busy' } },
  { text: 'Readiness পরপর pass করল: load balancer নতুন app-2-কে pool-এ নিল। এরপর একই কাজ app-3-এ। কোনো customer কিছু টের পায়নি।', activeNodes: ['lb', 'new'], activeEdges: ['lb-new'], states: { new: 'active' } },
];

export function DrainFlowDiagram() {
  return <FlowDiagram title="Deploy-এর সময় একটা server বদলানো" nodes={drainNodes} edges={drainEdges} steps={drainSteps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Lab: detection, passive checks, retry and flapping                     */
/* ------------------------------------------------------------------ */

function seconds(v: number | null, none: string): string {
  return v === null ? none : `${v} s`;
}

export function DetectionLab() {
  const [failure, setFailure] = useState<Failure>('crash');
  const [check, setCheck] = useState<CheckKind>('http');
  const [every, setEvery] = useState(10);
  const [fall, setFall] = useState(3);
  const [rise, setRise] = useState(2);
  const [passive, setPassive] = useState(false);
  const [retry, setRetry] = useState(false);
  const r = useMemo(
    () => simulateDetection({ failure, check, interval: every, fall, rise, passive, retry }),
    [failure, check, every, fall, rise, passive, retry],
  );
  const pauses = failure === 'pauses';
  const outSegments = r.series.filter((p) => p.inPool < 0.5).length;
  return (
    <SimulationFrame
      title="Detection lab: কত দ্রুত টের পায়, কত request হারায়"
      instruction="শুরুতে crash, HTTP check, প্রতি 10 s, 3 বার। Interval 5 আর 3 বার করে দেখো। এরপর 'Event loop আটকে গেছে' বাছো আর check 'TCP connect' করো। তারপর passive check আর retry চালু করো। শেষে 'মাঝে মাঝে থমকে যায়' বেছে interval 2, ব্যর্থতা 1 করো।"
      controls={
        <div className="space-y-3">
          <Choice label="app-3-এর কী হলো" value={failure} onChange={setFailure} options={FAILURES} />
          <Choice label="Health check" value={check} onChange={setCheck} options={CHECKS} />
          <Slider label="প্রতি কত সেকেন্ডে check" value={every} min={2} max={30} onChange={setEvery} unit="s" />
          <Slider label="বাদ দিতে পরপর ব্যর্থ" value={fall} min={1} max={5} onChange={setFall} unit="বার" />
          <Slider label="ফেরাতে পরপর সফল" value={rise} min={1} max={5} onChange={setRise} unit="বার" />
          <Toggle label="Passive check" checked={passive} onChange={setPassive} description={`আসল request পরপর 5 বার ব্যর্থ হলে ${EJECT_S} s-এর জন্য বাদ`} />
          <Toggle label="Retry" checked={retry} onChange={setRetry} description="ব্যর্থ request একবার অন্য server-এ; refused হলে সব, নাহলে শুধু idempotent (80%)" />
        </div>
      }
      simplifications={[
        `300 request/s, তিনটা server। app-3 ভাঙে ${FAIL_AT} s-এ, ঠিক হয় ${RECOVER_AT} s-এ। প্রথম check 3 s-এ।`,
        `Check-এর উত্তর না এলে ${CHECK_TIMEOUT} s পরে ব্যর্থ ধরা হয়; আসল request ${REQUEST_TIMEOUT} s অপেক্ষা করে। আটকে থাকা process TCP connection নেয় (kernel নেয়), কিন্তু উত্তর দেয় না।`,
        'একটাই load balancer; বাকি দুই server-এর capacity অসীম ধরা। সংখ্যাগুলো তুলনার জন্য।',
      ]}
    >
      <div className="space-y-4" aria-live="polite">
        <div className="grid gap-2 sm:grid-cols-2">
          {pauses ? (
            <>
              <Readout label="সুস্থ server ভুল করে বাদ" value={String(r.falseRemovals)} unit="বার" tone={r.falseRemovals > 0 ? 'error' : 'ok'} />
              <Readout label="app-3 pool-এর বাইরে" value={String(r.outS)} unit="s" tone={r.outS > 0 ? 'warn' : 'ok'} />
            </>
          ) : (
            <>
              <Readout label="টের পেতে লাগল" value={seconds(r.detectS, 'টের পায়নি')} tone={r.detectS === null ? 'error' : r.detectS > 15 ? 'warn' : 'ok'} />
              <Readout label="ঠিক হওয়ার পর ফিরতে" value={seconds(r.returnS, r.detectS === null ? 'বাদই পড়েনি' : '120 s-এও না')} tone={r.returnS === null ? 'warn' : 'ok'} />
              <Readout label="ব্যর্থ request" value={r.failed.toLocaleString('en-US')} tone={r.failed > 1000 ? 'error' : r.failed > 0 ? 'warn' : 'ok'} />
              <Readout label={`${REQUEST_TIMEOUT} s+ অপেক্ষা করা request`} value={r.slow.toLocaleString('en-US')} tone={r.slow > 0 ? 'warn' : 'ok'} />
            </>
          )}
        </div>
        <LazyLineChart
          data={r.series}
          xKey="t"
          xLabel="সময় (s)"
          yLabel="request/s"
          marker={pauses ? undefined : { x: FAIL_AT, label: 'app-3 ভাঙল' }}
          series={[
            { key: 'failed', label: 'ব্যর্থ', color: 'var(--error)', curve: 'stepAfter' },
            { key: 'slow', label: `${REQUEST_TIMEOUT} s অপেক্ষা`, color: 'var(--warn)', curve: 'stepAfter', dashed: true },
          ]}
          height={220}
        />
        <div>
          <p className="mb-1 text-sm font-semibold">app-3 traffic পাচ্ছিল কি না (প্রতি ঘর 1 সেকেন্ড)</p>
          <div className="flex h-4 overflow-hidden rounded border border-line" role="img" aria-label={`120 সেকেন্ডের মধ্যে ${outSegments} সেকেন্ড app-3 traffic পায়নি`}>
            {r.series.map((p) => (
              <span key={p.t} className="h-full flex-1" style={{ background: p.inPool >= 0.5 ? 'var(--ok)' : 'var(--error)' }} />
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">সবুজ: pool-এ, traffic পাচ্ছে। লাল: বাদ। 0 থেকে 120 s, বাঁ থেকে ডানে।</p>
        </div>
        <Readout label="Health check request (এই load balancer থেকে)" value={r.checksPerSecond.toFixed(2)} unit="/s" />
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: drain delay vs cut requests and deploy time                       */
/* ------------------------------------------------------------------ */

export function DrainLab() {
  const [delay, setDelay] = useState(30);
  const [queue, setQueue] = useState(false);
  const r = drain(delay, queue);
  const none = drain(0, queue);
  return (
    <SimulationFrame
      title="Drain lab: কতক্ষণ অপেক্ষা, কত request কাটে"
      instruction="Drain 0 s মানে সাথে সাথে বন্ধ। 30 s, তারপর 300 s করো: কাটা request আর deploy-এর সময় দুটোই দেখো। তারপর 'Export background queue-এ' চালু করো।"
      controls={
        <div className="space-y-3">
          <Slider label="Drain-এর সর্বোচ্চ সময়" value={delay} min={0} max={600} step={5} onChange={setDelay} unit="s" />
          <Toggle label="Export background queue-এ" checked={queue} onChange={setQueue} description="10 মিনিটের export আর HTTP request-এ চলে না; worker করে, user পরে file পায়" />
        </div>
      }
      simplifications={[
        `প্রতি server-এ ${DRAIN_RPS} request/s। মিশ্রণ: ${REQUEST_MIX.map((c) => `${c.label} ${Math.round(c.share * 100)}% (${c.seconds} s)`).join(', ')}।`,
        'বাদ দেওয়ার মুহূর্তে চলমান একটা request-এর বাকি সময় 0 থেকে তার পুরো দৈর্ঘ্যের মধ্যে সমানভাবে ছড়ানো ধরা। 10টা server একটা একটা করে, প্রতিটার চালু হতে 20 s।',
      ]}
    >
      <div className="grid gap-2 sm:grid-cols-2" aria-live="polite">
        <Readout label="বাদের মুহূর্তে চলমান request" value={r.inFlight.toFixed(0)} />
        <Readout label="কেটে যায় (প্রতি server)" value={r.cut.toFixed(0)} tone={r.cut > 100 ? 'error' : r.cut > 0 ? 'warn' : 'ok'} />
        <Readout label="সাথে সাথে বন্ধ করলে কাটত" value={none.cut.toFixed(0)} />
        <Readout label="10টা server deploy করতে" value={r.deployMinutes.toFixed(1)} unit="মিনিট" tone={r.deployMinutes > 30 ? 'warn' : 'ok'} />
      </div>
    </SimulationFrame>
  );
}
