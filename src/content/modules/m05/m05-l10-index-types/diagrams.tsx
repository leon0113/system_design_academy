import { useState } from 'react';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { INDEXES, QUERIES, amplification, planQuery, type Column, type EngineCost, type IndexDef, type QueryDef, type Storage } from './index-model';

/* ------------------------------------------------------------------ */
/* Write amplification lab                                             */
/* ------------------------------------------------------------------ */

const RATES = { '1000': 1_000, '10000': 10_000, '50000': 50_000, '200000': 200_000 } as const;
type Rate = keyof typeof RATES;
const SIZES = { '10': 10, '100': 100, '1000': 1000 } as const;
type Size = keyof typeof SIZES;

const fmt = (n: number, digits = 0) => n.toLocaleString('en-US', { maximumFractionDigits: digits });

function EngineRow({ name, c, disk }: { name: string; c: EngineCost; disk: number }) {
  const share = Math.min(100, (c.diskMBps / disk) * 100);
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
        <span className="font-semibold">{name}</span>
        <span className="font-mono text-xs">
          {fmt(c.amplification, 1)}x · {fmt(c.diskMBps, 1)} MB/s
        </span>
      </div>
      <div className="h-3 w-full rounded bg-[var(--surface-2)]" role="img" aria-label={`${name}: disk-এর ${fmt(share)}% ব্যবহার${c.overloaded ? ', disk-এর সীমা পার' : ''}`}>
        <div className="h-3 rounded" style={{ width: `${share}%`, background: c.overloaded ? 'var(--error)' : share > 70 ? 'var(--warn)' : 'var(--ok)' }} />
      </div>
      <p className="text-xs text-muted">
        {c.overloaded ? 'Disk-এ কুলায় না: লেখা জমতে থাকবে' : `Disk-এর ${fmt(share)}% লাগে`} · সর্বোচ্চ প্রায় {fmt(c.maxWritesPerSec)} লেখা/সেকেন্ড
      </p>
    </div>
  );
}

