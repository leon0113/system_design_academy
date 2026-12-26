import { useState } from 'react';
import { Choice, Readout, SimButton, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import {
  catalog,
  docPartition,
  planRead,
  planWrite,
  search,
  termPartition,
  termsOf,
  visibleInIndex,
  type IndexMode,
  type Product,
} from './index-model';

const QUERIES: Record<string, { label: string; terms: string[] }> = {
  red: { label: 'লাল সব product', terms: ['color:red'] },
  shoe: { label: 'সব জুতা', terms: ['category:shoe'] },
  both: { label: 'লাল জুতা (দুই শর্ত)', terms: ['color:red', 'category:shoe'] },
};

const NEW_PRODUCT: Product = { id: 25, category: 'shoe', color: 'red' };
const SEARCHES = 3000; // searches per second, an assumption for the readout
const WRITES = 1000; // product writes per second, an assumption for the readout

type Role = 'read' | 'fetch' | 'write' | 'none';

const ROLE_STYLE: Record<Role, { border: string; tag: string }> = {
  read: { border: 'var(--accent)', tag: 'index পড়া' },
  fetch: { border: 'var(--warn)', tag: 'document আনা' },
  write: { border: 'var(--error)', tag: 'লেখা' },
  none: { border: 'var(--border)', tag: '' },
};

export function IndexLab() {
  const [mode, setMode] = useState<IndexMode>('local');
  const [partitions, setPartitions] = useState(4);
  const [query, setQuery] = useState('red');
  const [stored, setStored] = useState(false);
  const [written, setWritten] = useState(false);
  const [lag, setLag] = useState(400);
  const [readAfter, setReadAfter] = useState(100);

  const products = written ? [...catalog(), NEW_PRODUCT] : catalog();
  const terms = QUERIES[query]?.terms ?? ['color:red'];
  const plan = planRead(mode, products, terms, partitions, stored);
  const writeParts = written ? planWrite(mode, NEW_PRODUCT, partitions) : [];
  const newMatches = search([NEW_PRODUCT], terms).length > 0;
  const visible = visibleInIndex(mode, lag, readAfter);
  const shownResults = written && newMatches && !visible ? plan.results.filter((id) => id !== NEW_PRODUCT.id) : plan.results;

  const partsList = Array.from({ length: partitions }, (_, i) => i);
  const roleOf = (i: number): Role[] => {
    const r: Role[] = [];
    if (plan.indexPartitions.includes(i)) r.push('read');
    if (plan.fetchPartitions.includes(i)) r.push('fetch');
    if (writeParts.includes(i)) r.push('write');
    return r;
  };

  const docsIn = (i: number) => products.filter((p) => docPartition(p.id, partitions) === i);
  const localEntries = (i: number) =>
    terms.map((t) => ({ term: t, ids: docsIn(i).filter((p) => termsOf(p).includes(t)).map((p) => p.id) }));
  const globalEntries = (i: number) =>
    ['category:shoe', 'category:shirt', 'category:bag', 'category:watch', 'color:red', 'color:black', 'color:white', 'color:blue']
      .filter((t) => termPartition(t, partitions) === i)
      .map((t) => ({
        term: t,
        ids: products
          .filter((p) => termsOf(p).includes(t))
          .filter((p) => !(written && p.id === NEW_PRODUCT.id && !visible))
          .map((p) => p.id),
      }));

  const story =
    mode === 'local'
      ? `প্রতিটা partition শুধু নিজের product-এর index রাখে। লাল product যেকোনো partition-এ থাকতে পারে, তাই খোঁজা যায় ${partitions}টা partition-এই (scatter-gather)। লেখা কিন্তু শুধু product-এর নিজের partition-এ, একই জায়গায় index-ও বদলায়।`
      : stored
        ? 'Index term অনুযায়ী ভাগ করা, আর দরকারি field index-এই রাখা। খোঁজা যায় শুধু term-এর partition-এ। দাম: প্রতিটা লেখা কয়েকটা partition ছোঁয়, আর index বদলায় পরে (async)।'
        : `Index term অনুযায়ী ভাগ করা, তাই index পড়া ${plan.indexPartitions.length}টা partition-এ। কিন্তু index শুধু id দেয়; product আনতে আবার ${plan.fetchPartitions.length}টা partition-এ যেতে হলো। ফল বেশি হলে এই দ্বিতীয় ধাপ প্রায় সব partition ছোঁয়।`;

  return (
    <SimulationFrame
      title="Product খোঁজো: local index বনাম global index"
      instruction="24টা product, id-এর hash দিয়ে partition-এ ভাগ করা। Index কোথায় থাকবে বদলাও, একটা খোঁজা বাছো, তারপর একটা নতুন লাল জুতা লিখে দেখো কোন partition-এ কী হয়।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Secondary index কোথায়"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'local', label: 'Local: প্রতিটা partition-এ নিজের' },
              { value: 'global', label: 'Global: term দিয়ে ভাগ' },
            ]}
          />
          <Choice
            label="Partition সংখ্যা"
            value={String(partitions)}
            onChange={(v) => setPartitions(Number(v))}
            options={[2, 4, 8].map((n) => ({ value: String(n), label: `${n}টা` }))}
          />
          <Choice
            label="খোঁজা"
            value={query}
            onChange={setQuery}
            options={Object.entries(QUERIES).map(([value, q]) => ({ value, label: q.label }))}
          />
          {mode === 'global' && (
            <Choice
              label="Global index-এ কী থাকে"
              value={stored ? 'stored' : 'ids'}
              onChange={(v) => setStored(v === 'stored')}
              options={[
                { value: 'ids', label: 'শুধু id' },
                { value: 'stored', label: 'id আর দরকারি field' },
              ]}
            />
          )}
          <div className="flex flex-wrap gap-2">
            <SimButton variant={written ? 'secondary' : 'primary'} onClick={() => setWritten((w) => !w)}>
              {written ? '#25 সরিয়ে আগের অবস্থায় যাও' : 'নতুন লাল জুতা (#25) লেখো'}
            </SimButton>
          </div>
          {mode === 'global' && written && (
            <>
              <Slider label="Global index বদলাতে দেরি" value={lag} min={0} max={2000} step={50} onChange={setLag} format={(n) => `${n} ms`} />
              <Slider label="লেখার কত পরে খুঁজছ" value={readAfter} min={0} max={2000} step={50} onChange={setReadAfter} format={(n) => `${n} ms`} />
            </>
          )}
        </div>
      }
      simplifications={[
        `Search আর লেখার চাপের readout-এ ধরা হয়েছে সেকেন্ডে ${SEARCHES.toLocaleString('en-US')} খোঁজা আর ${WRITES.toLocaleString('en-US')} লেখা, প্রতিটা product-এ 2টা term; এগুলো অনুমান।`,
        'Global index-এর চাপ সমান ধরা হয়েছে; বাস্তবে জনপ্রিয় term (যেমন "লাল") বেশি চাপ পায়।',
        'Replica, network-এর দেরি আর index-এর ভেতরের গঠন (B-tree বা LSM) এখানে দেখানো হয়নি।',
      ]}
    >
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="list" aria-label="Partition-গুলো">
          {partsList.map((i) => {
            const roles = roleOf(i);
            const main: Role = roles.includes('write') ? 'write' : roles[0] ?? 'none';
            const entries = mode === 'local' ? localEntries(i) : globalEntries(i);
            return (
              <div
                key={i}
                role="listitem"
                className="rounded-lg border-2 p-2 text-sm"
                style={{ borderColor: ROLE_STYLE[main].border, background: 'var(--surface)' }}
              >
                <div className="flex flex-wrap items-center gap-1 font-semibold">
                  <span>Partition {i}</span>
                  {roles.map((r) => (
                    <span key={r} className="rounded px-1 text-xs font-normal" style={{ border: `1px solid ${ROLE_STYLE[r].border}` }}>
                      {ROLE_STYLE[r].tag}
                    </span>
                  ))}
                </div>
                <div className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                  Product: {docsIn(i).map((p) => `#${p.id}`).join(', ') || 'নেই'}
                </div>
                <div className="mt-1 space-y-0.5 font-mono text-xs">
                  {entries.length === 0 ? (
                    <div style={{ color: 'var(--muted)' }}>কোনো index entry নেই</div>
                  ) : (
                    entries.map((e) => (
                      <div key={e.term} style={{ fontWeight: terms.includes(e.term) ? 700 : 400 }}>
                        {e.term} → {e.ids.length ? e.ids.join(', ') : '—'}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout
            label="এই খোঁজায় partition request"
            value={String(plan.requests)}
            tone="neutral"
          />
          <Readout label="পাওয়া product" value={shownResults.map((id) => `#${id}`).join(', ') || 'নেই'} tone="ok" />
          <Readout
            label="প্রতি partition-এ খোঁজা/s"
            value={(mode === 'local' ? SEARCHES : SEARCHES / partitions).toLocaleString('en-US')}
            tone={mode === 'local' ? 'warn' : 'ok'}
          />
          <Readout
            label="প্রতি partition-এ লেখা/s"
            value={(mode === 'local' ? WRITES / partitions : (WRITES * 3) / partitions).toLocaleString('en-US')}
            tone={mode === 'local' ? 'ok' : 'warn'}
          />
          {written && (
            <Readout label="#25 লিখতে partition ছুঁতে হলো" value={`${writeParts.length}টা`} tone="neutral" />
          )}
          {written && newMatches && (
            <Readout label="খোঁজায় #25 এল?" value={visible ? 'হ্যাঁ' : 'না, index এখনো পুরোনো'} tone={visible ? 'ok' : 'error'} />
          )}
        </div>
        <p className="text-sm">{story}</p>
      </div>
    </SimulationFrame>
  );
}
