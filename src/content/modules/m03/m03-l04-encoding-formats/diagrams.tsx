import { useState } from 'react';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import {
  ENCODERS,
  base64Size,
  breakdown,
  byteCount,
  jsNumberRoundTrip,
  resolveAvro,
  toHex,
  type AvroField,
  type FormatId,
  type PartKind,
  type ProductRecord,
} from './encoding-model';

/* ------------------------------------------------------------------ */
/* Lab: one product, four encodings                                     */
/* ------------------------------------------------------------------ */

const KIND_STYLE: Record<PartKind, { label: string; color: string; soft: string }> = {
  name: { label: 'Field-এর নাম বা number', color: 'var(--warn)', soft: 'var(--warn-soft)' },
  length: { label: 'দৈর্ঘ্য', color: 'var(--c-queue)', soft: 'var(--c-queue-soft)' },
  value: { label: 'আসল মান', color: 'var(--c-server)', soft: 'var(--c-server-soft)' },
  structure: { label: 'কাঠামো (বন্ধনী, ধরন, তালিকার শেষ)', color: 'var(--c-external)', soft: 'var(--c-external-soft)' },
};

const FORMATS: { value: FormatId; label: string }[] = [
  { value: 'json', label: 'JSON' },
  { value: 'msgpack', label: 'MessagePack' },
  { value: 'protobuf', label: 'Protobuf' },
  { value: 'avro', label: 'Avro' },
];

const NAMES = [
  { value: 'Pen', label: 'Pen' },
  { value: 'Running shoe', label: 'Running shoe' },
  { value: 'Wireless noise cancelling headphones', label: 'লম্বা নাম (36 অক্ষর)' },
];

const PRICES = [
  { value: '0', label: '0' },
  { value: '99', label: '99' },
  { value: '2499', label: '2,499' },
  { value: '150000', label: '1,50,000' },
];

const TAG_POOL = ['sports', 'sale', 'new', 'men'];

