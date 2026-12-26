import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { ITEM_BYTES, ITEMS_PER_ORDER, RELATIONS, REVIEW_BYTES, evaluateDesign, DEFAULT_DESIGN, type Design, type Placement, type RelationId, type Scale, type Verdict } from './schema-model';

/* ------------------------------------------------------------------ */
/* Diagram: the shop's data gets more connected with every feature        */
/* ------------------------------------------------------------------ */

const table = (id: string, label: string, x: number, y: number, what: string, why: string, ifFails: string): DiagramNode => ({
  id, type: 'database', label, x, y, info: { what, why, ifFails },
});

const nodes: DiagramNode[] = [
  table('districts', 'districts', 0, 0, '64টা জেলার তালিকা: id, ইংরেজি আর বাংলা নাম, বিভাগ, delivery charge।', 'Customer শুধু district_id রাখে, যাতে বানান এক থাকে আর charge এক জায়গায় বদলানো যায়।', 'না থাকলে প্রতিটা customer-এর ঘরে জেলার নাম লেখা হিসেবে, নানা বানানে।'),
  table('customers', 'customers', 0, 170, 'প্রতিটা customer একবার: নাম, phone, district_id।', 'Order, review আর wishlist সবাই customer-এর id দিয়ে এখানে দেখায়।', 'না থাকলে প্রতিটা order-এ customer-এর পুরো তথ্য copy।'),
  table('orders', 'orders', 260, 170, 'প্রতিটা order একবার: customer_id, তারিখ, অবস্থা।', 'Customer-এর অধীনে অনেক order: one-to-many।', 'Order ছাড়া item-এর কোনো মানে নেই।'),
  table('items', 'order_items', 520, 170, 'একটা order-এর প্রতিটা item: order_id, product_id, qty, কেনার সময়ের দাম।', 'Order-এর ভেতরের অংশ, তাই order-এর সাথেই পড়া হয়।', 'না থাকলে order-এ কী কেনা হয়েছিল জানা যায় না।'),
  table('products', 'products', 780, 170, 'প্রতিটা product একবার: নাম, দাম, seller_id, attributes।', 'অনেক item, review আর wishlist একই product দেখায়: many-to-one।', 'না থাকলে product-এর নাম আর দাম হাজার জায়গায় copy।'),
  table('sellers', 'sellers', 1040, 170, 'প্রতিটা seller একবার: দোকানের নাম, ছবি, rating।', 'একজন seller-এর অনেক product: সব product seller_id দিয়ে এখানে দেখায়।', 'না থাকলে নাম বদলে হাজার product বদলাতে হয়।'),
  table('reviews', 'reviews', 780, 0, 'প্রতিটা review নিজের row-এ: product_id, customer_id, rating, লেখা।', 'একটা product-এর review সীমাহীন বাড়ে, তাই product-এর ভেতরে না রেখে আলাদা।', 'Product-এর ভেতরে রাখলে জনপ্রিয় product-এর document বিশাল।'),
  table('wishlist', 'wishlist', 390, 340, 'প্রতিটা (customer_id, product_id) জোড়া একটা row: junction table।', 'একজন customer অনেক product চায়, একটা product অনেকে চায়: many-to-many।', 'না থাকলে দুই দিকের প্রশ্নের একটা অন্তত ধীর বা অসম্ভব।'),
];

const edges: DiagramEdge[] = [
  { id: 'd-c', from: 'districts', to: 'customers', label: '1 : N', fromSide: 'bottom', toSide: 'top' },
  { id: 'c-o', from: 'customers', to: 'orders', label: '1 : N' },
  { id: 'o-i', from: 'orders', to: 'items', label: '1 : N' },
  { id: 'i-p', from: 'items', to: 'products', label: 'N : 1' },
  { id: 's-p', from: 'sellers', to: 'products', label: '1 : N', fromSide: 'left', toSide: 'right' },
  { id: 'p-r', from: 'products', to: 'reviews', label: '1 : N', fromSide: 'top', toSide: 'bottom' },
  { id: 'c-w', from: 'customers', to: 'wishlist', label: '1 : N', fromSide: 'bottom', toSide: 'left' },
  { id: 'w-p', from: 'wishlist', to: 'products', label: 'N : 1', fromSide: 'right', toSide: 'bottom' },
];

