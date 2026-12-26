import { useMemo, useState } from 'react';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { QUERY_TEXT, partitions, retentionStorage, runWideQuery, type WideQuery } from './store-model';

/* ------------------------------------------------------------------ */
/* Wide-column explorer: partitions, clustering order, and what a query reads */
/* ------------------------------------------------------------------ */

const QUERY_NOTE: Record<WideQuery, string> = {
  range: 'Partition key (C2) দেওয়া আছে, তাই database সোজা C2-এর partition-এ যায়। ভেতরে row-গুলো day ধরে সাজানো, তাই day 10-এ গিয়ে পড়া শুরু, day 20 পেরোলেই থামা। যা পড়ল, সবই উত্তর।',
  latest: 'একই partition, শুধু শেষ দিক থেকে উল্টো পড়া। Row আগেই day ধরে সাজানো, তাই আলাদা করে sort করতে হয় না; তিনটা পড়ে থামে।',
  filter: 'Partition key নেই। total কোনো key-র অংশ না, তাই database জানে না কোথায় খুঁজবে: প্রতিটা partition-এর প্রতিটা row পড়তে হয়। Cassandra এমন query-তে ALLOW FILTERING না লিখলে রাজিই হয় না।',
};

export function WideColumnExplorer() {
  const [q, setQ] = useState<WideQuery>('range');
  const parts = useMemo(() => partitions(), []);
  const r = useMemo(() => runWideQuery(q), [q]);
  const read = new Set(r.rowsRead);
  const returned = new Set(r.rowsReturned);
  const totalRows = [...parts.values()].reduce((s, l) => s + l.length, 0);

  return (
    <SimulationFrame
      title="Wide-column table: partition আর তার ভেতরের ক্রম"
      instruction="একটা query বাছো। দেখো কোন partition ছোঁয়া হলো আর কোন row পড়তে হলো। রঙের সাথে লেখাও আছে: পড়া, উত্তর।"
      controls={
        <Choice
          label="Query"
          value={q}
          onChange={setQ}
          options={[
            { value: 'range', label: 'C2-এর day 10-20' },
            { value: 'latest', label: 'C2-এর শেষ 3টা' },
            { value: 'filter', label: '5,000-এর বেশি সব order' },
          ]}
        />
      }
      simplifications={[
        `Table-এ ${totalRows}টা order, তিনজন customer। আসল table-এ কোটি row, হাজারো partition; পড়ার ধরন একই।`,
        'আসল Cassandra-য় প্রতিটা partition হয়তো আলাদা machine-এ থাকে; এখানে পাশাপাশি তিনটা কলাম।',
      ]}
    >
      <div className="space-y-3">
        <code className="block rounded-md bg-[var(--surface-2)] p-2 font-mono text-xs [overflow-wrap:anywhere]">{QUERY_TEXT[q]}</code>
        <div className="grid grid-cols-3 gap-2">
          {[...parts.entries()].map(([customer, rows]) => {
            const touched = r.partitionsTouched.includes(customer);
            return (
              <section
                key={customer}
                aria-label={`Partition ${customer}${touched ? ', ছোঁয়া হয়েছে' : ''}`}
                className="rounded-md border-2 p-1.5"
                style={{ borderColor: touched ? 'var(--accent)' : 'var(--border)', background: touched ? 'var(--accent-soft)' : undefined }}
              >
                <h4 className="mb-1 text-center text-xs font-semibold">
                  Partition {customer}
                  <span className="block font-normal text-muted">{touched ? 'ছোঁয়া হয়েছে' : 'ছোঁয়া হয়নি'}</span>
                </h4>
                <ul className="space-y-1">
                  {rows.map((row) => {
                    const isRet = returned.has(row.id);
                    const isRead = read.has(row.id);
                    return (
                      <li
                        key={row.id}
                        className="rounded border px-1 py-0.5 font-mono text-[11px] leading-tight"
                        style={{
                          borderColor: isRet ? 'var(--ok)' : isRead ? 'var(--warn)' : 'var(--border)',
                          background: isRet ? 'var(--ok-soft)' : isRead ? 'var(--warn-soft)' : 'var(--surface-2)',
                          borderWidth: isRead ? 2 : 1,
                        }}
                      >
                        day {row.day}
                        <span className="block">{row.total.toLocaleString('en-IN')} ৳</span>
                        <span className="block font-sans text-[10px]">{isRet ? 'উত্তর' : isRead ? 'পড়া, বাদ' : '\u00a0'}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
        <p className="text-sm" aria-live="polite">{QUERY_NOTE[q]}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="ছোঁয়া partition" value={`${r.partitionsTouched.length} / ${parts.size}`} />
          <Readout label="পড়া row" value={`${r.rowsRead.length} / ${totalRows}`} tone={r.rowsRead.length === totalRows ? 'error' : 'ok'} />
          <Readout label="উত্তরের row" value={String(r.rowsReturned.length)} />
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Retention lab: raw points, roll-ups, and storage                       */
/* ------------------------------------------------------------------ */

const gb = (bytes: number) => `${(bytes / 1e9).toLocaleString('en-US', { maximumFractionDigits: 2 })} GB`;

type Interval = '1' | '10' | '60';
type Encoding = '16' | '2';

export function RetentionLab() {
  const [series, setSeries] = useState(1_000);
  const [interval, setIntervalSec] = useState<Interval>('10');
  const [encoding, setEncoding] = useState<Encoding>('16');
  const [rawDays, setRawDays] = useState(15);
  const [minuteDays, setMinuteDays] = useState(30);
  const [hourDays, setHourDays] = useState(730);

  const res = useMemo(
    () => retentionStorage({ series, intervalSec: Number(interval), bytesPerValue: Number(encoding), rawDays, minuteDays, hourDays }),
    [series, interval, encoding, rawDays, minuteDays, hourDays],
  );
  const tiers = [
    { name: `Raw, ${rawDays} দিন`, bytes: res.rawBytes },
    { name: `1 মিনিটের roll-up, ${minuteDays} দিন`, bytes: res.minuteBytes },
    { name: `1 ঘণ্টার roll-up, ${hourDays} দিন`, bytes: res.hourBytes },
  ];
  const max = Math.max(res.keepAllRawBytes, res.totalBytes, 1);
  const ratio = res.keepAllRawBytes / Math.max(res.totalBytes, 1);

  return (
    <SimulationFrame
      title="Time-series: retention আর roll-up-এ জায়গা"
      instruction="কয়টা series, কত ঘন ঘন point আর কোন স্তর কত দিন রাখবে বদলাও। নিচে দেখো সব raw point রেখে দিলে কত লাগত।"
      controls={
        <div className="space-y-3">
          <Slider label="Series (যেমন server × metric)" value={series} min={100} max={20_000} step={100} onChange={setSeries} format={(v) => v.toLocaleString('en-IN')} />
          <Choice label="প্রতি কত সেকেন্ডে একটা point" value={interval} onChange={setIntervalSec} options={[{ value: '1', label: '1 s' }, { value: '10', label: '10 s' }, { value: '60', label: '60 s' }]} />
          <Choice label="প্রতি মানে জায়গা" value={encoding} onChange={setEncoding} options={[{ value: '16', label: '16 byte (সাধারণ)' }, { value: '2', label: '2 byte (compressed)' }]} />
          <Slider label="Raw রাখো" value={rawDays} min={1} max={30} unit="দিন" onChange={setRawDays} />
          <Slider label="1 মিনিটের roll-up রাখো" value={minuteDays} min={0} max={180} step={5} unit="দিন" onChange={setMinuteDays} />
          <Slider label="1 ঘণ্টার roll-up রাখো" value={hourDays} min={0} max={1095} step={5} unit="দিন" onChange={setHourDays} />
        </div>
      }
      simplifications={[
        '16 byte = 8 byte সময় + 8 byte মান। 2 byte একটা অনুমান, ভালো time-series compression প্রায় এই মাপে পৌঁছায়; আসল সংখ্যা data-র ধরনের ওপর নির্ভর করে।',
        'Roll-up-এর প্রতিটা point-এ চারটা মান থাকে: avg, min, max, count। Index আর metadata-র জায়গা ধরা হয়নি।',
      ]}
    >
      <div className="space-y-3">
        <ul className="space-y-2" aria-label="প্রতিটা স্তরে জায়গা">
          {tiers.map((t) => (
            <li key={t.name} className="text-sm">
              <div className="flex justify-between gap-2">
                <span>{t.name}</span>
                <span className="font-mono">{gb(t.bytes)}</span>
              </div>
              <div className="h-2 rounded bg-[var(--surface-2)]" aria-hidden="true">
                <div className="h-2 rounded" style={{ width: `${Math.max(0.5, (t.bytes / max) * 100)}%`, background: 'var(--accent)' }} />
              </div>
            </li>
          ))}
          <li className="text-sm">
            <div className="flex justify-between gap-2">
              <span>তুলনা: সব raw point {Math.max(rawDays, minuteDays, hourDays)} দিন</span>
              <span className="font-mono">{gb(res.keepAllRawBytes)}</span>
            </div>
            <div className="h-2 rounded bg-[var(--surface-2)]" aria-hidden="true">
              <div className="h-2 rounded" style={{ width: `${Math.max(0.5, (res.keepAllRawBytes / max) * 100)}%`, background: 'var(--error)' }} />
            </div>
          </li>
        </ul>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="প্রতিদিন raw point" value={res.rawPointsPerDay.toLocaleString('en-IN')} />
          <Readout label="তিন স্তর মিলে" value={gb(res.totalBytes)} />
          <Readout label="সাশ্রয়" value={`${ratio.toFixed(1)} গুণ কম`} tone={ratio >= 2 ? 'ok' : 'neutral'} />
        </div>
        <p className="text-sm" aria-live="polite">
          {res.minuteBytes > res.rawBytes
            ? 'খেয়াল করো: মিনিটের roll-up raw-এর চেয়েও বেশি জায়গা নিচ্ছে, কারণ প্রতিটা roll-up point-এ চারটা মান আর অনেক দিন রাখা। Roll-up তখনই লাভের যখন raw-এর চেয়ে অনেক কম ঘন।'
            : 'পুরোনো data-র জন্য সাধারণত ঘণ্টার গড় আর সর্বোচ্চ মানই যথেষ্ট; প্রতি 10 সেকেন্ডের খুঁটিনাটি শুধু সাম্প্রতিক সমস্যা খুঁজতে লাগে।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
