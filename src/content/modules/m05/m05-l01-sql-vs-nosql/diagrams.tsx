import { useMemo, useState } from 'react';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { LAYOUTS, LOOKUP_MS, WRITE_MS, compareLayouts, dailyMs, type Layout } from './datamodel-model';

/* ------------------------------------------------------------------ */
/* Explorer: the same shop data as tables and as documents               */
/* ------------------------------------------------------------------ */

type View = 'relational' | 'document';
type Action = 'read' | 'rename';

const VIEWS: { value: View; label: string }[] = [
  { value: 'relational', label: 'Relational (table)' },
  { value: 'document', label: 'Document (JSON)' },
];
const ACTIONS: { value: Action; label: string }[] = [
  { value: 'read', label: 'Order 5001-এর page পড়ো' },
  { value: 'rename', label: 'Dhaka Gadgets নাম বদলাক' },
];

const SELLERS = [
  { id: 1, name: 'Dhaka Gadgets' },
  { id: 2, name: 'Rong Fashion' },
];
const PRODUCTS = [
  { id: 101, name: 'Power Bank', price: 1500, sellerId: 1 },
  { id: 102, name: 'USB-C Cable', price: 350, sellerId: 1 },
  { id: 103, name: 'Cotton Panjabi', price: 2200, sellerId: 2 },
];
const ORDERS = [
  { id: 5001, customer: 'Leon' },
  { id: 5002, customer: 'Mitu' },
];
const ITEMS = [
  { orderId: 5001, productId: 101, qty: 1 },
  { orderId: 5001, productId: 103, qty: 1 },
  { orderId: 5002, productId: 101, qty: 2 },
  { orderId: 5002, productId: 102, qty: 1 },
];

const product = (id: number) => PRODUCTS.find((p) => p.id === id)!;
const seller = (id: number) => SELLERS.find((s) => s.id === id)!;

interface Table {
  name: string;
  columns: string[];
  rows: { cells: (string | number)[]; hl: boolean }[];
}

function relationalTables(action: Action): Table[] {
  const readItems = ITEMS.filter((i) => i.orderId === 5001);
  const readProducts = new Set(readItems.map((i) => i.productId));
  const readSellers = new Set(readItems.map((i) => product(i.productId).sellerId));
  const isRead = action === 'read';
  return [
    { name: 'orders', columns: ['id', 'customer'], rows: ORDERS.map((o) => ({ cells: [o.id, o.customer], hl: isRead && o.id === 5001 })) },
    { name: 'order_items', columns: ['order_id', 'product_id', 'qty'], rows: ITEMS.map((i) => ({ cells: [i.orderId, i.productId, i.qty], hl: isRead && i.orderId === 5001 })) },
    { name: 'products', columns: ['id', 'name', 'price', 'seller_id'], rows: PRODUCTS.map((p) => ({ cells: [p.id, p.name, p.price, p.sellerId], hl: isRead && readProducts.has(p.id) })) },
    { name: 'sellers', columns: ['id', 'name'], rows: SELLERS.map((s) => ({ cells: [s.id, s.name], hl: isRead ? readSellers.has(s.id) : s.id === 1 })) },
  ];
}

interface DocLine {
  text: string;
  hl: boolean;
}
interface Doc {
  collection: string;
  id: number;
  lines: DocLine[];
}

function documents(action: Action): Doc[] {
  const renameHit = (sellerId: number) => action === 'rename' && sellerId === 1;
  const orderDocs: Doc[] = ORDERS.map((o) => {
    const whole = action === 'read' && o.id === 5001;
    const lines: DocLine[] = [
      { text: `{ "_id": ${o.id}, "customer": "${o.customer}",`, hl: whole },
      { text: '  "items": [', hl: whole },
    ];
    for (const i of ITEMS.filter((x) => x.orderId === o.id)) {
      const p = product(i.productId);
      lines.push({ text: `    { "product": "${p.name}", "seller": "${seller(p.sellerId).name}", "qty": ${i.qty} },`, hl: whole || renameHit(p.sellerId) });
    }
    lines.push({ text: '] }', hl: whole });
    return { collection: 'orders', id: o.id, lines };
  });
  const productDocs: Doc[] = PRODUCTS.map((p) => ({
    collection: 'products',
    id: p.id,
    lines: [{ text: `{ "_id": ${p.id}, "name": "${p.name}", "price": ${p.price}, "seller": "${seller(p.sellerId).name}" }`, hl: renameHit(p.sellerId) }],
  }));
  return [...orderDocs, ...productDocs];
}

