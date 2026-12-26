import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { LazyLineChart } from '@/components/simulation/LazyLineChart';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { DB_CAPACITY_QPS, DB_MS, LOCAL_MS, QUERIES_PER_PAGE, SHARED_MS, evaluate, hitCurve, type Skew, type Where } from './cache-model';

/* ------------------------------------------------------------------ */
/* Diagram: the layers where a product page can be answered            */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Browser cache', x: 0, y: 120,
    info: {
      what: 'Customer-এর নিজের device-এ রাখা আগের উত্তর: ছবি, CSS, JS, কখনো API-র উত্তরও।',
      why: 'সবচেয়ে কাছে, তাই সবচেয়ে দ্রুত: network-এ যেতেই হয় না।',
      ifFails: 'Clear হলে বা private mode-এ শুধু ঐ customer-এর পরের request ধীর হয়; server-এর কিছু হয় না।',
    },
  },
  {
    id: 'cdn', type: 'cdn', label: 'CDN edge', x: 220, y: 120,
    info: {
      what: 'Customer-এর শহরের কাছের server, অনেক customer-এর ভাগের cache (M02-তে দেখেছ)।',
      why: 'ছবি আর static file অন্য মহাদেশের origin পর্যন্ত যায় না।',
      ifFails: 'Request origin-এ যায়: ধীর হয়, origin-এর চাপ বাড়ে।',
    },
  },
  {
    id: 'app', type: 'server', label: 'App memory', x: 440, y: 120,
    info: {
      what: 'Node.js process-এর নিজের memory-তে একটা Map: in-process cache।',
      why: 'Network ছাড়াই পড়া, তাই microsecond-এর ঘরে।',
      ifFails: 'Process restart বা deploy হলে খালি; প্রতিটা server-এর আলাদা copy, তাই একেক server একেক দাম দেখাতে পারে।',
    },
  },
  {
    id: 'redis', type: 'cache', label: 'Redis', x: 660, y: 20,
    info: {
      what: 'সব app server-এর ভাগের একটা memory-ভিত্তিক cache server।',
      why: 'এক copy, সব server দেখে; একটা network round trip, সাধারণত 1 ms-এর কম।',
      ifFails: 'সব miss: পুরো চাপ database-এ। Database সেটা সামলাতে না পারলে দোকান ধীর বা বন্ধ (হিসাব 4)।',
    },
  },
  {
    id: 'db', type: 'database', label: 'DB buffer pool', x: 660, y: 220,
    info: {
      what: 'Database নিজেই সম্প্রতি পড়া page RAM-এ রাখে: PostgreSQL-এ shared_buffers, MongoDB-তে WiredTiger cache।',
      why: 'Disk-এ না গিয়েও query-র উত্তর; working set RAM-এ আঁটলে বেশিরভাগ পড়া এখান থেকে।',
      ifFails: 'Buffer pool আলাদা কিছু না, database-এর অংশ। ছোট হলে disk-এ বেশি যায়, query ধীর হয়।',
    },
  },
  {
    id: 'disk', type: 'disk', label: 'DB disk', x: 880, y: 220,
    info: {
      what: 'আসল data, SSD-তে। এটাই system of record।',
      why: 'Memory-র সব কিছু মুছে গেলেও এখান থেকে আবার বানানো যায়।',
      ifFails: 'Data হারানোর ভয়; সমাধান replication আর backup, cache না।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'b-c', from: 'browser', to: 'cdn' },
  { id: 'c-a', from: 'cdn', to: 'app' },
  { id: 'a-r', from: 'app', to: 'redis' },
  { id: 'a-d', from: 'app', to: 'db' },
  { id: 'd-k', from: 'db', to: 'disk' },
];

const steps: DiagramStep[] = [
  { text: 'Customer product-এর ছবি চাইল। Browser-এর cache-এ আছে, মেয়াদও আছে: network-এ যেতেই হলো না। সবচেয়ে দ্রুত hit।', activeNodes: ['browser'], activeEdges: [], states: { browser: 'active' } },
  { text: 'অন্য customer, browser-এ নেই। Request গেল শহরের CDN edge-এ; সেখানে আছে। Origin পর্যন্ত যেতে হলো না।', activeNodes: ['browser', 'cdn'], activeEdges: ['b-c'], states: { cdn: 'active' } },
  { text: 'Product-এর দাম আর stock-এর API: CDN রাখে না, app server-এ গেল। App প্রথমে নিজের memory দেখল: নেই (miss)।', activeNodes: ['cdn', 'app'], activeEdges: ['c-a'], states: { app: 'busy' } },
  { text: 'App এবার Redis-এ খুঁজল: আছে (hit)। এক network round trip, database-এ যেতে হলো না।', activeNodes: ['app', 'redis'], activeEdges: ['a-r'], states: { redis: 'active' } },
  { text: 'নতুন একটা product, Redis-এও নেই। App database-এ query পাঠাল। Database দেখল দরকারি page তার buffer pool-এ আছে: disk ছাড়াই উত্তর।', activeNodes: ['app', 'db'], activeEdges: ['a-d'], states: { redis: 'normal', db: 'active' } },
  { text: 'খুব পুরোনো একটা product: buffer pool-এও নেই। এবার database disk থেকে page পড়ল, সবচেয়ে ধীর পথ। তারপর app উত্তরটা Redis-এ রেখে দিল, পরের জনের জন্য।', activeNodes: ['app', 'db', 'disk', 'redis'], activeEdges: ['a-d', 'd-k', 'a-r'], states: { db: 'busy', disk: 'active', redis: 'active' } },
];

export function CacheLayersDiagram() {
  return <FlowDiagram title="একটা request কোথায় কোথায় উত্তর পেতে পারে" nodes={nodes} edges={edges} steps={steps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Lab: cache size, popularity and where the cache lives               */
/* ------------------------------------------------------------------ */

const SKEWS: { value: Skew; label: string }[] = [
  { value: 'flat', label: 'সবাই সমান জনপ্রিয়' },
  { value: 'mid', label: 'মাঝারি ঝোঁক' },
  { value: 'high', label: 'বেশি ঝোঁক' },
];

const WHERES: { value: Where; label: string }[] = [
  { value: 'none', label: 'Cache নেই' },
  { value: 'local', label: 'প্রতিটা server-এর memory' },
  { value: 'shared', label: 'একটা shared Redis' },
];

const PRODUCTS = 10000;
const SERVERS = 4;
const ITEM_KB = 2;

export function CacheHitLab() {
  const [where, setWhere] = useState<Where>('shared');
  const [skew, setSkew] = useState<Skew>('high');
  const [percent, setPercent] = useState(2);
  const [pages, setPages] = useState(2000);
  const cachedItems = Math.round((PRODUCTS * percent) / 100);
  const o = evaluate({ pagesPerSecond: pages, products: PRODUCTS, skew, cachedItems, where, servers: SERVERS, itemKb: ITEM_KB });
  const curve = hitCurve(PRODUCTS, skew);
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  const fmt = (x: number) => Math.round(x).toLocaleString('en-US');
  return (
    <SimulationFrame
      title="Cache lab: কতটুকু রাখলে কতটা বাঁচে"
      instruction="দোকানে 10,000 product, 4টা app server। প্রথমে 'Cache নেই' দেখো: database কতটা চাপে? তারপর shared Redis-এ cache-এর আকার 1-2% রাখো আর ঝোঁক বদলাও। শেষে 'প্রতিটা server-এর memory' বেছে memory আর copy-র সংখ্যা মিলিয়ে দেখো।"
      controls={
        <div className="space-y-3">
          <Choice label="Cache কোথায়" value={where} onChange={setWhere} options={WHERES} />
          <Choice label="Product-এর জনপ্রিয়তা" value={skew} onChange={setSkew} options={SKEWS} />
          <Slider label="Cache-এ রাখা product (সবচেয়ে জনপ্রিয়গুলো)" value={percent} min={0.5} max={100} step={0.5} onChange={setPercent} format={(v) => `${v}% = ${fmt((PRODUCTS * v) / 100)}টা`} />
          <Slider label="প্রতি সেকেন্ডে product page" value={pages} min={500} max={4000} step={250} onChange={setPages} format={(v) => fmt(v)} />
        </div>
      }
      simplifications={[
        `প্রতিটা page-এ ${QUERIES_PER_PAGE}টা query। দুটো read replica মিলে ধরা হয়েছে ${fmt(DB_CAPACITY_QPS)} query/s পর্যন্ত আরামে সামলায়।`,
        `ধরা সময়: app-এর memory ${LOCAL_MS} ms, Redis ${SHARED_MS} ms, database ${DB_MS} ms। এগুলো আন্দাজ, benchmark না।`,
        'জনপ্রিয়তা Zipf ধাঁচের (i নম্বর product-এর ওজন 1/iˢ)। Cache সবসময় ঠিক সবচেয়ে জনপ্রিয়গুলো রাখে, কিছু মেয়াদ শেষ হয় না, দাম বদলায় না।',
        `প্রতিটা product 2 KB। Server-এর memory-তে cache হলে প্রতিটা server নিজে একবার করে miss করে; এখানে সেই প্রথম miss-গুলো গোনা হয়নি।`,
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Hit ratio" value={pct(o.hit)} tone={where === 'none' ? 'neutral' : o.hit >= 0.9 ? 'ok' : o.hit >= 0.5 ? 'neutral' : 'warn'} />
          <Readout label="Database-এ query/s" value={fmt(o.dbQps)} tone={o.dbUtilization > 1 ? 'error' : o.dbUtilization > 0.8 ? 'warn' : 'ok'} />
          <Readout label="Replica-র ব্যস্ততা" value={`${Math.round(o.dbUtilization * 100)}%`} tone={o.dbUtilization > 1 ? 'error' : o.dbUtilization > 0.8 ? 'warn' : 'ok'} />
          <Readout label="গড় সময়, একটা query" value={o.avgMs.toFixed(2)} unit="ms" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Cache-এর মোট memory" value={o.memoryMb.toFixed(1)} unit="MB" />
          <Readout label="একটা product-এর কয়টা copy" value={String(o.copiesPerKey)} />
          <Readout label="Restart-এর পরপর database-এ" value={fmt(o.coldDbQps)} unit="query/s" tone={o.coldDbQps > DB_CAPACITY_QPS ? 'error' : 'neutral'} />
        </div>
        <LazyLineChart
          data={curve}
          xKey="percent"
          xLabel="Cache-এ রাখা product (%)"
          yLabel="Hit ratio"
          formatY={(v) => `${v}%`}
          marker={{ x: percent, label: 'এখন' }}
          series={[{ key: 'hit', label: 'Hit ratio', color: 'var(--c-cache)', curve: 'linear' }]}
          height={220}
        />
        {where === 'none' && o.dbUtilization > 1 && (
          <p className="text-sm">Cache ছাড়া replica-রা তাদের ক্ষমতার বেশি query পাচ্ছে: query লাইনে দাঁড়াবে, page ধীর হবে।</p>
        )}
        {where === 'local' && (
          <p className="text-sm">প্রতিটা server নিজের copy রাখে: memory {SERVERS} গুণ, আর একটা দাম বদলালে {SERVERS}টা জায়গায় পুরোনো copy থাকতে পারে।</p>
        )}
        {where !== 'none' && o.coldDbQps > DB_CAPACITY_QPS && (
          <p className="text-sm">Cache খালি হয়ে গেলে (restart, deploy) সব query একসাথে database-এ যায়, আর সেটা replica-দের ক্ষমতার বেশি। Cache তখন গতি বাড়ানোর জিনিস না, দোকান চালু রাখার শর্ত।</p>
        )}
      </div>
    </SimulationFrame>
  );
}
