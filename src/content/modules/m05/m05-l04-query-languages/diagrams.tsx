import { useMemo, useState } from 'react';
import { Readout, SimButton, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { DASHBOARD_STAGES, SAMPLE_ORDERS, runPipeline, type Doc } from './mini-pipeline';
import { APPROACHES, NET_BYTES_PER_MS, compareQueries } from './query-model';

/* ------------------------------------------------------------------ */
/* Stepper: documents flowing through $match, $group, $sort               */
/* ------------------------------------------------------------------ */

const STAGE_INFO = [
  { name: 'Input', mongo: 'db.orders.aggregate([', sql: 'FROM orders', text: '8টা order, তিনজন seller-এর। এখনো কিছু বাদ পড়েনি।' },
  { name: '$match', mongo: "{ $match: { sellerId: 7, status: 'delivered' } }", sql: "WHERE seller_id = 7 AND status = 'delivered'", text: 'শর্ত মেলে না এমন document বাদ: অন্য seller-এর 3টা আর বাতিল হওয়া 1টা। Index থাকলে database এগুলো পড়েই না।' },
  { name: '$group', mongo: "{ $group: { _id: '$day', sales: { $sum: '$total' } } }", sql: 'GROUP BY day, SUM(total) AS sales', text: 'একই দিনের document এক দলে, প্রতিটা দলের total যোগ। Day 2-এর দুটো order (350 + 2200) মিলে 2550।' },
  { name: '$sort', mongo: '{ $sort: { _id: 1 } }', sql: 'ORDER BY day', text: 'দিন ধরে সাজানো। এটাই dashboard-এর chart-এর data: তিনটা সংখ্যা, আটটা order না।' },
];

function DocCard({ doc }: { doc: Doc }) {
  const cancelled = doc.status === 'cancelled';
  return (
    <li className="rounded border border-[var(--border)] px-2 py-1 font-mono text-xs" style={cancelled ? { textDecoration: 'line-through', opacity: 0.7 } : undefined}>
      {Object.entries(doc).map(([k, v]) => `${k}: ${v}`).join(', ')}
    </li>
  );
}

export function PipelineStepper() {
  const steps = useMemo(() => runPipeline(SAMPLE_ORDERS as unknown as Doc[], DASHBOARD_STAGES), []);
  const [i, setI] = useState(0);
  const info = STAGE_INFO[i]!;
  const docs = steps[i]!;

  return (
    <SimulationFrame
      title="Aggregation pipeline: stage ধরে ধরে"
      instruction="'পরের stage' চাপো। প্রতিটা stage আগেরটার output নেয়। পাশে একই কাজের SQL অংশটা দেখো।"
      controls={
        <div className="space-y-3">
          <ol className="flex flex-wrap gap-1.5" aria-label="Stage">
            {STAGE_INFO.map((s, k) => (
              <li key={s.name} className="rounded-md border-2 px-2 py-0.5 font-mono text-sm" style={{ borderColor: k === i ? 'var(--accent)' : 'var(--border)', background: k === i ? 'var(--accent-soft)' : undefined }} aria-current={k === i ? 'step' : undefined}>
                {s.name}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            <SimButton onClick={() => setI((v) => Math.max(0, v - 1))}>আগের stage</SimButton>
            <SimButton variant="primary" onClick={() => setI((v) => Math.min(STAGE_INFO.length - 1, v + 1))}>পরের stage</SimButton>
            <SimButton onClick={() => setI(0)}>Reset</SimButton>
          </div>
        </div>
      }
      simplifications={['আটটা order, একটা দোকানের একটা মাসের প্রথম তিন দিন। আসল table-এ লাখো order; stage-গুলো একই কাজ করে।']}
    >
      <div className="space-y-3">
        <p className="text-sm" aria-live="polite">{info.text}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-md bg-[var(--surface-2)] p-2">
            <p className="text-xs text-muted">MongoDB</p>
            <code className="block font-mono text-xs [overflow-wrap:anywhere]">{info.mongo}</code>
          </div>
          <div className="rounded-md bg-[var(--surface-2)] p-2">
            <p className="text-xs text-muted">SQL-এ একই অংশ</p>
            <code className="block font-mono text-xs [overflow-wrap:anywhere]">{info.sql}</code>
          </div>
        </div>
        <Readout label="এই stage-এর পরে document" value={String(docs.length)} />
        <ul className="space-y-1">
          {docs.map((d) => <DocCard key={String(d._id)} doc={d} />)}
        </ul>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: where the work happens                                            */
/* ------------------------------------------------------------------ */

const bytes = (b: number) => (b >= 1_000_000 ? `${(b / 1_000_000).toFixed(0)} MB` : b >= 1000 ? `${(b / 1000).toFixed(1)} KB` : `${b} byte`);
const ms = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${v.toFixed(1)} ms`);
const label = (a: string) => APPROACHES.find((x) => x.value === a)!.label;

export function WhereWorkLab() {
  const [total, setTotal] = useState(2_000_000);
  const [matching, setMatching] = useState(4000);
  const costs = useMemo(() => compareQueries({ totalOrders: total, matchingOrders: matching }), [total, matching]);
  const max = Math.max(...costs.map((c) => c.ms));

  return (
    <SimulationFrame
      title="কাজটা কোথায় হয়: app, নাকি database"
      instruction="Order-এর মোট সংখ্যা বাড়াও। কোন পদ্ধতির সময় মোট সংখ্যার সাথে বাড়ে, আর কোনটার বাড়ে শুধু এই seller-এর order-এর সাথে? দুটো pipeline-এর পার্থক্য শুধু stage-এর ক্রম।"
      controls={
        <div className="space-y-3">
          <Slider label="Table-এ মোট order" value={total} min={100_000} max={10_000_000} step={100_000} onChange={setTotal} format={(v) => v.toLocaleString('en-US')} />
          <Slider label="এই seller-এর এই মাসের order" value={matching} min={500} max={50_000} step={500} onChange={setMatching} format={(v) => v.toLocaleString('en-US')} />
        </div>
      }
      simplifications={[
        `Database-এ এক row পড়া 0.001 ms (memory থেকে), app-এ এক row decode আর loop 0.002 ms, network 1 Gbit/s (${NET_BYTES_PER_MS.toLocaleString('en-US')} byte/ms), এক row 200 byte। উত্তর 31 row। সব অনুমান, benchmark না।`,
        'Disk থেকে পড়া, connection আর query plan বানানোর সময় ধরা হয়নি।',
      ]}
    >
      <ul className="space-y-2" aria-live="polite">
        {costs.map((c) => (
          <li key={c.approach} className="rounded-lg border border-[var(--border)] p-3 text-sm">
            <p className="font-semibold">{label(c.approach)}</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-2.5 rounded bg-[var(--c-database)]" style={{ width: `${Math.max(1, (c.ms / max) * 100)}%` }} aria-hidden />
              <span className="shrink-0 font-mono tabular-nums">{ms(c.ms)}</span>
            </div>
            <p className="mt-1 text-xs text-muted">
              Database পড়ে {c.rowsRead.toLocaleString('en-US')} row · app-এ যায় {bytes(c.bytesToApp)}
              {c.appRows > 0 && ` · app-এর memory-তে ${c.appRows.toLocaleString('en-US')} row`}
            </p>
          </li>
        ))}
      </ul>
    </SimulationFrame>
  );
}
