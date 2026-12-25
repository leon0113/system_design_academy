import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { retryOutcomes, serverShares, type LbMode } from './rpc-model';

/* ------------------------------------------------------------------ */
/* Diagram: one gRPC call between two services                          */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'order', type: 'service', label: 'Order service', x: 0, y: 100,
    info: {
      what: 'দোকানের order service (Node.js)। Order নেওয়ার সময় payment-এর জন্য Payments.Charge ডাকে।',
      why: 'Code-এ দেখতে একটা function call: await payments.charge(...)। কিন্তু ভেতরে network।',
      ifFails: 'Order নেওয়া বন্ধ; payment service-এর কিছু হয় না।',
    },
  },
  {
    id: 'stub', type: 'gateway', label: 'Client stub', x: 260, y: 100,
    info: {
      what: '.proto থেকে বানানো client code। Object-কে Protocol Buffers-এর byte-এ বদলায়, HTTP/2 stream-এ পাঠায়, উত্তর আবার object বানায়।',
      why: 'হাতে URL, JSON আর status লিখতে হয় না; ভুল field-এর নাম compile বা load-এর সময়েই ধরা পড়ে।',
      ifFails: 'Deadline পেরোলে DEADLINE_EXCEEDED, connection না পেলে UNAVAILABLE। Caller-কে এগুলো সামলাতে হয়।',
    },
  },
  {
    id: 'payment', type: 'service', label: 'Payment service', x: 520, y: 100,
    info: {
      what: 'আরেক দলের service, হয়তো Python-এ। একই .proto থেকে বানানো server code।',
      why: 'দুই ভাষা, এক চুক্তি। Message-এর field number দিয়ে দুই পাশ মেলে।',
      ifFails: 'Client জানে না charge হয়েছে কি না, যদি উত্তর আসার আগে সময় ফুরায়।',
    },
  },
  {
    id: 'db', type: 'database', label: 'Payments DB', x: 520, y: 260,
    info: {
      what: 'কোন order-এ কত charge হয়েছে।',
      why: 'request_id এখানে রাখলে একই request আবার এলে আগের ফল ফেরত দেওয়া যায়।',
      ifFails: 'Payment service উত্তর দিতে পারে না: UNAVAILABLE বা INTERNAL।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'o-s', from: 'order', to: 'stub' },
  { id: 's-p', from: 'stub', to: 'payment' },
  { id: 'p-d', from: 'payment', to: 'db' },
];

const steps: DiagramStep[] = [
  {
    text: 'Order service ডাকল charge({ order_id: 1001, amount: 2499, request_id: "req-1001-a" }), deadline 100 ms। দেখতে local function।',
    activeNodes: ['order', 'stub'],
    activeEdges: ['o-s'],
    states: { stub: 'active' },
  },
  {
    text: 'Stub object-টাকে Protocol Buffers-এর কয়েকটা byte-এ বদলাল: field-এর নাম না, শুধু number আর মান। তারপর আগে থেকে খোলা HTTP/2 connection-এ একটা নতুন stream-এ পাঠাল, path /shop.Payments/Charge, header-এ deadline।',
    activeNodes: ['stub', 'payment'],
    activeEdges: ['s-p'],
    states: { stub: 'busy' },
  },
  {
    text: 'Payment service byte থেকে object বানিয়ে handler চালাল। আগে দেখল এই request_id আগে এসেছে কি না, তারপর database-এ charge লিখল।',
    activeNodes: ['payment', 'db'],
    activeEdges: ['p-d'],
    states: { payment: 'active', db: 'active' },
  },
  {
    text: 'আজ payment service ধীর: 150 ms। Client-এর 100 ms deadline আগেই ফুরাল: DEADLINE_EXCEEDED। Charge কি হয়েছে? Client জানে না। Local function-এ এই তৃতীয় অবস্থা কখনো হয় না।',
    activeNodes: ['stub', 'payment'],
    activeEdges: ['s-p'],
    states: { stub: 'overloaded', payment: 'busy' },
  },
  {
    text: 'Client একই request_id দিয়ে আবার পাঠাল। Server চিনল: আগেই charge হয়েছে, তাই নতুন charge না করে আগের ফল দিল। Retry নিরাপদ হলো, কারণ চুক্তিতেই request_id আছে।',
    activeNodes: ['order', 'stub', 'payment', 'db'],
    activeEdges: ['o-s', 's-p', 'p-d'],
    states: { payment: 'active' },
  },
];

export function GrpcCallDiagram() {
  return <FlowDiagram title="একটা gRPC call: function-এর মতো দেখতে, network-এর মতো ভাঙে" nodes={nodes} edges={edges} steps={steps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Lab: lost requests, lost answers and retries                         */
/* ------------------------------------------------------------------ */

export function RetryLab() {
  const [reqLoss, setReqLoss] = useState(1);
  const [respLoss, setRespLoss] = useState(2);
  const [retries, setRetries] = useState(0);
  const [dedupe, setDedupe] = useState(false);
  const o = useMemo(() => retryOutcomes({ requestLoss: reqLoss / 100, responseLoss: respLoss / 100, retries, dedupe }), [reqLoss, respLoss, retries, dedupe]);

  return (
    <SimulationFrame
      title="Retry lab: 10,000টা payment call"
      instruction="শুরুতে retry 0: কতজন customer 'payment ব্যর্থ' দেখে, অথচ টাকা কেটে গেছে? তারপর retry 1 আর 2 করো: ব্যর্থতা কমে, কিন্তু কী বাড়ে? শেষে request_id দিয়ে dedupe চালু করো।"
      controls={
        <>
          <Slider label="Request পথে হারায়" value={reqLoss} min={0} max={10} unit="%" onChange={setReqLoss} />
          <Slider label="কাজ হলো, উত্তর হারাল বা দেরি" value={respLoss} min={0} max={10} unit="%" onChange={setRespLoss} />
          <Slider label="Retry" value={retries} min={0} max={3} unit="বার" onChange={setRetries} />
          <Toggle label="request_id দিয়ে dedupe" checked={dedupe} onChange={setDedupe} description="Server একই request দুবার করে না" />
        </>
      }
      simplifications={[
        'প্রতিটা চেষ্টা আলাদা আর একই সম্ভাবনায় ব্যর্থ ধরা হয়েছে। আসলে ব্যর্থতা একসাথে আসে (service ধীর হলে অনেক call একসাথে timeout), তখন retry চাপ আরও বাড়ায়।',
        'সংখ্যাগুলো হিসাবের প্রত্যাশিত মান, মাপা benchmark না।',
      ]}
    >
      <div className="grid grid-cols-2 gap-2" aria-live="polite">
        <Readout label="ঠিক একবার charge" value={o.okOnce.toLocaleString('en-US')} tone="ok" />
        <Readout label="দুবার বা বেশি charge" value={o.okDuplicated.toLocaleString('en-US')} tone={o.okDuplicated > 0 ? 'error' : 'neutral'} />
        <Readout label="ব্যর্থ, charge হয়নি" value={o.failedNotDone.toLocaleString('en-US')} tone={o.failedNotDone > 0 ? 'warn' : 'neutral'} />
        <Readout label="'ব্যর্থ' দেখল, অথচ charge হয়েছে" value={o.failedButDone.toLocaleString('en-US')} tone={o.failedButDone > 0 ? 'error' : 'neutral'} />
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: HTTP/2 connections behind a load balancer                       */
/* ------------------------------------------------------------------ */

const MODES: { value: LbMode; label: string }[] = [
  { value: 'l4', label: 'L4: connection ভাগ করে' },
  { value: 'l7', label: 'L7: প্রতিটা request ভাগ করে' },
];

export function GrpcBalanceLab() {
  const [mode, setMode] = useState<LbMode>('l4');
  const [reconnected, setReconnected] = useState(0);
  const shares = serverShares(mode, 2, 4, reconnected / 100);

  return (
    <SimulationFrame
      title="gRPC আর load balancer: নতুন server কি কাজ পায়?"
      instruction="Sale-এর আগে 2টা server থেকে 4টা করা হলো। L4-এ দেখো নতুন দুটো কত কাজ পায়। তারপর কিছু client-কে আবার connect করাও (connection-এর বয়সের সীমা), বা L7-এ বদলাও।"
      controls={
        <>
          <Choice label="Load balancer" value={mode} onChange={setMode} options={MODES} />
          <Slider label="আবার connect করেছে এমন client" value={reconnected} min={0} max={100} step={10} unit="%" onChange={setReconnected} />
        </>
      }
      simplifications={[
        '120টা client, প্রত্যেকে একটা HTTP/2 connection রাখে আর সমান হারে request পাঠায়।',
        'L4-এ নতুন connection সব server-এ সমান ভাগ হয়; L7 (বা client-side balancing) প্রতিটা request আলাদা করে ভাগ করে।',
      ]}
    >
      <div className="space-y-2" aria-live="polite">
        {shares.map((s, i) => (
          <div key={i} className="grid grid-cols-[5.5rem_1fr_3.5rem] items-center gap-2 text-sm">
            <span className="font-semibold">Server {i + 1}{i >= 2 ? ' (নতুন)' : ''}</span>
            <div className="h-4 rounded" style={{ background: 'var(--surface-2)' }}>
              <div className="h-4 rounded" style={{ width: `${s * 2}%`, background: s === 0 ? 'var(--error)' : 'var(--c-server)' }} />
            </div>
            <span className="text-right font-mono">{s.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </SimulationFrame>
  );
}
