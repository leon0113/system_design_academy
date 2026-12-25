import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { FEATURES, FIELDS, LB_KINDS, split, type LbKind, type Scenario, type Visibility } from './layer-model';

/* ------------------------------------------------------------------ */
/* Diagram: the same request through an L4 and an L7 load balancer      */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'app', type: 'client', label: 'Mobile app', x: 0, y: 150,
    info: {
      what: 'একটা HTTPS connection খুলে তাতে পরপর অনেক request পাঠায়।',
      why: 'Connection খোলা দামি (TCP আর TLS handshake), তাই খোলা রাখে।',
      ifFails: 'আবার connect করে; তখন load balancer নতুন করে server বাছে।',
    },
  },
  {
    id: 'l4', type: 'loadBalancer', label: 'L4 load balancer', x: 300, y: 30,
    info: {
      what: 'শুধু IP আর port দেখে। Connection-প্রতি একবার server বাছে, তারপর byte পার করে।',
      why: 'খুব দ্রুত আর সস্তা; যেকোনো TCP বা UDP protocol চলে।',
      ifFails: 'তার ভেতর দিয়ে যাওয়া সব connection ভেঙে যায়; client আবার connect করে।',
    },
  },
  {
    id: 'l7', type: 'loadBalancer', label: 'L7 load balancer', x: 300, y: 270,
    info: {
      what: 'Client-এর TCP আর TLS নিজে শেষ করে, প্রতিটা HTTP request পড়ে, তারপর server-এর সাথে নিজের connection-এ পাঠায়।',
      why: 'Path, header, cookie দেখে সিদ্ধান্ত; প্রতিটা request আলাদা ভাগ; 500 দেখে আবার চেষ্টা।',
      ifFails: 'চলমান request ব্যর্থ; client আবার পাঠায়।',
    },
  },
  {
    id: 'a1', type: 'server', label: 'app-1', x: 620, y: 60,
    info: { what: 'API server-এর একটা copy।', why: 'Pool-এর সদস্য।', ifFails: 'Load balancer তাকে বাদ দেয়।' },
  },
  {
    id: 'a2', type: 'server', label: 'app-2', x: 620, y: 170,
    info: { what: 'API server-এর আরেকটা copy।', why: 'Pool-এর সদস্য।', ifFails: 'Load balancer তাকে বাদ দেয়।' },
  },
  {
    id: 'img', type: 'storage', label: 'image server', x: 620, y: 290,
    info: { what: 'Product-এর ছবি দেয়।', why: 'আলাদা pool, কারণ কাজের ধরন আলাদা।', ifFails: 'ছবি আসে না, বাকি page চলে।' },
  },
];

const edges: DiagramEdge[] = [
  { id: 'a-l4', from: 'app', to: 'l4' },
  { id: 'a-l7', from: 'app', to: 'l7' },
  { id: 'l4-1', from: 'l4', to: 'a1' },
  { id: 'l4-2', from: 'l4', to: 'a2' },
  { id: 'l7-1', from: 'l7', to: 'a1' },
  { id: 'l7-2', from: 'l7', to: 'a2' },
  { id: 'l7-i', from: 'l7', to: 'img' },
];

const steps: DiagramStep[] = [
  { text: 'আগে L4। App একটা TCP connection খুলল। L4 load balancer শুধু দেখল: কোন IP, কোন port। পালা অনুযায়ী app-1 বাছল।', activeNodes: ['app', 'l4', 'a1'], activeEdges: ['a-l4', 'l4-1'], states: { l4: 'active' } },
  { text: 'TLS handshake আর সব HTTP request এই connection-এর byte হয়ে L4-এর ভেতর দিয়ে app-1-এ যায়। L4 সেগুলো পড়ে না।', activeNodes: ['app', 'l4', 'a1'], activeEdges: ['a-l4', 'l4-1'], states: { a1: 'busy' } },
  { text: 'App একই connection-এ আরও 500টা request পাঠাল। সবগুলো app-1-এ। app-2 বসে আছে।', activeNodes: ['l4', 'a1', 'a2'], activeEdges: ['l4-1'], states: { a1: 'overloaded' } },
  { text: 'এবার L7। App-এর TLS connection শেষ হয় load balancer-এ; সে certificate দেখায়, encryption খোলে।', activeNodes: ['app', 'l7'], activeEdges: ['a-l7'], states: { l7: 'busy' } },
  { text: 'L7 প্রতিটা request পড়ে। /api/orders এক নম্বর পালায় app-1-এ, পরেরটা app-2-এ, নিজের connection-এ।', activeNodes: ['l7', 'a1', 'a2'], activeEdges: ['l7-1', 'l7-2'], states: { a1: 'active', a2: 'active' } },
  { text: 'একই connection-এ /images/shoe.webp এল। L7 path দেখে image pool-এ পাঠাল। L4 এটা পারত না।', activeNodes: ['l7', 'img'], activeEdges: ['l7-i'], states: { img: 'active' } },
];

