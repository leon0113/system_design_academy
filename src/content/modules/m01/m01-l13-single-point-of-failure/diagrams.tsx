import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Readout, SimButton, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { APP_NEEDED, PARTS, START, evaluate, type PartId, type SpofInput } from './spof-model';

/* ------------------------------------------------------------------ */
/* Diagram: walking the request path, asking "what if this stops?"      */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'user', type: 'client', label: 'Customer', x: 0, y: 160,
    info: {
      what: 'Browser বা mobile app। প্রথমে DNS থেকে ঠিকানা নেয়, তারপর load balancer-এ যায়।',
      why: 'যাত্রার শুরু। এখান থেকে প্রতিটা অংশ ধরে প্রশ্ন করো: এটা বন্ধ হলে কী হয়?',
      ifFails: 'শুধু এই customer-এর সমস্যা, system-এর না।',
    },
  },
  {
    id: 'dns', type: 'dns', label: 'DNS', x: 200, y: 20,
    info: {
      what: 'Domain-এর নাম থেকে load balancer-এর IP দেয়। সাধারণত একটা DNS provider চালায়।',
      why: 'নাম না মিললে কেউ দোকানের ঠিকানাই খুঁজে পায় না।',
      ifFails: 'নতুন visitor কেউ ঢুকতে পারে না, যদিও সব server চালু। Provider নিজে অনেক server চালায়, কিন্তু provider-টা একটাই: এটা একধরনের single point of failure, যা অনেক team মেনে নেয় বা দ্বিতীয় provider রাখে।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load Balancer', x: 220, y: 160,
    info: {
      what: 'সব request নিয়ে app server-গুলোয় ভাগ করে।',
      why: 'App server যতগুলোই হোক, বাইরে থেকে একটাই ঠিকানা।',
      ifFails: 'একটাই থাকলে পুরো দোকান বন্ধ, পেছনের 7টা server চালু থাকলেও। সমাধান: দুটো, একটা চালু আরেকটা অপেক্ষায় (active-passive), অথবা cloud-এর managed load balancer, যা ভেতরে নিজেই একাধিক।',
    },
  },
  {
    id: 'app', type: 'server', label: 'App servers ×7', x: 440, y: 160,
    info: {
      what: 'হুবহু একই Node.js app-এর কয়েকটা copy, stateless।',
      why: 'Traffic বহন করে। আগের lesson-এর পর এরা কিছু মনে রাখে না।',
      ifFails: 'একটা বন্ধ হলে load balancer বাকিদের পাঠায়, কেউ টের পায় না, যদি বাকিদের যথেষ্ট খালি জায়গা থাকে। এটা single point of failure না।',
    },
  },
  {
    id: 'redis', type: 'cache', label: 'Redis (session)', x: 690, y: 40,
    info: {
      what: 'সবার session।',
      why: 'App server-কে stateless রাখতে।',
      ifFails: 'একটাই থাকলে সবাই logout, কেউ cart-এ কিছু রাখতে পারে না। সমাধান: একটা replica আর স্বয়ংক্রিয় failover (M06)।',
    },
  },
  {
    id: 'db', type: 'database', label: 'PostgreSQL', x: 690, y: 160,
    info: {
      what: 'Product, order, user-এর আসল data।',
      why: 'সব কিছুর উৎস।',
      ifFails: 'একটাই থাকলে প্রায় সব API error। সমাধান: একটা standby copy, যা primary বন্ধ হলে দায়িত্ব নেয় (M05)।',
    },
  },
  {
    id: 'pay', type: 'external', label: 'Payment', x: 690, y: 280,
    info: {
      what: 'অন্য কোম্পানির payment service।',
      why: 'Card বা mobile wallet-এর টাকা নিতে।',
      ifFails: 'Checkout বন্ধ, কিন্তু browse আর cart চলে। সমাধান: দ্বিতীয় provider, অথবা "cash on delivery" দিয়ে কাজ চালানো।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'u-dns', from: 'user', to: 'dns', fromSide: 'top', label: 'IP কী?' },
  { id: 'u-lb', from: 'user', to: 'lb' },
  { id: 'lb-app', from: 'lb', to: 'app' },
  { id: 'app-redis', from: 'app', to: 'redis' },
  { id: 'app-db', from: 'app', to: 'db' },
  { id: 'app-pay', from: 'app', to: 'pay' },
];

const steps: DiagramStep[] = [
  {
    text: 'আজকের দোকান: DNS, একটা load balancer, 7টা app server, একটা Redis, একটা database, একটা payment provider। এবার প্রতিটা অংশ ধরে প্রশ্ন: "এটা বন্ধ হলে দোকান চলে?"',
    activeNodes: ['user', 'dns', 'lb', 'app', 'redis', 'db', 'pay'],
    activeEdges: ['u-dns', 'u-lb', 'lb-app', 'app-redis', 'app-db', 'app-pay'],
  },
  {
    text: 'App server-এর একটা বন্ধ। Load balancer health check দিয়ে টের পায়, বাকি 6টায় পাঠায়। দোকান চলে। এটা single point of failure না।',
    activeNodes: ['lb', 'app'],
    activeEdges: ['u-lb', 'lb-app'],
    states: { app: 'busy' },
  },
  {
    text: 'Load balancer বন্ধ। পেছনের 7টা server পুরো চালু, কিন্তু কোনো request তাদের কাছে পৌঁছায় না। দোকান বন্ধ। Single point of failure।',
    activeNodes: ['user', 'lb'],
    states: { lb: 'down', app: 'normal', user: 'busy' },
  },
  {
    text: 'Redis বন্ধ। App server চালু, database চালু, কিন্তু কারও session পড়া যায় না। সবাই logout, cart-এ কিছু রাখা যায় না। Single point of failure।',
    activeNodes: ['app', 'redis'],
    activeEdges: ['app-redis'],
    states: { redis: 'down', app: 'busy' },
  },
  {
    text: 'Database বন্ধ। প্রায় সব page error। Single point of failure, আর সবচেয়ে কঠিনটা, কারণ এর ভেতরে আসল data।',
    activeNodes: ['app', 'db'],
    activeEdges: ['app-db'],
    states: { db: 'down', app: 'busy' },
  },
  {
    text: 'Payment provider বন্ধ। Product দেখা আর cart চলে, শুধু card-এ টাকা দেওয়া যায় না। পুরো দোকান বন্ধ না, একটা অংশ। এখানে "cash on delivery" দিয়ে কাজ চালানো যায়।',
    activeNodes: ['app', 'pay'],
    activeEdges: ['app-pay'],
    states: { pay: 'down' },
  },
  {
    text: 'DNS provider বন্ধ। যারা আগে ঢুকেছে তাদের browser-এ ঠিকানা কিছুক্ষণ মনে থাকে, কিন্তু নতুন কেউ ঢুকতে পারে না। Provider বড়, তবু একটাই।',
    activeNodes: ['user', 'dns'],
    activeEdges: ['u-dns'],
    states: { dns: 'down', user: 'busy' },
  },
  {
    text: 'আর সবার নিচে: এগুলো সব যদি একই data center-এ থাকে, বিদ্যুৎ বা network-এর একটা সমস্যায় সব একসাথে বন্ধ। প্রতিটার copy থাকলেও, সবগুলো copy এক বাড়িতে হলে বাড়িটাই single point of failure।',
    states: { lb: 'down', app: 'down', redis: 'down', db: 'down' },
  },
];

export function SpofMapDiagram() {
  return <FlowDiagram title="প্রতিটা অংশে প্রশ্ন: এটা বন্ধ হলে কী হয়?" nodes={nodes} edges={edges} steps={steps} height={420} />;
}

/* ------------------------------------------------------------------ */
/* Simulation: remove SPOFs, then break things                           */
/* ------------------------------------------------------------------ */

const LABELS: Record<PartId, string> = {
  lb: 'Load balancer',
  app: 'App server',
  redis: 'Redis',
  db: 'Database',
  payment: 'Payment provider',
};

const SPOF_LABEL: Record<PartId | 'zone', string> = { ...LABELS, zone: 'একটা data center (zone)' };

export function SpofLab() {
  const [input, setInput] = useState<SpofInput>(START);
  const r = useMemo(() => evaluate(input), [input]);

  const setCopies = (id: PartId, n: number) =>
    setInput((s) => ({ ...s, copies: { ...s.copies, [id]: n }, failed: { ...s.failed, [id]: Math.min(s.failed[id], n) } }));
  const fail = (id: PartId) =>
    setInput((s) => ({ ...s, failed: { ...s.failed, [id]: Math.min(s.copies[id], s.failed[id] + 1) } }));
  const repairAll = () => setInput((s) => ({ ...s, failed: { lb: 0, app: 0, redis: 0, db: 0, payment: 0 }, zoneDown: false }));

  const statusText = r.status === 'up' ? 'দোকান চালু' : r.status === 'degraded' ? 'চালু, কিন্তু ভারী (server কম)' : 'দোকান বন্ধ';
  const statusTone = r.status === 'up' ? 'ok' : r.status === 'degraded' ? 'warn' : 'error';
  const hours = r.downtimeHoursPerYear;

  const controls = (
    <>
      {PARTS.map((p) => (
        <Slider
          key={p.id}
          label={`${LABELS[p.id]}: কয়টা copy`}
          value={input.copies[p.id]}
          min={p.id === 'app' ? APP_NEEDED : 1}
          max={p.maxCopies}
          unit="টা"
          onChange={(n) => setCopies(p.id, n)}
        />
      ))}
      <Toggle
        label="Copy-গুলো দুটো আলাদা data center-এ (zone)"
        checked={input.twoZones}
        onChange={(v) => setInput((s) => ({ ...s, twoZones: v }))}
        description="শুধু তখনই কাজে লাগে যখন প্রতিটা অংশের দুই জায়গাতেই copy আছে।"
      />
    </>
  );

  return (
    <SimulationFrame
      title="SPOF lab: খোঁজো, সরাও, তারপর ভাঙো"
      instruction="শুরুতে সব কিছু একটা করে, আর app server ঠিক যতগুলো লাগে ততগুলো (3টা), কোনো বাড়তি নেই; তাই সংখ্যা lesson-এর 7-server হিসাবের চেয়ে খারাপ। Single point of failure-এর তালিকা দেখো। একটা একটা করে copy বাড়াও, প্রতিবার বছরে কত ঘণ্টা বন্ধ দেখো। তারপর নিচের বোতাম দিয়ে অংশ নষ্ট করো।"
      controls={controls}
      simplifications={[
        'প্রতিটা copy-র availability ধরা: app server 99.5%, বাকিরা 99.9%, একটা data center 99.9%।',
        'Copy-গুলো একে অন্যের থেকে স্বাধীনভাবে নষ্ট হয়, আর failover সাথে সাথে হয় ধরা হয়েছে। বাস্তবে টের পেতে আর বদলাতে সময় লাগে, তাই আসল সংখ্যা এর চেয়ে খারাপ।',
        `Peak traffic বইতে ${APP_NEEDED}টা app server লাগে। এর কম থাকলে দোকান চলে কিন্তু ধীর।`,
        'আসল খরচ নির্ভর করে provider আর machine-এর আকারের ওপর। এখানে শুধু copy গোনা হয়েছে।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="এখন" value={statusText} tone={statusTone} />
          <Readout label="Availability (হিসাব)" value={`${(r.availability * 100).toFixed(r.availability > 0.9999 ? 4 : 2)}%`} />
          <Readout label="বছরে বন্ধ" value={hours >= 1 ? hours.toFixed(1) : (hours * 60).toFixed(1)} unit={hours >= 1 ? 'ঘণ্টা' : 'মিনিট'} tone={hours > 9 ? 'warn' : 'ok'} />
          <Readout label="মোট copy (খরচ)" value={String(r.copiesTotal)} />
          <Readout label="Single point of failure" value={String(r.spofs.length)} unit="টা" tone={r.spofs.length > 0 ? 'warn' : 'ok'} />
        </div>

        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          {r.spofs.length === 0
            ? 'কোনো single point of failure নেই (এই model-এ)। এবার নষ্ট করে দেখো: একটা data center বন্ধ করলেও দোকান চলে।'
            : `এখনো single point of failure: ${r.spofs.map((s) => SPOF_LABEL[s]).join(', ')}।`}
          {r.broken.length > 0 && ` বন্ধ: ${r.broken.map((b) => LABELS[b]).join(', ')}-এর কোনো চালু copy নেই।`}
        </p>

        <div>
          <p className="mb-2 text-sm font-semibold">একটা copy নষ্ট করো</p>
          <div className="flex flex-wrap gap-2">
            {PARTS.map((p) => (
              <SimButton key={p.id} onClick={() => fail(p.id)}>
                {LABELS[p.id]} ({r.working[p.id]}/{input.copies[p.id]} চালু)
              </SimButton>
            ))}
            <SimButton onClick={() => setInput((s) => ({ ...s, zoneDown: true }))}>একটা data center বন্ধ</SimButton>
            <SimButton variant="primary" onClick={repairAll}>সব ঠিক করো</SimButton>
          </div>
        </div>
      </div>
    </SimulationFrame>
  );
}
