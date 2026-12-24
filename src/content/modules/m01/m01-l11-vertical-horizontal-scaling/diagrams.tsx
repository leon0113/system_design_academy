import { useMemo, useState } from 'react';
import { COMPONENT_TYPES, STATE_STYLES, type ComponentState } from '@/components/diagram/component-types';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { LazyLineChart } from '@/components/simulation/LazyLineChart';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { Icon } from '@/components/ui/Icon';
import {
  LOAD_BALANCER_USD,
  MACHINE_SIZES,
  SMALL_MACHINE,
  TARGET_UTILIZATION,
  costCurve,
  simulateScaling,
  type ScalingResult,
  type Strategy,
} from './scaling-model';

/* ------------------------------------------------------------------ */
/* Diagram: the e-commerce app from one server to scale up and scale out */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Browser', x: 0, y: 150,
    info: {
      what: 'Customer-এর browser। Product দেখা, cart, order: সব request এখান থেকে যায়।',
      why: 'এটাই traffic-এর উৎস। Eid sale-এ একসাথে হাজার হাজার browser request পাঠায়।',
      ifFails: 'একজন user-এর browser বন্ধ হলে শুধু তার কাজ থামে। বাকিদের কিছু হয় না।',
    },
  },
  {
    id: 'app', type: 'server', label: 'App Server (Small)', x: 480, y: 150,
    info: {
      what: 'Node.js app চলে এখানে। 2 vCPU, 4 GB RAM। প্রতি সেকেন্ডে প্রায় 500টা request সামলায়।',
      why: 'আগের lesson-এ database আলাদা করার পর app-এর জন্য এই একটা machine রয়ে গেছে।',
      ifFails: 'এটাই একমাত্র app server। এটা বন্ধ হলে পুরো দোকান বন্ধ।',
    },
  },
  {
    id: 'bigApp', type: 'server', label: 'App Server (XL)', x: 480, y: 150,
    info: {
      what: 'একই app, কিন্তু বড় machine: 16 vCPU, 32 GB RAM। প্রায় 3,600 req/s।',
      why: 'Vertical scaling: code না বদলে machine-কে বড় করা হয়েছে।',
      ifFails: 'Machine এখনো একটাই। বড় হলেও বন্ধ হলে পুরো app বন্ধ।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load Balancer', x: 240, y: 150,
    info: {
      what: 'Request নিয়ে পেছনের কয়েকটা server-এর মধ্যে ভাগ করে দেয়।',
      why: 'Browser এখন একটা ঠিকানাই জানে। পেছনে কয়টা server আছে, সেটা browser-কে জানতে হয় না।',
      ifFails: 'এটাও একটা single point of failure। তাই বাস্তবে load balancer-ও একাধিক রাখা হয় (M04-এ আসবে)।',
    },
  },
  ...[1, 2, 3].map((n): DiagramNode => ({
    id: `app${n}`, type: 'server', label: n === 3 ? 'App Server N' : `App Server ${n}`, x: 480, y: 30 + (n - 1) * 120,
    info: {
      what: `Small machine (2 vCPU), প্রায় 500 req/s। বাকি server-গুলোর সাথে হুবহু একই code চলে।`,
      why: 'Horizontal scaling: বড় machine-এর বদলে একই রকম আরও machine যোগ করা।',
      ifFails: 'Load balancer এর কাছে request পাঠানো বন্ধ করে। বাকি server-গুলো কাজ চালিয়ে যায়, শুধু capacity কমে।',
    },
  })),
  {
    id: 'db', type: 'database', label: 'Database', x: 740, y: 150,
    info: {
      what: 'Product, order, user-এর data রাখে। আলাদা machine-এ চলে।',
      why: 'সব app server একই data দেখে, তাই app server যোগ করা যায়।',
      ifFails: 'কোনো app server-ই data পায় না। App server যতগুলোই থাকুক, দোকান বন্ধ। এটা এখনো একটাই।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'b-app', from: 'browser', to: 'app', label: 'HTTPS' },
  { id: 'app-db', from: 'app', to: 'db' },
  { id: 'b-big', from: 'browser', to: 'bigApp', label: 'HTTPS' },
  { id: 'big-db', from: 'bigApp', to: 'db' },
  { id: 'b-lb', from: 'browser', to: 'lb', label: 'HTTPS' },
  ...[1, 2, 3].flatMap((n): DiagramEdge[] => [
    { id: `lb-app${n}`, from: 'lb', to: `app${n}` },
    { id: `app${n}-db`, from: `app${n}`, to: 'db' },
  ]),
];

const SINGLE = ['bigApp', 'lb', 'app1', 'app2', 'app3'];
const BIG = ['app', 'lb', 'app1', 'app2', 'app3'];
const OUT = ['app', 'bigApp'];

const steps: DiagramStep[] = [
  {
    text: 'আজকের অবস্থা: Browser থেকে request যায় একটা app server-এ, সেখান থেকে database-এ। সাধারণ দিনে 300 req/s আসে, server আরামে সামলায়।',
    hiddenNodes: SINGLE,
    activeNodes: ['browser', 'app', 'db'],
    activeEdges: ['b-app', 'app-db'],
  },
  {
    text: 'Eid sale শুরু: এখন 2,000 req/s আসছে। Server নিতে পারে 500টা। বাকি 1,500টা লাইনে দাঁড়ায়, page ঘুরতেই থাকে।',
    hiddenNodes: SINGLE,
    activeEdges: ['b-app'],
    states: { app: 'overloaded' },
  },
  {
    text: 'রাস্তা 1, Vertical scaling: একই app, বড় machine (16 vCPU)। Capacity 3,600 req/s, তাই 2,000 আরামে চলে। Code বদলাতে হয়নি।',
    hiddenNodes: BIG,
    activeNodes: ['bigApp'],
    activeEdges: ['b-big', 'big-db'],
    states: { bigApp: 'active' },
  },
  {
    text: 'কিন্তু machine এখনো একটা। রাত 2টায় এর disk নষ্ট হলো বা update দিতে restart লাগল: পুরো দোকান বন্ধ।',
    hiddenNodes: BIG,
    states: { bigApp: 'down', browser: 'busy' },
  },
  {
    text: 'রাস্তা 2, Horizontal scaling: কয়েকটা ছোট server, সামনে একটা load balancer, যে request পালা করে ভাগ করে দেয়। প্রতিটা 500 req/s নেয়, তাই 2,000-এর জন্য অন্তত 4টা লাগে (নিচে পুরো হিসাব আছে)।',
    hiddenNodes: OUT,
    activeEdges: ['b-lb', 'lb-app1', 'lb-app2', 'lb-app3'],
    states: { app1: 'active', app2: 'active', app3: 'active' },
  },
  {
    text: 'Server 2 বন্ধ হলো। Load balancer এখন request পাঠায় শুধু বাকিগুলোতে। Capacity কমেছে, কিন্তু দোকান খোলা।',
    hiddenNodes: OUT,
    activeEdges: ['b-lb', 'lb-app1', 'lb-app3', 'app1-db', 'app3-db'],
    states: { app2: 'down', app1: 'busy', app3: 'busy' },
  },
  {
    text: 'খেয়াল করো: সব server এখনো একটাই database-এ যায়। App server বাড়ানো তুলনামূলক কম ঝামেলার, database-কে কয়েক machine-এ ভাগ করা অনেক কঠিন। এটা পরে M05-এ।',
    hiddenNodes: OUT,
    activeEdges: ['app1-db', 'app2-db', 'app3-db'],
    states: { db: 'busy' },
  },
];

export function ScalingDiagram() {
  return <FlowDiagram title="একটা server থেকে scale up আর scale out" nodes={nodes} edges={edges} steps={steps} height={380} />;
}

/* ------------------------------------------------------------------ */
/* Simulation: scaling lab                                             */
/* ------------------------------------------------------------------ */

const usd = (value: number) => `$${value.toLocaleString('en-US')}`;
const rps = (value: number) => value.toLocaleString('en-US');
const curve = costCurve();

const STATUS_TEXT: Record<ScalingResult['status'], string> = {
  ok: 'সব request সময়মতো উত্তর পাচ্ছে, হাতে বাড়তি জায়গাও আছে।',
  busy: `সব request যাচ্ছে, কিন্তু machine ${Math.round(TARGET_UTILIZATION * 100)}%-এর বেশি ব্যস্ত। হঠাৎ আর একটু traffic বা একটা failure হলেই সমস্যা।`,
  overloaded: 'Capacity-র চেয়ে বেশি request আসছে। বাড়তিগুলো লাইনে দাঁড়াচ্ছে, latency বাড়ছে, শেষে timeout।',
  down: 'কোনো machine চালু নেই। একটা request-ও উত্তর পাচ্ছে না: পুরো app বন্ধ।',
};

function machineState(utilization: number): ComponentState {
  if (utilization > 1) return 'overloaded';
  if (utilization > TARGET_UTILIZATION) return 'busy';
  return 'active';
}

/** One machine drawn as a box with a load bar. Size of the box follows vCPU for vertical machines. */
function MachineTile({ label, detail, load, down, wide }: { label: string; detail: string; load: number; down: boolean; wide?: boolean }) {
  const type = COMPONENT_TYPES.server;
  const state: ComponentState = down ? 'down' : machineState(load);
  const badge = STATE_STYLES[state];
  const fill = down ? 0 : Math.min(1, load);
  const barColor = down ? 'var(--error)' : load > 1 ? 'var(--error)' : load > TARGET_UTILIZATION ? 'var(--warn)' : 'var(--ok)';
  return (
    <li
      className={`relative rounded-lg border-2 px-2 py-1.5 ${wide ? 'w-full' : 'w-[6.5rem]'}`}
      style={{ borderColor: down || load > 1 ? 'var(--error)' : type.color, background: type.soft, opacity: down ? 0.75 : 1 }}
    >
      <span className="flex items-center gap-1.5 text-sm font-semibold">
        <span className="flex" style={{ color: down ? 'var(--error)' : type.color }}><Icon name={down ? 'close' : type.icon} size={16} /></span>
        {label}
      </span>
      <span className="block text-xs text-muted">{detail}</span>
      <span className="mt-1 block h-2 overflow-hidden rounded-full bg-surface" aria-hidden="true">
        <span className="block h-full rounded-full transition-[width] duration-300" style={{ width: `${fill * 100}%`, background: barColor }} />
      </span>
      {badge && <span className="mt-0.5 block text-xs font-semibold" style={{ color: badge.color }}>{badge.label}{!down && ` · ${Math.round(load * 100)}%`}</span>}
    </li>
  );
}

export function ScalingLab() {
  const [strategy, setStrategy] = useState<Strategy>('vertical');
  const [incoming, setIncoming] = useState(2000);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [servers, setServers] = useState(2);
  const [oneFailed, setOneFailed] = useState(false);

  const result = useMemo(
    () => simulateScaling({ strategy, incomingRps: incoming, sizeIndex, servers, oneFailed }),
    [strategy, incoming, sizeIndex, servers, oneFailed],
  );
  const machine = strategy === 'vertical' ? MACHINE_SIZES[sizeIndex]! : SMALL_MACHINE;
  const perMachineLoad = result.aliveMachines === 0 ? 0 : incoming / result.aliveMachines / machine.capacityRps;
  const atCeiling = strategy === 'vertical' && sizeIndex === MACHINE_SIZES.length - 1 && result.status === 'overloaded';

  const controls = (
    <>
      <Slider label="প্রতি সেকেন্ডে request" value={incoming} min={100} max={12000} step={100} unit="req/s" onChange={setIncoming} />
      <Choice<Strategy>
        label="Scaling-এর রাস্তা"
        value={strategy}
        onChange={setStrategy}
        options={[
          { value: 'vertical', label: 'Vertical (বড় machine)' },
          { value: 'horizontal', label: 'Horizontal (বেশি machine)' },
        ]}
      />
      {strategy === 'vertical' ? (
        <Choice
          label="Machine-এর size"
          value={String(sizeIndex)}
          onChange={(value) => setSizeIndex(Number(value))}
          options={MACHINE_SIZES.map((size, i) => ({ value: String(i), label: `${size.label} · ${size.vcpu} vCPU` }))}
        />
      ) : (
        <Slider label="Server সংখ্যা (প্রতিটা Small)" value={servers} min={1} max={30} onChange={setServers} />
      )}
      <Toggle label="একটা machine বন্ধ করো" checked={oneFailed} onChange={setOneFailed} description="Hardware নষ্ট, crash বা update-এর restart।" />
    </>
  );

  return (
    <SimulationFrame
      title="Scaling lab: Eid sale-এর traffic সামলাও"
      instruction="Traffic বাড়াও, তারপর machine বড় করো বা machine যোগ করো। শেষে একটা machine বন্ধ করে দেখো কী হয়।"
      controls={controls}
      simplifications={[
        'Machine-এর দাম আর capacity ধরে নেওয়া সংখ্যা, কোনো cloud-এর আসল দাম না। দাম vCPU-র সাথে সমান হারে বাড়ে, কিন্তু capacity বাড়ে তার চেয়ে কম হারে।',
        'Database কখনো bottleneck হয় না ধরে নেওয়া হয়েছে। বাস্তবে app server বাড়ালে database-এর চাপও বাড়ে।',
        'Load balancer request একদম সমান ভাগ করে আর নিজে কখনো fail করে না ধরা হয়েছে।',
        'সব request একই রকম ভারী। বাস্তবে checkout-এর request product list দেখার চেয়ে অনেক বেশি কাজ করায়।',
        'Machine বড় করা বা নতুন machine চালু হওয়া এখানে সাথে সাথে হয়। বাস্তবে কয়েক মিনিট লাগে।',
      ]}
    >
      <div className="space-y-4">
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Machine-গুলোর অবস্থা">
          {strategy === 'vertical' ? (
            <MachineTile wide label={`${machine.label} machine`} detail={`${machine.vcpu} vCPU · ${machine.ramGb} GB RAM · ${rps(machine.capacityRps)} req/s`} load={perMachineLoad} down={oneFailed} />
          ) : (
            Array.from({ length: result.totalMachines }, (_, i) => (
              <MachineTile key={i} label={`Server ${i + 1}`} detail={`${rps(machine.capacityRps)} req/s`} load={perMachineLoad} down={oneFailed && i === 0} />
            ))
          )}
        </ul>

        <div className="grid grid-cols-2 gap-2" aria-live="polite">
          <Readout label="মোট capacity" value={rps(result.capacityRps)} unit="req/s" />
          <Readout label="উত্তর পাচ্ছে" value={rps(result.servedRps)} unit="req/s" tone={result.servedRps === incoming ? 'ok' : 'error'} />
          <Readout label="লাইনে বা timeout" value={rps(result.waitingRps)} unit="req/s" tone={result.waitingRps > 0 ? 'error' : 'ok'} />
          <Readout label="মাসিক খরচ" value={usd(result.monthlyUsd)} tone="neutral" />
        </div>

        <p className="rounded-lg px-3 py-2 text-sm" style={{ background: STATE_STYLES[result.status === 'ok' ? 'active' : result.status === 'busy' ? 'busy' : result.status === 'down' ? 'down' : 'overloaded']?.soft }}>
          <strong>{result.status === 'ok' ? 'ঠিক আছে' : result.status === 'busy' ? 'চাপে আছে' : result.status === 'down' ? 'App বন্ধ' : 'Overloaded'}: </strong>
          {STATUS_TEXT[result.status]}
          {atCeiling && ' এটাই সবচেয়ে বড় machine। এর চেয়ে বড় কিছু নেই, তাই vertical রাস্তা এখানে শেষ।'}
          {strategy === 'horizontal' && ` খরচে load balancer-এর ${usd(LOAD_BALANCER_USD)} ধরা আছে।`}
        </p>

        <div>
          <p className="text-sm font-semibold">কত traffic-এ মাসে কত খরচ ({Math.round(TARGET_UTILIZATION * 100)}% পর্যন্ত ব্যস্ত রেখে)</p>
          <p className="text-xs text-muted">Horizontal-এ সবসময় একটা বাড়তি server ধরা (একটা বন্ধ হলেও চলবে)। Vertical-এ machine একটাই, backup নেই। Vertical-এর রেখা যেখানে থেমেছে, তার পরে কোনো একটা machine-এ আর কুলায় না।</p>
          <LazyLineChart
            data={curve}
            xKey="rps"
            xLabel="Request (req/s)"
            yLabel="মাসিক খরচ"
            formatY={usd}
            marker={{ x: Math.min(12000, Math.max(500, incoming)), label: 'এখন' }}
            series={[
              { key: 'vertical', label: 'Vertical (একটা machine)', color: 'var(--c-server)', curve: 'stepBefore' },
              { key: 'horizontal', label: 'Horizontal (N+1 server)', color: 'var(--c-lb)', dashed: true, curve: 'stepBefore' },
            ]}
            height={260}
          />
        </div>
      </div>
    </SimulationFrame>
  );
}
