import { useMemo, useState } from 'react';
import { LessonLink } from '@/components/lesson/LessonLink';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { Icon } from '@/components/ui/Icon';
import {
  AVAILABILITY_TARGETS,
  LATENCY_TARGETS_MS,
  MINUTES_PER_MONTH,
  MINUTES_PER_YEAR,
  ONE_SERVER_RPS,
  designNeeds,
  downtimeMinutes,
  formatDuration,
  serversForPeak,
  type NeedId,
} from './requirements-model';

/* ------------------------------------------------------------------ */
/* Sorter: functional, vague non-functional, or measurable              */
/* ------------------------------------------------------------------ */

type Kind = 'functional' | 'vague' | 'measurable';

const KIND_LABEL: Record<Kind, string> = {
  functional: 'Functional',
  vague: 'Non-functional, অস্পষ্ট',
  measurable: 'Non-functional, মাপা যায়',
};

const STATEMENTS: { text: string; kind: Kind; why: string }[] = [
  { text: 'Customer bKash দিয়ে payment করতে পারবে।', kind: 'functional', why: 'System কী করবে, সেটা বলছে: একটা কাজ যা user করতে পারে।' },
  { text: 'Product page খুব দ্রুত খুলবে।', kind: 'vague', why: 'কতটা দ্রুত? 2 সেকেন্ড না 200 ms? সংখ্যা ছাড়া পরীক্ষা করা যায় না, design-ও ঠিক করা যায় না।' },
  { text: '100টা product page load-এর মধ্যে 95টা 300 ms-এর মধ্যে শেষ হবে।', kind: 'measurable', why: 'কতটা ভালো, তা সংখ্যায় বলা। Load test চালিয়ে হ্যাঁ বা না বলা যায়।' },
  { text: 'Admin ছবিসহ নতুন product যোগ করতে পারবে।', kind: 'functional', why: 'আরেকটা কাজ: কে (admin) কী করতে পারবে।' },
  { text: 'Site কখনো বন্ধ হবে না।', kind: 'vague', why: '"কখনো না" অসম্ভব: update, hardware, বিদ্যুৎ, কিছু না কিছু হবেই। মাসে কত মিনিট চলবে, সেটা বলতে হয়।' },
  { text: 'মাসে মোট 43 মিনিটের বেশি site বন্ধ থাকবে না (99.9%)।', kind: 'measurable', why: 'Downtime-এর সীমা সংখ্যায়। এটা থেকেই ঠিক হয় কয়টা server লাগবে।' },
  { text: 'Order দেওয়ার পর customer একটা SMS পাবে।', kind: 'functional', why: 'System কী করবে: order-এর পর SMS পাঠানো।' },
  { text: 'Payment হয়ে যাওয়া কোনো order কখনো হারাবে না, server নষ্ট হলেও।', kind: 'measurable', why: 'Durability-র দাবি, আর পরিষ্কার: একটা হারালেই ব্যর্থ। "কখনো না" এখানে চলে, কারণ backup আর replica দিয়ে এর খুব কাছে যাওয়া যায়।' },
  { text: 'Eid sale-এর চূড়ায় প্রতি সেকেন্ডে 2,000 request সামলাবে।', kind: 'measurable', why: 'Scale-এর দাবি, সংখ্যায়। এটা দিয়েই server-এর হিসাব হয়।' },
  { text: 'System scalable হবে।', kind: 'vague', why: 'কতটা load পর্যন্ত, কত খরচে? সংখ্যা না থাকলে এটা শুধু একটা ভালো শোনানো শব্দ।' },
];

