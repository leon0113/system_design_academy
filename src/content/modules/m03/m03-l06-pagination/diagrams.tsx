import { useState } from 'react';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { browse, rowsTouched, type BrowseResult } from './pagination-model';

/* ------------------------------------------------------------------ */
/* Lab: the list changes between two pages                              */
/* ------------------------------------------------------------------ */

const TOTAL = 30;
const LIMIT = 10;

function PageRow({ label, ids, mark }: { label: string; ids: number[]; mark: Set<number> }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-muted">{label}</p>
      <div className="flex flex-wrap gap-1">
        {ids.map((id) => {
          const dup = mark.has(id);
          return (
            <span
              key={`${label}-${id}`}
              className="rounded px-1.5 py-0.5 font-mono text-xs"
              style={{ background: dup ? 'var(--error-soft)' : 'var(--surface-2)', color: dup ? 'var(--error)' : undefined, border: `1px solid ${dup ? 'var(--error)' : 'var(--border)'}` }}
            >
              #{id}
              {dup ? ' ×2' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function ModeResult({ title, r }: { title: string; r: BrowseResult }) {
  const dup = new Set(r.duplicates);
  const ok = r.duplicates.length === 0 && r.skipped.length === 0;
  return (
    <div className="space-y-2 rounded-lg border border-line p-3">
      <p className="font-semibold">{title}</p>
      <PageRow label="Page 1" ids={r.page1} mark={new Set()} />
      <PageRow label="Page 2" ids={r.page2} mark={dup} />
      <div className="grid grid-cols-2 gap-2">
        <Readout label="দুবার দেখল" value={r.duplicates.length ? r.duplicates.map((d) => `#${d}`).join(', ') : 'নেই'} tone={r.duplicates.length ? 'error' : 'ok'} />
        <Readout label="কখনো দেখল না" value={r.skipped.length ? r.skipped.map((d) => `#${d}`).join(', ') : 'নেই'} tone={r.skipped.length ? 'error' : 'ok'} />
      </div>
      <p className="sr-only">{ok ? 'এই উপায়ে কোনো সমস্যা হয়নি' : 'এই উপায়ে তালিকা ভুল দেখাল'}</p>
    </div>
  );
}

export function ShiftLab() {
  const [inserted, setInserted] = useState(2);
  const [deleted, setDeleted] = useState(0);
  const offset = browse('offset', TOTAL, LIMIT, inserted, deleted);
  const cursor = browse('cursor', TOTAL, LIMIT, inserted, deleted);

  return (
    <SimulationFrame
      title="Shift lab: দুই page-এর মাঝে তালিকা বদলায়"
      instruction="User নতুন product-এর তালিকার page 1 পড়ছে (#30 সবচেয়ে নতুন)। এর মধ্যে seller-রা নতুন product দিল বা page 1-এর কিছু product মুছল। তারপর user page 2 খুলল। Offset আর cursor পাশাপাশি দেখো।"
      controls={
        <>
          <Slider label="মাঝে নতুন product যোগ হলো" value={inserted} min={0} max={5} onChange={setInserted} />
          <Slider label="Page 1 থেকে মুছে গেল" value={deleted} min={0} max={3} onChange={setDeleted} />
        </>
      }
      simplifications={['30টা product, প্রতি page-এ 10টা। নতুন product সবসময় তালিকার শুরুতে; মুছে যাওয়া product page 1-এর প্রথম দিক থেকে।']}
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2" aria-live="polite">
        <ModeResult title="Offset: ?page=2 (OFFSET 10)" r={offset} />
        <ModeResult title="Cursor: ?cursor=<#21-এর পরে>" r={cursor} />
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: how deep pages cost                                             */
/* ------------------------------------------------------------------ */

const PAGES = [1, 10, 100, 1000, 10000].map((p) => ({ value: String(p), label: p.toLocaleString('en-US') }));
const LIMITS = [20, 50, 100].map((l) => ({ value: String(l), label: String(l) }));

export function DeepPageLab() {
  const [page, setPage] = useState('1000');
  const [limit, setLimit] = useState('20');
  const p = Number(page);
  const l = Number(limit);
  const off = rowsTouched('offset', p, l);
  const cur = rowsTouched('cursor', p, l);

  return (
    <SimulationFrame
      title="Deep page lab: page যত পেছনে, offset তত ভারী"
      instruction="Page নম্বর বাড়াও। প্রতিটা উপায়ে database-কে কতগুলো row ছুঁতে হয়? Limit বাড়ালে কী বদলায়?"
      controls={
        <>
          <Choice label="কোন page" value={page} onChange={setPage} options={PAGES} />
          <Choice label="প্রতি page-এ (limit)" value={limit} onChange={setLimit} options={LIMITS} />
        </>
      }
      simplifications={[
        'দুই উপায়েই (created_at, id)-র ওপর index আছে ধরা হয়েছে। Index না থাকলে দুটোই পুরো table পড়ে sort করে।',
        'Index-এ শুরুর জায়গা খুঁজে পাওয়ার কয়েকটা ধাপ (B-Tree-র গভীরতা) গোনা হয়নি।',
      ]}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-live="polite">
        <Readout label={`Offset: ${(l * (p - 1)).toLocaleString('en-US')} বাদ + ${l} ফেরত`} value={off.toLocaleString('en-US')} unit="row" tone={off > 10_000 ? 'error' : off > 1_000 ? 'warn' : 'ok'} />
        <Readout label="Cursor: শুধু এই page" value={cur.toLocaleString('en-US')} unit="row" tone="ok" />
        <Readout label="Offset বনাম cursor" value={`${(off / cur).toLocaleString('en-US')} গুণ`} tone={off / cur > 100 ? 'error' : 'neutral'} />
      </div>
    </SimulationFrame>
  );
}
