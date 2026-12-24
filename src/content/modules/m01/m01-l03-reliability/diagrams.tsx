import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { Icon } from '@/components/ui/Icon';
import { injectFault, lostOrders, type FaultId, type Protections, type ReasonId } from './fault-model';

/* ------------------------------------------------------------------ */
/* Diagram: a slow SMS provider turns into a cascading failure          */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Customer', x: 0, y: 120,
    info: {
      what: 'Customer-এর browser বা app। কেউ checkout করছে, কেউ শুধু product দেখছে।',
      why: 'Traffic এখান থেকে আসে। Failure হলো কি না, তা এখান থেকেই বোঝা যায়: customer কাজ করতে পারছে কি না।',
      ifFails: 'একজনের browser বন্ধ হলে শুধু তার কাজ থামে।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load Balancer', x: 220, y: 120,
    info: {
      what: 'Request দুটো app server-এ ভাগ করে, আর নিয়মিত /health দেখে কে সুস্থ।',
      why: 'একটা server বন্ধ হলে তাকে বাদ দিয়ে বাকিটায় পাঠায়।',
      ifFails: 'কোনো server-এ request যায় না। আর সব server "অসুস্থ" দেখালে সেও কিছু করতে পারে না।',
    },
  },
  ...[1, 2].map((n): DiagramNode => ({
    id: `app${n}`, type: 'server', label: `App Server ${n}`, x: 450, y: n === 1 ? 40 : 200,
    info: {
      what: 'Node.js বা FastAPI app। প্রতিটা request কিছু memory আর একটা connection ধরে রাখে, যতক্ষণ না উত্তর যায়।',
      why: 'দুটো server, যাতে একটা নষ্ট হলে আরেকটা চলে।',
      ifFails: 'বাকি server চালায়। কিন্তু দুজনের সমস্যা একই কারণে হলে দুজনেই একসাথে বসে যায়।',
    },
  })),
  {
    id: 'db', type: 'database', label: 'Database', x: 700, y: 40,
    info: {
      what: 'Product আর order রাখে।',
      why: 'Checkout-এ order লেখা হয়, product page-এ পড়া হয়।',
      ifFails: 'Order আর product দুটোই বন্ধ। এই উদাহরণে database ঠিক আছে, তবুও system বসে যায়।',
    },
  },
  {
    id: 'sms', type: 'external', label: 'SMS Provider', x: 700, y: 200,
    info: {
      what: 'অন্য কোম্পানির service, order-এর পর customer-কে SMS পাঠায়।',
      why: 'নিজে SMS পাঠানোর ব্যবস্থা না বানিয়ে ভাড়া নেওয়া।',
      ifFails: 'এটা বন্ধ বা ধীর হলে SMS যায় না। Timeout না থাকলে এর ধীরতা পুরো দোকানকে ধীর করে দেয়।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'b-lb', from: 'browser', to: 'lb', label: 'HTTPS' },
  { id: 'lb-1', from: 'lb', to: 'app1' },
  { id: 'lb-2', from: 'lb', to: 'app2' },
  { id: '1-db', from: 'app1', to: 'db' },
  { id: '2-db', from: 'app2', to: 'db' },
  { id: '1-sms', from: 'app1', to: 'sms' },
  { id: '2-sms', from: 'app2', to: 'sms' },
];

const steps: DiagramStep[] = [
  {
    text: 'সাধারণ দিন: checkout-এ app server order লেখে database-এ, তারপর SMS provider-কে বলে SMS পাঠাতে। SMS API 0.3 সেকেন্ডে উত্তর দেয়।',
    activeNodes: ['browser', 'lb', 'app1', 'db', 'sms'],
    activeEdges: ['b-lb', 'lb-1', '1-db', '1-sms'],
  },
  {
    text: 'একটা fault: SMS provider-এর নিজের সমস্যা, এখন উত্তর দিতে 30 সেকেন্ড লাগছে। এখনো আমাদের কোনো অংশ বন্ধ না।',
    states: { sms: 'busy' },
    activeEdges: ['1-sms', '2-sms'],
  },
  {
    text: 'Code-এ timeout নেই, তাই প্রতিটা checkout request 30 সেকেন্ড ধরে অপেক্ষা করে। অপেক্ষার সময় সে একটা connection আর কিছু memory আটকে রাখে। নতুন checkout আসতেই থাকে।',
    states: { sms: 'busy', app1: 'busy', app2: 'busy' },
    activeEdges: ['b-lb', 'lb-1', 'lb-2', '1-sms', '2-sms'],
  },
  {
    text: 'আটকে থাকা request জমে জমে connection আর memory শেষ। এবার যারা শুধু product দেখছে, যাদের SMS-এর সাথে কোনো সম্পর্কই নেই, তাদের request-ও লাইনে। Fault ছড়িয়ে পড়ছে।',
    states: { sms: 'busy', app1: 'overloaded', app2: 'overloaded', browser: 'busy' },
    activeEdges: ['b-lb', 'lb-1', 'lb-2'],
  },
  {
    text: 'Load balancer-এর /health check-ও উত্তর পায় না, তাই সে দুটো server-কেই বন্ধ ধরে নেয়। এখন কোনো request-ই যায় না: failure। শুরু হয়েছিল অন্যের একটা ধীর service দিয়ে। একে বলে cascading failure।',
    states: { sms: 'busy', app1: 'down', app2: 'down', lb: 'overloaded', browser: 'busy' },
  },
  {
    text: 'সমাধান: SMS call-এ 2 সেকেন্ডের timeout, আর SMS না গেলে পরে আবার চেষ্টা (queue, M07-এ)। Checkout শেষ হয়, SMS একটু দেরিতে যায়। Fault থেকে গেল, কিন্তু failure হলো না।',
    states: { sms: 'busy', app1: 'active', app2: 'active', db: 'active' },
    activeNodes: ['app1', 'app2', 'db'],
    activeEdges: ['b-lb', 'lb-1', 'lb-2', '1-db', '2-db'],
  },
];

export function CascadeDiagram() {
  return <FlowDiagram title="একটা ধীর service থেকে পুরো দোকান বন্ধ" nodes={nodes} edges={edges} steps={steps} height={360} />;
}

/* ------------------------------------------------------------------ */
/* Simulation: inject a fault, add protections                          */
/* ------------------------------------------------------------------ */

const FAULTS: { value: FaultId; label: string; kind: string; story: string }[] = [
  { value: 'hardware', label: 'একটা machine-এর disk নষ্ট', kind: 'Hardware fault', story: 'App server-এর disk হঠাৎ নষ্ট। Machine বন্ধ। নতুন machine বসাতে প্রায় 1 ঘণ্টা।' },
  { value: 'bad-input', label: 'অদ্ভুত নামের product', kind: 'Software fault', story: 'Admin এমন একটা নাম দিলেন যা code কখনো আশা করেনি। সেই product-এর page খুললেই process crash করে।' },
  { value: 'slow-dependency', label: 'SMS provider ধীর', kind: 'Software fault', story: 'অন্য কোম্পানির SMS API উত্তর দিতে 0.3 সেকেন্ডের বদলে 30 সেকেন্ড নিচ্ছে।' },
  { value: 'bad-config', label: 'ভুল config deploy', kind: 'Human error', story: 'একজন developer ভুল database password দিয়ে নতুন config deploy করলেন।' },
];

const PROTECTION_LABELS: { key: keyof Protections; label: string; description: string }[] = [
  { key: 'redundancy', label: 'তিনটা app server (redundancy)', description: 'Load balancer-এর পেছনে একটার বদলে তিনটা।' },
  { key: 'autoRestart', label: 'Crash হলে নিজে থেকে restart', description: 'PM2, systemd বা Kubernetes কয়েক সেকেন্ডে process আবার চালু করে।' },
  { key: 'inputValidation', label: 'Input validation আর error handling', description: 'অচেনা data এলে crash না করে error ফেরত দেয়।' },
  { key: 'timeouts', label: 'অন্য service-এর call-এ timeout', description: '2 সেকেন্ডে উত্তর না এলে ছেড়ে দেয়, কাজটা পরে করে।' },
  { key: 'gradualRollout', label: 'ধীরে ধীরে deploy', description: 'আগে একটা server-এ, সুস্থ থাকলে তবেই বাকিগুলোতে।' },
  { key: 'quickRollback', label: 'এক command-এ rollback', description: 'আগের version 2 মিনিটে ফেরত।' },
];

const REASON_TEXT: Record<ReasonId, string> = {
  'redundancy-saved': 'একটা machine গেল, বাকি দুটো সব traffic নিল। Fault হয়েছে, failure হয়নি। Hardware fault সাধারণত একটা machine-এই থাকে, তাই redundancy এখানে কাজ করে।',
  'single-machine': 'Machine একটাই, তাই একটা disk-এর fault পুরো দোকানের failure। নতুন machine না বসা পর্যন্ত সব বন্ধ।',
  'validation-saved': 'Code অচেনা নাম পেয়ে crash না করে error দিল। শুধু সেই একটা page কাজ করছে না, বাকি দোকান চলছে। পরে কেউ নামটা ঠিক করে দেবে।',
  'crash-loop': 'Process crash করে, কয়েক সেকেন্ডে আবার চালু হয়, পরের bad request-এ আবার crash। দোকান থেমে থেমে চলছে। Restart ভালো, কিন্তু bug ঠিক না করলে এই চক্র চলতেই থাকে।',
  'all-crashed': 'তিনটা server-এ হুবহু একই code, তাই একই request তিনটাকেই crash করাল। Redundancy কোনো কাজে এল না: software bug সব copy-তে একসাথে থাকে।',
  'timeout-saved': 'SMS call 2 সেকেন্ডে ছেড়ে দিল, order ঠিকই হলো, SMS পরে যাবে। ধীর service-এর ধীরতা আমাদের দোকানে ছড়ায়নি।',
  cascade: 'Timeout নেই, তাই প্রতিটা checkout 30 সেকেন্ড আটকে থাকল। Connection আর memory শেষ হয়ে product page-ও বন্ধ। অন্যের একটা fault আমাদের পুরো system-এর failure হয়ে গেল: cascading failure।',
  'rollout-saved': 'ভুল config আগে একটা server-এ গেল। তার health check ব্যর্থ হলো, deploy থেমে গেল, load balancer তাকে বাদ দিল। বাকি দুটো চলছে।',
  'all-at-once': 'Config একসাথে সব server-এ গেল, সবাই database-এ ঢুকতে ব্যর্থ। Gradual rollout-এর জন্য অন্তত দুটো server লাগে, আর rollback-এর গতিই ঠিক করে কতক্ষণ বন্ধ।',
};

export function FaultLab() {
  const [fault, setFault] = useState<FaultId>('hardware');
  const [protections, setProtections] = useState<Protections>({
    redundancy: false,
    autoRestart: false,
    inputValidation: false,
    timeouts: false,
    gradualRollout: false,
    quickRollback: false,
  });
  const result = useMemo(() => injectFault(fault, protections), [fault, protections]);
  const info = FAULTS.find((f) => f.value === fault)!;
  const lost = lostOrders(result);

  const controls = (
    <>
      <Choice label="কোন fault ঘটাবে" value={fault} onChange={setFault} options={FAULTS.map((f) => ({ value: f.value, label: f.label }))} />
      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-semibold">কোন কোন সুরক্ষা আছে</legend>
        {PROTECTION_LABELS.map((p) => (
          <Toggle
            key={p.key}
            label={p.label}
            description={p.description}
            checked={protections[p.key]}
            onChange={(on) => setProtections((prev) => ({ ...prev, [p.key]: on }))}
          />
        ))}
      </fieldset>
    </>
  );

  return (
    <SimulationFrame
      title="Fault injection lab: fault কখন failure হয়"
      instruction="একটা fault বেছে নাও। প্রথমে কোনো সুরক্ষা ছাড়া দেখো, তারপর একটা একটা করে সুরক্ষা চালু করো। কোন সুরক্ষা কোন fault-এ কাজ করে, আর কোনটায় করে না, খেয়াল করো।"
      controls={controls}
      simplifications={[
        'প্রতিটা fault-এর ফল (কত ভাগ request চলে, কত মিনিট) ধরে নেওয়া সংখ্যা, মাপা না। Crash loop-এ 60% আর cascade-এ 10% চলা শুধু বোঝানোর জন্য।',
        'হাতে ঠিক করতে 45 মিনিট, নতুন machine বসাতে 60 মিনিট, rollback-এ 2 মিনিট ধরা হয়েছে।',
        'তিনটা server-এর যেকোনো দুটো পুরো traffic নিতে পারে ধরা হয়েছে।',
        'হারানো order = প্রতি মিনিটে order × মিনিট × যত ভাগ request ব্যর্থ। ধরা হয়েছে customer পরে ফিরে আসে না।',
      ]}
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-line bg-bg p-3">
          <p className="text-xs font-semibold text-muted">{info.kind}</p>
          <p className="mt-0.5">{info.story}</p>
        </div>

        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="App server-গুলোর অবস্থা">
          {Array.from({ length: result.serversTotal }, (_, i) => {
            const hit = i < result.serversHit;
            const down = hit && result.served < 1;
            return (
              <li
                key={i}
                className="flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1.5 text-sm font-semibold"
                style={{ borderColor: down ? 'var(--error)' : hit ? 'var(--warn)' : 'var(--c-server)', background: down ? 'var(--error-soft)' : hit ? 'var(--warn-soft)' : 'var(--c-server-soft)' }}
              >
                <span className="flex" style={{ color: down ? 'var(--error)' : hit ? 'var(--warn)' : 'var(--c-server)' }}>
                  <Icon name={down ? 'close' : hit ? 'warning' : 'server'} size={16} />
                </span>
                Server {i + 1}: {down ? 'সমস্যায়' : hit ? 'fault ধরা পড়েছে, বাদ দেওয়া' : 'চলছে'}
              </li>
            );
          })}
        </ul>

        <div className="grid grid-cols-2 gap-2" aria-live="polite">
          <Readout label="Fault বা failure?" value={result.failure ? 'Failure' : 'শুধু fault'} tone={result.failure ? 'error' : 'ok'} />
          <Readout label="Request কাজ করছে" value={`${Math.round(result.served * 100)}%`} tone={result.served >= 0.99 ? 'ok' : 'error'} />
          <Readout label="কতক্ষণ" value={String(result.minutes)} unit="মিনিট" />
          <Readout label="হারানো order (গড়ে)" value={lost.toFixed(2)} unit="টা" tone={lost > 0 ? 'warn' : 'ok'} />
        </div>

        <p className="rounded-lg px-3 py-2 text-sm" style={{ background: result.failure ? 'var(--error-soft)' : 'var(--ok-soft)' }}>
          {REASON_TEXT[result.reason]}
        </p>
      </div>
    </SimulationFrame>
  );
}