const steps: DiagramStep[] = [
  {
    text: 'শুরুর দোকান: customer-এর অনেক order, order-এর অনেক item। এটা একটা গাছ: প্রতিটা জিনিসের একটাই মালিক। Document-এ পুরোটা order-এর ভেতরে রাখা যায়।',
    activeNodes: ['customers', 'orders', 'items'], activeEdges: ['c-o', 'o-i'],
    hiddenNodes: ['districts', 'sellers', 'reviews', 'wishlist', 'products'], hiddenEdges: ['d-c', 'i-p', 's-p', 'p-r', 'c-w', 'w-p'],
  },
  {
    text: 'কিন্তু item একটা product দেখায়, আর একই product হাজার order-এর item-এ। এটা many-to-one: অনেক item, একটা product। Product-এর নাম item-এ copy করবে, নাকি শুধু product_id রাখবে?',
    activeNodes: ['items', 'products'], activeEdges: ['i-p'],
    hiddenNodes: ['districts', 'sellers', 'reviews', 'wishlist'], hiddenEdges: ['d-c', 's-p', 'p-r', 'c-w', 'w-p'],
  },
  {
    text: 'নতুন feature: seller-দের নিজের দোকান। প্রতিটা product একজন seller-এর, একজন seller-এর অনেক product: আরেকটা many-to-one। Seller নাম বদলালে এক জায়গায় বদলানো চাই।',
    activeNodes: ['sellers', 'products'], activeEdges: ['s-p'],
    hiddenNodes: ['districts', 'reviews', 'wishlist'], hiddenEdges: ['d-c', 'p-r', 'c-w', 'w-p'],
  },
  {
    text: 'Delivery charge জেলা ভেদে। জেলা লেখা হিসেবে রাখলে "Dhaka", "dhaka", "ঢাকা" আলাদা। তাই 64টা জেলার একটা তালিকা, customer রাখে শুধু district_id।',
    activeNodes: ['districts', 'customers'], activeEdges: ['d-c'],
    hiddenNodes: ['reviews', 'wishlist'], hiddenEdges: ['p-r', 'c-w', 'w-p'],
  },
  {
    text: 'Review: একটা product-এর অনেক review (one-to-many), কিন্তু সংখ্যা সীমাহীন, আর প্রতিটা review একজন customer-এরও। তাই review আলাদা table-এ, product_id সহ; লেখকের customer_id-ও থাকে (diagram-এ সেই রেখা দেখানো হয়নি)।',
    activeNodes: ['products', 'reviews'], activeEdges: ['p-r'],
    hiddenNodes: ['wishlist'], hiddenEdges: ['c-w', 'w-p'],
  },
  {
    text: 'Wishlist: একজন customer অনেক product চায়, একটা product অনেকে চায়। এটা many-to-many। মাঝে একটা junction table, যার প্রতিটা row একটা জোড়া।',
    activeNodes: ['customers', 'wishlist', 'products'], activeEdges: ['c-w', 'w-p'],
  },
  {
    text: 'চারটা feature, আর শুরুর গাছটা এখন একটা জাল। শুধু order → item সম্পর্কটা এখনো গাছের মতো; বাকি প্রায় সব কিছু অনেকের সাথে জড়ানো। এজন্যই দোকানের মূল data relational-এ।',
    activeNodes: ['districts', 'customers', 'orders', 'items', 'products', 'sellers', 'reviews', 'wishlist'],
  },
];

export function GrowthDiagram() {
  return <FlowDiagram title="Feature যোগ হতে হতে data কীভাবে জড়িয়ে যায়" nodes={nodes} edges={edges} steps={steps} height={480} />;
}

/* ------------------------------------------------------------------ */
/* Lab: embed or reference, five relationships                           */
/* ------------------------------------------------------------------ */

