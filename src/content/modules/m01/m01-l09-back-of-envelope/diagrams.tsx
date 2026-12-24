import { useId, useMemo, useState } from 'react';
import { Choice, Readout, SimButton, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { MARKETPLACE, estimateCapacity, roughly, withinFactor } from './capacity-model';

const n = (v: number, digits = 0) => v.toLocaleString('en-US', { maximumFractionDigits: digits });

/* ------------------------------------------------------------------ */
/* Simulation 1: capacity calculator                                    */
/* ------------------------------------------------------------------ */

const MAU_OPTIONS = [
  { value: '1000000', label: '10 লাখ' },
  { value: '5000000', label: '50 লাখ' },
  { value: '10000000', label: '1 কোটি' },
  { value: '50000000', label: '5 কোটি' },
  { value: '100000000', label: '10 কোটি' },
];

export function CapacityLab() {
  const [mau, setMau] = useState(String(MARKETPLACE.mau));
  const [dauPct, setDauPct] = useState(MARKETPLACE.dauRatio * 100);
  const [reads, setReads] = useState(MARKETPLACE.readsPerUser);
  const [writes, setWrites] = useState(MARKETPLACE.writesPerUser);
  const [peak, setPeak] = useState(MARKETPLACE.peakFactor);
  const [responseKB, setResponseKB] = useState(MARKETPLACE.responseKB);
  const [serverRps, setServerRps] = useState(MARKETPLACE.serverRps);

  const input = useMemo(
    () => ({ ...MARKETPLACE, mau: Number(mau), dauRatio: dauPct / 100, readsPerUser: reads, writesPerUser: writes, peakFactor: peak, responseKB, serverRps }),
    [mau, dauPct, reads, writes, peak, responseKB, serverRps],
  );
  const r = useMemo(() => estimateCapacity(input), [input]);

  const controls = (
    <>
      <Choice label="মাসে কতজন user (MAU)" value={mau} onChange={setMau} options={MAU_OPTIONS} />
      <Slider label="তার কত ভাগ রোজ আসে" value={dauPct} min={5} max={80} step={5} unit="%" onChange={setDauPct} />
      <Slider label="একজন দিনে কয়টা read request" value={reads} min={5} max={100} step={5} unit="টা" onChange={setReads} />
      <Slider label="একজন দিনে কয়টা write" value={writes} min={0} max={20} unit="টা" onChange={setWrites} />
      <Slider label="Peak: গড়ের কত গুণ" value={peak} min={1} max={10} unit="গুণ" onChange={setPeak} />
      <Slider label="একটা response কত বড়" value={responseKB} min={2} max={100} step={2} unit="KB" onChange={setResponseKB} />
      <Slider label="একটা server পুরো CPU-তে কত req/s" value={serverRps} min={100} max={2000} step={100} unit="req/s" onChange={setServerRps} />
    </>
  );

  const steps = [
    `DAU = ${n(input.mau)} × ${dauPct}% = ${n(r.dau)} জন`,
    `Read QPS = ${n(r.dau)} × ${reads} ÷ 86,400 ≈ ${n(r.readQps)}; peak × ${peak} ≈ ${n(r.peakReadQps)}`,
    `Write QPS = ${n(r.dau)} × ${writes} ÷ 86,400 ≈ ${n(r.writeQps, 1)}; peak ≈ ${n(r.peakWriteQps)}`,
    `Storage/দিন = ${n(r.dau)} × ${writes} × ${input.recordKB} KB ≈ ${n(r.storagePerDayGB, 1)} GB`,
    `Storage মোট = ${n(r.storagePerDayGB, 1)} GB × 365 × ${input.retentionYears} বছর × ${input.replication} copy ≈ ${n(r.storageTotalTB, 1)} TB`,
    `Peak bandwidth = ${n(r.peakReadQps)} × ${responseKB} KB × 8 ≈ ${n(r.peakEgressGbps, 2)} Gbps`,
    `Cache = ${n(input.hotItems)} জনপ্রিয় item × ${input.itemKB} KB ≈ ${n(r.cacheGB, 1)} GB`,
    `Server = (${n(r.peakReadQps)} + ${n(r.peakWriteQps)}) ÷ (${serverRps} × ${input.targetUtil * 100}%) → ${r.servers - 1}, তার ওপর 1টা বাড়তি = ${r.servers}টা`,
  ];

  return (
    <SimulationFrame
      title="Capacity lab: user থেকে server পর্যন্ত"
      instruction="শুরুর সংখ্যা lesson-এর marketplace-এর। MAU 10 কোটি করো, কোন সংখ্যা সবচেয়ে বেশি বদলায় দেখো। তারপর response 20 থেকে 4 KB করো (compression), আর server-এর ক্ষমতা দ্বিগুণ করো।"
      controls={controls}
      simplifications={[
        `স্থির ধরা: একটা write ${MARKETPLACE.recordKB} KB, ${MARKETPLACE.retentionYears} বছর রাখা, প্রতিটা record-এর ${MARKETPLACE.replication}টা copy, server ${MARKETPLACE.targetUtil * 100}% পর্যন্ত ব্যস্ত রাখা, cache-এ ${n(MARKETPLACE.hotItems)}টা জনপ্রিয় item × ${MARKETPLACE.itemKB} KB।`,
        'Estimation-এ দশমিক একক: 1 GB = 10⁶ KB, 1 TB = 1,000 GB। ছবি আর video এখানে নেই, সেগুলো আলাদা হিসাব (CDN থেকে যায়)।',
        'Server-এর ক্ষমতা আসলে load test করে মাপতে হয়। এখানে শুধু একটা অনুমান।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="Peak QPS, গোল করে" value={n(roughly(r.peakReadQps + r.peakWriteQps))} />
          <Readout label="মোট storage" value={n(r.storageTotalTB, r.storageTotalTB < 10 ? 1 : 0)} unit="TB" tone={r.storageTotalTB > 20 ? 'warn' : 'neutral'} />
          <Readout label="Peak bandwidth" value={n(r.peakEgressGbps, 1)} unit="Gbps" tone={r.peakEgressGbps > 5 ? 'warn' : 'neutral'} />
          <Readout label="Cache memory" value={n(r.cacheGB, 1)} unit="GB" />
          <Readout label="App server" value={String(r.servers)} unit="টা" tone={r.servers > 100 ? 'warn' : 'neutral'} />
          <Readout label="Read : write" value={writes > 0 ? `${n(reads / writes, 1)} : 1` : 'শুধু read'} />
        </div>
        <div>
          <p className="text-sm font-semibold">হিসাব, ধাপে ধাপে</p>
          <ol className="mt-1 list-decimal space-y-1 pl-5 font-mono text-xs leading-relaxed sm:text-sm">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          {r.storageTotalTB > 20 && 'Storage কয়েক দশ TB: শেষের দিকে একটা database server-এ কষ্টকর হবে। Data ভাগ করা (sharding) বা পুরনো data আলাদা জায়গায় সরানোর কথা ভাবতে হবে। '}
          {r.peakEgressGbps > 5 && 'Bandwidth কয়েক Gbps: response ছোট করা (compression, কম field) আর CDN জরুরি। '}
          {r.servers > 100 && 'শতাধিক server: প্রতিটা request-এর খরচ কমানো, cache থেকে উত্তর দেওয়া, এগুলো এখন বড় টাকার প্রশ্ন। '}
          {r.storageTotalTB <= 20 && r.peakEgressGbps <= 5 && r.servers <= 100 && 'সব সংখ্যা সামলানোর মতো ঘরে। এই স্তরে কয়েকটা app server, একটা primary database আর replica, আর একটা ছোট cache যথেষ্ট।'}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Simulation 2: estimation drill                                       */
/* ------------------------------------------------------------------ */

interface Drill {
  id: string;
  title: string;
  question: string;
  assumptions: string[];
  unit: string;
  answer: number;
  steps: string[];
}

const DRILLS: Drill[] = [
  {
    id: 'chat',
    title: 'Chat app: write QPS',
    question: 'গড়ে প্রতি সেকেন্ডে কতগুলো message লেখা হয়?',
    assumptions: ['রোজ 50 লাখ user আসে', 'একজন দিনে গড়ে 40টা message পাঠায়'],
    unit: 'message/সেকেন্ড',
    answer: (5_000_000 * 40) / 86_400,
    steps: ['দিনে message = 50 লাখ × 40 = 20 কোটি', 'দিনে প্রায় 10⁵ সেকেন্ড ধরি', '20 কোটি ÷ 1 লাখ = 2,000 (ঠিক হিসাবে 86,400 দিয়ে ভাগ করলে প্রায় 2,315)'],
  },
  {
    id: 'food',
    title: 'Food delivery: 3 বছরের storage',
    question: 'Order-এর data 3 বছরে কত GB হবে (একটা copy)?',
    assumptions: ['দিনে 2 লাখ order', 'একটা order item আর ঠিকানা সহ 2 KB'],
    unit: 'GB',
    answer: (200_000 * 2 * 365 * 3) / 1e6,
    steps: ['দিনে = 2 লাখ × 2 KB = 4 লাখ KB = 400 MB', 'বছরে = 400 MB × 365 ≈ 146 GB', '3 বছরে ≈ 438 GB, মানে প্রায় আধা TB'],
  },
  {
    id: 'images',
    title: 'Product list: ছবির bandwidth',
    question: 'Peak-এ ছবির জন্য কত Gbps লাগবে?',
    assumptions: ['Peak-এ প্রতি সেকেন্ডে 5,000টা list page খোলা হয়', 'প্রতিটা page-এ 10টা ছোট ছবি', 'একটা ছোট ছবি 30 KB'],
    unit: 'Gbps',
    answer: (5_000 * 10 * 30 * 8) / 1e6,
    steps: ['সেকেন্ডে ছবি = 5,000 × 10 = 50,000টা', 'সেকেন্ডে data = 50,000 × 30 KB = 15 লাখ KB = 1.5 GB', 'bit-এ = 1.5 × 8 = 12 Gbps। এজন্যই ছবি CDN থেকে যায়।'],
  },
  {
    id: 'servers',
    title: 'Flash sale: কয়টা server',
    question: 'কয়টা app server লাগবে (একটা বাড়তি সহ)?',
    assumptions: ['Sale শুরুর মুহূর্তে peak 12,000 req/s', 'একটা server পুরো CPU-তে 400 req/s পারে', 'Server 60%-এর বেশি ব্যস্ত রাখব না'],
    unit: 'টা server',
    answer: Math.ceil(12_000 / (400 * 0.6)) + 1,
    steps: ['একটা server-এর ব্যবহারযোগ্য ক্ষমতা = 400 × 0.6 = 240 req/s', '12,000 ÷ 240 = 50', 'একটা নষ্ট হলেও যাতে চলে: 50 + 1 = 51টা'],
  },
];

export function EstimationDrill() {
  const [drillId, setDrillId] = useState(DRILLS[0]!.id);
  const [guess, setGuess] = useState('');
  const [checked, setChecked] = useState(false);
  const inputId = useId();
  const drill = DRILLS.find((d) => d.id === drillId)!;
  const value = Number(guess.replace(/,/g, ''));
  const ok = checked && withinFactor(value, drill.answer);

  const pick = (id: string) => {
    setDrillId(id);
    setGuess('');
    setChecked(false);
  };

  return (
    <SimulationFrame
      title="Estimation drill: নিজে হিসাব করো"
      instruction="একটা প্রশ্ন বাছো, খাতায় বা মাথায় হিসাব করো, তারপর উত্তর লেখো। আসল উত্তরের 2 গুণের মধ্যে থাকলে ঠিক ঘরে ধরা হবে।"
      controls={<Choice label="প্রশ্ন" value={drillId} onChange={pick} options={DRILLS.map((d) => ({ value: d.id, label: d.title }))} />}
      simplifications={['এখানে লক্ষ্য সঠিক সংখ্যা না, ঠিক ঘর। Interview-এও তাই: 2,000 বললে আর আসল 2,315 হলে কোনো সমস্যা নেই।']}
    >
      <div className="space-y-4">
        <div>
          <p className="font-semibold">{drill.question}</p>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {drill.assumptions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setChecked(true);
          }}
        >
          <div>
            <label htmlFor={inputId} className="block text-sm font-semibold">তোমার উত্তর ({drill.unit})</label>
            <input
              id={inputId}
              inputMode="decimal"
              value={guess}
              onChange={(e) => {
                setGuess(e.target.value);
                setChecked(false);
              }}
              className="mt-1 w-40 rounded-md border border-line bg-surface px-2 py-1.5 font-mono"
            />
          </div>
          <SimButton variant="primary" onClick={() => setChecked(true)}>মিলিয়ে দেখো</SimButton>
        </form>
        {checked && (
          <div className="rounded-lg px-3 py-2 text-sm" style={{ background: ok ? 'var(--ok-soft)' : 'var(--warn-soft)' }} aria-live="polite">
            <p className="font-semibold" style={{ color: ok ? 'var(--ok)' : 'var(--warn)' }}>
              {!guess || !Number.isFinite(value) || value <= 0
                ? 'একটা সংখ্যা লেখো।'
                : ok
                  ? `ঠিক ঘরে। আসল উত্তর প্রায় ${n(drill.answer, 1)} ${drill.unit}।`
                  : `ঘর মেলেনি: তোমার উত্তর আসলের ${value > drill.answer ? 'বেশি' : 'কম'}, 2 গুণের বাইরে। আসল উত্তর প্রায় ${n(drill.answer, 1)} ${drill.unit}।`}
            </p>
            <ol className="mt-2 list-decimal space-y-0.5 pl-5">
              {drill.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </SimulationFrame>
  );
}
