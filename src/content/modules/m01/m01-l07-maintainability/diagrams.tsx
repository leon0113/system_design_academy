import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { PAYMENT_FEATURES, changeCost, incidentTimeline, type IncidentKind, type OpsSetup, type PaymentDesign } from './maintain-model';

/* ------------------------------------------------------------------ */
/* Diagram: payment code scattered vs behind one abstraction            */
/* ------------------------------------------------------------------ */

const feature = (id: string, label: string, y: number, what: string): DiagramNode => ({
  id, type: 'service', label, x: 0, y,
  info: { what, why: 'Payment-এর সাথে কাজ করে, তাই কোনো না কোনোভাবে provider-কে চিনতে হয়।', ifFails: 'শুধু এই feature বন্ধ, বাকি দোকান চলে।' },
});

const provider = (id: string, label: string, y: number): DiagramNode => ({
  id, type: 'external', label, x: 600, y,
  info: {
    what: `বাইরের payment service (${label})। প্রত্যেকের নিজের API, নিজের error code, নিজের webhook format।`,
    why: 'Customer যেভাবে টাকা দিতে চায়, সেই পথ খোলা রাখতে।',
    ifFails: 'এই পথে payment বন্ধ। Abstraction থাকলে অল্প কাজেই আরেকটা provider-এ পাঠানো যায়।',
  },
});

const nodes: DiagramNode[] = [
  feature('checkout', 'Checkout', 0, 'Order-এর টাকা নেয়।'),
  feature('refund', 'Refund', 130, 'ফেরত দেওয়া order-এর টাকা ফেরত পাঠায়।'),
  feature('webhook', 'Webhook', 260, 'Provider যখন জানায় "payment হয়েছে", সেটা গ্রহণ করে।'),
  {
    id: 'port', type: 'gateway', label: 'PaymentProvider', x: 300, y: 130,
    info: {
      what: 'একটা interface: charge(), refund(), parseWebhook()। Feature-গুলো শুধু একে চেনে, কোন provider পেছনে আছে জানে না।',
      why: 'Provider-এর খুঁটিনাটি এক জায়গায় লুকানো থাকে। নতুন provider মানে শুধু নতুন একটা adapter।',
      ifFails: 'এটা আলাদা server না, code-এর একটা স্তর। এর bug সব feature-এ লাগে, তাই এর test সবচেয়ে জরুরি।',
    },
  },
  provider('bkash', 'bKash', 0),
  provider('nagad', 'Nagad', 130),
  provider('card', 'Card', 260),
];

const direct = ['checkout', 'refund', 'webhook'].flatMap((f) =>
  ['bkash', 'nagad', 'card'].map((p) => ({ id: `${f}-${p}`, from: f, to: p, dashed: true }) as DiagramEdge),
);
const directIds = direct.map((e) => e.id);

const edges: DiagramEdge[] = [
  ...direct,
  { id: 'checkout-port', from: 'checkout', to: 'port' },
  { id: 'refund-port', from: 'refund', to: 'port' },
  { id: 'webhook-port', from: 'webhook', to: 'port' },
  { id: 'port-bkash', from: 'port', to: 'bkash' },
  { id: 'port-nagad', from: 'port', to: 'nagad' },
  { id: 'port-card', from: 'port', to: 'card' },
];
const portIds = edges.filter((e) => e.from === 'port' || e.to === 'port').map((e) => e.id);

const steps: DiagramStep[] = [
  {
    text: 'শুরুতে শুধু bKash। Checkout, Refund আর Webhook, তিনটাই সরাসরি bKash-এর API ডাকে। একটা provider থাকলে এটা পুরোপুরি ঠিক আছে।',
    activeNodes: ['checkout', 'refund', 'webhook', 'bkash'],
    activeEdges: ['checkout-bkash', 'refund-bkash', 'webhook-bkash'],
    hiddenNodes: ['port', 'nagad', 'card'],
    hiddenEdges: [...portIds],
  },
  {
    text: 'Nagad আর Card যোগ হলো। প্রতিটা feature-এ if/else: "bKash হলে এটা, Nagad হলে ওটা"। 3 feature × 3 provider = 9টা সংযোগ, প্রতিটা আলাদাভাবে লেখা আর test করা।',
    activeNodes: ['checkout', 'refund', 'webhook', 'bkash', 'nagad', 'card'],
    activeEdges: directIds,
    states: { checkout: 'busy', refund: 'busy', webhook: 'busy' },
    hiddenNodes: ['port'],
    hiddenEdges: [...portIds],
  },
  {
    text: 'সমস্যা: Nagad তাদের webhook-এর format বদলাল। এখন খুঁজতে হবে code-এর কোন কোন জায়গা Nagad-কে চেনে। একটা মিস হলে কিছু payment চুপচাপ হারাবে।',
    activeNodes: ['nagad', 'checkout', 'refund', 'webhook'],
    activeEdges: ['checkout-nagad', 'refund-nagad', 'webhook-nagad'],
    states: { nagad: 'overloaded' },
    hiddenNodes: ['port'],
    hiddenEdges: [...portIds],
  },
  {
    text: 'Abstraction: মাঝখানে একটা PaymentProvider interface। Feature-গুলো শুধু charge(), refund() ডাকে। প্রতিটা provider-এর সব খুঁটিনাটি তার নিজের একটা adapter file-এ। 3 + 3 = 6টা সংযোগ।',
    activeNodes: ['port', 'checkout', 'refund', 'webhook', 'bkash', 'nagad', 'card'],
    activeEdges: portIds,
    hiddenEdges: directIds,
  },
  {
    text: 'এখন Nagad-এর বদল মানে শুধু Nagad adapter বদলানো। Feature-গুলো কিছুই টের পায় না। নতুন provider যোগ করতেও একটা file আর registry-তে এক লাইন।',
    activeNodes: ['port', 'nagad'],
    activeEdges: ['port-nagad'],
    states: { port: 'active' },
    hiddenEdges: directIds,
  },
];

