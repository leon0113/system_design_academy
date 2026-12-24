import { Fragment, useMemo, useState } from 'react';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { FAILOVER_SUCCESS, PARTS, downtimeMinutes, formatMinutes, nines, shopAvailability } from './availability-model';

/** 0.99877 → "99.877%"; keeps up to 4 decimals and drops trailing zeros. */
const pct = (a: number) => `${Number((a * 100).toFixed(4))}%`;

/* ------------------------------------------------------------------ */
/* Simulation 1: nines → downtime                                       */
/* ------------------------------------------------------------------ */

const LEVELS = ['90', '99', '99.5', '99.9', '99.95', '99.99', '99.999'] as const;
type Level = (typeof LEVELS)[number];

const WHAT_IT_TAKES: Record<Level, string> = {
  '90': 'মাসে 3 দিন বন্ধ। কোনো আসল দোকানের জন্য চলে না; শুধু ভেতরের পরীক্ষার tool।',
  '99': 'মাসে 7 ঘণ্টা। একটা server, হাতে করে deploy, নষ্ট হলে সকালে কেউ ঠিক করবে। শুরুর prototype-এ চলে।',
  '99.5': 'মাসে 3.6 ঘণ্টা। একটা server, কিন্তু monitoring আর alert আছে, কেউ রাতেও সাড়া দেয়।',
  '99.9': 'মাসে 43 মিনিট। Deploy আর একটা server নষ্ট হওয়াতেই এর বেশি যায়, তাই দুটো app server আর load balancer লাগে।',
  '99.95': 'মাসে 22 মিনিট। Database-এর replica আর নিজে থেকে failover, কারণ হাতে করে database ফেরাতে এর চেয়ে বেশি লাগে।',
  '99.99': 'মাসে 4.3 মিনিট। রাতে ঘুম থেকে উঠে laptop খুলতেই এর বেশি যায়। সব কিছু স্বয়ংক্রিয়, আর একাধিক data center।',
  '99.999': 'মাসে 26 সেকেন্ড। একটা ভুল deploy ধরা পড়ার আগেই বাজেট শেষ। একাধিক region, খুব পরিণত team আর অনেক খরচ।',
};