export function EncodingLab() {
  const [name, setName] = useState('Running shoe');
  const [price, setPrice] = useState('2499');
  const [tagCount, setTagCount] = useState(2);
  const [shown, setShown] = useState<FormatId>('protobuf');

  const record: ProductRecord = { id: 42, name, price: Number(price), tags: TAG_POOL.slice(0, tagCount) };
  const all = FORMATS.map((f) => ({ ...f, segs: ENCODERS[f.value](record) }));
  const max = Math.max(...all.map((f) => byteCount(f.segs)));
  const current = all.find((f) => f.value === shown)!;
  const parts = breakdown(current.segs);

  return (
    <SimulationFrame
      title="Encoding lab: একই product, চারটা format"
      instruction="শুরুতে Protobuf-এর byte দেখো: কোনটা field number, কোনটা মান? তারপর JSON আর MessagePack বেছে দেখো field-এর নাম কত byte নেয়। নাম লম্বা করো, tag বাড়াও, দাম 0 করো: কোন format কীভাবে বদলায়?"
      controls={
        <>
          <Choice label="নাম" value={name} onChange={setName} options={NAMES} />
          <Choice label="দাম" value={price} onChange={setPrice} options={PRICES} />
          <Slider label="Tag-এর সংখ্যা" value={tagCount} min={0} max={4} onChange={setTagCount} />
          <Choice label="Byte দেখাও" value={shown} onChange={setShown} options={FORMATS} />
        </>
      }
      simplifications={[
        'Lab-এর encoder শুধু এই একটা record-এর আকারের জন্য লেখা; byte-গুলো আসল library (protobufjs, avsc, @msgpack/msgpack)-র সাথে মিলিয়ে test করা।',
        'Avro-তে শুধু record-টা, file-এর header বা schema-র পরিচয় নেই। Gzip হিসাবে নেই।',
      ]}
    >
      <div className="space-y-4" aria-live="polite">
        <div className="space-y-2">
          {all.map((f) => {
            const n = byteCount(f.segs);
            return (
              <div key={f.value} className="grid grid-cols-[6.5rem_1fr_4.5rem] items-center gap-2 text-sm">
                <span className="font-semibold">{f.label}</span>
                <div className="h-4 rounded" style={{ background: 'var(--surface-2)' }}>
                  <div className="h-4 rounded" style={{ width: `${(n / max) * 100}%`, background: f.value === shown ? 'var(--accent)' : 'var(--c-server)' }} />
                </div>
                <span className="text-right font-mono">{n} byte</span>
              </div>
            );
          })}
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">{current.label}-এর byte, অংশ অনুযায়ী</p>
          <div className="flex flex-wrap gap-1 font-mono text-xs">
            {current.segs.map((s, i) => (
              <span
                key={i}
                title={s.note}
                className="rounded px-1 py-0.5"
                style={{ background: KIND_STYLE[s.kind].soft, color: KIND_STYLE[s.kind].color, border: `1px solid ${KIND_STYLE[s.kind].color}` }}
              >
                {shown === 'json' ? new TextDecoder().decode(new Uint8Array(s.bytes)) : toHex(s.bytes)}
              </span>
            ))}
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
            {(Object.keys(KIND_STYLE) as PartKind[]).map((k) => (
              <li key={k} className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-sm" style={{ background: KIND_STYLE[k].color }} aria-hidden="true" />
                {KIND_STYLE[k].label}: <span className="font-mono">{parts[k]} byte</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: JSON traps                                                      */
/* ------------------------------------------------------------------ */

const IDS = [
  { value: '9007199254740991', label: '2^53 − 1' },
  { value: '9007199254740993', label: '2^53 + 1' },
  { value: '1234567890123456789', label: '19 অঙ্কের id' },
];

export function JsonTrapsLab() {
  const [id, setId] = useState('9007199254740993');
  const [photoKb, setPhotoKb] = useState(300);
  const r = jsNumberRoundTrip(BigInt(id));
  const raw = photoKb * 1000;
  const b64 = base64Size(raw);

  return (
    <SimulationFrame
      title="JSON-এর দুই ফাঁদ: বড় সংখ্যা আর binary"
      instruction="একটা 64-bit order id বেছে দেখো JavaScript-এর JSON.parse কী ফেরত দেয়। তারপর product-এর ছবি JSON-এ Base64 করে পাঠালে কত বড় হয় দেখো।"
      controls={
        <>
          <Choice label="Server-এর পাঠানো orderId" value={id} onChange={setId} options={IDS} />
          <Slider label="ছবির আকার" value={photoKb} min={0} max={2000} step={50} unit="KB" onChange={setPhotoKb} />
        </>
      }
      simplifications={['Base64-এর হিসাবে line break নেই, আর JSON-এর quote ও field-এর নাম ধরা হয়নি।']}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-live="polite">
        <Readout label="Server পাঠাল" value={id} />
        <Readout label="JavaScript পেল" value={r.parsed} tone={r.exact ? 'ok' : 'error'} />
        <Readout label="পার্থক্য" value={r.exact ? '0' : r.diff.toString()} tone={r.exact ? 'ok' : 'error'} />
        <Readout label="ছবি: raw → Base64" value={`${raw.toLocaleString('en-US')} → ${b64.toLocaleString('en-US')}`} unit="byte" tone={raw > 0 ? 'warn' : 'neutral'} />
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: Avro writer's and reader's schema                               */
/* ------------------------------------------------------------------ */

type Version = 'v1' | 'v2' | 'v3' | 'v4';

const SCHEMAS: Record<Version, { label: string; fields: AvroField[] }> = {
  v1: { label: 'v1: id, name, price', fields: [{ name: 'id' }, { name: 'name' }, { name: 'price' }] },
  v2: { label: 'v2: + currency (default BDT)', fields: [{ name: 'id' }, { name: 'name' }, { name: 'price' }, { name: 'currency', defaultValue: 'BDT' }] },
  v3: { label: 'v3: price বাদ', fields: [{ name: 'id' }, { name: 'name' }, { name: 'currency', defaultValue: 'BDT' }] },
  v4: { label: 'v4: + currency (default নেই)', fields: [{ name: 'id' }, { name: 'name' }, { name: 'price' }, { name: 'currency' }] },
};

const VERSION_OPTIONS = (Object.keys(SCHEMAS) as Version[]).map((v) => ({ value: v, label: SCHEMAS[v].label }));

const RECORD = { id: '42', name: 'Running shoe', price: '2499', currency: 'USD' };

const NOTE_TEXT = {
  copied: { text: 'Byte থেকে পড়া', tone: 'ok' as const },
  default: { text: 'Writer-এ নেই, reader-এর default বসল', tone: 'warn' as const },
  ignored: { text: 'Reader চায় না, বাদ', tone: 'neutral' as const },
  error: { text: 'Writer-এ নেই, default-ও নেই: পড়া যায় না', tone: 'error' as const },
};

export function AvroResolveLab() {
  const [writer, setWriter] = useState<Version>('v1');
  const [reader, setReader] = useState<Version>('v2');
  const r = resolveAvro(SCHEMAS[writer].fields, SCHEMAS[reader].fields, RECORD);

  return (
    <SimulationFrame
      title="Avro: লেখার schema আর পড়ার schema"
      instruction="পুরোনো order service (v1) লিখল, নতুন code (v2) পড়ল: currency কোথা থেকে এল? উল্টোটা করো। তারপর v3 আর v4 দিয়ে খোঁজো কোন জোড়া ভাঙে, আর কেন।"
      controls={
        <>
          <Choice label="যে লিখেছে (writer's schema)" value={writer} onChange={setWriter} options={VERSION_OPTIONS} />
          <Choice label="যে পড়ছে (reader's schema)" value={reader} onChange={setReader} options={VERSION_OPTIONS} />
        </>
      }
      simplifications={['শুধু field যোগ আর বাদ। Type বদলানো, alias আর union এখানে নেই।']}
    >
      <div className="space-y-3" aria-live="polite">
        <Readout label="ফল" value={r.ok ? 'পড়া গেল' : 'পড়া গেল না'} tone={r.ok ? 'ok' : 'error'} />
        <ul className="space-y-1 text-sm">
          {r.notes.map((n) => {
            const t = NOTE_TEXT[n.kind];
            const color = t.tone === 'ok' ? 'var(--ok)' : t.tone === 'warn' ? 'var(--warn)' : t.tone === 'error' ? 'var(--error)' : 'var(--muted)';
            return (
              <li key={`${n.field}-${n.kind}`} className="flex flex-wrap items-baseline gap-x-2 rounded-md px-2 py-1" style={{ background: 'var(--surface-2)' }}>
                <span className="font-mono font-semibold">{n.field}</span>
                {'value' in n && <span className="font-mono">= {n.value}</span>}
                <span style={{ color }} className="font-semibold">{t.text}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </SimulationFrame>
  );
}
