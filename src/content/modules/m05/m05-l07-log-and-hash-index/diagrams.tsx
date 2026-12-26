import { useMemo, useState } from 'react';
import { Choice, Readout, SimButton, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { append, compact, crash, createStore, get, logCosts, recover, stats, type Lookup, type Store } from './log-model';

/* ------------------------------------------------------------------ */
/* Log store lab: append, look up, delete, compact, crash, recover        */
/* ------------------------------------------------------------------ */

const KEYS = ['p7', 'p3', 'p9'] as const;
type Key = (typeof KEYS)[number];

function initial(): { store: Store; counts: Record<Key, number> } {
  let store = createStore(4);
  const counts: Record<Key, number> = { p7: 0, p3: 0, p9: 0 };
  for (const k of ['p7', 'p3', 'p7', 'p9', 'p7'] as Key[]) {
    counts[k] += 1;
    store = append(store, k, counts[k]);
  }
  return { store, counts };
}

export function LogStoreLab() {
  const [state, setState] = useState(initial);
  const [lookupKey, setLookupKey] = useState<Key>('p7');
  const [message, setMessage] = useState('শুরুতে পাঁচটা view লেখা হয়েছে। প্রতিটা segment-এ সর্বোচ্চ 4টা record; প্রথমটা ভরে যাওয়ায় সেটা frozen, নতুন লেখা যাচ্ছে segment 2-এ।');
  const [recoveryRead, setRecoveryRead] = useState<number | null>(null);
  const { store, counts } = state;
  const lookup: Lookup = useMemo(() => get(store, lookupKey), [store, lookupKey]);
  const s = stats(store);

  const view = (k: Key) => {
    const next = { ...counts, [k]: counts[k] + 1 };
    setState({ store: append(store, k, next[k]), counts: next });
    setMessage(`${k}-এর নতুন count ${next[k]} active segment-এর শেষে যোগ হলো। পুরোনো record মোছা হয়নি, শুধু hash map এখন নতুন offset দেখায়।`);
  };
  const remove = () => {
    setState({ store: append(store, 'p3', null), counts: { ...counts, p3: 0 } });
    setMessage('p3 মুছতে একটা tombstone যোগ হলো। পুরোনো p3-এর record এখনো disk-এ আছে, কিন্তু খুঁজলে আগে tombstone পাওয়া যায়, তাই উত্তর "নেই"।');
  };
  const doCompact = () => {
    const before = stats(store).records;
    const next = compact(store);
    setState({ store: next, counts });
    setMessage(
      next === store
        ? 'এখনো কোনো frozen segment নেই; active segment-এ লেখা চলছে, তাকে compact করা হয় না।'
        : `Frozen segment-গুলো মিলে একটা নতুন segment: প্রতিটা key-র শুধু শেষ মান, tombstone আর তার আড়ালের পুরোনো মান বাদ। Record ${before} থেকে ${stats(next).records}।`,
    );
  };
  const doCrash = () => {
    setState({ store: crash(store), counts });
    setRecoveryRead(null);
    setMessage('Server বন্ধ হয়ে গেল। Disk-এর segment file ঠিক আছে, কিন্তু memory-র সব hash map হারিয়ে গেছে। এখন কিছু খুঁজলে পাওয়া যাবে না।');
  };
  const doRecover = () => {
    const r = recover(store);
    setState({ store: r.store, counts });
    setRecoveryRead(r.recordsRead);
    setMessage(`Recovery প্রতিটা segment শুরু থেকে শেষ পর্যন্ত পড়ে hash map আবার বানাল: ${r.recordsRead}টা record পড়তে হলো। আসল data-তে এটা কোটি record, তাই অনেক সময়।`);
  };
  const reset = () => {
    setState(initial());
    setRecoveryRead(null);
    setMessage('আবার শুরু থেকে।');
  };

  const found = lookup.found;

  return (
    <SimulationFrame
      title="Append-only log আর hash index"
      instruction="View যোগ করো, p3 মুছে দাও, তারপর Compact চাপো। নিচে একটা key বেছে দেখো কোন hash map-এ খোঁজা হলো আর record কোথায় পাওয়া গেল। Crash আর Recover-ও চেষ্টা করো।"
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {KEYS.map((k) => (
              <SimButton key={k} onClick={() => view(k)}>
                {k} view +1
              </SimButton>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <SimButton onClick={remove}>p3 মুছে দাও</SimButton>
            <SimButton variant="primary" onClick={doCompact}>
              Compact + merge
            </SimButton>
          </div>
          <div className="flex flex-wrap gap-2">
            <SimButton onClick={doCrash}>Crash</SimButton>
            <SimButton onClick={doRecover}>Recover</SimButton>
            <SimButton onClick={reset}>Reset</SimButton>
          </div>
          <Choice label="কোন key খুঁজবে" value={lookupKey} onChange={setLookupKey} options={KEYS.map((k) => ({ value: k, label: k }))} />
        </div>
      }
      simplifications={[
        'প্রতিটা segment-এ এখানে মাত্র 4টা record; আসল engine-এ একটা segment কয়েকশো MB।',
        'Compaction এখানে বোতাম চাপলে হয়; আসলে background thread নিজে চালায়, আর তার মধ্যেও পড়া-লেখা চলতে থাকে।',
        'মান এখানে একটা সংখ্যা (view count); আসলে যেকোনো byte, যেমন JSON।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm" aria-live="polite">
          {message}
        </p>
        <p className="text-xs text-muted">Segment সাজানো পুরোনো থেকে নতুন (বাঁ থেকে ডানে, ছোট screen-এ ওপর থেকে নিচে)। খোঁজা শুরু হয় সবচেয়ে নতুনটা থেকে। Compaction-এর বানানো segment নতুন নম্বর পায়, কিন্তু তার data active segment-এর চেয়ে পুরোনো, তাই সে আগে বসে।</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {store.segments.map((seg) => {
            const checked = lookup.checked.includes(seg.id);
            return (
              <section
                key={seg.id}
                aria-label={`Segment ${seg.id}, ${seg.frozen ? 'frozen' : 'active'}`}
                className="rounded-md border-2 p-2"
                style={{ borderColor: checked ? 'var(--accent)' : 'var(--border)' }}
              >
                <h4 className="text-sm font-semibold">
                  Segment {seg.id} <span className="font-normal text-muted">({seg.frozen ? 'frozen, আর বদলাবে না' : 'active, এখানে লেখা হচ্ছে'})</span>
                </h4>
                <p className="mt-1 text-xs text-muted">Disk-এ file</p>
                <ol className="mt-1 space-y-1">
                  {seg.records.map((r, i) => {
                    const isFound = found?.segment === seg.id && found.offset === i;
                    return (
                      <li
                        key={i}
                        className="flex justify-between gap-2 rounded border px-1.5 py-0.5 font-mono text-xs"
                        style={{
                          borderColor: isFound ? 'var(--ok)' : 'var(--border)',
                          background: isFound ? 'var(--ok-soft)' : r.value === null ? 'var(--error-soft)' : 'var(--surface-2)',
                          borderWidth: isFound ? 2 : 1,
                        }}
                      >
                        <span className="text-muted">offset {i}</span>
                        <span>
                          {r.key} = {r.value === null ? 'TOMBSTONE' : r.value}
                          {isFound ? ' ← পাওয়া গেছে' : ''}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-2 text-xs text-muted">Memory-তে hash map {checked ? '(খোঁজা হয়েছে)' : ''}</p>
                {store.indexReady ? (
                  <ul className="mt-1 flex flex-wrap gap-1 font-mono text-xs">
                    {[...seg.index.entries()].map(([k, off]) => (
                      <li key={k} className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5">
                        {k} → {off}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs" style={{ color: 'var(--error)' }}>
                    হারিয়ে গেছে (crash)
                  </p>
                )}
              </section>
            );
          })}
        </div>
        <p className="rounded-md bg-[var(--surface-2)] p-2 text-sm">
          get({lookupKey}):{' '}
          {store.indexReady
            ? found
              ? lookup.value === null
                ? `segment ${found.segment}-এ tombstone পাওয়া গেছে, তাই উত্তর: নেই। ${lookup.checked.length}টা hash map দেখা হয়েছে।`
                : `উত্তর ${lookup.value}। Segment ${found.segment}-এর offset ${found.offset}-এ; ${lookup.checked.length}টা hash map দেখা হয়েছে, disk থেকে পড়া মাত্র একটা record।`
              : `কোনো hash map-এ নেই, উত্তর: নেই। ${lookup.checked.length}টা hash map দেখা হয়েছে।`
            : 'Hash map নেই, তাই পাওয়া যাচ্ছে না। Recover চাপো।'}
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="Disk-এ মোট record" value={String(s.records)} />
          <Readout label="জীবিত key" value={String(s.liveKeys)} />
          <Readout label="Recovery-তে পড়া record" value={recoveryRead === null ? '—' : String(recoveryRead)} />
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Cost lab: how big the hash map and the log get                         */
/* ------------------------------------------------------------------ */

const KEY_OPTIONS = { '1000000': 1_000_000, '10000000': 10_000_000, '100000000': 100_000_000, '500000000': 500_000_000 } as const;
type KeyOpt = keyof typeof KEY_OPTIONS;
const human = (b: number) => (b >= 1e9 ? `${(b / 1e9).toLocaleString('en-US', { maximumFractionDigits: 1 })} GB` : `${(b / 1e6).toLocaleString('en-US', { maximumFractionDigits: 0 })} MB`);
const secs = (s: number) => (s >= 60 ? `${(s / 60).toLocaleString('en-US', { maximumFractionDigits: 1 })} মিনিট` : `${s.toLocaleString('en-US', { maximumFractionDigits: 1 })} সেকেন্ড`);

export function HashCostLab() {
  const [keys, setKeys] = useState<KeyOpt>('10000000');
  const [keyBytes, setKeyBytes] = useState(20);
  const [updates, setUpdates] = useState(10);
  const [ram, setRam] = useState(16);
  const c = logCosts({ keys: KEY_OPTIONS[keys], keyBytes, updatesPerKey: updates, recordBytes: 100, diskMBps: 1000, ramGB: ram });

  return (
    <SimulationFrame
      title="Hash index কত memory খায়, log কত বড় হয়"
      instruction="Key-এর সংখ্যা, key-এর মাপ আর প্রতি key কতবার বদলায় তা বদলাও। দেখো hash map memory-তে ধরে কি না, আর index ছাড়া খুঁজলে কত সময় লাগত।"
      controls={
        <div className="space-y-3">
          <Choice label="মোট key" value={keys} onChange={setKeys} options={[{ value: '1000000', label: '10 লাখ' }, { value: '10000000', label: '1 কোটি' }, { value: '100000000', label: '10 কোটি' }, { value: '500000000', label: '50 কোটি' }]} />
          <Slider label="Key-এর মাপ" value={keyBytes} min={8} max={100} unit="byte" onChange={setKeyBytes} />
          <Slider label="Compaction-এর আগে প্রতি key কতবার লেখা" value={updates} min={1} max={50} onChange={setUpdates} />
          <Slider label="Server-এর RAM" value={ram} min={4} max={128} step={4} unit="GB" onChange={setRam} />
        </div>
      }
      simplifications={[
        'প্রতিটা record 100 byte; hash map-এ প্রতি key-তে key-এর byte + 8 byte offset + প্রায় 50 byte map-এর নিজের খরচ (অনুমান, language আর গঠনভেদে বদলায়)।',
        'SSD একটানা প্রায় 1 GB প্রতি সেকেন্ডে পড়ে ধরা হয়েছে (M01-এর latency ladder: পরপর 1 MB প্রায় 1 ms)। RAM-এর অর্ধেকের বেশি index-এ গেলে "ধরে না" বলা হয়েছে, কারণ বাকিটা OS আর cache-এর লাগে।',
      ]}
    >
      <div className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Readout label="Hash map-এর memory" value={human(c.indexBytes)} tone={c.fitsInRam ? 'ok' : 'error'} />
          <Readout label="Compaction-এর আগে log" value={human(c.logBytes)} />
          <Readout label="Index ছাড়া একটা খোঁজা (পুরো log পড়া)" value={secs(c.scanSeconds)} tone="neutral" />
          <Readout label="Index দিয়ে একটা খোঁজা" value="1টা disk read" tone="neutral" />
          <Readout label="Compaction-এর পরে log" value={human(c.compactedBytes)} />
          <Readout label="Crash-এর পর recovery (compacted log পুরো পড়া)" value={secs(c.compactedScanSeconds)} tone="neutral" />
        </div>
        <p className="text-sm" aria-live="polite">
          {c.fitsInRam
            ? `সব key-এর hash map ${human(c.indexBytes)}, ${ram} GB RAM-এ ধরে যায়। প্রতিটা খোঁজা একটা disk read, যেখানে index ছাড়া লাগত ${secs(c.scanSeconds)}।`
            : `Hash map ${human(c.indexBytes)}, ${ram} GB RAM-এর অর্ধেকের বেশি। এখানেই hash index-এর সীমা: সব key memory-তে রাখতে হয়, আর disk-এ hash map ভালো চলে না। এর সমাধান পরের lesson-এ।`}
        </p>
      </div>
    </SimulationFrame>
  );
}
