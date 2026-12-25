import { useEffect, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { PROVIDER_TIMEOUT_S, formatDuration, hmacHex, simulateDelivery, verifyWebhook, type AttemptResult, type Verdict } from './webhook-model';

/* ------------------------------------------------------------------ */
/* Diagram: a payment webhook from the gateway to our order             */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'user', type: 'user', label: 'Customer', x: 0, y: 0,
    info: {
      what: 'Gateway-এর page-এ card বা wallet দিয়ে টাকা দেয়।',
      why: 'Card-এর তথ্য আমাদের server-এ আসে না, gateway-তেই থাকে।',
      ifFails: 'Page বন্ধ করে দিলেও gateway-তে payment হতে পারে; তাই browser-এর redirect-এর ওপর ভরসা না করে webhook।',
    },
  },
  {
    id: 'gw', type: 'external', label: 'Payment gateway', x: 300, y: 0,
    info: {
      what: 'Payment সফল হলে একটা event বানায় আর আমাদের URL-এ POST করে, secret দিয়ে sign করে।',
      why: 'কখন টাকা আসবে আমরা জানি না; gateway জানে। সে-ই খবর দেয়।',
      ifFails: 'Event পরে আসে। Gateway নিজে retry করে; তবু আমাদের reconciliation job তার API থেকে মিলিয়ে নেয়।',
    },
  },
  {
    id: 'api', type: 'server', label: 'Webhook endpoint', x: 300, y: 170,
    info: {
      what: 'POST /webhooks/payments: signature যাচাই, event save, সাথে সাথে 200।',
      why: 'যত কম কাজ, তত দ্রুত উত্তর, আর gateway-এর timeout-এর ভয় নেই।',
      ifFails: 'Gateway timeout বা error দেখে পরে আবার পাঠায়। Event হারায় না, শুধু দেরি হয়।',
    },
  },
  {
    id: 'events', type: 'database', label: 'webhook_events', x: 0, y: 340,
    info: {
      what: 'Event-এর id-র ওপর unique key, raw body, processed কি না।',
      why: 'একই event দুবার এলে দ্বিতীয় INSERT কিছু করে না: দুবার কাজ হয় না।',
      ifFails: 'Save করা না গেলে 500 দাও, যাতে gateway পরে আবার পাঠায়। কখনো 200 দিয়ে event ফেলে দিয়ো না।',
    },
  },
  {
    id: 'worker', type: 'worker', label: 'Worker', x: 300, y: 340,
    info: {
      what: 'Save করা event একটা একটা করে নিয়ে order paid করে, stock কমায়, email পাঠায়।',
      why: 'ধীর কাজ request-এর বাইরে; ব্যর্থ হলে worker নিজে আবার চেষ্টা করে, gateway-কে জড়ায় না।',
      ifFails: 'Event table-এ পড়ে থাকে, worker ফিরলে শেষ করে।',
    },
  },
  {
    id: 'orders', type: 'database', label: 'orders', x: 600, y: 340,
    info: {
      what: 'Order-এর status।',
      why: 'শর্তসহ UPDATE (pending থেকেই শুধু paid) দ্বিতীয় সুরক্ষা।',
      ifFails: 'Worker থেমে যায়, event-গুলো অপেক্ষা করে।',
    },
  },
  {
    id: 'recon', type: 'worker', label: 'Reconciliation job', x: 600, y: 170,
    info: {
      what: 'প্রতি ঘণ্টায় gateway-এর API থেকে সাম্প্রতিক payment-এর তালিকা এনে নিজের order-এর সাথে মেলায়।',
      why: 'Webhook কখনো একেবারে না-ও আসতে পারে (আমাদের লম্বা outage, gateway-এর bug)। এটা শেষ জাল।',
      ifFails: 'হারানো event দেরিতে ধরা পড়ে; webhook চললে কিছু হয় না।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'u-g', from: 'user', to: 'gw' },
  { id: 'g-a', from: 'gw', to: 'api' },
  { id: 'a-e', from: 'api', to: 'events' },
  { id: 'e-w', from: 'events', to: 'worker' },
  { id: 'w-o', from: 'worker', to: 'orders' },
  { id: 'r-g', from: 'recon', to: 'gw' },
  { id: 'r-o', from: 'recon', to: 'orders' },
];

const steps: DiagramStep[] = [
  {
    text: 'Customer gateway-এর page-এ 2,499 টাকা দিল। Order 9001 আমাদের কাছে এখনো pending।',
    activeNodes: ['user', 'gw'],
    activeEdges: ['u-g'],
  },
  {
    text: 'Gateway event বানাল: id evt_1, type payment.succeeded, order 9001। Body আর সময় মিলিয়ে secret দিয়ে HMAC signature, header-এ। POST আমাদের URL-এ।',
    activeNodes: ['gw', 'api'],
    activeEdges: ['g-a'],
    states: { gw: 'active' },
  },
  {
    text: 'Endpoint raw body থেকে নিজে signature হিসাব করে মেলায়, সময় 5 মিনিটের ভেতরে কি না দেখে। মিলল। Event save: INSERT ... ON CONFLICT DO NOTHING। তারপর 200, সব মিলিয়ে কয়েক ms।',
    activeNodes: ['api', 'events'],
    activeEdges: ['a-e'],
    states: { api: 'active' },
  },
  {
    text: 'Worker event নিল: order 9001 pending থেকে paid, stock কমাল, email পাঠাল। Event-কে processed চিহ্ন দিল।',
    activeNodes: ['events', 'worker', 'orders'],
    activeEdges: ['e-w', 'w-o'],
    states: { worker: 'busy' },
  },
  {
    text: 'Gateway-এর দিকে কোনো সমস্যায় একই evt_1 আবার এল। Signature ঠিক, কিন্তু INSERT 0টা row: আগে থেকে আছে। 200, আর কিছু না।',
    activeNodes: ['gw', 'api', 'events'],
    activeEdges: ['g-a', 'a-e'],
    states: { events: 'active' },
  },
  {
    text: 'রাতে আমাদের server 4 দিন বন্ধ ছিল (ধরো)। Gateway 3 দিন চেষ্টা করে থেমে গেছে। Reconciliation job gateway-এর API থেকে payment-এর তালিকা এনে দেখে: order 9002-এর টাকা এসেছে, অথচ আমাদের কাছে pending। ঠিক করে দেয়।',
    activeNodes: ['recon', 'gw', 'orders'],
    activeEdges: ['r-g', 'r-o'],
    states: { api: 'down', recon: 'active' },
  },
];

export function WebhookFlowDiagram() {
  return <FlowDiagram title="Payment webhook: gateway থেকে আমাদের order পর্যন্ত" nodes={nodes} edges={edges} steps={steps} height={460} />;
}

/* ------------------------------------------------------------------ */
/* Lab: retries, timeouts and duplicate work                           */
/* ------------------------------------------------------------------ */

const RESULT: Record<AttemptResult, { word: string; cls: string }> = {
  down: { word: 'server বন্ধ', cls: 'text-[var(--error)]' },
  timeout: { word: `${PROVIDER_TIMEOUT_S} s-এ উত্তর নেই`, cls: 'text-[var(--warn)]' },
  ok: { word: '200', cls: 'text-[var(--ok)]' },
};

export function DeliveryLab() {
  const [outage, setOutage] = useState(0);
  const [work, setWork] = useState(15);
  const [respondFirst, setRespondFirst] = useState(false);
  const [dedupe, setDedupe] = useState(false);
  const o = simulateDelivery({ outageMinutes: outage, workSeconds: work, respondFirst, dedupe });
  const shown = o.attempts.length > 8 ? [...o.attempts.slice(0, 4), null, ...o.attempts.slice(-3)] : o.attempts;
  return (
    <SimulationFrame
      title="Delivery lab: retry, timeout আর দুবার কাজ"
      instruction={`Gateway ${PROVIDER_TIMEOUT_S} s উত্তরের অপেক্ষা করে, না পেলে retry করে, 3 দিন পর্যন্ত। কাজ 15 s রেখে দুটো toggle বন্ধ রাখো: কাজ কয়বার হয়? তারপর একটা একটা toggle চালু করো। শেষে outage 3 দিনের বেশি করো।`}
      controls={
        <div className="space-y-3">
          <Slider label="আমাদের server বন্ধ" value={outage} min={0} max={4800} step={30} onChange={setOutage} unit="মিনিট" />
          <Slider label="Handler-এর আসল কাজে লাগে" value={work} min={1} max={30} onChange={setWork} unit="s" />
          <Toggle label="আগে save করে 200, কাজ পরে worker-এ" checked={respondFirst} onChange={setRespondFirst} description="Handler শুধু signature দেখে আর save করে" />
          <Toggle label="Event id দিয়ে duplicate বাদ" checked={dedupe} onChange={setDedupe} description="webhook_events-এ unique id" />
        </div>
      }
      simplifications={[
        'Retry-এর অপেক্ষা 30 s থেকে দ্বিগুণ হয়ে 6 ঘণ্টায় থামে, jitter ছাড়া; এটা code sample 3-এর নিয়ম, কোনো নির্দিষ্ট gateway-এর না।',
        'Timeout হলেও আমাদের handler কাজ শেষ করে, এটা ধরা হয়েছে; বাস্তবেও প্রায়ই তাই হয়।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Readout label="চেষ্টা" value={String(o.attempts.length)} unit="বার" />
          <Readout label="আসল কাজ হলো" value={String(o.processed)} unit="বার" tone={o.processed === 1 ? 'ok' : 'error'} />
          <Readout label="Gateway 200 পেল" value={o.deliveredAt === null ? 'কখনো না' : formatDuration(o.deliveredAt)} unit={o.deliveredAt === null ? undefined : 'পরে'} tone={o.missed ? 'error' : 'ok'} />
        </div>
        <ol className="space-y-1 text-sm">
          {shown.map((a, i) =>
            a === null ? (
              <li key="gap" className="text-muted">…</li>
            ) : (
              <li key={`${i}-${a.at}`}>
                <span className="text-muted">{formatDuration(a.at)}:</span> <span className={RESULT[a.result].cls}>{RESULT[a.result].word}</span>
              </li>
            ),
          )}
        </ol>
        <p className="text-sm">
          {o.missed && o.processed === 0 && 'Gateway হাল ছেড়ে দিয়েছে। এই event শুধু reconciliation job-ই ধরতে পারবে।'}
          {o.missed && o.processed > 1 && 'Gateway প্রতিবার ভাবল ব্যর্থ, অথচ আমাদের কাজ প্রতিবারই হয়েছে: একই order-এ বারবার stock কমা আর email।'}
          {!o.missed && o.processed > 1 && 'Event পৌঁছেছে, কিন্তু কাজ একাধিকবার হয়েছে। Duplicate বাদ দেওয়া চালু করো।'}
          {!o.missed && o.processed === 1 && 'একবার কাজ, gateway খুশি। এটাই লক্ষ্য।'}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: does this request really come from the gateway?                 */
/* ------------------------------------------------------------------ */

const SECRET = 'whsec_test_5f2a9c';
const SENT_AT = 1767000000;
const originalBody = (amount: number) => `{"id":"evt_1","type":"payment.succeeded","data":{"orderId":9001,"amount":${amount}}}`;

type Attack = 'none' | 'amount' | 'replay' | 'guess' | 'reformat';
const ATTACKS: { value: Attack; label: string }[] = [
  { value: 'none', label: 'আসল gateway, এখনই' },
  { value: 'amount', label: 'পথে কেউ amount 2499 থেকে 1 করল' },
  { value: 'replay', label: 'পুরোনো আসল request 1 ঘণ্টা পরে আবার পাঠাল' },
  { value: 'guess', label: 'কেউ নিজের secret দিয়ে sign করল' },
  { value: 'reformat', label: 'আমাদের code আগে JSON parse করে আবার string বানাল' },
];

const VERDICT: Record<Verdict, { word: string; tone: 'ok' | 'error' }> = {
  ok: { word: 'মানলাম', tone: 'ok' },
  'too-old': { word: 'বাতিল: সময় পুরোনো', tone: 'error' },
  'bad-signature': { word: 'বাতিল: signature মেলেনি', tone: 'error' },
};

export function SignatureLab() {
  const [attack, setAttack] = useState<Attack>('none');
  const [tolerance, setTolerance] = useState(300);
  const [state, setState] = useState<{ sent: string; expected: string; verdict: Verdict; body: string } | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const raw = originalBody(2499);
      const sent = await hmacHex(attack === 'guess' ? 'whsec_guessed' : SECRET, `${SENT_AT}.${raw}`);
      const received =
        attack === 'amount' ? originalBody(1) : attack === 'reformat' ? JSON.stringify(JSON.parse(raw), null, 2) : raw;
      const now = attack === 'replay' ? SENT_AT + 3600 : SENT_AT + 2;
      const verdict = await verifyWebhook(received, SENT_AT, sent, SECRET, now, tolerance);
      const expected = await hmacHex(SECRET, `${SENT_AT}.${received}`);
      if (alive) setState({ sent, expected, verdict, body: received });
    })();
    return () => {
      alive = false;
    };
  }, [attack, tolerance]);

  return (
    <SimulationFrame
      title="Signature lab: request-টা কি সত্যিই gateway-এর"
      instruction="প্রতিটা ঘটনা বেছে দেখো আমাদের হিসাব করা signature আর header-এর signature মেলে কি না। Replay-এর বেলায় tolerance বাড়িয়ে 3,600 s-এর বেশি করলে কী হয়?"
      controls={
        <div className="space-y-3">
          <Choice label="ঘটনা" value={attack} onChange={setAttack} options={ATTACKS} />
          <Slider label="সময়ের tolerance" value={tolerance} min={60} max={7200} step={60} onChange={setTolerance} unit="s" />
        </div>
      }
      simplifications={['এখানে signature সত্যিই HMAC-SHA256 দিয়ে browser-এ হিসাব করা হচ্ছে; secret শুধু এই উদাহরণের।']}
    >
      {state && (
        <div className="space-y-3 text-sm" aria-live="polite">
          <Readout label="ফল" value={VERDICT[state.verdict].word} tone={VERDICT[state.verdict].tone} />
          <div>
            <p className="font-semibold">আমাদের কাছে আসা body</p>
            <pre className="overflow-x-auto rounded border border-line bg-[var(--surface-2)] p-2 text-xs">{state.body}</pre>
          </div>
          <p className="break-all">
            <span className="text-muted">Header-এর signature:</span> <code>{state.sent.slice(0, 24)}…</code>
          </p>
          <p className="break-all">
            <span className="text-muted">আমাদের হিসাব:</span> <code>{state.expected.slice(0, 24)}…</code>
          </p>
        </div>
      )}
    </SimulationFrame>
  );
}
