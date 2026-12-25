import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { PRODUCT_FIELDS, buildQuery, compare, nPlusOne, nestedCost, nestedQuery } from './graphql-model';

/* ------------------------------------------------------------------ */
/* Diagram: how one query runs                                          */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'client', type: 'client', label: 'Mobile app', x: 0, y: 120,
    info: {
      what: 'একটা query পাঠায়: কোন product, তার কোন field, সাথে seller-এর নাম আর 3টা review।',
      why: 'কী লাগবে client নিজে জানে, তাই সে-ই বলে। Server-কে প্রতিটা screen-এর জন্য আলাদা endpoint বানাতে হয় না।',
      ifFails: 'শুধু এই client; server-এর কিছু হয় না।',
    },
  },
  {
    id: 'gql', type: 'gateway', label: 'GraphQL server', x: 280, y: 120,
    info: {
      what: 'একটা endpoint (POST /graphql)। Query পড়ে, schema-র সাথে মেলায়, তারপর প্রতিটা field-এর resolver চালায়।',
      why: 'Schema ঠিক করে কী চাওয়া যায়; client তার মধ্যে থেকে বাছে। ভুল field চালানোর আগেই ধরা পড়ে।',
      ifFails: 'সব client-এর সব data বন্ধ, কারণ এটাই একমাত্র দরজা।',
    },
  },
  {
    id: 'db', type: 'database', label: 'Product DB', x: 560, y: 0,
    info: {
      what: 'Product আর review-এর data।',
      why: 'Product.reviews আর Query.product resolver এখান থেকে পড়ে।',
      ifFails: 'যে field এখান থেকে আসে সেগুলো null আর errors-এ কারণ; অন্য field তবু আসতে পারে।',
    },
  },
  {
    id: 'seller', type: 'service', label: 'Seller service', x: 560, y: 240,
    info: {
      what: 'আলাদা একটা service, যে seller-এর তথ্য রাখে।',
      why: 'GraphQL-এর পেছনে একাধিক database বা service থাকতে পারে; client সেটা জানে না, শুধু একটা schema দেখে।',
      ifFails: 'seller field null আর errors-এ কারণ; product-এর বাকি তথ্য ঠিকই আসে (partial response)।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'c-g', from: 'client', to: 'gql' },
  { id: 'g-d', from: 'gql', to: 'db' },
  { id: 'g-s', from: 'gql', to: 'seller' },
];

const steps: DiagramStep[] = [
  {
    text: 'App পাঠাল POST /graphql, body-তে: { product(id: 42) { name price seller { name } reviews(first: 3) { stars } } }',
    activeNodes: ['client', 'gql'],
    activeEdges: ['c-g'],
    states: { gql: 'active' },
  },
  {
    text: 'Parse আর validate: server query-টাকে একটা গাছে ভাঙে আর schema-র সাথে মেলায়। Product-এ seller আছে? reviews-এর first argument Int? ভুল থাকলে এখানেই error, কোনো database ছোঁয়া হয় না।',
    activeNodes: ['gql'],
    states: { gql: 'busy' },
  },
  {
    text: 'সীমা যাচাই: query কত গভীর, কত object বানাবে। সীমার বেশি হলে এখানেই বাতিল। খোলা API-তে এই ধাপ না থাকলে একটা query-ই server বসিয়ে দিতে পারে।',
    activeNodes: ['gql'],
    states: { gql: 'busy' },
  },
  {
    text: 'Execute শুরু: Query.product resolver Product DB থেকে product 42 আনে।',
    activeNodes: ['gql', 'db'],
    activeEdges: ['g-d'],
    states: { db: 'active' },
  },
  {
    text: 'এবার product-এর field-গুলো। name আর price object-এই আছে। seller আর reviews-এর resolver একসাথে চলে: একটা Seller service-এ, একটা Product DB-তে।',
    activeNodes: ['gql', 'db', 'seller'],
    activeEdges: ['g-d', 'g-s'],
    states: { db: 'active', seller: 'active' },
  },
  {
    text: 'সব উত্তর জুড়ে query-র আকারেই একটা JSON: { "data": { "product": { ... } } }। Client যা চেয়েছে ঠিক সেটুকুই, বেশি না। কোনো resolver ব্যর্থ হলে সেই field null আর পাশে "errors"।',
    activeNodes: ['gql', 'client'],
    activeEdges: ['c-g'],
    states: { client: 'active' },
  },
];

export function GraphqlFlowDiagram() {
  return <FlowDiagram title="একটা GraphQL query কীভাবে চলে" nodes={nodes} edges={edges} steps={steps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Lab: pick fields                                                     */
/* ------------------------------------------------------------------ */

export function FieldPickerLab() {
  const [selected, setSelected] = useState<string[]>(['name', 'price']);
  const toggle = (id: string, on: boolean) => setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)));
  const query = buildQuery(selected);
  const c = compare(selected);

  return (
    <SimulationFrame
      title="Field picker: client বলে কী লাগবে"
      instruction="শুরুতে mobile list-এর মতো শুধু name আর price। তারপর seller আর reviews চালু করো: REST-এ request কতগুলো হয়, GraphQL-এ কতগুলো? Byte দুই দিকে কত?"
      controls={
        <>
          {PRODUCT_FIELDS.map((f) => (
            <Toggle key={f.id} label={f.id} checked={selected.includes(f.id)} onChange={(on) => toggle(f.id, on)} />
          ))}
        </>
      }
      simplifications={[
        'Byte-এর সংখ্যা উদাহরণ: পুরো REST product 2,000 byte, seller 1,200, review-এর তালিকা 5,000। gzip হিসাবে নেই।',
        'REST-এ ?fields= বা ?include= থাকলে পার্থক্য কমে; এখানে প্রতিটা resource পুরোটা দেয় ধরা হয়েছে।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <pre className="whitespace-pre-wrap break-all rounded-md p-3 text-sm" style={{ background: 'var(--surface-2)' }}>
          <code>POST /graphql{'\n'}{query}</code>
        </pre>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="GraphQL: request" value={String(c.graphqlRequests)} unit="টা" />
          <Readout label="GraphQL: data" value={c.graphqlBytes.toLocaleString('en-US')} unit="byte" />
          <Readout label="REST: request" value={String(c.restRequests)} unit="টা" />
          <Readout label="REST: data" value={c.restBytes.toLocaleString('en-US')} unit="byte" />
        </div>
        <ul className="list-disc space-y-1 pl-6 font-mono text-xs">
          {c.restPaths.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: the N+1 problem                                                 */
/* ------------------------------------------------------------------ */

export function NPlusOneLab() {
  const [n, setN] = useState(20);
  const [batching, setBatching] = useState(false);
  const [pool, setPool] = useState(5);
  const r = useMemo(() => nPlusOne(n, batching, pool, 20), [n, batching, pool]);

  return (
    <SimulationFrame
      title="N+1 lab: প্রতিটা product-এর seller"
      instruction="Query: { products { name seller { name } } }। Product-এর সংখ্যা বাড়াও, pool ছোট করো, দেখো query আর সময় কীভাবে বাড়ে। তারপর DataLoader চালু করো।"
      controls={
        <>
          <Slider label="Product (তালিকায়)" value={n} min={1} max={100} unit="টা" onChange={setN} />
          <Slider label="Database connection pool" value={pool} min={1} max={20} unit="টা" onChange={setPool} />
          <Toggle label="DataLoader (একসাথে আনা)" checked={batching} onChange={setBatching} />
        </>
      }
      simplifications={[
        'প্রতিটা query 20 ms ধরা; pool-এর সব connection ব্যস্ত থাকলে পরের query অপেক্ষা করে।',
        'অন্য request-এর query হিসাবে নেই; আসলে একই pool সব user ভাগ করে, তাই বাড়তি query সবার অপেক্ষা বাড়ায়।',
      ]}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-live="polite">
        <Readout label="Database query" value={String(r.queries)} unit="টা" tone={r.queries > 20 ? 'warn' : 'neutral'} />
        <Readout label="অপেক্ষার ধাপ" value={String(r.rounds)} />
        <Readout label="সময়" value={String(r.ms)} unit="ms" />
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: nested lists                                                    */
/* ------------------------------------------------------------------ */

const LIMITS = [
  { value: 'none', label: 'কোনো সীমা নেই' },
  { value: 'depth', label: 'গভীরতা সর্বোচ্চ 5' },
  { value: 'cost', label: 'Object সর্বোচ্চ 1,000' },
];

export function NestedCostLab() {
  const [levels, setLevels] = useState(2);
  const [first, setFirst] = useState(10);
  const [limit, setLimit] = useState('none');
  const cost = nestedCost(levels, first);
  const rejected = (limit === 'depth' && cost.depth > 5) || (limit === 'cost' && cost.objects > 1000);

  return (
    <SimulationFrame
      title="Nested query: একটা request, কত কাজ"
      instruction="Order-এর buyer, তার order, তার buyer... স্তর বাড়াও আর প্রতি তালিকায় কতগুলো (first) বাড়াও। তারপর দুই রকম সীমা চালু করে দেখো কোনটা কী আটকায়।"
      controls={
        <>
          <Slider label="Order-এর স্তর" value={levels} min={1} max={5} onChange={setLevels} />
          <Slider label="প্রতি তালিকায় (first)" value={first} min={1} max={50} onChange={setFirst} />
          <Choice label="Server-এর সীমা" value={limit} onChange={setLimit} options={LIMITS} />
        </>
      }
      simplifications={['শুধু order object গোনা হয়েছে; buyer আর field-গুলোর কাজ বাদ। আসল cost হিসাবে প্রতিটা field-এর আলাদা ভার দেওয়া যায়।']}
    >
      <div className="space-y-3" aria-live="polite">
        <pre className="whitespace-pre-wrap break-all rounded-md p-3 text-xs" style={{ background: 'var(--surface-2)' }}>
          <code>{nestedQuery(levels, first)}</code>
        </pre>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Readout label="গভীরতা" value={String(cost.depth)} />
          <Readout label="Order object" value={cost.objects.toLocaleString('en-US')} tone={cost.objects > 1000 ? 'warn' : 'neutral'} />
          <Readout label="ফল" value={rejected ? 'চালানোর আগেই বাতিল' : 'চলবে'} tone={rejected ? 'ok' : cost.objects > 1000 ? 'error' : 'neutral'} />
        </div>
      </div>
    </SimulationFrame>
  );
}
