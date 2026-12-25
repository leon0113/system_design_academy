import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { MODES, SCENARIOS, keyStorage, retryAfterExpiry, simulate, type Mode, type Scenario } from './idempotency-model';

/* ------------------------------------------------------------------ */
/* Diagram: one order, a lost response and a safe retry                 */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'app', type: 'client', label: 'Mobile app', x: 0, y: 100,
    info: {
      what: '"Place order" চাপলে একটা নতুন key বানায় (UUID), আর এই order-এর প্রতিটা চেষ্টায় একই key পাঠায়।',
      why: 'Server একা বুঝতে পারে না দুটো request একই কাজ কি না। Client জানে, তাই সে-ই নাম দেয়।',
      ifFails: 'App বন্ধ হলে key হারায় না, যদি app সেটা order-এর draft-এর সাথে রেখে দেয়; আবার খুললে একই key দিয়ে চেষ্টা করে।',
    },
  },
  {
    id: 'api', type: 'server', label: 'Order API', x: 300, y: 100,
    info: {
      what: 'POST /orders নেয়। আগে key claim করে, তারপর কাজ, তারপর ফল key-এর পাশে রাখে।',
      why: 'Claim, কাজ আর ফল রাখা: এই তিন ধাপেই সব duplicate আটকায়।',
      ifFails: 'Claim-এর পর মরে গেলে key "processing" থেকে যায়। সময়সীমা পেরোলে অন্য server আবার চেষ্টা করে।',
    },
  },
  {
    id: 'db', type: 'database', label: 'idempotency_keys', x: 300, y: 300,
    info: {
      what: '(user, key)-এর ওপর primary key: fingerprint, status, response code আর body।',
      why: 'Unique key-ই নিশ্চিত করে যে একই key দুজন একসাথে claim করতে পারবে না।',
      ifFails: 'Key-এর table না চললে নতুন order নেওয়া বন্ধ রাখাই নিরাপদ; key ছাড়া চালালে দুবার charge-এর ঝুঁকি।',
    },
  },
  {
    id: 'pay', type: 'external', label: 'Payment gateway', x: 600, y: 100,
    info: {
      what: 'আসল টাকা কাটে। আমাদের database এর নাগালের বাইরে।',
      why: 'আমাদের key তাকেও পাঠাই, যাতে আমাদের retry-তে সে-ও আবার charge না করে।',
      ifFails: 'Timeout হলে ফল অজানা; একই key দিয়ে আবার জিজ্ঞেস করা নিরাপদ।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'a-api', from: 'app', to: 'api' },
  { id: 'api-db', from: 'api', to: 'db' },
  { id: 'api-pay', from: 'api', to: 'pay' },
];

const steps: DiagramStep[] = [
  {
    text: 'User "Place order" চাপল। App একটা key বানাল: a1b2-order-1। Request: POST /orders, header-এ Idempotency-Key: a1b2-order-1।',
    activeNodes: ['app', 'api'],
    activeEdges: ['a-api'],
  },
  {
    text: 'API key claim করে: INSERT (user_7, a1b2-order-1, fingerprint, "processing") ON CONFLICT DO NOTHING। একটা row ঢুকল, মানে এই key নতুন।',
    activeNodes: ['api', 'db'],
    activeEdges: ['api-db'],
    states: { db: 'busy' },
  },
  {
    text: 'API gateway-কে charge করতে বলে, একই key দিয়ে। 2,499 টাকা কাটা হলো।',
    activeNodes: ['api', 'pay'],
    activeEdges: ['api-pay'],
    states: { pay: 'active' },
  },
  {
    text: 'Order লেখা হলো। Key-এর row-এ status "done", সাথে response: 201 আর body।',
    activeNodes: ['api', 'db'],
    activeEdges: ['api-db'],
    states: { db: 'active' },
  },
  {
    text: 'Response পাঠানো হলো, কিন্তু user lift-এ ঢুকেছে; network কেটে গেল। App timeout দেখে, জানে না order হয়েছে কি না।',
    activeNodes: ['app', 'api'],
    activeEdges: ['a-api'],
    states: { app: 'down' },
  },
  {
    text: 'Network ফিরল। App একই key a1b2-order-1 দিয়ে আবার পাঠাল। Claim ব্যর্থ, কারণ row আছে।',
    activeNodes: ['app', 'api', 'db'],
    activeEdges: ['a-api', 'api-db'],
    states: { db: 'busy' },
  },
  {
    text: 'Fingerprint মিলল, status "done"। API রাখা response-টাই পাঠাল, সাথে Idempotent-Replayed: true। Gateway-কে কিছু বলা হলো না। একটা order, একটা charge।',
    activeNodes: ['app', 'api'],
    activeEdges: ['a-api'],
    states: { app: 'active' },
  },
];

export function IdempotencyFlowDiagram() {
  return <FlowDiagram title="একটা order, হারানো response আর নিরাপদ retry" nodes={nodes} edges={edges} steps={steps} height={420} />;
}

/* ------------------------------------------------------------------ */
/* Lab: which design survives which kind of repeat                      */
/* ------------------------------------------------------------------ */

export function DuplicateLab() {
  const [mode, setMode] = useState<Mode>('none');
  const [scenario, setScenario] = useState<Scenario>('retry');
  const [downstream, setDownstream] = useState(false);
  const o = simulate(mode, scenario, downstream);
  return (
    <SimulationFrame
      title="Duplicate lab: কোন পদ্ধতি কোন পুনরাবৃত্তিতে টেকে"
      instruction="প্রতিটা ঘটনা তিন পদ্ধতিতে চালাও। কোন ঘটনায় পড়ে-তারপর-লেখা ব্যর্থ হয়? Crash-এ gateway-কে key না দিলে কী হয়?"
      controls={
        <div className="space-y-3">
          <Choice label="Server-এর পদ্ধতি" value={mode} onChange={setMode} options={MODES} />
          <Choice label="কী ঘটল" value={scenario} onChange={setScenario} options={SCENARIOS} />
          <Toggle label="Gateway-কেও key পাঠাও" checked={downstream} onChange={setDownstream} description="শুধু crash-এর ঘটনায় ফল বদলায়" />
        </div>
      }
      simplifications={[
        'Charge প্রতি order 2,499 টাকা; সময় আর ক্রম বোঝানোর জন্য বানানো।',
        'Crash-এর ঘটনায় processing-এর সময়সীমা 60 s ধরা হয়েছে।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Charge" value={String(o.charges)} unit="বার" tone={o.charges > 1 ? 'error' : 'ok'} />
          <Readout label="Order" value={String(o.orders)} unit="টা" tone={o.verdict === 'ok' ? 'ok' : o.verdict} />
        </div>
        <div>
          <p className="text-sm font-semibold">ধাপে ধাপে</p>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {o.timeline.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>
        <div>
          <p className="text-sm font-semibold">Client যা পেল</p>
          <ul className="space-y-1 text-sm">
            {o.responses.map((r, i) => (
              <li key={`${i}-${r}`}>
                <span className="text-muted">Request {i + 1}:</span> <code>{r}</code>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm">{o.note}</p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: how long to keep keys                                           */
/* ------------------------------------------------------------------ */

export function KeyRetentionLab() {
  const [rps, setRps] = useState(5);
  const [hours, setHours] = useState(24);
  const [retry, setRetry] = useState(6);
  const s = keyStorage(rps, hours, 500);
  const late = retryAfterExpiry(hours, retry);
  return (
    <SimulationFrame
      title="Key কতক্ষণ রাখবে"
      instruction="Key কম সময় রাখলে জায়গা বাঁচে, কিন্তু দেরিতে আসা retry নতুন কাজ হয়ে যায়। Client সবচেয়ে দেরিতে কখন retry করে, তার চেয়ে কম রাখলে কী হয় দেখো।"
      controls={
        <div className="space-y-3">
          <Slider label="Key সহ POST, প্রতি সেকেন্ডে" value={rps} min={1} max={200} onChange={setRps} unit="টা" />
          <Slider label="Key রাখার সময়" value={hours} min={1} max={168} onChange={setHours} unit="ঘণ্টা" />
          <Slider label="Client সবচেয়ে দেরিতে retry করে" value={retry} min={1} max={72} onChange={setRetry} unit="ঘণ্টা" />
        </div>
      }
      simplifications={['প্রতিটা row 500 byte ধরা: key, user, fingerprint, status আর ছোট একটা response body। Index-এর জায়গা বাদ।']}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-live="polite">
        <Readout label="Table-এ row" value={s.rows.toLocaleString('en-US')} />
        <Readout label="জায়গা" value={s.megabytes >= 1000 ? (s.megabytes / 1000).toFixed(2) : s.megabytes.toFixed(0)} unit={s.megabytes >= 1000 ? 'GB' : 'MB'} tone={s.megabytes > 10_000 ? 'warn' : 'neutral'} />
        <Readout label="দেরির retry" value={late ? 'নতুন কাজ হবে' : 'ধরা পড়বে'} tone={late ? 'error' : 'ok'} />
      </div>
    </SimulationFrame>
  );
}