type Size = 'small' | 'medium' | 'large';
const SIZES: { value: Size; label: string }[] = [
  { value: 'small', label: 'নতুন দোকান' },
  { value: 'medium', label: 'বড় হচ্ছে' },
  { value: 'large', label: 'সারা দেশে জনপ্রিয়' },
];
const SCALES: Record<Size, Scale> = {
  small: { reviewsOnTopProduct: 200, sellerCopies: 50, wishlistersOfTopProduct: 100 },
  medium: { reviewsOnTopProduct: 5000, sellerCopies: 3000, wishlistersOfTopProduct: 8000 },
  large: { reviewsOnTopProduct: 50000, sellerCopies: 30000, wishlistersOfTopProduct: 100000 },
};
const PLACEMENTS: { value: Placement; label: string }[] = [
  { value: 'embed', label: 'ভেতরে রাখো' },
  { value: 'reference', label: 'আলাদা রাখো, id দিয়ে' },
];
const VERDICT: Record<Verdict, { word: string; color: string; soft: string }> = {
  ok: { word: 'ঠিক আছে', color: 'var(--ok)', soft: 'var(--ok-soft)' },
  warn: { word: 'চলে, কিন্তু দাম আছে', color: 'var(--warn)', soft: 'var(--warn-soft)' },
  bad: { word: 'ভাঙবে', color: 'var(--error)', soft: 'var(--error-soft)' },
};
const KIND_BN = { 'one-to-many': 'one-to-many', 'many-to-one': 'many-to-one', 'many-to-many': 'many-to-many' } as const;

export function SchemaDesignerLab() {
  const [design, setDesign] = useState<Design>(DEFAULT_DESIGN);
  const [size, setSize] = useState<Size>('medium');
  const scale = SCALES[size];
  const { outcomes, good } = useMemo(() => evaluateDesign(design, scale), [design, scale]);
  const set = (id: RelationId) => (p: Placement) => setDesign((d) => ({ ...d, [id]: p }));

  return (
    <SimulationFrame
      title="Schema designer: ভেতরে রাখবে, নাকি আলাদা"
      instruction="দোকানটা MongoDB-তে বানাচ্ছ। শুরুতে সব কিছু 'ভেতরে রাখো'। প্রতিটা সম্পর্কের জন্য ঠিক করো ভেতরে রাখবে নাকি আলাদা রেখে id দেবে, আর দোকানের আকার বদলে দেখো কোন সিদ্ধান্ত কখন ভাঙে। পাঁচে পাঁচ পারো কি?"
      controls={<Choice label="দোকানের আকার" value={size} onChange={setSize} options={SIZES} />}
      simplifications={[
        `সবচেয়ে জনপ্রিয় product: ${scale.reviewsOnTopProduct.toLocaleString('en-US')} review, প্রতিটা ${REVIEW_BYTES} byte। একজন seller-এর তথ্য copy থাকবে ${scale.sellerCopies.toLocaleString('en-US')}টা product আর order-এ। সবচেয়ে চাওয়া product আছে ${scale.wishlistersOfTopProduct.toLocaleString('en-US')} জনের wishlist-এ।`,
        `একটা order-এ গড়ে ${ITEMS_PER_ORDER}টা item, প্রতিটা ${ITEM_BYTES} byte। MongoDB-র document সীমা 16 MB; 1 MB-র বেশি হলেই সতর্কতা।`,
      ]}
    >
      <div className="space-y-3">
        <Readout label="ঠিক সিদ্ধান্ত" value={`${good} / ${RELATIONS.length}`} tone={good === RELATIONS.length ? 'ok' : good >= 3 ? 'warn' : 'error'} />
        <ul className="space-y-3" aria-live="polite">
          {RELATIONS.map((r, i) => {
            const o = outcomes[i]!;
            const v = VERDICT[o.verdict];
            return (
              <li key={r.id} className="rounded-lg border border-[var(--border)] p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">{r.label}</p>
                  <span className="font-mono text-xs text-muted">{KIND_BN[r.kind]}</span>
                </div>
                <div className="mt-2">
                  <Choice label="কোথায় রাখবে" value={design[r.id]} onChange={set(r.id)} options={PLACEMENTS} />
                </div>
                <div className="mt-2 rounded-md px-3 py-2 text-sm" style={{ background: v.soft }}>
                  <p className="font-semibold" style={{ color: v.color }}>
                    {v.word} · <span className="font-mono">{o.metric}</span>
                  </p>
                  <p className="mt-1">{o.note}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </SimulationFrame>
  );
}