export function NinesConverter() {
  const [level, setLevel] = useState<Level>('99.9');
  const a = Number(level) / 100;

  return (
    <SimulationFrame
      title="Nines converter: শতাংশ থেকে মিনিট"
      instruction="একটা একটা করে 9 যোগ করো, আর দেখো বন্ধ থাকার সময় কত গুণ কমে আর কী কী লাগে।"
      controls={<Choice<Level> label="Availability" value={level} onChange={setLevel} options={LEVELS.map((l) => ({ value: l, label: `${l}%` }))} />}
      simplifications={['বছর 365 দিন, মাস 30 দিন ধরা।', '"কী লাগে" অংশটা একটা সাধারণ দিকনির্দেশনা, নিয়ম না। তোমার system-এ আলাদা হতে পারে।']}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-live="polite">
          <Readout label="বছরে বন্ধ" value={formatMinutes(downtimeMinutes(a, 'year'))} />
          <Readout label="মাসে বন্ধ" value={formatMinutes(downtimeMinutes(a, 'month'))} />
          <Readout label="সপ্তাহে বন্ধ" value={formatMinutes(downtimeMinutes(a, 'week'))} />
          <Readout label="দিনে বন্ধ" value={formatMinutes(downtimeMinutes(a, 'day'))} />
        </div>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          <strong>{nines(a).toFixed(1)}টা nine।</strong> {WHAT_IT_TAKES[level]}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Simulation 2: availability of the checkout path                      */
/* ------------------------------------------------------------------ */

export function CheckoutAvailabilityLab() {
  const [appServers, setAppServers] = useState(1);
  const [databaseReplica, setReplica] = useState(false);
  const [smsInQueue, setSmsInQueue] = useState(false);
  const [secondPayment, setSecondPayment] = useState(false);

  const r = useMemo(() => shopAvailability({ appServers, databaseReplica, smsInQueue, secondPayment }), [appServers, databaseReplica, smsInQueue, secondPayment]);
  const weakest = r.parts.reduce((w, p) => (p.availability < w.availability ? p : w), r.parts[0]!);
  const month = downtimeMinutes(r.total, 'month');

  const controls = (
    <>
      <Slider label="App server কয়টা" value={appServers} min={1} max={4} unit="টা" onChange={setAppServers} />
      <Toggle label="Database replica" checked={databaseReplica} onChange={setReplica} description="Primary বন্ধ হলে standby নিজে থেকে দায়িত্ব নেয়" />
      <Toggle label="SMS পরে, queue থেকে" checked={smsInQueue} onChange={setSmsInQueue} description="SMS না গেলেও order হয়ে যায়" />
      <Toggle label="দ্বিতীয় payment gateway" checked={secondPayment} onChange={setSecondPayment} description="প্রথমটা বন্ধ থাকলে দ্বিতীয়টায় চেষ্টা" />
    </>
  );

  return (
    <SimulationFrame
      title="Checkout lab: পুরো পথের availability"
      instruction="শুরুতে সব একটা করে। লক্ষ্য 99.9%। কোন পরিবর্তন সবচেয়ে বেশি লাভ দেয়, খুঁজে বের করো। শেষে দেখো সব চালু করেও কেন 99.9%-এ পৌঁছায় না, যতক্ষণ না দ্বিতীয় gateway আসে।"
      controls={controls}
      simplifications={[
        `প্রতিটা অংশের availability ধরে নেওয়া: Load Balancer ${pct(PARTS.loadBalancer)}, প্রতিটা App Server ${pct(PARTS.appServer)}, Database ${pct(PARTS.database)}, Payment Gateway ${pct(PARTS.payment)}, SMS ${pct(PARTS.sms)}। আসল সংখ্যা তোমার provider-এর SLA আর নিজের মাপা data থেকে নিতে হয়।`,
        'সব অংশ স্বাধীনভাবে বন্ধ হয় ধরা হয়েছে। বাস্তবে একই bug বা একই data center-এর গোলমাল অনেকগুলোকে একসাথে বসায়, তখন আসল availability কম।',
        `Replica-য় failover ${Math.round(FAILOVER_SUCCESS * 100)}% ক্ষেত্রে সফল ধরা হয়েছে, আর এর সময় হিসাবে নেই।`,
        'App server একটা হলে load balancer লাগে না, তাই তখন সেটা পথে নেই।',
      ]}
    >
      <div className="space-y-4">
        <ol className="flex flex-wrap items-center gap-2" aria-label="Checkout-এর পথে যে অংশগুলো একসাথে চালু থাকতে হবে">
          {r.parts.map((p, i) => (
            <Fragment key={p.key}>
              {i > 0 && <li aria-hidden="true" className="text-muted">→</li>}
              <li
                className="rounded-lg border-2 px-3 py-2 text-sm"
                style={{ borderColor: p.key === weakest.key ? 'var(--warn)' : 'var(--border)', background: p.key === weakest.key ? 'var(--warn-soft)' : undefined }}
              >
                <span className="block font-semibold">{p.label}</span>
                <span className="block font-mono tabular-nums">{pct(p.availability)}</span>
                {p.key === weakest.key && <span className="block text-xs font-semibold" style={{ color: 'var(--warn)' }}>সবচেয়ে দুর্বল</span>}
              </li>
            </Fragment>
          ))}
        </ol>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="পুরো checkout-এর availability" value={pct(r.total)} tone={r.total >= 0.999 ? 'ok' : r.total >= 0.995 ? 'warn' : 'error'} />
          <Readout label="মাসে বন্ধ" value={formatMinutes(month)} />
          <Readout label="বছরে বন্ধ" value={formatMinutes(downtimeMinutes(r.total, 'year'))} />
        </div>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          পথের সব অংশ একসাথে চালু থাকতে হয়, তাই availability গুণ হয়। পুরো পথ কখনো সবচেয়ে দুর্বল অংশের ({weakest.label}, {pct(weakest.availability)}) চেয়ে ভালো হতে পারে না।{' '}
          {r.total >= 0.999 ? 'লক্ষ্য 99.9% পূরণ হয়েছে।' : `লক্ষ্য 99.9%-এর জন্য মাসে সর্বোচ্চ 43.2 মিনিট, এখন ${formatMinutes(month)}।`}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Simulation 3: fail less often, or recover faster                     */
/* ------------------------------------------------------------------ */

export function RepairLab() {
  const [failures, setFailures] = useState(2);
  const [recovery, setRecovery] = useState(30);

  const downMonth = failures * recovery;
  const a = Math.max(0, 1 - downMonth / 43_200);

  const controls = (
    <>
      <Slider label="মাসে কতবার বন্ধ হয়" value={failures} min={1} max={10} unit="বার" onChange={setFailures} />
      <Slider label="প্রতিবার ঠিক হতে কত মিনিট" value={recovery} min={1} max={240} unit="মিনিট" onChange={setRecovery} />
    </>
  );

  return (
    <SimulationFrame
      title="Repair lab: কম ভাঙা, নাকি দ্রুত সারানো"
      instruction="মাসে 2 বার, প্রতিবার 30 মিনিট দিয়ে শুরু। একবার শুধু বন্ধ হওয়া অর্ধেক করো (1 বার), আরেকবার শুধু সারানোর সময় অর্ধেক করো (15 মিনিট)। ফল তুলনা করো, তারপর সারানোর সময় 2 মিনিটে নামাও।"
      controls={controls}
      simplifications={['মাস 30 দিন = 43,200 মিনিট।', 'প্রতিটা বন্ধ হওয়া পুরো system বন্ধ করে ধরা হয়েছে, আংশিক না।']}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="মাসে মোট বন্ধ" value={`${downMonth.toLocaleString('en-US')}`} unit="মিনিট" />
          <Readout label="Availability" value={pct(a)} tone={a >= 0.999 ? 'ok' : a >= 0.995 ? 'warn' : 'error'} />
          <Readout label="Nines" value={nines(a).toFixed(1)} />
        </div>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          মোট বন্ধ = কতবার × প্রতিবার কতক্ষণ। দুটো সংখ্যার যেকোনোটা অর্ধেক করলে ফল একই। কিন্তু বন্ধ হওয়া কমানো কঠিন (hardware, bug, মানুষের ভুল কখনো শূন্য হয় না), আর সারানোর সময় কমানো প্রায়ই তোমার হাতে: ভালো alert, এক command-এ rollback, নিজে থেকে failover।
        </p>
      </div>
    </SimulationFrame>
  );
}