export function PaymentAbstractionDiagram() {
  return <FlowDiagram title="Payment code: ছড়ানো, নাকি এক জায়গায়" nodes={nodes} edges={edges} steps={steps} height={380} />;
}

/* ------------------------------------------------------------------ */
/* Simulation 1: a 3 a.m. incident                                      */
/* ------------------------------------------------------------------ */

const OPS_LABELS: { key: keyof OpsSetup; label: string; description: string }[] = [
  { key: 'alerts', label: 'Alert', description: 'Error বাড়লে phone-এ সাথে সাথে খবর' },
  { key: 'dashboards', label: 'Dashboard', description: 'Error, latency, CPU, disk এক পাতায়' },
  { key: 'structuredLogs', label: 'Structured log', description: 'JSON log, request id দিয়ে খোঁজা যায়' },
  { key: 'runbook', label: 'Runbook', description: 'জানা সমস্যার জন্য লেখা ধাপ' },
  { key: 'rollback', label: 'এক command-এ rollback', description: 'আগের version-এ ফেরা 2 মিনিটে' },
  { key: 'autoRestart', label: 'Auto restart', description: 'Process crash করলে নিজে থেকে চালু' },
];

export function IncidentLab() {
  const [kind, setKind] = useState<IncidentKind>('bad-deploy');
  const [setup, setSetup] = useState<OpsSetup>({ alerts: false, dashboards: false, structuredLogs: false, runbook: false, rollback: false, autoRestart: false });
  const t = useMemo(() => incidentTimeline(kind, setup), [kind, setup]);
  const max = 95;

  const controls = (
    <>
      <Choice<IncidentKind>
        label="রাত 3টায় কী হলো"
        value={kind}
        onChange={setKind}
        options={[
          { value: 'bad-deploy', label: 'ভুল deploy' },
          { value: 'worker-crash', label: 'Worker crash' },
          { value: 'disk-full', label: 'Disk ভরে গেছে' },
        ]}
      />
      {OPS_LABELS.map((o) => (
        <Toggle key={o.key} label={o.label} description={o.description} checked={setup[o.key]} onChange={(v) => setSetup((s) => ({ ...s, [o.key]: v }))} />
      ))}
    </>
  );

  const bars = [
    { label: 'টের পাওয়া', value: t.detect, color: 'var(--warn)' },
    { label: 'কারণ খোঁজা', value: t.diagnose, color: 'var(--c-server)' },
    { label: 'ঠিক করা', value: t.fix, color: 'var(--ok)' },
  ];

  return (
    <SimulationFrame
      title="Incident lab: রাত 3টার সমস্যা কতক্ষণ চলে"
      instruction="কিছু ছাড়া শুরু করো: ভুল deploy-এ 85 মিনিট। একটা একটা করে চালু করো, কোনটায় কত মিনিট বাঁচে দেখো। তারপর Worker crash বেছে Auto restart চালু করো।"
      controls={controls}
      simplifications={[
        'সময়গুলো ধরে নেওয়া: alert না থাকলে customer-এর অভিযোগে টের পেতে 30 মিনিট; কারণ খুঁজতে 25-35 মিনিট, dashboard আর log প্রতিটা অর্ধেক করে, runbook আরও 40% কমায়।',
        'বাস্তবে প্রতিটা ঘটনা আলাদা। এখানে মূল কথা অনুপাত: কোন অংশে সময় যায়, আর কোন tool কোন অংশ কমায়।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-live="polite">
          <Readout label="টের পাওয়া" value={String(t.detect)} unit="মিনিট" />
          <Readout label="কারণ খোঁজা" value={String(t.diagnose)} unit="মিনিট" />
          <Readout label="ঠিক করা" value={String(t.fix)} unit="মিনিট" />
          <Readout label="মোট বন্ধ" value={String(t.total)} unit="মিনিট" tone={t.total > 43.2 ? 'error' : t.total > 15 ? 'warn' : 'ok'} />
        </div>
        <div aria-hidden="true" className="flex h-6 w-full overflow-hidden rounded-md bg-surface-2">
          {bars.map((b) => (
            <div key={b.label} style={{ width: `${(b.value / max) * 100}%`, background: b.color }} title={`${b.label}: ${b.value} মিনিট`} />
          ))}
        </div>
        <p className="text-xs text-muted">রঙিন দাগ: হলুদ টের পাওয়া, নীল কারণ খোঁজা, সবুজ ঠিক করা। পুরো দাগ 95 মিনিট।</p>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          {t.selfHealed
            ? 'Process manager নিজে থেকে worker চালু করল, প্রায় কেউ টের পেল না। কিন্তু কেন crash করল, সকালে log দেখে খুঁজতেই হবে, নইলে আবার হবে।'
            : t.total > 43.2
              ? `একটা ঘটনাতেই ${t.total} মিনিট, পুরো মাসের 99.9% budget (43.2 মিনিট) শেষ। সবচেয়ে বড় অংশটা আগে কমাও।`
              : `মোট ${t.total} মিনিট। এই tool-গুলো code-এর feature না, কিন্তু availability-তে সবচেয়ে বড় পার্থক্য এগুলোই আনে।`}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Simulation 2: cost of change                                         */
/* ------------------------------------------------------------------ */

export function ChangeCostLab() {
  const [design, setDesign] = useState<PaymentDesign>('scattered');
  const [providers, setProviders] = useState(1);
  const c = changeCost(design, providers);
  const other = changeCost(design === 'scattered' ? 'abstraction' : 'scattered', providers);

  const controls = (
    <>
      <Choice<PaymentDesign>
        label="Payment code কীভাবে সাজানো"
        value={design}
        onChange={setDesign}
        options={[
          { value: 'scattered', label: 'প্রতিটা feature-এ if/else' },
          { value: 'abstraction', label: 'এক interface, প্রতি provider-এ adapter' },
        ]}
      />
      <Slider label="Payment provider কয়টা" value={providers} min={1} max={6} unit="টা" onChange={setProviders} />
    </>
  );

  return (
    <SimulationFrame
      title="Change lab: নতুন provider যোগ করার খরচ"
      instruction="1টা provider-এ দুই design তুলনা করো: abstraction-এ test একটা বেশি! এবার provider 4 বা 6 করো আর আবার তুলনা করো।"
      controls={controls}
      simplifications={[
        `Payment ব্যবহার করে ${PAYMENT_FEATURES.length}টা feature: ${PAYMENT_FEATURES.join(', ')}।`,
        'ছড়ানো design-এ প্রতিটা feature-এ প্রতিটা provider-এর জন্য আলাদা branch আর আলাদা test ধরা হয়েছে।',
        'Abstraction-এ প্রতিটা adapter-এর একটা contract test, আর প্রতিটা feature-এর একটা test নকল provider দিয়ে।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="নতুন provider-এ কয়টা file বদলাতে হয়" value={String(c.filesToAddProvider)} tone={c.filesToAddProvider > 3 ? 'warn' : 'neutral'} />
          <Readout label="Provider-নির্ভর জায়গা" value={String(c.providerBranches)} tone={c.providerBranches > 14 ? 'warn' : 'neutral'} />
          <Readout label="সব মিলিয়ে test লাগবে" value={String(c.testsForCoverage)} tone={c.testsForCoverage > other.testsForCoverage ? 'warn' : 'ok'} />
        </div>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          অন্য design-এ: {other.filesToAddProvider}টা file, {other.providerBranches}টা জায়গা, {other.testsForCoverage}টা test।{' '}
          {providers === 1
            ? 'একটা provider থাকলে abstraction-এর কোনো লাভ নেই, উল্টো একটা স্তর বেশি। আগেভাগে abstraction বানানোও এক ধরনের অদরকারি জটিলতা।'
            : design === 'scattered'
              ? `ছড়ানো design-এ খরচ feature × provider হারে বাড়ে: ${PAYMENT_FEATURES.length} × ${providers} = ${c.testsForCoverage}।`
              : `Abstraction-এ খরচ feature + provider হারে বাড়ে: ${PAYMENT_FEATURES.length} + ${providers} = ${c.testsForCoverage}।`}
        </p>
      </div>
    </SimulationFrame>
  );
}