export function LayerFlowDiagram() {
  return <FlowDiagram title="একই app, দুই রকম load balancer" nodes={nodes} edges={edges} steps={steps} height={420} />;
}

/* ------------------------------------------------------------------ */
/* Lab: connections vs requests                                         */
/* ------------------------------------------------------------------ */

const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: 'apps', label: '6টা বড় client, প্রতিটার একটা লম্বা connection' },
  { value: 'browsers', label: '60টা browser, ঘন ঘন নতুন connection' },
];

function Bars({ title, load, fair }: { title: string; load: number[]; fair: number }) {
  const max = Math.max(fair * 2, ...load);
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <ul className="space-y-1">
        {load.map((l, i) => (
          <li key={i} className="flex items-center gap-2 text-sm">
            <span className="w-14 shrink-0">s{i + 1}</span>
            <span className="h-3 rounded bg-[var(--c-server)]" style={{ width: `${(l / max) * 100}%`, minWidth: l > 0 ? 2 : 0 }} aria-hidden />
            <span className="shrink-0 tabular-nums">{Math.round(l)} rps</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SplitLab() {
  const [scenario, setScenario] = useState<Scenario>('apps');
  const [servers, setServers] = useState(3);
  const [reconnected, setReconnected] = useState(false);
  const s = split({ scenario, servers, initialServers: 3, reconnected });
  const fair = s.total / servers;
  return (
    <SimulationFrame
      title="Split lab: connection ভাগ বনাম request ভাগ"
      instruction="শুরুতে 3টা server। বড় client-দের scenario-তে server 4 বা 5 করো: নতুন server কতটা পায়? তারপর 'Client-রা আবার connect করেছে' চালু করো। শেষে browser-এর scenario দেখো।"
      controls={
        <div className="space-y-3">
          <Choice label="Traffic" value={scenario} onChange={setScenario} options={SCENARIOS} />
          <Slider label="Pool-এ server" value={servers} min={3} max={6} onChange={setServers} unit="টা" />
          <Toggle label="Client-রা আবার connect করেছে" checked={reconnected} onChange={setReconnected} description="যেমন connection-এর সর্বোচ্চ বয়স পেরোলে" />
        </div>
      }
      simplifications={['L4 প্রতিটা নতুন connection পালা করে দেয়; L7 প্রতিটা request। Client-দের request হার স্থির ধরা।']}
    >
      <div className="space-y-4" aria-live="polite">
        <div className="grid gap-4 sm:grid-cols-2">
          <Bars title="L4 (connection ধরে)" load={s.l4} fair={fair} />
          <Bars title="L7 (request ধরে)" load={s.l7} fair={fair} />
        </div>
        <Readout
          label="L4-এ সবচেয়ে ব্যস্ত server, ন্যায্য ভাগের তুলনায়"
          value={`${s.l4Imbalance.toFixed(1)}x`}
          tone={s.l4Imbalance > 1.5 ? 'error' : s.l4Imbalance > 1.15 ? 'warn' : 'ok'}
        />
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: what each load balancer can see                                 */
/* ------------------------------------------------------------------ */

const SEEN: Record<Visibility, { word: string; cls: string }> = {
  yes: { word: 'দেখে', cls: 'text-[var(--ok)]' },
  partly: { word: 'byte-এ আছে, পড়ে না', cls: 'text-[var(--warn)]' },
  no: { word: 'দেখে না', cls: 'text-[var(--error)]' },
};

export function VisibilityLab() {
  const [kind, setKind] = useState<LbKind>('l4');
  return (
    <SimulationFrame
      title="কে কী দেখে: L4, TLS passthrough আর L7"
      instruction="তিন রকম সাজানো পালা করে বেছে দেখো। কোনটায় path দেখে route করা যায়? কোনটায় encryption server পর্যন্ত খোলা হয় না? কোনটা database-এর সামনে বসতে পারে?"
      controls={<Choice label="Load balancer" value={kind} onChange={setKind} options={LB_KINDS} />}
      simplifications={['"SNI দেখে" কিছু L4 load balancer-এর বাড়তি সুবিধা; সাধারণ L4 শুধু IP আর port দেখে।']}
    >
      <div className="space-y-3 text-sm" aria-live="polite">
        <div>
          <p className="font-semibold">কী দেখতে পায়</p>
          <ul className="space-y-1">
            {FIELDS.map((f) => (
              <li key={f.id}>
                <span>{f.label}: </span>
                <span className={`font-semibold ${SEEN[f.seen[kind]].cls}`}>{SEEN[f.seen[kind]].word}</span>
                <span className="text-muted"> — {f.note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold">কী করতে পারে</p>
          <ul className="space-y-1">
            {FEATURES.map((f) => (
              <li key={f.id}>
                <span className={`font-semibold ${f.can[kind] ? 'text-[var(--ok)]' : 'text-[var(--error)]'}`}>{f.can[kind] ? 'পারে' : 'পারে না'}</span>
                <span>: {f.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SimulationFrame>
  );
}