export function AmpLab() {
  const [rate, setRate] = useState<Rate>('10000');
  const [rowBytes, setRowBytes] = useState(100);
  const [writesPerPage, setWritesPerPage] = useState(4);
  const [size, setSize] = useState<Size>('100');
  const [sizeRatio, setSizeRatio] = useState(10);
  const [disk, setDisk] = useState(200);
  const r = amplification({ rowBytes, pageBytes: 8192, writesPerPage, dataGB: SIZES[size], memtableMB: 64, sizeRatio, writesPerSec: RATES[rate], diskMBps: disk });
  const best = [
    { name: 'B-tree', c: r.btree },
    { name: 'LSM leveled', c: r.leveled },
    { name: 'LSM size-tiered', c: r.tiered },
  ].sort((a, b) => a.c.amplification - b.c.amplification)[0]!;

  return (
    <SimulationFrame
      title="Write amplification: এক byte লিখতে disk-এ কত byte"
      instruction="লেখার হার, row-এর মাপ আর data-র মাপ বদলাও। দেখো B-tree আর দুই রকম LSM compaction-এ disk-এ আসলে কত লেখা হয়, আর disk কোথায় গিয়ে কুলায় না।"
      controls={
        <div className="space-y-3">
          <Choice
            label="প্রতি সেকেন্ডে লেখা"
            value={rate}
            onChange={setRate}
            options={[
              { value: '1000', label: '1,000' },
              { value: '10000', label: '10,000' },
              { value: '50000', label: '50,000' },
              { value: '200000', label: '2 লাখ' },
            ]}
          />
          <Slider label="Row-এর মাপ" value={rowBytes} min={50} max={1000} step={50} unit="byte" onChange={setRowBytes} />
          <Slider label="B-tree: flush-এর আগে একই page-এ কয়টা বদল জমে" value={writesPerPage} min={1} max={64} onChange={setWritesPerPage} />
          <Choice
            label="মোট data"
            value={size}
            onChange={setSize}
            options={[
              { value: '10', label: '10 GB' },
              { value: '100', label: '100 GB' },
              { value: '1000', label: '1 TB' },
            ]}
          />
          <Slider label="LSM: প্রতি level কত গুণ বড়" value={sizeRatio} min={4} max={20} onChange={setSizeRatio} />
          <Slider label="Disk-এ লেখার গতি" value={disk} min={100} max={2000} step={100} unit="MB/s" onChange={setDisk} />
        </div>
      }
      simplifications={[
        'এটা একটা মোটা দাগের model, benchmark না। B-tree = WAL + page-এর ভাগ (একই page-এর কয়েকটা বদল একসাথে লেখা হলে ভাগ কমে)। Leveled = WAL + flush + প্রতি level-এ গড়ে অনুপাতের অর্ধেক। Size-tiered = WAL + flush + প্রতি tier-এ একবার।',
        'Page split, compression, page cache আর disk-এর পড়ার খরচ বাদ। Memtable 64 MB, page 8 KB ধরা।',
        'আসল তুলনা নিজের workload দিয়ে মেপে করতে হয়।',
      ]}
    >
      <div className="space-y-3">
        <EngineRow name="B-tree" c={r.btree} disk={disk} />
        <EngineRow name="LSM leveled" c={r.leveled} disk={disk} />
        <EngineRow name="LSM size-tiered" c={r.tiered} disk={disk} />
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="আসল লেখা (logical)" value={`${fmt((RATES[rate] * rowBytes) / 1e6, 1)} MB/s`} />
          <Readout label="LSM-এর level" value={String(r.levels)} />
          <Readout label="সবচেয়ে কম লেখে" value={best.name} />
        </div>
        <p className="text-sm" aria-live="polite">
          {writesPerPage <= 2
            ? 'ছোট row, প্রতিটা বদল আলাদা page-এ: B-tree প্রতিটা ছোট লেখায় পুরো 8 KB page লেখে, তাই অনেক বেশি amplification।'
            : rowBytes >= 600
              ? 'বড় row-এ page-এর বাড়তি খরচ তুলনায় কম, তাই B-tree আর LSM-এর পার্থক্য কমে আসে।'
              : 'একই page-এ বেশি বদল জমলে (যেমন পরপর বাড়া key, গরম page) B-tree-র খরচ দ্রুত কমে। এলোমেলো key-তে LSM সাধারণত কম লেখে।'}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Index planner lab                                                   */
/* ------------------------------------------------------------------ */

interface Row {
  user_id: number;
  status: string;
  created_at: number;
  total: number;
}

// A handful of rows to show how an index sorts them; day numbers 0..364, "last 7 days" = 358 and later
const SAMPLE: Row[] = [
  { user_id: 43, status: 'paid', created_at: 12, total: 900 },
  { user_id: 42, status: 'pending', created_at: 360, total: 450 },
  { user_id: 41, status: 'shipped', created_at: 359, total: 1200 },
  { user_id: 42, status: 'paid', created_at: 120, total: 300 },
  { user_id: 43, status: 'pending', created_at: 362, total: 780 },
  { user_id: 42, status: 'delivered', created_at: 15, total: 2100 },
  { user_id: 41, status: 'paid', created_at: 200, total: 650 },
  { user_id: 42, status: 'shipped', created_at: 358, total: 990 },
  { user_id: 43, status: 'delivered', created_at: 300, total: 150 },
  { user_id: 41, status: 'pending', created_at: 40, total: 520 },
];

function matchesQuery(row: Row, q: QueryDef): boolean {
  if (q.eq.includes('user_id') && row.user_id !== 42) return false;
  if (q.eq.includes('status') && row.status !== 'pending') return false;
  if (q.range === 'created_at' && row.created_at < 358) return false;
  return true;
}

function sortRows(index: IndexDef): Row[] {
  if (index.cols.length === 0) return SAMPLE;
  return [...SAMPLE].sort((a, b) => {
    for (const c of index.cols) {
      const av = a[c];
      const bv = b[c];
      if (av < bv) return -1;
      if (av > bv) return 1;
    }
    return 0;
  });
}

const COL_LABEL: Record<Column, string> = { user_id: 'user_id', status: 'status', created_at: 'দিন', total: 'total' };

function IndexView({ index, query }: { index: IndexDef; query: QueryDef }) {
  const rows = sortRows(index);
  const cols: Column[] = index.cols.length ? [...index.cols, ...index.include] : ['user_id', 'status', 'created_at', 'total'];
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[16rem] text-left font-mono text-xs">
        <caption className="pb-1 text-left font-sans text-xs text-muted">
          {index.cols.length ? `Index-এর entry, যে ক্রমে সাজানো: ${index.label}` : 'Table-এর row, যে ক্রমে ঢুকেছে (কোনো সাজানো ক্রম নেই)'}
        </caption>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c} scope="col" className="px-1.5 py-1 font-sans font-semibold">
                {COL_LABEL[c]}
                {index.include.includes(c) ? ' (include)' : ''}
              </th>
            ))}
            <th scope="col" className="px-1.5 py-1 font-sans font-semibold">
              মেলে?
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const hit = matchesQuery(r, query);
            return (
              <tr key={i} style={{ background: hit ? 'var(--ok-soft)' : undefined }}>
                {cols.map((c) => (
                  <td key={c} className="px-1.5 py-0.5">
                    {r[c]}
                  </td>
                ))}
                <td className="px-1.5 py-0.5 font-sans">{hit ? 'হ্যাঁ' : ''}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function createSql(index: IndexDef): string {
  if (index.cols.length === 0) return '-- কোনো index নেই';
  const inc = index.include.length ? ` INCLUDE (${index.include.join(', ')})` : '';
  return `CREATE INDEX ON orders (${index.cols.join(', ')})${inc};`;
}

export function IndexPlannerLab() {
  const [queryId, setQueryId] = useState('latest');
  const [indexId, setIndexId] = useState('user');
  const [storage, setStorage] = useState<Storage>('heap');
  const query = QUERIES.find((q) => q.id === queryId)!;
  const index = INDEXES.find((i) => i.id === indexId)!;
  const plan = planQuery(index, query, storage);

  return (
    <SimulationFrame
      title="কোন index কোন query-তে কাজে লাগে"
      instruction="10 লাখ order-এর table। একটা query আর একটা index বেছে নাও। দেখো database index-এর কোন অংশ ব্যবহার করতে পারল, কয়টা entry পড়ল, table-এ কতবার গেল, আর sort লাগল কি না। নিচের ছোট তালিকায় দেখো index entry-গুলো কোন ক্রমে সাজানো।"
      controls={
        <div className="space-y-3">
          <Choice label="Query" value={queryId} onChange={setQueryId} options={QUERIES.map((q) => ({ value: q.id, label: q.label }))} />
          <Choice label="Index" value={indexId} onChange={setIndexId} options={INDEXES.map((i) => ({ value: i.id, label: i.label }))} />
          <Choice
            label="Table কীভাবে রাখা"
            value={storage}
            onChange={setStorage}
            options={[
              { value: 'heap', label: 'Heap (PostgreSQL)' },
              { value: 'clustered', label: 'Clustered (MySQL InnoDB)' },
            ]}
          />
        </div>
      }
      simplifications={[
        '10 লাখ order, 10,000 user (প্রত্যেকের গড়ে 100টা), 4টা status সমান ভাগে, এক বছরের order সমানভাবে ছড়ানো। আসল database এই হিসাব নেয় নিজের সংগ্রহ করা statistics থেকে।',
        'Page read মোটা দাগে: index-এ নামা 3টা page, প্রতি 200 entry-তে একটা leaf page, heap-এ প্রতিটা row একটা page, clustered-এ প্রতিটা row-এর জন্য primary key tree-তে নামা (উপরের level cache-এ, তাই 2টা)।',
        'আসল planner আরও অনেক কিছু দেখে (একাধিক index একসাথে, bitmap scan, cache-এ কী আছে)। এখানে শুধু মূল নিয়মগুলো।',
      ]}
    >
      <div className="space-y-3">
        <pre className="overflow-x-auto rounded-md bg-[var(--surface-2)] p-2 font-mono text-xs">
          {query.sql}
          {'\n'}
          {createSql(index)}
        </pre>
        <ol className="list-decimal space-y-0.5 pl-5 text-sm" aria-live="polite">
          {plan.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="Index-এ পড়া entry" value={fmt(plan.indexEntries)} />
          <Readout
            label="Table-এর row ছোঁয়া"
            value={fmt(plan.usesIndex ? plan.tableFetches : plan.rowsFiltered)}
            tone={plan.indexOnly ? 'ok' : (plan.usesIndex ? plan.tableFetches : plan.rowsFiltered) > 1000 ? 'error' : 'neutral'}
          />
          <Readout label="আনুমানিক page read" value={fmt(plan.pageReads)} tone={plan.pageReads > 5000 ? 'error' : plan.pageReads > 200 ? 'warn' : 'ok'} />
        </div>
        <p className="text-sm">
          {query.orderBy ? (plan.sortAvoided ? 'আলাদা sort লাগে না।' : 'আলাদা sort লাগে।') : 'এই query-তে sort নেই।'}{' '}
          {plan.indexOnly ? 'শুধু index পড়েই উত্তর (index-only)।' : plan.usesIndex ? 'Row আনতে table-এ যেতে হয়।' : 'পুরো table পড়া।'}
        </p>
        <IndexView index={index} query={query} />
      </div>
    </SimulationFrame>
  );
}
