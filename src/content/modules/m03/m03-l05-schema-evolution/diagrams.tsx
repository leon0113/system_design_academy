import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { CHANGE_LABELS, RULES, deployMix, deployOrder, lostFields, oldCodeUpdate, type Change, type Format, type Verdict, type WriteMode } from './evolution-model';

/* ------------------------------------------------------------------ */
/* Diagram: a schema registry between producer and consumers            */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'producer', type: 'service', label: 'Order service', x: 0, y: 40,
    info: {
      what: 'প্রতিটা নতুন order-এ একটা OrderPlaced event লেখে, Avro-তে।',
      why: 'Event লেখার আগে নিজের schema registry-তে নিবন্ধন করে, আর পাওয়া id প্রতিটা message-এর শুরুতে বসায়।',
      ifFails: 'নতুন event আসা বন্ধ; পুরোনো event queue-তে ঠিকই থাকে।',
    },
  },
  {
    id: 'registry', type: 'database', label: 'Schema registry', x: 300, y: 200,
    info: {
      what: 'প্রতিটা schema version আর তার id-র তালিকা। নতুন version নেওয়ার আগে আগেরটার সাথে মিলিয়ে দেখে।',
      why: 'Avro-র byte নিজে কিছু বলে না; reader-এর writer’s schema লাগে। এখানে id দিয়ে খুঁজে পায়। আর ভাঙা বদল deploy-এর আগেই আটকায়।',
      ifFails: 'নতুন schema নিবন্ধন হয় না, আর যে consumer-এর কাছে schema cache-এ নেই সে নতুন id পড়তে পারে না। তাই client-রা schema cache রাখে।',
    },
  },
  {
    id: 'queue', type: 'queue', label: 'Event queue', x: 300, y: 40,
    info: {
      what: 'Event জমা রাখে, দিন বা সপ্তাহ ধরে। Kafka-র মতো system নিয়ে Module 7-এ বিস্তারিত।',
      why: 'Producer আর consumer আলাদা সময়ে, আলাদা version-এ চলে; একই queue-তে কয়েক version-এর message পাশাপাশি থাকে।',
      ifFails: 'Event যাওয়া-আসা বন্ধ।',
    },
  },
  {
    id: 'oldc', type: 'worker', label: 'Analytics (v1)', x: 600, y: 0,
    info: {
      what: 'পুরোনো consumer, currency চেনে না।',
      why: 'নতুন message পড়ে writer’s schema (id 2) আর নিজের reader’s schema (v1) মিলিয়ে; currency বাদ দেয়।',
      ifFails: 'Report পিছিয়ে যায়; message queue-তে থাকে।',
    },
  },
  {
    id: 'newc', type: 'worker', label: 'Email (v2)', x: 600, y: 140,
    info: {
      what: 'নতুন consumer, currency চেনে।',
      why: 'পুরোনো message (id 1) পড়লে currency-তে default BDT বসায়।',
      ifFails: 'Email দেরিতে যায়।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'p-r', from: 'producer', to: 'registry' },
  { id: 'p-q', from: 'producer', to: 'queue' },
  { id: 'q-o', from: 'queue', to: 'oldc' },
  { id: 'q-n', from: 'queue', to: 'newc' },
  { id: 'o-r', from: 'oldc', to: 'registry' },
  { id: 'n-r', from: 'newc', to: 'registry' },
];

const steps: DiagramStep[] = [
  {
    text: 'নতুন version-এর order service চালু হলো, schema v2 সহ (currency যোগ, default BDT)। প্রথমে registry-কে বলে: এটা নাও।',
    activeNodes: ['producer', 'registry'],
    activeEdges: ['p-r'],
    states: { registry: 'busy' },
  },
  {
    text: 'Registry v1-এর সাথে মিলিয়ে দেখে। নিয়ম FULL: নতুন reader পুরোনো data পড়তে পারবে, আর পুরোনো reader নতুন data। currency-র default আছে, তাই দুটোই পারে। v2 পেল id 2।',
    activeNodes: ['registry'],
    states: { registry: 'active' },
  },
  {
    text: 'প্রতিটা message এখন: 1 byte (0), তারপর 4 byte-এ id (00 00 00 02), তারপর Avro-র byte। পুরো schema পাঠাতে হয় না, শুধু 5 byte।',
    activeNodes: ['producer', 'queue'],
    activeEdges: ['p-q'],
    states: { queue: 'active' },
  },
  {
    text: 'Analytics এখনো v1-এ। Message-এ id 2 দেখে registry থেকে v2 আনে (একবার, তারপর cache), আর নিজের v1 দিয়ে পড়ে। currency বাদ।',
    activeNodes: ['queue', 'oldc', 'registry'],
    activeEdges: ['q-o', 'o-r'],
    states: { oldc: 'active' },
  },
  {
    text: 'Email service v2-এ। Queue-তে কালকের পুরোনো message (id 1) পড়লে currency পায় না, default BDT বসায়।',
    activeNodes: ['queue', 'newc', 'registry'],
    activeEdges: ['q-n', 'n-r'],
    states: { newc: 'active' },
  },
  {
    text: 'কেউ v3 পাঠাল: coupon যোগ, default নেই। Registry আটকে দিল: নতুন reader পুরোনো message পড়তে পারবে না। v3-এর deploy এখানেই থামল; ভুলটা ধরা পড়ল production-এ যাওয়ার আগে।',
    activeNodes: ['producer', 'registry'],
    activeEdges: ['p-r'],
    states: { registry: 'active', producer: 'down' },
  },
];

export function RegistryFlowDiagram() {
  return <FlowDiagram title="Schema registry: কে কোন schema দিয়ে লিখেছে" nodes={nodes} edges={edges} steps={steps} height={420} />;
}

/* ------------------------------------------------------------------ */
/* Lab: a change during a rolling deploy                                */
/* ------------------------------------------------------------------ */

const FORMAT_OPTIONS: { value: Format; label: string }[] = [
  { value: 'protobuf', label: 'Protobuf' },
  { value: 'avro', label: 'Avro' },
  { value: 'json', label: 'JSON (tolerant reader)' },
];

const CHANGE_OPTIONS = (Object.keys(CHANGE_LABELS) as Change[]).map((c) => ({ value: c, label: CHANGE_LABELS[c] }));

const VERDICT: Record<Verdict, { word: string; tone: 'ok' | 'warn' | 'error' }> = {
  ok: { word: 'চলে', tone: 'ok' },
  risk: { word: 'ঝুঁকি', tone: 'warn' },
  break: { word: 'ভাঙে', tone: 'error' },
};

const REQUESTS = 10_000;

export function RollingDeployLab() {
  const [format, setFormat] = useState<Format>('avro');
  const [change, setChange] = useState<Change>('add-default');
  const [upgraded, setUpgraded] = useState(2);
  const rule = RULES[format][change];
  const mix = deployMix(4, upgraded, REQUESTS);
  const n = (x: number) => x.toLocaleString('en-US');

  return (
    <SimulationFrame
      title="Rolling deploy lab: 4টা server, একটা schema বদল"
      instruction="একটা বদল বেছে নাও, তারপর কয়টা server নতুন version-এ গেছে সেটা বদলাও। মাঝের অবস্থায় কত request-এ পুরোনো code নতুন data পড়ে? কোন বদল কোন দিকে ভাঙে, আর তাহলে কে আগে deploy হবে?"
      controls={
        <>
          <Choice label="Format" value={format} onChange={setFormat} options={FORMAT_OPTIONS} />
          <Choice label="বদল" value={change} onChange={setChange} options={CHANGE_OPTIONS} />
          <Slider label="নতুন version-এ server" value={upgraded} min={0} max={4} unit="/ 4" onChange={setUpgraded} />
        </>
      }
      simplifications={[
        `${n(REQUESTS)}টা request; প্রতিটার data কোনো একটা server লিখেছে আর অন্য একটা server পড়ছে, দুটোই এলোমেলোভাবে, সমান সম্ভাবনায়।`,
        'নিয়মগুলো সাধারণ ক্ষেত্রের। Library আর validation-এর নিয়ম অনুযায়ী খুঁটিনাটি বদলাতে পারে।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Backward: নতুন code, পুরোনো data" value={VERDICT[rule.backward].word} tone={VERDICT[rule.backward].tone} />
          <Readout label="Forward: পুরোনো code, নতুন data" value={VERDICT[rule.forward].word} tone={VERDICT[rule.forward].tone} />
        </div>
        <p className="text-sm">{rule.why}</p>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="পুরোনো পড়ে পুরোনো" value={n(mix.oldReadsOld)} />
          <Readout label="পুরোনো পড়ে নতুন" value={n(mix.oldReadsNew)} tone={mix.oldReadsNew > 0 && rule.forward !== 'ok' ? VERDICT[rule.forward].tone : 'neutral'} />
          <Readout label="নতুন পড়ে পুরোনো" value={n(mix.newReadsOld)} tone={mix.newReadsOld > 0 && rule.backward !== 'ok' ? VERDICT[rule.backward].tone : 'neutral'} />
          <Readout label="নতুন পড়ে নতুন" value={n(mix.newReadsNew)} />
        </div>
        <p className="rounded-md px-3 py-2 text-sm font-semibold" style={{ background: 'var(--surface-2)' }}>
          Deploy-এর ক্রম: {deployOrder(rule)}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: old code rewrites a newer record                                */
/* ------------------------------------------------------------------ */

const MODES: { value: WriteMode; label: string }[] = [
  { value: 'replace-known', label: 'নিজের class-এ পড়ে পুরোটা লেখে' },
  { value: 'keep-unknown', label: 'অচেনা field রেখে দেয়' },
  { value: 'set-field', label: 'শুধু price বদলায় ($set)' },
];

const DOC = { _id: 42, name: 'Running shoe', price: 2499, discount: 10 };
const KNOWN = ['_id', 'name', 'price'];

export function LostFieldLab() {
  const [mode, setMode] = useState<WriteMode>('replace-known');
  const after = oldCodeUpdate(DOC, KNOWN, 'price', 1999, mode);
  const lost = lostFields(DOC, after);
  const sent = mode === 'set-field' ? '{ "$set": { "price": 1999 } }' : JSON.stringify(after);

  return (
    <SimulationFrame
      title="হারানো field: পুরোনো code নতুন record বদলায়"
      instruction="v2 product-এ discount যোগ করেছে। Deploy-এর মাঝে v1-এর একটা server price 2,499 থেকে 1,999 করল। তিন রকম লেখার উপায় বদলে দেখো discount টিকে থাকে কি না, আর database-এ কী যায়।"
      controls={<Choice label="v1 কীভাবে লেখে" value={mode} onChange={setMode} options={MODES} />}
      simplifications={['একটাই document আর একটা বদল; একসাথে দুটো লেখার race এখানে নেই (সেটা locking-এর lesson-এ)।']}
    >
      <div className="space-y-3" aria-live="polite">
        <div>
          <p className="text-sm font-semibold">আগে (v2 লিখেছে)</p>
          <pre className="whitespace-pre-wrap break-all rounded-md p-2 text-xs" style={{ background: 'var(--surface-2)' }}>{JSON.stringify(DOC)}</pre>
        </div>
        <div>
          <p className="text-sm font-semibold">v1 database-এ পাঠাল</p>
          <pre className="whitespace-pre-wrap break-all rounded-md p-2 text-xs" style={{ background: 'var(--surface-2)' }}>{sent}</pre>
        </div>
        <div>
          <p className="text-sm font-semibold">পরে</p>
          <pre className="whitespace-pre-wrap break-all rounded-md p-2 text-xs" style={{ background: 'var(--surface-2)' }}>{JSON.stringify(after)}</pre>
        </div>
        <Readout label="হারানো field" value={lost.length ? lost.join(', ') : 'কিছু না'} tone={lost.length ? 'error' : 'ok'} />
      </div>
    </SimulationFrame>
  );
}
