import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { ACTIONS, PAGE_PARTS, RELATED_COUNT, methodProps, productPage, review, type Design, type Style, type Tone } from './rest-model';

/* ------------------------------------------------------------------ */
/* Diagram: who calls the shop's API                                    */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'web', type: 'client', label: 'React app', x: 0, y: 0,
    info: {
      what: 'Browser-এ চলা দোকানের website। Page আঁকতে API থেকে JSON নেয়।',
      why: 'HTML server থেকে একবার আসে; তারপর product, cart, order সব API দিয়ে।',
      ifFails: 'শুধু এই client বন্ধ; mobile app আর অন্য service চলতে থাকে, কারণ API আলাদা।',
    },
  },
  {
    id: 'mobile', type: 'client', label: 'Mobile app', x: 0, y: 140,
    info: {
      what: 'Android আর iPhone app। একই API ব্যবহার করে।',
      why: 'একটা API, অনেক client: তাই API-র আকার কোনো এক screen-এর মতো করে বানানো যায় না।',
      ifFails: 'পুরোনো version-এর app মাসের পর মাস চালু থাকে; API বদলালে সেগুলো ভাঙতে পারে।',
    },
  },
  {
    id: 'api', type: 'server', label: 'Shop API', x: 300, y: 70,
    info: {
      what: 'দোকানের Node.js server। /api/products, /api/orders-এর মতো resource দেয়।',
      why: 'Database সরাসরি খুলে না দিয়ে শুধু ঠিক করা কাজগুলো দেয়: কে কী পড়তে বা বদলাতে পারবে, নিয়ম এখানে।',
      ifFails: 'সব client একসাথে বন্ধ। এজন্যই আগের module-এ একাধিক server আর load balancer।',
    },
  },
  {
    id: 'db', type: 'database', label: 'Database', x: 580, y: 0,
    info: {
      what: 'Product, order, user-এর data।',
      why: 'শুধু API এখানে কথা বলে। Client কখনো সরাসরি query চালায় না।',
      ifFails: 'API চালু থাকলেও কাজ হয় না; 503 বা 500 আসে।',
    },
  },
  {
    id: 'warehouse', type: 'service', label: 'Warehouse', x: 580, y: 140,
    info: {
      what: 'একই কোম্পানির আরেকটা service, যে stock আর delivery দেখে।',
      why: 'একটা server-ও অন্য service-এর client হতে পারে। দুই দল আলাদা সময়ে deploy করে, তাই পুরোনো আর নতুন version একসাথে চলে।',
      ifFails: 'Order নেওয়া যায়, কিন্তু stock যাচাই আটকে যায়। কী করবে আগে ঠিক রাখতে হয়।',
    },
  },
  {
    id: 'gateway', type: 'external', label: 'Payment', x: 300, y: 260,
    info: {
      what: 'অন্য কোম্পানির API, internet দিয়ে। Payment শুরু করা আর ফল জানা।',
      why: 'নিজে card বা mobile wallet সামলানোর বদলে তাদের public API ডাকা হয়।',
      ifFails: 'Payment আটকে যায়। তাদের API বদলানোর ওপর তোমার নিয়ন্ত্রণ নেই, তাই তারা version দিয়ে পুরোনোটা চালু রাখে।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'w-a', from: 'web', to: 'api' },
  { id: 'm-a', from: 'mobile', to: 'api' },
  { id: 'a-d', from: 'api', to: 'db' },
  { id: 'a-w', from: 'api', to: 'warehouse' },
  { id: 'a-g', from: 'api', to: 'gateway' },
];

const steps: DiagramStep[] = [
  {
    text: 'React app চাইল GET /api/products/42। উত্তরে HTML না, JSON: page আঁকার কাজ browser-এর code করবে।',
    activeNodes: ['web', 'api'],
    activeEdges: ['w-a'],
    states: { api: 'active' },
  },
  {
    text: 'Mobile app-ও একই URL চাইল, একই JSON পেল। একটা API, অনেক client। তাই API-র নাম আর আকার স্থির রাখতে হয়: Play Store-এ পুরোনো app-ও চলতে থাকে।',
    activeNodes: ['mobile', 'api'],
    activeEdges: ['m-a'],
    states: { api: 'active' },
  },
  {
    text: 'API database-এ query চালাল। Client SQL পাঠায় না; API ঠিক করে দেয় কোন কাজ চলবে (product পড়া, order দেওয়া), কোনটা না (অন্যের order দেখা)।',
    activeNodes: ['api', 'db'],
    activeEdges: ['a-d'],
    states: { db: 'active' },
  },
  {
    text: 'Order এল। API এবার নিজেই client: Warehouse service-কে জিজ্ঞেস করল stock আছে কি না। একই কোম্পানির ভেতরের call।',
    activeNodes: ['api', 'warehouse'],
    activeEdges: ['a-w'],
    states: { warehouse: 'active' },
  },
  {
    text: 'Payment-এর জন্য অন্য কোম্পানির public API। এখানে দুই পক্ষ আলাদা সংস্থা, তাই API একটা চুক্তির মতো: documentation, version আর পরিবর্তনের আগাম ঘোষণা।',
    activeNodes: ['api', 'gateway'],
    activeEdges: ['a-g'],
    states: { gateway: 'active' },
  },
];

export function ApiClientsDiagram() {
  return <FlowDiagram title="একটা API, তিন রকম client" nodes={nodes} edges={edges} steps={steps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Lab: map a user action to a request                                 */
/* ------------------------------------------------------------------ */

const TONE_LABEL: Record<Tone, string> = { ok: 'ঠিক আছে', warn: 'সাবধান', error: 'বিপদ' };
const TONE_COLOR: Record<Tone, string> = { ok: 'var(--ok)', warn: 'var(--warn)', error: 'var(--error)' };

export function ActionMapLab() {
  const [actionId, setActionId] = useState(ACTIONS[0]!.id);
  const [rpc, setRpc] = useState(false);
  const style: Style = rpc ? 'rpc' : 'rest';
  const action = ACTIONS.find((a) => a.id === actionId) ?? ACTIONS[0]!;
  const req = style === 'rest' ? action.rest : action.rpc;
  const props = methodProps(req.method);
  const findings = review(action, style);

  return (
    <SimulationFrame
      title="Action map: user-এর কাজ থেকে request"
      instruction="একটা কাজ বেছে নাও আর দেখো REST ধাঁচে request কেমন হয়। তারপর 'কাজের নামে endpoint' চালু করে একই কাজ দেখো: কোথায় cache, retry বা crawler বিপদ ডেকে আনে?"
      controls={
        <>
          <Choice label="User-এর কাজ" value={actionId} onChange={setActionId} options={ACTIONS.map((a) => ({ value: a.id, label: a.label }))} />
          <Toggle label="কাজের নামে endpoint (RPC ধাঁচ)" checked={rpc} onChange={setRpc} description="বন্ধ থাকলে REST ধাঁচ: URL-এ resource, কাজ বলে method" />
        </>
      }
      simplifications={[
        'Cache আর retry-র নিয়ম HTTP-র সাধারণ নিয়ম ধরে দেখানো; আসলে header (Cache-Control) আর client library-র setting-ও লাগে।',
        'RPC ধাঁচ মানেই ভুল না: অনেক ভালো API (যেমন gRPC) ইচ্ছা করে এভাবে বানানো। এখানে দেখানো হয়েছে HTTP-র ওপর REST-এর মতো দেখতে কিন্তু নিয়ম না মানা API-র বিপদ।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <pre className="whitespace-pre-wrap break-all rounded-md p-3 text-sm" style={{ background: 'var(--surface-2)' }}>
          <code>
            {req.method} {req.path}
            {req.body ? `\n${req.body}` : ''}
            {`\n\n→ ${req.status}  ${req.response}`}
          </code>
        </pre>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Readout label="Safe" value={props.safe ? 'হ্যাঁ' : 'না'} tone={props.safe ? 'ok' : 'neutral'} />
          <Readout label="Idempotent" value={props.idempotent ? 'হ্যাঁ' : 'না'} tone={props.idempotent ? 'ok' : 'neutral'} />
          <Readout label="Shared cache রাখতে পারে" value={props.cacheable ? 'হ্যাঁ' : 'না'} />
        </div>
        <ul className="space-y-2 text-sm">
          {findings.map((f) => (
            <li key={f.text} className="flex gap-2">
              <span className="shrink-0 rounded px-2 py-0.5 text-xs font-semibold" style={{ color: TONE_COLOR[f.tone], border: `1px solid ${TONE_COLOR[f.tone]}` }}>
                {TONE_LABEL[f.tone]}
              </span>
              <span>{f.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: product page, requests vs bytes                                 */
/* ------------------------------------------------------------------ */

const DESIGNS: { value: Design; label: string }[] = [
  { value: 'sequential', label: 'প্রতিটা resource আলাদা, একটার পর একটা' },
  { value: 'parallel', label: 'প্রতিটা resource আলাদা, যেগুলো পারা যায় একসাথে' },
  { value: 'include', label: '?include= দিয়ে সব এক উত্তরে' },
  { value: 'page', label: 'এই page-এর জন্য আলাদা endpoint' },
];

const NETWORKS = [
  { value: '60', label: 'Dhaka → Singapore, 60 ms' },
  { value: '150', label: 'দুর্বল mobile network, 150 ms' },
];

const REQUESTS: Record<Design, string[]> = {
  sequential: ['GET /products/42', 'GET /sellers/9', 'GET /products/42/reviews', 'GET /products/42/related', ...Array.from({ length: RELATED_COUNT }, (_, i) => `GET /products/${50 + i}`)],
  parallel: ['GET /products/42', 'একসাথে: /sellers/9, /products/42/reviews, /products/42/related', `একসাথে: ${RELATED_COUNT}টা /products/:id`],
  include: ['GET /products/42?include=seller,reviews,related'],
  page: ['GET /pages/product/42'],
};

export function ChattyLab() {
  const [design, setDesign] = useState<Design>('sequential');
  const [rtt, setRtt] = useState('60');
  const load = useMemo(() => productPage(design, Number(rtt), 20), [design, rtt]);

  return (
    <SimulationFrame
      title="Product page: কতগুলো request, কত data"
      instruction="শুরু করো 'একটার পর একটা' দিয়ে, network 150 ms করো। তারপর একে একে বাকি তিনটা design দেখো: request আর সময় কমলে data কী হয়?"
      controls={
        <>
          <Choice label="API-র আকার" value={design} onChange={setDesign} options={DESIGNS} />
          <Choice label="Round trip" value={rtt} onChange={setRtt} options={NETWORKS} />
        </>
      }
      simplifications={[
        `Page দেখায়: product, seller, 10টা review আর ${RELATED_COUNT}টা related product। Size উদাহরণ: পুরো product ${PAGE_PARTS.product.fullKb} KB (দরকার ${PAGE_PARTS.product.neededKb}), seller ${PAGE_PARTS.seller.fullKb} KB, review-এর list ${PAGE_PARTS.reviews.fullKb} KB।`,
        'প্রতিটা ছোট request-এ server 20 ms; এক উত্তরে সব দিলে database-এর কাজ বেশি, তাই 40 ms ধরা হয়েছে (অনুমান)।',
        'Connection আগে থেকে খোলা, bandwidth আর gzip হিসাবে নেই। "একসাথে" মানে একই HTTP/2 connection-এ।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Request" value={String(load.requests)} unit="টা" />
          <Readout label="অপেক্ষার ধাপ" value={String(load.waves)} />
          <Readout label="সময়" value={String(load.latencyMs)} unit="ms" />
          <Readout label="Data (কাজে লাগে)" value={`${load.transferKb.toFixed(1)} (${load.neededKb.toFixed(1)})`} unit="KB" />
        </div>
        <ol className="list-decimal space-y-1 pl-6 font-mono text-xs">
          {REQUESTS[design].map((r) => (
            <li key={r} className="break-all">{r}</li>
          ))}
        </ol>
      </div>
    </SimulationFrame>
  );
}
