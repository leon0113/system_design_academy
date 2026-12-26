import { useMemo, useState } from 'react';
import { Choice, Readout, SimButton, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { applyFlat, applyNorm, initialFlat, initialNorm, type AnomalyAction, type FlatRow, type NormState } from './anomaly-model';
import { STRATEGIES, compareDenorm, type DenormResult } from './denorm-model';

/* ------------------------------------------------------------------ */
/* Explorer: the three anomalies of a flat table                          */
/* ------------------------------------------------------------------ */

type TableView = 'flat' | 'norm';
const VIEWS: { value: TableView; label: string }[] = [
  { value: 'flat', label: 'একটা table, seller copy করা' },
  { value: 'norm', label: 'দুটো table (normalized)' },
];
const ACTIONS: { action: AnomalyAction; label: string }[] = [
  { action: 'phone', label: 'Product 101-এর form থেকে seller-এর phone বদলাও' },
  { action: 'delete', label: 'Product 103 মুছে ফেলো' },
  { action: 'insertSeller', label: 'নতুন seller Nakshi Craft যোগ করো' },
];

const cell = 'px-2 py-1 font-mono text-xs whitespace-nowrap';
const head = 'border-b border-[var(--border)] px-2 py-1 text-left font-mono text-xs whitespace-nowrap';

function Grid({ caption, columns, rows, highlight }: { caption: string; columns: string[]; rows: (string | number)[][]; highlight?: (row: (string | number)[]) => boolean }) {
  return (
    <div className="overflow-x-auto" data-scroll-x>
      <table className="w-full border-collapse text-sm">
        <caption className="mb-1 text-left font-mono font-semibold">{caption}</caption>
        <thead>
          <tr>{columns.map((c) => <th key={c} scope="col" className={head}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td className={cell} colSpan={columns.length}>(খালি)</td></tr>
          )}
          {rows.map((r) => (
            <tr key={String(r[0])} className={highlight?.(r) ? 'bg-[var(--error-soft)]' : undefined}>
              {r.map((c, i) => <td key={i} className={cell}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AnomalyExplorer() {
  const [view, setView] = useState<TableView>('flat');
  const [flat, setFlat] = useState<FlatRow[]>(initialFlat);
  const [norm, setNorm] = useState<NormState>(initialNorm);
  const [message, setMessage] = useState('একটা কাজ বেছে চালাও।');
  const [anomaly, setAnomaly] = useState(false);

  const run = (a: AnomalyAction) => {
    if (view === 'flat') {
      const r = applyFlat(flat, a);
      setFlat(r.next);
      setMessage(r.message);
      setAnomaly(r.anomaly);
    } else {
      const r = applyNorm(norm, a);
      setNorm(r.next);
      setMessage(r.message);
      setAnomaly(r.anomaly);
    }
  };
  const reset = () => {
    setFlat(initialFlat());
    setNorm(initialNorm());
    setMessage('একটা কাজ বেছে চালাও।');
    setAnomaly(false);
  };
  const switchView = (v: TableView) => {
    setView(v);
    reset();
  };

  const phonesBySeller = new Map<string, Set<string>>();
  for (const r of flat) phonesBySeller.set(r.sellerName, (phonesBySeller.get(r.sellerName) ?? new Set()).add(r.sellerPhone));
  const conflicting = (row: (string | number)[]) => (phonesBySeller.get(String(row[2]))?.size ?? 0) > 1;

  return (
    <SimulationFrame
      title="Copy থাকলে কী ভাঙে: তিনটা anomaly"
      instruction="প্রথমে 'একটা table' view-তে তিনটা কাজ একে একে চালাও, প্রতিবার কী ভাঙল পড়ো। তারপর normalized view-তে একই তিনটা কাজ।"
      controls={
        <div className="space-y-3">
          <Choice label="Design" value={view} onChange={switchView} options={VIEWS} />
          <div className="flex flex-col items-start gap-2">
            {ACTIONS.map((a) => (
              <SimButton key={a.action} onClick={() => run(a.action)}>{a.label}</SimButton>
            ))}
            <SimButton onClick={reset}>Reset</SimButton>
          </div>
        </div>
      }
      simplifications={['তিনটা product, দুজন seller। "Form থেকে phone বদলাও" মানে app শুধু সেই product-এর row বদলায়, যা একটা সাধারণ edit form করে।']}
    >
      <div className="space-y-4">
        <p className="rounded-md px-3 py-2 text-sm" style={{ background: anomaly ? 'var(--error-soft)' : 'var(--surface-2)' }} aria-live="polite">
          {anomaly && <strong className="text-[var(--error)]">ভুল ঢুকেছে: </strong>}
          {message}
        </p>
        {view === 'flat' ? (
          <Grid caption="products_flat" columns={['id', 'name', 'seller_name', 'seller_phone']} rows={flat.map((r) => [r.id, r.name, r.sellerName, r.sellerPhone])} highlight={conflicting} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Grid caption="sellers" columns={['id', 'name', 'phone']} rows={norm.sellers.map((s) => [s.id, s.name, s.phone])} />
            <Grid caption="products" columns={['id', 'name', 'seller_id']} rows={norm.products.map((p) => [p.id, p.name, p.sellerId])} />
          </div>
        )}
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: four ways to show the average rating                             */
/* ------------------------------------------------------------------ */

const REVIEW_OPTIONS = [
  { value: '50', label: '50' },
  { value: '5000', label: '5,000' },
  { value: '50000', label: '50,000' },
];
const CRASH_TEXT: Record<DenormResult['crash'], { text: string; color: string }> = {
  none: { text: 'কিছু হয় না', color: 'var(--ok)' },
  drift: { text: 'Counter চিরকাল ভুল', color: 'var(--error)' },
  'self-heals': { text: 'পরের হিসাবে ঠিক', color: 'var(--ok)' },
};
const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const strategyLabel = (s: DenormResult['strategy']) => STRATEGIES.find((x) => x.value === s)!.label;

export function DenormLab() {
  const [views, setViews] = useState(200);
  const [reviews, setReviews] = useState(0.5);
  const [total, setTotal] = useState('50000');
  const [worker, setWorker] = useState(60);
  const results = useMemo(() => compareDenorm({ viewsPerSec: views, reviewsPerSec: reviews, totalReviews: Number(total), workerEverySec: worker }), [views, reviews, total, worker]);
  const [compute, , sameTx] = results;

  return (
    <SimulationFrame
      title="Denormalization lab: গড় rating কীভাবে দেখাবে"
      instruction="Review সংখ্যা 50 থেকে 50,000 করো: 'প্রতিবার হিসাব'-এ database-এর পড়া কত হলো? তারপর worker-এর বিরতি বাড়িয়ে দেখো পুরোনো সংখ্যা কতক্ষণ দেখায়, আর crash-এ কে ভুল থেকে যায়।"
      controls={
        <div className="space-y-3">
          <Slider label="এই product-এর page দেখা" value={views} min={10} max={1000} step={10} unit="/s" onChange={setViews} />
          <Slider label="নতুন review" value={reviews} min={0.1} max={20} step={0.1} unit="/s" onChange={setReviews} format={(v) => v.toFixed(1)} />
          <Choice label="এখন পর্যন্ত review" value={total} onChange={setTotal} options={REVIEW_OPTIONS} />
          <Slider label="Worker কত পরপর গোনে" value={worker} min={5} max={600} step={5} unit="s" onChange={setWorker} />
        </div>
      }
      simplifications={[
        '"প্রতিবার হিসাব" মানে প্রতিটা page-এ সেই product-এর সব review-এর COUNT আর AVG, index দিয়ে শুধু সেই product-এর row পড়ে। Counter মানে products row-এ review_count আর rating_sum রাখা।',
        'শুধু row গোনা হয়েছে, সময় না। Cache ধরা হয়নি; সেটা পরের module-এ।',
      ]}
    >
      <div className="space-y-4" aria-live="polite">
        <ul className="grid gap-2 sm:grid-cols-2">
          {results.map((r) => (
            <li key={r.strategy} className="rounded-lg border border-[var(--border)] p-3 text-sm">
              <p className="font-semibold">{strategyLabel(r.strategy)}</p>
              <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                <dt className="text-muted">পড়া</dt><dd className="tabular-nums">{fmt(r.rowsReadPerSec)} row/s</dd>
                <dt className="text-muted">লেখা</dt><dd className="tabular-nums">{fmt(r.rowsWrittenPerSec)} row/s</dd>
                <dt className="text-muted">পুরোনো সংখ্যা</dt><dd>{r.staleSec === 0 ? 'নেই' : `≤ ${r.staleSec} s`}</dd>
                <dt className="text-muted">মাঝপথে crash</dt><dd className="font-semibold" style={{ color: CRASH_TEXT[r.crash].color }}>{CRASH_TEXT[r.crash].text}</dd>
              </dl>
            </li>
          ))}
        </ul>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="Counter-এ পড়া কমল" value={`${fmt(compute!.rowsReadPerSec / sameTx!.rowsReadPerSec)}x`} />
          <Readout label="একটা product row-এ লেখা" value={fmt(sameTx!.hotRowWritesPerSec)} unit="/s" tone={sameTx!.hotRowWritesPerSec > 10 ? 'warn' : 'neutral'} />
          <Readout label="প্রতিবার হিসাবে পড়া" value={fmt(compute!.rowsReadPerSec)} unit="row/s" tone={compute!.rowsReadPerSec > 1_000_000 ? 'error' : compute!.rowsReadPerSec > 100_000 ? 'warn' : 'ok'} />
        </div>
      </div>
    </SimulationFrame>
  );
}