const HL = 'bg-[var(--c-database-soft)] outline outline-1 outline-[var(--c-database)]';

export function ModelExplorer() {
  const [view, setView] = useState<View>('relational');
  const [action, setAction] = useState<Action>('read');
  const tables = useMemo(() => relationalTables(action), [action]);
  const docs = useMemo(() => documents(action), [action]);

  const touchedRows = tables.reduce((n, t) => n + t.rows.filter((r) => r.hl).length, 0);
  const touchedTables = tables.filter((t) => t.rows.some((r) => r.hl)).length;
  const touchedDocs = docs.filter((d) => d.lines.some((l) => l.hl)).length;
  const touchedLines = docs.reduce((n, d) => n + d.lines.filter((l) => l.hl).length, 0);

  let summary: string;
  if (view === 'relational') {
    summary = action === 'read'
      ? `Page-এর জন্য ${touchedTables}টা table-এর ${touchedRows}টা row লাগে। Database একটা JOIN query-তে সব জোড়ে; row-গুলো disk-এ আলাদা আলাদা জায়গায়।`
      : 'নাম আছে শুধু sellers table-এর একটা row-এ। একটা row বদলালেই সব order আর product-এর page নতুন নাম দেখায়, কারণ বাকিরা শুধু seller_id রাখে।';
  } else {
    summary = action === 'read'
      ? 'Page-এর সব কিছু একটা document-এ, এক জায়গায়। একটা lookup-এই শেষ, জোড়ার কিছু নেই।'
      : `নামের copy আছে ${touchedDocs}টা document-এর ${touchedLines}টা জায়গায়। সবগুলো খুঁজে বদলাতে হবে; মাঝপথে থামলে কিছু page পুরোনো নাম দেখাবে।`;
  }

  return (
    <SimulationFrame
      title="একই data: table-এ, আর document-এ"
      instruction="দুটো view আর দুটো কাজ বদলে দেখো। কোনটায় পড়া এক জায়গায়, আর কোনটায় বদলানো এক জায়গায়?"
      controls={
        <div className="space-y-3">
          <Choice label="Model" value={view} onChange={setView} options={VIEWS} />
          <Choice label="কাজ" value={action} onChange={setAction} options={ACTIONS} />
        </div>
      }
      simplifications={['দুটো order, তিনটা product, দুজন seller। রং করা অংশটুকু এই কাজে পড়তে বা বদলাতে হয়।']}
    >
      <div className="space-y-4">
        <p className="text-sm" aria-live="polite">{summary}</p>
        {view === 'relational' ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {tables.map((t) => (
              <div key={t.name} className="overflow-x-auto" data-scroll-x>
                <table className="w-full border-collapse text-sm">
                  <caption className="mb-1 text-left font-mono font-semibold">{t.name}</caption>
                  <thead>
                    <tr>
                      {t.columns.map((c) => (
                        <th key={c} scope="col" className="border-b border-[var(--border)] px-2 py-1 text-left font-mono text-xs whitespace-nowrap">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {t.rows.map((r) => (
                      <tr key={r.cells.join('-')} className={r.hl ? HL : undefined}>
                        {r.cells.map((c, i) => (
                          <td key={i} className="px-2 py-1 font-mono text-xs whitespace-nowrap">{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {(['orders', 'products'] as const).map((col) => (
              <div key={col}>
                <p className="mb-1 font-mono text-sm font-semibold">{col} collection</p>
                <div className="space-y-2">
                  {docs.filter((d) => d.collection === col).map((d) => (
                    <pre key={d.id} className="m-0 rounded border border-[var(--border)] p-2 text-xs leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {d.lines.map((l, i) => (
                        <span key={i} className={`block ${l.hl ? HL : ''}`}>{l.text}</span>
                      ))}
                    </pre>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          {view === 'relational' ? (
            <>
              <Readout label="ছুঁতে হলো" value={action === 'read' ? `${touchedRows} row, ${touchedTables} table` : '1 row'} tone={action === 'read' ? 'neutral' : 'ok'} />
              <Readout label="Query" value={action === 'read' ? '1 (JOIN)' : '1 (UPDATE)'} />
            </>
          ) : (
            <>
              <Readout label="ছুঁতে হলো" value={action === 'read' ? '1 document' : `${touchedDocs} document, ${touchedLines} জায়গা`} tone={action === 'read' ? 'ok' : 'error'} />
              <Readout label="Query" value={action === 'read' ? '1 (find by _id)' : '2 (দুই collection-এ update)'} />
            </>
          )}
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: read and write cost of three layouts                             */
/* ------------------------------------------------------------------ */

const COPY_OPTIONS = [
  { value: '1', label: '1' },
  { value: '100', label: '100' },
  { value: '3000', label: '3,000' },
  { value: '50000', label: '50,000' },
];
const RENAME_OPTIONS = [
  { value: '1', label: 'দিনে 1' },
  { value: '10', label: 'দিনে 10' },
  { value: '100', label: 'দিনে 100' },
];
const VIEWS_PER_DAY = 100_000;

const layoutLabel = (l: Layout) => LAYOUTS.find((x) => x.value === l)!.label;
const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export function LayoutLab() {
  const [items, setItems] = useState(5);
  const [copies, setCopies] = useState('3000');
  const [rtt, setRtt] = useState(0.5);
  const [renames, setRenames] = useState('10');
  const costs = useMemo(() => compareLayouts({ items, copies: Number(copies), rttMs: rtt }), [items, copies, rtt]);
  const daily = costs.map((c) => dailyMs(c, VIEWS_PER_DAY, Number(renames)));
  const best = Math.min(...daily);

  return (
    <SimulationFrame
      title="Layout lab: পড়ার দাম বনাম বদলানোর দাম"
      instruction="প্রথমে defaults দেখো: কোন layout-এ order page সবচেয়ে দ্রুত? তারপর 'নামের copy' 50,000 আর rename দিনে 100 করো। দিনের মোট সময়ে কে জেতে? Round trip 2 ms করলে 'শুধু id রেখে' কতটা পিছিয়ে পড়ে?"
      controls={
        <div className="space-y-3">
          <Slider label="একটা order-এ item" value={items} min={1} max={30} onChange={setItems} />
          <Choice label="Seller-এর নামের copy কয়টা document-এ" value={copies} onChange={setCopies} options={COPY_OPTIONS} />
          <Slider label="App থেকে database round trip" value={rtt} min={0.1} max={3} step={0.1} unit="ms" onChange={setRtt} format={(v) => v.toFixed(1)} />
          <Choice label="Seller-এর নাম বদল" value={renames} onChange={setRenames} options={RENAME_OPTIONS} />
        </div>
      }
      simplifications={[
        `একটা index lookup ${LOOKUP_MS} ms (data RAM-এ আছে ধরে), একটা row বা document লেখা ${WRITE_MS} ms। দিনে ${VIEWS_PER_DAY.toLocaleString('en-US')}টা order page দেখা হয়। সব সংখ্যা অনুমান, benchmark না।`,
        'Relational: একটা JOIN, lookup = 2 + 2 × item। Document, শুধু id: order, তারপর product আর seller আলাদা $in query-তে (3 round trip)।',
      ]}
    >
      <div className="space-y-4" aria-live="polite">
        <ul className="grid gap-2">
          {costs.map((c, i) => (
            <li key={c.layout} className="rounded-lg border border-[var(--border)] p-3 text-sm">
              <p className="font-semibold">{layoutLabel(c.layout)}</p>
              <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                <dt className="text-muted">Page: round trip</dt><dd className="tabular-nums">{c.readRoundTrips}</dd>
                <dt className="text-muted">Page: সময়</dt><dd className="tabular-nums">{fmt(c.readMs)} ms</dd>
                <dt className="text-muted">নাম বদল: লেখা</dt>
                <dd className="tabular-nums">
                  {fmt(c.renameWrites)}
                  {c.partialRisk && <span className="block text-xs text-[var(--warn)]">মাঝপথে থামতে পারে</span>}
                </dd>
                <dt className="text-muted">নাম বদল: সময়</dt><dd className="tabular-nums">{fmt(c.renameMs)} ms</dd>
                <dt className="text-muted">দিনে মোট</dt>
                <dd className="tabular-nums">
                  {fmt(daily[i]! / 1000)} s
                  {daily[i] === best && <span className="block text-xs font-semibold text-[var(--ok)]">সবচেয়ে কম</span>}
                </dd>
              </dl>
            </li>
          ))}
        </ul>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="Embed বনাম JOIN: page কত দ্রুত" value={`${fmt(costs[0]!.readMs / costs[1]!.readMs)}x`} />
          <Readout label="Embed-এ একটা নাম বদল" value={fmt(costs[1]!.renameMs)} unit="ms" tone={costs[1]!.renameMs > 1000 ? 'error' : costs[1]!.renameMs > 50 ? 'warn' : 'ok'} />
          <Readout label="শুধু id: page, JOIN-এর তুলনায়" value={`${fmt(costs[2]!.readMs / costs[0]!.readMs)}x`} />
        </div>
      </div>
    </SimulationFrame>
  );
}
