import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { ALL_ON, REQUESTS, pageLoad, runGateway, type Features, type RequestKind } from './gateway-model';

/* ------------------------------------------------------------------ */
/* Diagram: one authenticated request through the gateway               */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'app', type: 'client', label: 'Mobile app', x: 0, y: 150,
    info: {
      what: 'একটাই ঠিকানা জানে: api.shop.example.com। ভেতরে কয়টা service, কোথায়, জানে না।',
      why: 'ভেতরের service ভাগ বা নাম বদলালেও app-এর update লাগে না।',
      ifFails: 'App-এর দিক থেকে কিছু বদলায় না; সমস্যা হয় যখন gateway বা পথ বন্ধ।',
    },
  },
  {
    id: 'gw', type: 'gateway', label: 'API gateway', x: 280, y: 150,
    info: {
      what: 'সব request-এর একমাত্র দরজা: TLS, route, token যাচাই, rate limit, timeout, log আর request id।',
      why: 'এই কাজগুলো প্রতিটা service-এ আলাদা লিখলে পাঁচ জায়গায় পাঁচ রকম bug।',
      ifFails: 'সব API বন্ধ। তাই অন্তত দুটো copy, load balancer-এর পেছনে, আর gateway-তে কোনো state না।',
    },
  },
  {
    id: 'redis', type: 'cache', label: 'Redis (limit counter)', x: 280, y: 330,
    info: {
      what: 'প্রতি user-এর এই মিনিটের request গোনে।',
      why: 'Gateway-এর কয়েকটা copy; গোনা এক জায়গায় না হলে প্রতিটা copy আলাদা সীমা দেবে।',
      ifFails: 'Gateway-কে ঠিক করতে হয়: সীমা ছাড়াই চালাবে (খোলা) না সব আটকাবে (বন্ধ)। বেশিরভাগ ক্ষেত্রে খোলা রাখা হয়।',
    },
  },
  {
    id: 'catalog', type: 'service', label: 'Catalog service', x: 580, y: 20,
    info: {
      what: 'Product আর দাম।',
      why: 'নিজের কাজ ছাড়া কিছু জানে না; token, CORS কিছুই না।',
      ifFails: 'Product page ভাঙে; gateway 502 বা 504 দেয়, বাকি route চলে।',
    },
  },
  {
    id: 'orders', type: 'service', label: 'Orders service', x: 580, y: 150,
    info: {
      what: 'Order-এর তালিকা আর নতুন order। X-User-Id header থেকে user জানে।',
      why: 'Header বিশ্বাস করতে পারে কারণ শুধু gateway তাকে ডাকতে পারে (ভেতরের network)।',
      ifFails: 'Order-এর route ভাঙে; gateway-এর timeout বাকিদের রক্ষা করে।',
    },
  },
  {
    id: 'pay', type: 'service', label: 'Payment (gRPC)', x: 580, y: 290,
    info: {
      what: 'শুধু ভেতরের service-রা ডাকে, gRPC-তে।',
      why: 'Gateway-এর route table-এ নেই, তাই বাইরে থেকে পৌঁছানোই যায় না।',
      ifFails: 'Checkout থামে; product দেখা চলে।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'a-g', from: 'app', to: 'gw' },
  { id: 'g-r', from: 'gw', to: 'redis' },
  { id: 'g-c', from: 'gw', to: 'catalog' },
  { id: 'g-o', from: 'gw', to: 'orders' },
  { id: 'o-p', from: 'orders', to: 'pay' },
];

const steps: DiagramStep[] = [
  {
    text: 'App পাঠাল: GET https://api.shop.example.com/api/orders, সাথে Authorization: Bearer <token>। TLS gateway-তে শেষ হয়।',
    activeNodes: ['app', 'gw'],
    activeEdges: ['a-g'],
  },
  {
    text: 'Gateway request-কে id দিল (req-5), আর বাইরে থেকে আসা X-User-Id থাকলে মুছে ফেলল।',
    activeNodes: ['gw'],
    states: { gw: 'busy' },
  },
  {
    text: 'Route table: /api/orders মানে orders service, আর এই route-এ token লাগে। Token-এর signature আর মেয়াদ যাচাই: user_7।',
    activeNodes: ['gw'],
    states: { gw: 'active' },
  },
  {
    text: 'Redis-এ user_7-এর এই মিনিটের গোনা: 2 থেকে 3। সীমা 3, তাই চলবে। পরেরটা হলে 429।',
    activeNodes: ['gw', 'redis'],
    activeEdges: ['g-r'],
    states: { redis: 'active' },
  },
  {
    text: 'Orders service-এ পাঠানো হলো: GET /orders, X-User-Id: user_7, X-Request-Id: req-5। 500 ms-এর timeout সহ।',
    activeNodes: ['gw', 'orders'],
    activeEdges: ['g-o'],
    states: { orders: 'busy' },
  },
  {
    text: 'Orders service নিজের কাজ করল; দরকারে ভেতরে payment service-কে gRPC-তে ডাকল, একই request id দিয়ে।',
    activeNodes: ['orders', 'pay'],
    activeEdges: ['o-p'],
    states: { pay: 'active' },
  },
  {
    text: 'উত্তর gateway হয়ে app-এ। Gateway log লিখল: req-5, user_7, /api/orders, 200, 38 ms। Product page-এর request এলে একই নিয়মে catalog-এ যেত, token ছাড়াই।',
    activeNodes: ['gw', 'app', 'catalog'],
    activeEdges: ['a-g', 'g-c'],
    states: { app: 'active' },
  },
];

export function GatewayFlowDiagram() {
  return <FlowDiagram title="একটা request API gateway-এর ভেতর দিয়ে" nodes={nodes} edges={edges} steps={steps} height={440} />;
}

/* ------------------------------------------------------------------ */
/* Lab: which gateway job stops which problem                           */
/* ------------------------------------------------------------------ */

const FEATURE_LABELS: { key: keyof Features; label: string; description: string }[] = [
  { key: 'auth', label: 'Token যাচাই', description: 'Token লাগে এমন route-এ' },
  { key: 'stripHeaders', label: 'বাইরের identity header মোছা', description: 'X-User-Id শুধু gateway লেখে' },
  { key: 'privateNetwork', label: 'Service-গুলো শুধু ভেতরের network-এ', description: 'Gateway ছাড়া পথ নেই' },
  { key: 'rateLimit', label: 'Rate limit', description: 'প্রতি user মিনিটে 3টা' },
  { key: 'timeout', label: 'Upstream timeout', description: '500 ms' },
];

export function PipelineLab() {
  const [kind, setKind] = useState<RequestKind>('forgedHeader');
  const [features, setFeatures] = useState<Features>(ALL_ON);
  const t = runGateway(kind, features);
  return (
    <SimulationFrame
      title="Gateway lab: কোন কাজ কোন বিপদ আটকায়"
      instruction="একটা request বেছে নাও, তারপর gateway-এর একটা একটা কাজ বন্ধ করে দেখো কী ভাঙে। কোন request-এ কোন toggle-এর ফল আসে?"
      controls={
        <div className="space-y-3">
          <Choice label="Request" value={kind} onChange={setKind} options={REQUESTS} />
          {FEATURE_LABELS.map((f) => (
            <Toggle
              key={f.key}
              label={f.label}
              description={f.description}
              checked={features[f.key]}
              onChange={(v) => setFeatures((old) => ({ ...old, [f.key]: v }))}
            />
          ))}
        </div>
      }
      simplifications={['Code sample 1-এর gateway-এর নিয়ম; সংখ্যা (মিনিটে 3টা, 500 ms) শুধু উদাহরণ।']}
    >
      <div className="space-y-3" aria-live="polite">
        <Readout label="ফল" value={t.status} tone={t.verdict} />
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {t.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="text-sm">{t.note}</p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: does aggregation save time?                                     */
/* ------------------------------------------------------------------ */

export function AggregationLab() {
  const [rtt, setRtt] = useState(300);
  const [dependent, setDependent] = useState(true);
  const r = pageLoad(rtt, dependent);
  const saved = r.app - r.gateway;
  return (
    <SimulationFrame
      title="Aggregation lab: এক call না চার call"
      instruction="Product page-এ চারটা service লাগে। Mobile network ধীর করো আর দ্রুত করো। তারপর 'আগে product, তারপর বাকিরা' বন্ধ করো: gateway কি তখনো সময় বাঁচায়?"
      controls={
        <div className="space-y-3">
          <Slider label="Mobile network-এর একটা round trip" value={rtt} min={20} max={600} step={10} onChange={setRtt} unit="ms" />
          <Toggle label="আগে product, তারপর বাকিরা" checked={dependent} onChange={setDependent} description="Stock-এর জন্য product-এর variant id লাগে" />
        </div>
      }
      simplifications={[
        'Service-এর সময় স্থির: product 100, stock 150, reviews 200, recommendations 50 ms। Gateway থেকে service 2 ms।',
        'App যেখানে পারে একসাথে call করে (HTTP/2), তাই অপেক্ষা সবচেয়ে ধীর call-এর সমান।',
      ]}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-live="polite">
        <Readout label="App নিজে চারটা call" value={String(r.app)} unit="ms" />
        <Readout label="Gateway-তে একটা call" value={String(r.gateway)} unit="ms" />
        <Readout label="বাঁচল" value={String(saved)} unit="ms" tone={saved > 0 ? 'ok' : 'warn'} />
      </div>
      <p className="mt-3 text-sm">
        {saved > 0
          ? `দুই ধাপের প্রতিটায় mobile-এর ${rtt} ms লাগত; gateway-তে দ্বিতীয় ধাপ ভেতরের 2 ms-এ হয়। Mobile request 4টা থেকে 1টা।`
          : 'সব call একসাথে করা গেলে app নিজেও একটা round trip-এ শেষ করে; gateway-তে 2 ms বাড়তি। লাভ শুধু কম request আর ছোট উত্তর।'}
      </p>
    </SimulationFrame>
  );
}
