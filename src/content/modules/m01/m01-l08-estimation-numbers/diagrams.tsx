import { useMemo, useState } from 'react';
import { Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { COST_MS, OPERATIONS, formatNs, humanScale, pageTime } from './numbers-model';

/* ------------------------------------------------------------------ */
/* Simulation 1: the latency ladder                                     */
/* ------------------------------------------------------------------ */

export function LatencyLadder() {
  const [human, setHuman] = useState(false);
  const maxLog = Math.log10(OPERATIONS[OPERATIONS.length - 1]!.ns);

  return (
    <SimulationFrame
      title="Latency ladder: কোন কাজে কত সময়"
      instruction="প্রতিটা দাগ log scale-এ: এক ঘর ডানে মানে 10 গুণ ধীর। এবার 'মানুষের মাপে' চালু করো: 1 ns যদি 1 সেকেন্ড হতো।"
      controls={<Toggle label="মানুষের মাপে" checked={human} onChange={setHuman} description="1 ns = 1 সেকেন্ড ধরে" />}
      simplifications={[
        'সংখ্যাগুলো আজকের সাধারণ hardware-এর আনুমানিক মাত্রা, benchmark না। Machine আর cloud ভেদে কয়েক গুণ এদিক-ওদিক হয়।',
        'যেগুলো সূত্র থেকে আসে (bandwidth, আলোর গতি), তাদের পাশে হিসাবটা লেখা। Dhaka-র দুটো সংখ্যা পদার্থবিদ্যার সর্বনিম্ন সীমা; আসল network পথ লম্বা, তাই আসল সময় বেশি।',
      ]}
    >
      <ol className="space-y-3">
        {OPERATIONS.map((op) => {
          const width = Math.max(2, (Math.log10(Math.max(op.ns, 1)) / maxLog) * 100);
          return (
            <li key={op.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                <span className="font-semibold">{op.label}</span>
                <span className="font-mono tabular-nums">{human ? humanScale(op.ns) : formatNs(op.ns)}</span>
              </div>
              <div className="mt-1 h-3 rounded bg-surface-2" aria-hidden="true">
                <div className="h-3 rounded" style={{ width: `${width}%`, background: op.ns >= 10_000_000 ? 'var(--error)' : op.ns >= 100_000 ? 'var(--warn)' : 'var(--c-server)' }} />
              </div>
              {op.derivation && <p className="mt-0.5 text-xs text-muted">হিসাব: {op.derivation}</p>}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-xs text-muted">রঙ: নীল 100 µs-এর কম, হলুদ 100 µs থেকে 10 ms, লাল 10 ms বা বেশি।</p>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Simulation 2: time budget of one page                                */
/* ------------------------------------------------------------------ */

const BUDGET_MS = 200;

export function PageBudgetLab() {
  const [redisGets, setRedis] = useState(2);
  const [dbQueries, setDb] = useState(5);
  const [remoteCalls, setRemote] = useState(0);
  const [parallel, setParallel] = useState(false);

  const r = useMemo(() => pageTime({ redisGets, dbQueries, remoteCalls, parallel }), [redisGets, dbQueries, remoteCalls, parallel]);
  const scale = Math.max(r.totalMs, BUDGET_MS);
  const colors = ['var(--c-server)', 'var(--c-cache)', 'var(--c-database)', 'var(--c-external)'];

  const controls = (
    <>
      <Slider label="Redis থেকে পড়া" value={redisGets} min={0} max={20} unit="বার" onChange={setRedis} />
      <Slider label="Database query" value={dbQueries} min={0} max={60} unit="টা" onChange={setDb} />
      <Slider label="অন্য দেশের API call" value={remoteCalls} min={0} max={3} unit="টা" onChange={setRemote} />
      <Toggle label="একসাথে (parallel) চালানো" checked={parallel} onChange={setParallel} description="একটা শেষ হওয়ার অপেক্ষা না করে সব একসাথে" />
    </>
  );

  return (
    <SimulationFrame
      title="Page budget lab: 200 ms-এ কী কী আঁটে"
      instruction="5টা query দিয়ে শুরু। এবার query 50 করো (একটা loop-এ প্রতিটা product-এর জন্য আলাদা query)। তারপর query 5-এ ফিরে অন্য দেশের API call 1, তারপর 2 করো। শেষে parallel চালু করো।"
      controls={controls}
      simplifications={[
        `প্রতিটা call-এর খরচ ধরা: Redis ${COST_MS.redisGet} ms, database query ${COST_MS.dbQuery} ms (একই data center), অন্য দেশের API ${COST_MS.remoteCall} ms, app-এর নিজের কাজ ${COST_MS.appWork} ms।`,
        'Parallel-এ সব call একে অপরের ওপর নির্ভর করে না ধরা হয়েছে। বাস্তবে অনেক query আগেরটার ফল লাগে বলে একসাথে চালানো যায় না।',
        'Browser পর্যন্ত network-এর সময় এখানে নেই, শুধু server-এর ভেতরের সময়।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2" aria-live="polite">
          <Readout label="Server-এ মোট সময়" value={String(Math.round(r.totalMs))} unit="ms" tone={r.totalMs > BUDGET_MS ? 'error' : r.totalMs > BUDGET_MS * 0.7 ? 'warn' : 'ok'} />
          <Readout label="200 ms budget-এর" value={`${Math.round((r.totalMs / BUDGET_MS) * 100)}%`} />
        </div>
        <div>
          <div className="relative flex h-6 w-full overflow-hidden rounded-md bg-surface-2" aria-hidden="true">
            {r.parts.map((p, i) => (
              <div key={p.label} style={{ width: `${(p.ms / scale) * 100}%`, background: colors[i % colors.length] }} />
            ))}
            <div className="absolute top-0 h-6 border-l-2 border-dashed" style={{ left: `${(BUDGET_MS / scale) * 100}%`, borderColor: 'var(--text)' }} />
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {r.parts.map((p, i) => (
              <li key={p.label} className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: colors[i % colors.length] }} />
                {p.label}: {Number(p.ms.toFixed(1))} ms
              </li>
            ))}
            <li className="text-muted">ডোরাকাটা রেখা: 200 ms budget</li>
          </ul>
        </div>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          {remoteCalls > 0 && !parallel && `অন্য দেশে একটা call-ই ${COST_MS.remoteCall} ms, যা 90টা database query-র সমান। Budget-এর বেশিরভাগ এক call-এ শেষ।`}
          {remoteCalls === 0 && dbQueries >= 30 && !parallel && `${dbQueries}টা query, প্রতিটা ছোট, কিন্তু একটার পর একটা: ${dbQueries * COST_MS.dbQuery} ms। একটা query-তে সব product আনলে 2 ms-এ হতো।`}
          {remoteCalls === 0 && dbQueries < 30 && !parallel && 'একই data center-এর call-গুলো ছোট। এই অবস্থায় budget-এর অনেকটাই খালি।'}
          {parallel && 'Parallel-এ মোট সময় ঠিক করে সবচেয়ে ধীর call, সংখ্যা না। কিন্তু 50টা query একসাথে database-কে চাপ দেয়, তাই query কমানোই আসল সমাধান।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
