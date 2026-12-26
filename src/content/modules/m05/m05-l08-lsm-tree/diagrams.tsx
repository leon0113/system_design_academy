import { useMemo, useState } from 'react';
import { Choice, Readout, SimButton, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { bestK, compact, crash, createLsm, falsePositiveRate, flush, lookup, put, recover, type Lsm, type Step } from './lsm-model';

/* ------------------------------------------------------------------ */
/* LSM lab: WAL, memtable, SSTables with sparse index and Bloom filter    */
/* ------------------------------------------------------------------ */

const KEYS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'] as const;
type Key = (typeof KEYS)[number];
type LookupKey = Key | 'p0';

function initial(): { lsm: Lsm; counter: number } {
  let lsm = createLsm(4);
  let counter = 0;
  for (const k of ['p5', 'p2', 'p8', 'p1', 'p5', 'p3', 'p9', 'p6', 'p4']) {
    counter += 1;
    lsm = put(lsm, k, counter);
  }
  return { lsm, counter };
}

function stepText(s: Step): string {
  if (s.where === 'memtable') return s.hit ? 'Memtable-এ পাওয়া গেছে (memory, disk লাগেনি)' : 'Memtable-এ নেই';
  if (s.bloom === 'no') return `SSTable ${s.id}: Bloom filter বলল "নিশ্চিত নেই", disk না পড়েই বাদ`;
  return s.hit
    ? `SSTable ${s.id}: Bloom "হয়তো আছে", sparse index দিয়ে ${s.scanned}টা record পড়ে পাওয়া গেছে`
    : `SSTable ${s.id}: Bloom "হয়তো আছে", কিন্তু ${s.scanned}টা record পড়ে দেখা গেল নেই (false positive)`;
}

export function LsmLab() {
  const [{ lsm, counter }, setState] = useState(initial);
  const [writeKey, setWriteKey] = useState<Key>('p7');
  const [findKey, setFindKey] = useState<LookupKey>('p5');
  const [message, setMessage] = useState('শুরুতে 9টা লেখা হয়েছে। Memtable 4টা key-তে ভরে গেলে সেটা সাজানো SSTable হয়ে disk-এ যায়, তাই এখন দুটো SSTable আর memtable-এ একটা key।');
  const r = useMemo(() => lookup(lsm, findKey), [lsm, findKey]);

  const write = (value: number | null) => {
    const next = put(lsm, writeKey, value);
    const flushed = next.tables.length > lsm.tables.length;
    setState({ lsm: next, counter: value === null ? counter : counter + 1 });
    setMessage(
      lsm.crashed
        ? 'Crash অবস্থায় লেখা যায় না; আগে Recover চাপো।'
        : `${writeKey} = ${value === null ? 'TOMBSTONE' : value}: আগে WAL-এর শেষে, তারপর memtable-এ, সাজানো জায়গায়।${flushed ? ' Memtable ভরে গেছে, তাই সেটা একটা নতুন SSTable হয়ে disk-এ গেল আর WAL খালি হলো।' : ''}`,
    );
  };
  const doFlush = () => {
    setState({ lsm: flush(lsm), counter });
    setMessage(lsm.memtable.size ? 'Memtable হাতে flush করা হলো: সাজানো অবস্থায় একটানা disk-এ লেখা, WAL খালি।' : 'Memtable খালি, flush করার কিছু নেই।');
  };
  const doCompact = () => {
    const before = lsm.tables.reduce((n, t) => n + t.records.length, 0);
    const next = compact(lsm);
    setState({ lsm: next, counter });
    setMessage(
      next === lsm
        ? 'একটার বেশি SSTable নেই, মেলানোর কিছু নেই।'
        : `সব SSTable পাশাপাশি পড়ে merge sort-এর মতো মেলানো হলো: প্রতিটা key-র সবচেয়ে নতুন মান, tombstone বাদ। Record ${before} থেকে ${next.tables[0]?.records.length ?? 0}।`,
    );
  };
  const doCrash = () => {
    setState({ lsm: crash(lsm), counter });
    setMessage('Crash: memory-র memtable হারিয়ে গেল। SSTable আর WAL disk-এ, তারা ঠিক আছে।');
  };
  const doRecover = () => {
    setState({ lsm: recover(lsm), counter });
    setMessage(`WAL-এর ${lsm.wal.length}টা লেখা আবার চালিয়ে memtable ফিরিয়ে আনা হলো। কিছুই হারায়নি।`);
  };
  const reset = () => {
    setState(initial());
    setMessage('আবার শুরু থেকে।');
  };

  return (
    <SimulationFrame
      title="LSM tree: লেখা, flush, খোঁজা আর compaction"
      instruction="একটা key বেছে লেখো বা মুছে দাও। Memtable ভরলে কী হয় দেখো। নিচে একটা key খুঁজে দেখো কোন জায়গা দেখা হলো, Bloom filter কোন SSTable বাদ দিল। Crash, Recover আর Compact-ও চেষ্টা করো।"
      controls={
        <div className="space-y-3">
          <Choice label="কোন key লিখবে" value={writeKey} onChange={setWriteKey} options={KEYS.map((k) => ({ value: k, label: k }))} />
          <div className="flex flex-wrap gap-2">
            <SimButton variant="primary" onClick={() => write(counter + 1)}>
              লেখো ({writeKey} = {counter + 1})
            </SimButton>
            <SimButton onClick={() => write(null)}>মুছে দাও</SimButton>
          </div>
          <div className="flex flex-wrap gap-2">
            <SimButton onClick={doFlush}>Flush</SimButton>
            <SimButton onClick={doCompact}>Compact</SimButton>
            <SimButton onClick={doCrash}>Crash</SimButton>
            <SimButton onClick={doRecover}>Recover</SimButton>
            <SimButton onClick={reset}>Reset</SimButton>
          </div>
          <Choice
            label="কোন key খুঁজবে (p0 কখনো লেখা হয়নি)"
            value={findKey}
            onChange={setFindKey}
            options={[...KEYS, 'p0' as const].map((k) => ({ value: k, label: k }))}
          />
        </div>
      }
      simplifications={[
        'Memtable এখানে 4টা key-তে ভরে; আসলে কয়েক MB। প্রতিটা SSTable-এ এখানে কয়েকটা record, আসলে লাখো।',
        'Sparse index এখানে প্রতি 2টা record-এ একটা key; আসলে প্রতি কয়েক KB-র block-এ একটা।',
        'Bloom filter এখানে মাত্র 32 bit আর 2টা hash, যাতে bit-গুলো দেখা যায়; তাই false positive প্রায়ই চোখে পড়ে। আসলে প্রতি key-তে প্রায় 10 bit।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm" aria-live="polite">
          {message}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <section aria-label="Memory" className="rounded-md border-2 border-[var(--accent)] p-2">
            <h4 className="text-sm font-semibold">Memtable <span className="font-normal text-muted">(memory, key ধরে সাজানো)</span></h4>
            {lsm.crashed ? (
              <p className="mt-1 text-sm" style={{ color: 'var(--error)' }}>
                হারিয়ে গেছে (crash)
              </p>
            ) : (
              <ul className="mt-1 flex flex-wrap gap-1 font-mono text-xs">
                {[...lsm.memtable.entries()].map(([k, v]) => (
                  <li key={k} className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5">
                    {k}={v === null ? '✝' : v}
                  </li>
                ))}
                {lsm.memtable.size === 0 && <li className="text-muted">খালি</li>}
              </ul>
            )}
          </section>
          <section aria-label="Write-ahead log" className="rounded-md border-2 border-[var(--border)] p-2">
            <h4 className="text-sm font-semibold">WAL <span className="font-normal text-muted">(disk, আসার ক্রমে, সাজানো না)</span></h4>
            <ol className="mt-1 flex flex-wrap gap-1 font-mono text-xs">
              {lsm.wal.map(([k, v], i) => (
                <li key={i} className="rounded bg-[var(--surface-2)] px-1.5 py-0.5">
                  {k}={v === null ? '✝' : v}
                </li>
              ))}
              {lsm.wal.length === 0 && <li className="text-muted">খালি (শেষ flush-এর পরে কিছু লেখা হয়নি)</li>}
            </ol>
          </section>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {lsm.tables.map((t) => {
            const step = r.steps.find((s) => s.where === 'sstable' && s.id === t.id);
            const border = !step ? 'var(--border)' : step.where === 'sstable' && step.bloom === 'no' ? 'var(--ok)' : step.where === 'sstable' && step.hit ? 'var(--accent)' : 'var(--warn)';
            return (
              <section key={t.id} aria-label={`SSTable ${t.id}`} className="rounded-md border-2 p-2" style={{ borderColor: border }}>
                <h4 className="text-sm font-semibold">
                  SSTable {t.id} <span className="font-normal text-muted">(disk, আর বদলাবে না)</span>
                </h4>
                <ol className="mt-1 flex flex-wrap gap-1 font-mono text-xs">
                  {t.records.map(([k, v]) => (
                    <li key={k} className="rounded px-1.5 py-0.5" style={{ background: k === findKey && step?.where === 'sstable' && step.hit ? 'var(--ok-soft)' : 'var(--surface-2)' }}>
                      {k}={v === null ? '✝' : v}
                    </li>
                  ))}
                </ol>
                <p className="mt-1 text-xs text-muted">Sparse index: {t.sparse.map(([k]) => k).join(', ')}</p>
                <div className="mt-1 flex flex-wrap gap-0.5" aria-label={`Bloom filter, ${t.bloom.bits.filter(Boolean).length}টা bit চালু`}>
                  {t.bloom.bits.map((b, i) => (
                    <span key={i} className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: b ? 'var(--c-database)' : 'var(--surface-2)', border: '1px solid var(--border)' }} />
                  ))}
                </div>
              </section>
            );
          })}
          {lsm.tables.length === 0 && <p className="text-sm text-muted">এখনো কোনো SSTable নেই।</p>}
        </div>
        <div className="rounded-md bg-[var(--surface-2)] p-2 text-sm">
          <p className="font-semibold">
            get({findKey}) →{' '}
            {r.value === undefined ? 'পাওয়া যায়নি' : r.value === null ? 'tombstone: মুছে ফেলা হয়েছে' : r.value}
          </p>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5">
            {r.steps.map((s, i) => (
              <li key={i}>{stepText(s)}</li>
            ))}
          </ol>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="এই খোঁজায় disk read" value={String(r.diskReads)} />
          <Readout label="SSTable" value={String(lsm.tables.length)} />
          <Readout label="WAL-এ লেখা" value={String(lsm.wal.length)} />
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Bloom lab: bits per key, hash count, wasted reads, memory              */
/* ------------------------------------------------------------------ */

const TOTALS = { '1000000': 1_000_000, '10000000': 10_000_000, '100000000': 100_000_000 } as const;
type Total = keyof typeof TOTALS;

export function BloomLab() {
  const [bitsPerKey, setBitsPerKey] = useState(10);
  const [k, setK] = useState(7);
  const [tables, setTables] = useState(10);
  const [total, setTotal] = useState<Total>('10000000');
  const n = TOTALS[total];
  const fp = falsePositiveRate(n, n * bitsPerKey, k);
  const wasted = tables * fp;
  const memoryMB = (n * bitsPerKey) / 8 / 1e6;
  const best = bestK(bitsPerKey);

  return (
    <SimulationFrame
      title="Bloom filter: কত bit, কয়টা hash, কত ভুল"
      instruction="প্রতি key-তে কত bit আর কয়টা hash তা বদলাও। দেখো ভুল 'হয়তো'-র হার, না-থাকা key খুঁজতে কত বাড়তি disk read, আর filter-এর memory।"
      controls={
        <div className="space-y-3">
          <Slider label="প্রতি key-তে bit" value={bitsPerKey} min={1} max={20} onChange={setBitsPerKey} />
          <Slider label="Hash function (k)" value={k} min={1} max={14} onChange={setK} />
          <SimButton onClick={() => setK(best)}>সেরা k বসাও ({best})</SimButton>
          <Slider label="SSTable-এর সংখ্যা" value={tables} min={1} max={30} onChange={setTables} />
          <Choice label="মোট key" value={total} onChange={setTotal} options={[{ value: '1000000', label: '10 লাখ' }, { value: '10000000', label: '1 কোটি' }, { value: '100000000', label: '10 কোটি' }]} />
        </div>
      }
      simplifications={[
        'হার আসে formula (1 − e^(−kn/m))^k থেকে; আসল hash আর data-তে মাপা হার এর কাছাকাছি হয় (code sample 3)।',
        'প্রতিটা SSTable-এর নিজের filter, সবগুলো একই bit-প্রতি-key-তে ধরা হয়েছে।',
      ]}
    >
      <div className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Readout label='ভুল "হয়তো আছে"-র হার' value={`${(fp * 100).toFixed(fp < 0.001 ? 3 : 2)}%`} tone={fp > 0.05 ? 'error' : fp > 0.01 ? 'warn' : 'ok'} />
          <Readout label="না-থাকা key-তে গড় বাড়তি disk read" value={wasted.toFixed(wasted < 0.1 ? 3 : 2)} />
          <Readout label="Filter ছাড়া একই খোঁজায় disk read" value={String(tables)} />
          <Readout label="সব filter-এর memory" value={`${memoryMB.toLocaleString('en-US', { maximumFractionDigits: 1 })} MB`} />
        </div>
        <p className="text-sm" aria-live="polite">
          {k === best
            ? `${bitsPerKey} bit-এ এটাই সেরা k। প্রতি key-তে bit বাড়ালে ভুল দ্রুত কমে, কিন্তু memory সমান হারে বাড়ে।`
            : k > best
              ? `k বেশি: প্রতিটা key অনেক bit চালু করে, array তাড়াতাড়ি ভরে যায়, ভুল বাড়ে। ${bitsPerKey} bit-এ সেরা k = ${best}।`
              : `k কম: একটা-দুটো bit কাকতালীয়ভাবে মিলে যাওয়া প্রায়ই ঘটে, তাই ভুল বেশি। ${bitsPerKey} bit-এ সেরা k = ${best}।`}
        </p>
      </div>
    </SimulationFrame>
  );
}
