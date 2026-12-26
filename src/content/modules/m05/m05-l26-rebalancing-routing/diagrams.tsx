import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, SimButton, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { FIXED_PARTITIONS, dynamicPartitions, fixedAssignment, hopsTo, rebalance, routePath, type Approach, type Strategy } from './rebalance-model';

/* ------------------------------------------------------------------ */
/* Lab 1: add or remove a node, see how much data moves                */
/* ------------------------------------------------------------------ */

const STRATEGY: Record<Strategy, { label: string; how: string }> = {
  mod: { label: 'hash % N', how: 'Node = hash(key) % node সংখ্যা। কোনো partition নেই, key সরাসরি node-এ।' },
  fixed: { label: `নির্দিষ্ট ${FIXED_PARTITIONS}টা partition`, how: `শুরুতেই ${FIXED_PARTITIONS}টা partition; নতুন node সবচেয়ে ভারী node-দের কাছ থেকে পুরো partition নিয়ে নেয়।` },
  vnode: { label: 'Node-প্রতি token (ring)', how: 'প্রতিটা node ring-এ কয়েকটা এলোমেলো token বসায়; key যায় তার hash-এর পরের প্রথম token-এর node-এ।' },
};

export function RebalanceLab() {
  const [strategy, setStrategy] = useState<Strategy>('mod');
  const [nodes, setNodes] = useState(4);
  const [prev, setPrev] = useState(4);
  const [tokens, setTokens] = useState(16);

  const changed = prev !== nodes;
  const r = rebalance(strategy, changed ? prev : nodes, nodes, tokens);
  const fair = 1 / nodes;
  const maxShare = Math.max(...r.share, fair);
  const partitionCounts =
    strategy === 'fixed' ? (() => { const a = fixedAssignment(nodes); return r.share.map((_, i) => a.filter((x) => x === i).length); })() : null;

  const go = (n: number) => {
    setPrev(nodes);
    setNodes(n);
  };

  const story = !changed
    ? 'একটা node যোগ বা বাদ দিয়ে দেখো কত data সরে।'
    : strategy === 'mod'
      ? `Node সংখ্যা বদলাতেই প্রায় সব key-এর ভাগশেষ বদলেছে: ${(r.moved * 100).toFixed(0)}% data সরছে, অথচ দরকার ছিল ${(r.ideal * 100).toFixed(0)}%।`
      : strategy === 'fixed'
        ? `শুধু পুরো partition সরেছে, আর শুধু নতুন বা বাদ পড়া node-এর সাথে: ${(r.moved * 100).toFixed(0)}% data, প্রায় ন্যূনতম। Key-এর partition বদলায়নি, বদলেছে partition-এর মালিক।`
        : tokens === 1
          ? `সরেছে কম (${(r.moved * 100).toFixed(0)}%), কিন্তু token মাত্র একটা বলে ভাগ খুবই অসমান: সবচেয়ে ভারী node ন্যায্য ভাগের ${r.skew.toFixed(1)} গুণ।`
          : `নতুন node প্রতিটা পুরোনো node-এর কাছ থেকে একটু একটু নিয়েছে: ${(r.moved * 100).toFixed(0)}% সরেছে। Token বেশি হলে ভাগ আরও সমান।`;

  return (
    <SimulationFrame
      title="Node যোগ বা বাদ: কত data সরাতে হয়"
      instruction="12,000টা key, সব সমান আকারের। ভাগের নিয়ম বাছো, তারপর node যোগ বা বাদ দাও। দেখো প্রতিটা node-এ কত data, আর বদলের সময় কত data network দিয়ে সরাতে হলো।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Node-এ ভাগের নিয়ম"
            value={strategy}
            onChange={(s) => {
              setStrategy(s);
              setPrev(nodes);
            }}
            options={(Object.keys(STRATEGY) as Strategy[]).map((s) => ({ value: s, label: STRATEGY[s].label }))}
          />
          {strategy === 'vnode' && (
            <Choice
              label="প্রতি node-এ token"
              value={String(tokens)}
              onChange={(v) => setTokens(Number(v))}
              options={[1, 16, 256].map((t) => ({ value: String(t), label: `${t}টা` }))}
            />
          )}
          <div className="flex flex-wrap gap-2">
            <SimButton variant="primary" onClick={() => nodes < 8 && go(nodes + 1)}>
              Node যোগ করো ({nodes} → {Math.min(8, nodes + 1)})
            </SimButton>
            <SimButton onClick={() => nodes > 2 && go(nodes - 1)}>
              Node বাদ দাও ({nodes} → {Math.max(2, nodes - 1)})
            </SimButton>
          </div>
        </div>
      }
      simplifications={[
        'সব key সমান আকারের আর সমান ব্যস্ত ধরা হয়েছে; বাস্তবে hot key থাকে (গত দুই lesson)।',
        'Node বাদ মানে ইচ্ছা করে সরানো; replica থাকলে নষ্ট node-এর data অন্য copy থেকে আসে।',
        `সংখ্যাগুলো এই ছোট simulation-এর, কোনো database-এর benchmark না। ${FIXED_PARTITIONS}টা partition এখানে ছোট রাখা হয়েছে যাতে ভাগ দেখা যায়।`,
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">{STRATEGY[strategy].how}</p>
        <div className="space-y-1" role="list" aria-label="প্রতি node-এ data-র ভাগ">
          {r.share.map((s, i) => (
            <div key={i} role="listitem" className="flex items-center gap-2 text-sm">
              <span className="w-16 shrink-0">Node {i + 1}</span>
              <div className="relative h-5 flex-1 rounded" style={{ background: 'var(--surface-2)' }}>
                <div className="h-5 rounded" style={{ width: `${(s / maxShare) * 100}%`, background: s > fair * 1.2 ? 'var(--warn)' : 'var(--c-database)' }} />
                <div className="absolute top-0 h-5 border-r-2 border-dashed" style={{ left: `${(fair / maxShare) * 100}%`, borderColor: 'var(--text)' }} />
              </div>
              <span className="w-24 shrink-0 text-right font-mono text-xs tabular-nums">
                {(s * 100).toFixed(1)}%{partitionCounts ? ` · ${partitionCounts[i]}p` : ''}
              </span>
            </div>
          ))}
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            ড্যাশ দাগ = ন্যায্য ভাগ ({(fair * 100).toFixed(1)}%){partitionCounts ? '; p = partition সংখ্যা' : ''}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="শেষ বদলে সরেছে" value={changed ? (r.moved * 100).toFixed(1) : '—'} unit={changed ? '%' : undefined} tone={!changed ? 'neutral' : r.moved > r.ideal * 1.5 ? 'error' : 'ok'} />
          <Readout label="ন্যূনতম যা সরাতেই হতো" value={changed ? (r.ideal * 100).toFixed(1) : '—'} unit={changed ? '%' : undefined} />
          <Readout label="সবচেয়ে ভারী node ÷ ন্যায্য ভাগ" value={r.skew.toFixed(2)} unit="×" tone={r.skew > 1.5 ? 'error' : r.skew > 1.15 ? 'warn' : 'ok'} />
          <Readout label="Node" value={String(nodes)} />
        </div>
        <p className="text-sm">{story}</p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab 2: dynamic partitioning, splitting as data grows                */
/* ------------------------------------------------------------------ */

const NODES = 4;
const MAX_GB = 10;

export function SplitLab() {
  const [data, setData] = useState(5);
  const [pre, setPre] = useState(1);
  const d = dynamicPartitions(data, MAX_GB, pre);
  const busy = Math.min(NODES, d.count);
  const shown = Math.min(d.count, 64);

  return (
    <SimulationFrame
      title="Data বাড়ে, partition ভাঙে: dynamic partitioning"
      instruction={`একটা partition ${MAX_GB} GB ছাড়ালে দুই ভাগ হয়, আর ভাগগুলো ${NODES}টা node-এ ছড়ায়। Data-র আকার আর শুরুতে কয়টা partition (pre-split) বদলে দেখো কয়টা node কাজ পায়।`}
      controls={
        <div className="space-y-3">
          <Slider label="মোট data" value={data} min={0} max={400} step={5} onChange={setData} format={(n) => `${n} GB`} />
          <Choice
            label="শুরুতে partition (pre-split)"
            value={String(pre)}
            onChange={(v) => setPre(Number(v))}
            options={[1, 4, 16].map((n) => ({ value: String(n), label: `${n}টা` }))}
          />
        </div>
      }
      simplifications={[
        `Partition-এর সীমা ${MAX_GB} GB, HBase-এর default-এর মতো; অন্য database-এ সংখ্যা আলাদা।`,
        'Data সব partition-এ সমানভাবে বাড়ছে ধরা হয়েছে; বাস্তবে যে partition বড় হয় শুধু সেটাই ভাঙে।',
        'Partition node-এ ঘুরিয়ে ঘুরিয়ে বসানো (round robin)।',
      ]}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1" role="list" aria-label="Partition-গুলো, কোন node-এ">
          {Array.from({ length: shown }, (_, i) => (
            <div
              key={i}
              role="listitem"
              className="flex h-8 w-10 items-center justify-center rounded border text-xs"
              style={{ borderColor: 'var(--c-database)', background: 'var(--c-database-soft)' }}
              title={`Partition ${i + 1}, node ${(i % NODES) + 1}`}
            >
              N{(i % NODES) + 1}
            </div>
          ))}
          {d.count > shown && <span className="self-center text-xs">… আরও {d.count - shown}টা</span>}
        </div>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>
          প্রতিটা ঘর একটা partition; ভেতরের লেখা সে কোন node-এ (N1 থেকে N{NODES})।
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Partition" value={String(d.count)} />
          <Readout label="প্রতিটার আকার" value={d.sizeGb.toFixed(2)} unit="GB" />
          <Readout label="কাজ পাওয়া node" value={`${busy} / ${NODES}`} tone={busy < NODES ? 'warn' : 'ok'} />
          <Readout label="লেখা সামলাচ্ছে" value={busy === 1 ? 'একটা node একা' : `${busy}টা node`} tone={busy === 1 ? 'error' : 'ok'} />
        </div>
        <p className="text-sm">
          {busy < NODES
            ? `Partition মাত্র ${d.count}টা, তাই ${NODES - busy}টা node বসে আছে। খালি database-এ শুরুতে সব লেখা এক node-এ যায়; pre-split করলে প্রথম দিন থেকেই সবাই কাজ পায়, কিন্তু তার জন্য key কেমন ছড়াবে আগে থেকে জানতে হয়।`
            : `Partition-এর সংখ্যা data-র সাথে বেড়েছে, আকার ${MAX_GB / 2} থেকে ${MAX_GB} GB-এর মধ্যে থাকে। ছোট data-য় কম partition, বড় data-য় বেশি: এটাই dynamic partitioning-এর লাভ।`}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab 3: request routing, with fresh or stale metadata                */
/* ------------------------------------------------------------------ */

const APPROACH: Record<Approach, { label: string; who: string }> = {
  'any-node': { label: 'যেকোনো node, সে forward করে', who: 'Cassandra: node-রা gossip করে খবর ছড়ায়' },
  'routing-tier': { label: 'আলাদা routing স্তর', who: 'MongoDB-র mongos; config server-এ map' },
  client: { label: 'Client নিজেই জানে', who: 'Redis Cluster client; ভুল node-এ গেলে MOVED' },
};

export function RoutingLab() {
  const [approach, setApproach] = useState<Approach>('any-node');
  const [stale, setStale] = useState(false);
  const steps = routePath(approach, stale);
  const hops = hopsTo(approach, stale);

  return (
    <SimulationFrame
      title="Request কীভাবে ঠিক node-এ পৌঁছায়"
      instruction="Partition 7 এইমাত্র node B থেকে node C-তে সরেছে। Routing-এর ধরন বাছো, আর যে route ঠিক করছে সে খবরটা পেয়েছে কিনা বদলে দেখো request কোন পথে যায়।"
      controls={
        <div className="space-y-3">
          <Choice
            label="কে route ঠিক করে"
            value={approach}
            onChange={setApproach}
            options={(Object.keys(APPROACH) as Approach[]).map((a) => ({ value: a, label: APPROACH[a].label }))}
          />
          <Toggle label="Partition সরার খবর পৌঁছেছে" checked={!stale} onChange={(v) => setStale(!v)} />
        </div>
      }
      simplifications={['প্রতিটা hop মানে একটা network যাত্রা; উত্তর ফেরার পথ গোনা হয়নি।', 'Replica বাদ; প্রতিটা partition-এর একটাই মালিক ধরা হয়েছে।']}
    >
      <div className="space-y-3">
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          বাস্তবে: {APPROACH[approach].who}
        </p>
        <ol className="space-y-1 text-sm">
          {steps.map((s, i) => (
            <li
              key={i}
              className="rounded border px-2 py-1"
              style={{ borderColor: s.hop ? 'var(--accent)' : 'var(--warn)', background: s.hop ? 'var(--surface)' : 'var(--warn-soft)' }}
            >
              <span className="font-mono text-xs">{s.hop ? 'hop' : 'খবর'}</span> · {s.text}
            </li>
          ))}
        </ol>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Data পর্যন্ত hop" value={String(hops)} tone="neutral" />
          <Readout label="পুরোনো খবরে বাড়তি কাজ" value={stale ? 'হ্যাঁ' : 'না'} tone="neutral" />
        </div>
        <p className="text-sm">
          {stale
            ? 'খবর পৌঁছানোর আগে request পুরোনো মালিকের কাছে যায়। পুরোনো মালিক জানে সে partition ছেড়ে দিয়েছে, তাই হয় forward করে, নয়তো ঠিক ঠিকানা বলে দেয়। ভুল জায়গায় চুপচাপ লেখা হয় না, শুধু একটু দেরি।'
            : approach === 'client'
              ? 'Client নিজেই map রাখে, তাই সোজা মালিকের কাছে: সবচেয়ে কম hop। দাম: প্রতিটা client-কে cluster-এর খবর রাখতে হয়।'
              : 'মাঝে একটা বাড়তি hop। Client সরল থাকে, cluster-এর খবর রাখে node বা router।'}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Diagram: the shop at the end of M05                                  */
/* ------------------------------------------------------------------ */

const archNodes: DiagramNode[] = [
  {
    id: 'lb', type: 'loadBalancer', label: 'Load balancer', x: 0, y: 170,
    info: { what: 'M04-এর মতোই: TLS, least outstanding requests, health check।', why: 'App server-এর স্তর বদলায়নি।', ifFails: 'Managed, কয়েক zone-এ চলে।' },
  },
  {
    id: 'apps', type: 'server', label: 'app × 4', x: 220, y: 170,
    info: {
      what: 'Stateless Node.js; দুটো connection pool: লেখা leader-এ, পড়া replica-তে; নিজের লেখার পরপর পড়া leader থেকে।',
      why: 'Transaction (lesson 12), isolation আর locking (13-17), read-your-writes (20) সবই app-এর কোডে।',
      ifFails: 'Load balancer বাদ দেয়; বাকিরা চালায়।',
    },
  },
  {
    id: 'pool', type: 'proxy', label: 'PgBouncer', x: 460, y: 170,
    info: { what: 'Transaction mode-এ connection pool (lesson 18)।', why: '4টা app-এর শত শত connection database-এর কয়েক ডজন connection-এ।', ifFails: 'নতুন query যায় না; তাই দুটো চালানো হয়।' },
  },
  {
    id: 'leader', type: 'database', label: 'PG leader', x: 720, y: 60,
    info: {
      what: 'সব লেখা এখানে: order, stock, payment। Product-এর ভিন্ন ভিন্ন attribute JSONB-তে; দরকারি index (lesson 9-11)।',
      why: 'সম্পর্কে ভরা data আর টাকার হিসাব: relational আর ACID (lesson 1, 12)।',
      ifFails: 'Standby-তে failover (lesson 19); কয়েক সেকেন্ড লেখা বন্ধ।',
    },
  },
  {
    id: 'standby', type: 'database', label: 'Standby (sync)', x: 980, y: 0,
    info: { what: 'Leader-এর হুবহু copy, অন্য zone-এ।', why: 'Leader গেলে commit হওয়া লেখা হারায় না।', ifFails: 'Leader একা চলে; নতুন standby বানাতে হয়।' },
  },
  {
    id: 'replicas', type: 'database', label: 'Replica × 2', x: 980, y: 170,
    info: { what: 'Product list, search, report।', why: 'পড়ার চাপ leader থেকে সরানো (lesson 19)।', ifFails: 'পড়া অন্য replica বা leader-এ; lag বেশি হলে বাদ (lesson 20)।' },
  },
  {
    id: 'redis', type: 'cache', label: 'Redis (session)', x: 460, y: 330,
    info: { what: 'Session store, M04 থেকে।', why: 'Stateless app।', ifFails: 'সবাই logout; M06-এ এর আরও কাজ আর copy।' },
  },
];

const archEdges: DiagramEdge[] = [
  { id: 'lb-apps', from: 'lb', to: 'apps' },
  { id: 'apps-pool', from: 'apps', to: 'pool' },
  { id: 'pool-leader', from: 'pool', to: 'leader' },
  { id: 'pool-replicas', from: 'pool', to: 'replicas' },
  { id: 'leader-standby', from: 'leader', to: 'standby' },
  { id: 'leader-replicas', from: 'leader', to: 'replicas' },
  { id: 'apps-redis', from: 'apps', to: 'redis' },
];

const archSteps: DiagramStep[] = [
  { text: 'Module-এর শুরুতে ছিল "database (একটাই)"। App স্তর আগের মতো: load balancer আর চারটা stateless server।', activeNodes: ['lb', 'apps'], activeEdges: ['lb-apps'] },
  { text: 'App আর database-এর মাঝে PgBouncer: অনেক app connection, অল্প database connection (lesson 18)।', activeNodes: ['apps', 'pool'], activeEdges: ['apps-pool'], states: { pool: 'active' } },
  { text: 'সব লেখা PostgreSQL leader-এ, transaction আর ঠিক isolation দিয়ে; stock-এর মতো জায়গায় lock বা atomic update (lesson 12-17)।', activeNodes: ['pool', 'leader'], activeEdges: ['pool-leader'], states: { leader: 'active' } },
  { text: 'অন্য zone-এ sync standby: leader নষ্ট হলে failover, commit হওয়া কিছু হারায় না (lesson 19)।', activeNodes: ['leader', 'standby'], activeEdges: ['leader-standby'], states: { standby: 'active' } },
  { text: 'দুটো async read replica পড়া সামলায়; নিজের লেখার পরপর পড়া leader থেকে, যাতে পুরোনো data না দেখায় (lesson 19-20)।', activeNodes: ['pool', 'leader', 'replicas'], activeEdges: ['pool-replicas', 'leader-replicas'], states: { replicas: 'active' } },
  { text: 'Sharding এখনো নেই: এক leader-এর disk আর লেখার ক্ষমতা যথেষ্ট। দরকার হলে পরিকল্পনা তৈরি: orders user_id দিয়ে, অনেক partition আগে থেকে (lesson 24-26)। পরের চাপ পড়ার দিকে: cache (M06)।', activeNodes: ['leader', 'replicas', 'redis'], activeEdges: [], states: { leader: 'busy', replicas: 'busy' } },
];

export function M05ArchitectureDiagram() {
  return <FlowDiagram title="M05-এর শেষে দোকানের চেহারা" nodes={archNodes} edges={archEdges} steps={archSteps} height={420} />;
}