export function RequirementSorter() {
  const [answers, setAnswers] = useState<Record<number, Kind>>({});
  const answered = Object.keys(answers).length;
  const correct = STATEMENTS.filter((s, i) => answers[i] === s.kind).length;

  return (
    <section className="wide not-prose rounded-xl border border-line bg-surface" aria-label="Requirement চেনার খেলা">
      <header className="border-b border-line px-4 py-3">
        <p className="font-semibold">Requirement চেনো: কোনটা কোন ধরনের?</p>
        <p className="text-sm text-muted">দোকানের মালিক আর team-এর কাছ থেকে আসা 10টা কথা। প্রতিটার জন্য একটা বেছে নাও, সাথে সাথে উত্তর দেখবে।</p>
      </header>
      <ol className="m-0 list-none space-y-3 p-4">
        {STATEMENTS.map((s, i) => {
          const picked = answers[i];
          const ok = picked === s.kind;
          return (
            <li key={s.text} className="rounded-lg border border-line bg-bg p-3">
              <p className="font-semibold">
                <span className="text-muted">{i + 1}. </span>
                {s.text}
              </p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`${i + 1} নম্বরের ধরন`}>
                {(Object.keys(KIND_LABEL) as Kind[]).map((kind) => {
                  const chosen = picked === kind;
                  return (
                    <button
                      key={kind}
                      type="button"
                      aria-pressed={chosen}
                      onClick={() => setAnswers((prev) => ({ ...prev, [i]: kind }))}
                      className={`rounded-md border px-2.5 py-1 text-sm ${chosen ? (ok ? 'border-ok bg-ok-soft font-semibold text-ok' : 'border-error bg-error-soft font-semibold text-error') : 'border-line hover:bg-surface-2'}`}
                    >
                      {KIND_LABEL[kind]}
                    </button>
                  );
                })}
              </div>
              {picked && (
                <p className="mt-2 flex items-start gap-1.5 text-sm" aria-live="polite">
                  <span className={`mt-0.5 flex ${ok ? 'text-ok' : 'text-error'}`}>
                    <Icon name={ok ? 'check' : 'close'} size={16} />
                  </span>
                  <span>
                    <strong>{ok ? 'ঠিক।' : `হয়নি: এটা ${KIND_LABEL[s.kind]}।`}</strong> {s.why}
                  </span>
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-sm">
        <span aria-live="polite">
          {answered} / {STATEMENTS.length}টার উত্তর দিয়েছ, ঠিক {correct}টা।
        </span>
        <button type="button" onClick={() => setAnswers({})} className="flex items-center gap-1 rounded-md border border-line px-2.5 py-1 hover:bg-surface-2">
          <Icon name="reset" size={16} /> আবার শুরু
        </button>
      </footer>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Planner: what each target costs in design                            */
/* ------------------------------------------------------------------ */

const NEED_TEXT: Record<NeedId, { title: string; detail: string; lesson: string }> = {
  backup: {
    title: 'অন্য জায়গায় নিয়মিত backup',
    detail: 'যেকোনো target-এই লাগে। Payment হওয়া order হারানো চলবে না।',
    lesson: 'm12-l07-backup-disaster-recovery',
  },
  'second-server': {
    title: 'দ্বিতীয় app server আর load balancer',
    detail: 'এক machine-এ update-এর restart আর মাঝে মাঝে নষ্ট হওয়াতেই মাসে কয়েক ঘণ্টা চলে যায়। 2 ঘণ্টার কম downtime চাইলে একটা বন্ধ থাকার সময় আরেকটা চলতে হবে।',
    lesson: 'm04-l01-why-load-balancer',
  },
  'auto-failover': {
    title: 'নিজে থেকে failover',
    detail: 'মাসে 30 মিনিটের কম downtime মানে রাতে কারও ঘুম ভেঙে হাতে ঠিক করার সময় নেই। System নিজেই নষ্ট অংশ বাদ দেবে।',
    lesson: 'm12-l05-redundancy-failover',
  },
  'db-replica': {
    title: 'Database-এর replica',
    detail: 'App server দুটো হলেও database একটা থাকলে সেটা বন্ধ হলে সব বন্ধ। একটা copy তৈরি রাখতে হয়, যা দ্রুত দায়িত্ব নিতে পারে।',
    lesson: 'm05-l19-leader-follower-replication',
  },
  'multi-zone': {
    title: 'আলাদা data center-এ copy',
    detail: 'মাসে 5 মিনিটের কম মানে একটা পুরো data center-এর বিদ্যুৎ বা network গেলেও চলতে হবে।',
    lesson: 'm12-l08-multi-region',
  },
  'scale-out': {
    title: 'কয়েকটা app server (horizontal scaling)',
    detail: `একটা server ${ONE_SERVER_RPS} req/s-এর 70% পর্যন্ত নিরাপদে নেয় ধরা হয়েছে। চূড়ার traffic এর বেশি।`,
    lesson: 'm01-l11-vertical-horizontal-scaling',
  },
  cache: {
    title: 'Cache',
    detail: '100 ms-এর মধ্যে উত্তর দিতে প্রতিবার database-এ গিয়ে হিসাব করার সময় থাকে না। বারবার লাগে এমন উত্তর জমিয়ে রাখতে হয়।',
    lesson: 'm06-l01-why-cache',
  },
  transactions: {
    title: 'Transaction আর locking',
    detail: 'শেষ একটা পাঞ্জাবি দুজন একসাথে কিনলে একজনকেই পেতে হবে। Stock কমানো আর order লেখা একসাথে হতে হবে।',
    lesson: 'm05-l15-lost-updates-locking',
  },
};

const pctLabel = (a: number) => `${Number((a * 100).toFixed(2))}%`;

export function TargetPlanner() {
  const [availability, setAvailability] = useState<number>(0.99);
  const [latencyMs, setLatencyMs] = useState<number>(1000);
  const [peakRps, setPeakRps] = useState(100);
  const [exactStock, setExactStock] = useState(false);

  const needs = useMemo(() => designNeeds({ availability, latencyMs, peakRps, exactStock }), [availability, latencyMs, peakRps, exactStock]);
  const perMonth = downtimeMinutes(availability, MINUTES_PER_MONTH);
  const perYear = downtimeMinutes(availability, MINUTES_PER_YEAR);

  const controls = (
    <>
      <Choice
        label="Availability target"
        value={String(availability)}
        onChange={(v) => setAvailability(Number(v))}
        options={AVAILABILITY_TARGETS.map((a) => ({ value: String(a), label: pctLabel(a) }))}
      />
      <Choice
        label="Checkout page: 100টার মধ্যে 95টা কত ms-এ"
        value={String(latencyMs)}
        onChange={(v) => setLatencyMs(Number(v))}
        options={LATENCY_TARGETS_MS.map((ms) => ({ value: String(ms), label: `${ms.toLocaleString('en-US')} ms` }))}
      />
      <Slider label="চূড়ার traffic" value={peakRps} min={50} max={5000} step={50} unit="req/s" onChange={setPeakRps} />
      <Toggle label="একই জিনিস দুবার বিক্রি হবে না" checked={exactStock} onChange={setExactStock} description="শেষ পিসটা দুজন একসাথে কিনতে চাইলে একজনই পাবে।" />
    </>
  );

  return (
    <SimulationFrame
      title="Target planner: সংখ্যা বদলালে design কী বদলায়"
      instruction="Availability 99% থেকে একধাপ করে বাড়াও আর দেখো কী কী যোগ হয়। তারপর traffic, latency আর stock-এর দাবি বদলাও।"
      controls={controls}
      simplifications={[
        'কোন target-এ কী লাগবে, তার সীমাগুলো (2 ঘণ্টা, 30 মিনিট, 5 মিনিট, 100 ms) মোটামুটি নিয়ম, কোনো standard না। বাস্তবে team, খরচ আর আগের অভিজ্ঞতা দেখে ঠিক হয়।',
        'মাস ধরা হয়েছে 30 দিন (43,200 মিনিট), বছর 365 দিন।',
        `একটা app server ${ONE_SERVER_RPS} req/s নেয় আর 70%-এর বেশি ব্যস্ত রাখা হয় না, আগের lesson-এর মতো। বাড়তি server-এর হিসাব এখানে নেই।`,
        'এখানে শুধু চারটা দাবি দেখানো হয়েছে। Security, খরচ, team-এর আকার, deadline-ও design বদলায়।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2" aria-live="polite">
          <Readout label="মাসে সর্বোচ্চ বন্ধ" value={formatDuration(perMonth)} tone={perMonth < 30 ? 'warn' : 'neutral'} />
          <Readout label="বছরে সর্বোচ্চ বন্ধ" value={formatDuration(perYear)} tone="neutral" />
          <Readout label="চূড়ায় app server লাগবে" value={String(serversForPeak(peakRps))} unit="টা (বাড়তি ছাড়া)" tone="neutral" />
          <Readout label="Design-এ যা যোগ হলো" value={String(needs.length)} unit="টা জিনিস" tone={needs.length > 4 ? 'warn' : 'neutral'} />
        </div>
        <ol className="m-0 list-none space-y-2 p-0" aria-label="এই target-গুলোর জন্য design-এ যা লাগবে">
          {needs.map((need, i) => {
            const text = NEED_TEXT[need.id];
            return (
              <li key={need.id} className="rounded-lg border border-line bg-bg px-3 py-2">
                <p className="flex items-center gap-2 font-semibold">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs text-accent">{i + 1}</span>
                  {text.title}
                </p>
                <p className="mt-1 text-sm">{text.detail}</p>
                <p className="mt-1 text-xs text-muted">
                  বিস্তারিত: <LessonLink id={text.lesson} />
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </SimulationFrame>
  );
}
