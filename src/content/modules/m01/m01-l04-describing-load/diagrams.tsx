import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import {
  BIG_SELLERS_FOLLOWED,
  FEED_WRITE_CAPACITY,
  FOLLOWS_PER_CUSTOMER,
  HYBRID_THRESHOLD,
  simulateFanout,
  type FeedStrategy,
} from './fanout-model';

/* ------------------------------------------------------------------ */
/* Diagram: pull vs push for the followed-sellers feed                  */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'seller', type: 'user', label: 'Seller', x: 0, y: 40,
    info: {
      what: 'Marketplace-এ একজন বিক্রেতা, নতুন product post করে।',
      why: 'Feed-এ যা দেখা যায়, তার উৎস। এর follower যত বেশি, এর একটা post তত বেশি মানুষের কাছে যায়।',
      ifFails: 'Seller post করতে না পারলে শুধু তার নতুন product দেখা যায় না।',
    },
  },
  {
    id: 'customer', type: 'client', label: 'Customer', x: 0, y: 220,
    info: {
      what: 'যে customer app খুলে home feed দেখে: যাদের follow করে, সেই seller-দের নতুন product।',
      why: 'Feed খোলা হয় post-এর চেয়ে অনেক বেশিবার। এই অনুপাতই design ঠিক করে।',
      ifFails: 'একজনের app বন্ধ হলে শুধু সে feed দেখে না।',
    },
  },
  {
    id: 'api', type: 'server', label: 'Feed API', x: 250, y: 130,
    info: {
      what: 'Post নেয় আর feed বানিয়ে দেয়।',
      why: 'কাজটা কখন হবে (post-এর সময় না feed খোলার সময়), সেটা এখানকার code ঠিক করে।',
      ifFails: 'Post আর feed দুটোই বন্ধ।',
    },
  },
  {
    id: 'products', type: 'database', label: 'Products', x: 520, y: 40,
    info: {
      what: 'সব product একবার করে রাখা: seller, নাম, দাম, সময়।',
      why: 'Pull পদ্ধতিতে feed খোলার সময় এখান থেকে 50 জন seller-এর নতুন product খোঁজা হয়।',
      ifFails: 'Product দেখা, post, feed সব বন্ধ।',
    },
  },
  {
    id: 'feeds', type: 'cache', label: 'Feed Lists', x: 520, y: 220,
    info: {
      what: 'প্রতিটা customer-এর জন্য আগে থেকে বানানো একটা তালিকা: তার feed-এ কোন product-গুলো, নতুনটা আগে।',
      why: 'Push পদ্ধতিতে post-এর সময়েই প্রতিটা follower-এর তালিকায় product ঢোকানো হয়, তাই feed খোলা দ্রুত।',
      ifFails: 'আবার Products থেকে বানিয়ে নেওয়া যায় (ধীর), কারণ এটা Products থেকেই বানানো একটা copy।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 's-api', from: 'seller', to: 'api', label: 'post' },
  { id: 'c-api', from: 'customer', to: 'api', label: 'feed' },
  { id: 'api-p', from: 'api', to: 'products' },
  { id: 'api-f', from: 'api', to: 'feeds' },
];

const steps: DiagramStep[] = [
  {
    text: 'Pull (পড়ার সময় কাজ): seller post করলে product শুধু একবার Products-এ লেখা হয়। লেখা খুব সস্তা: 1টা write।',
    activeNodes: ['seller', 'api', 'products'],
    activeEdges: ['s-api', 'api-p'],
    hiddenNodes: ['feeds'],
  },
  {
    text: 'Customer feed খুলল। API তার 50 জন seller-এর নতুন product খুঁজে, সব মিলিয়ে, সময় ধরে সাজায়। প্রতিবার feed খোলায় 50টা খোঁজ। প্রতি সেকেন্ডে 3,000 জন খুললে 1,50,000টা খোঁজ।',
    activeNodes: ['customer', 'api', 'products'],
    activeEdges: ['c-api', 'api-p'],
    states: { products: 'busy' },
    hiddenNodes: ['feeds'],
  },
  {
    text: 'Push (লেখার সময় কাজ): seller post করলে API তার সব follower খুঁজে, প্রত্যেকের Feed List-এ product-টা ঢোকায়। 5,000 follower মানে 5,000টা write। একে বলে fan-out।',
    activeNodes: ['seller', 'api', 'feeds'],
    activeEdges: ['s-api', 'api-p', 'api-f'],
    states: { feeds: 'busy' },
  },
  {
    text: 'এখন feed খোলা সস্তা: শুধু নিজের তালিকাটা পড়া, একটা খোঁজ। Post হয় সেকেন্ডে 2টা, feed খোলা হয় 3,000 বার, তাই লেখার সময় বেশি কাজ করে পড়ার সময় বাঁচানো লাভজনক।',
    activeNodes: ['customer', 'api', 'feeds'],
    activeEdges: ['c-api', 'api-f'],
  },
  {
    text: 'সমস্যা: একটা বড় brand-এর 4,00,000 follower। তার একটা post মানে 4,00,000টা write। Feed store-এর বাকি ক্ষমতায় সবার কাছে পৌঁছাতে কয়েক সেকেন্ড, আর এর মধ্যে বাকি seller-দের post-ও আটকে থাকে।',
    activeNodes: ['seller', 'api', 'feeds'],
    activeEdges: ['s-api', 'api-f'],
    states: { feeds: 'overloaded', api: 'busy' },
  },
  {
    text: 'Hybrid: সাধারণ seller-দের post push করা হয়। কিন্তু খুব বড় seller-দের post push হয় না, feed খোলার সময় আলাদা করে এনে মিশিয়ে দেওয়া হয় (pull)। দুই দিকের ভালোটা নেওয়া।',
    activeNodes: ['customer', 'api', 'feeds', 'products'],
    activeEdges: ['c-api', 'api-f', 'api-p'],
  },
];

export function FanoutDiagram() {
  return <FlowDiagram title="Feed: পড়ার সময় কাজ, নাকি লেখার সময়" nodes={nodes} edges={edges} steps={steps} height={340} />;
}

/* ------------------------------------------------------------------ */
/* Simulation: fan-out lab                                              */
/* ------------------------------------------------------------------ */

const n = (v: number) => (Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : '∞');

export function FanoutLab() {
  const [strategy, setStrategy] = useState<FeedStrategy>('pull');
  const [postsPerSecond, setPosts] = useState(2);
  const [feedReadsPerSecond, setReads] = useState(3000);
  const [avgFollowers, setFollowers] = useState(5000);
  const [bigSellerFollowers, setBig] = useState(0);

  const r = useMemo(
    () => simulateFanout({ strategy, postsPerSecond, feedReadsPerSecond, avgFollowers, bigSellerFollowers }),
    [strategy, postsPerSecond, feedReadsPerSecond, avgFollowers, bigSellerFollowers],
  );
  const readWriteRatio = postsPerSecond > 0 ? feedReadsPerSecond / postsPerSecond : Infinity;

  const controls = (
    <>
      <Choice<FeedStrategy>
        label="Feed কীভাবে বানাবে"
        value={strategy}
        onChange={setStrategy}
        options={[
          { value: 'pull', label: 'Pull (পড়ার সময়)' },
          { value: 'push', label: 'Push (লেখার সময়)' },
          { value: 'hybrid', label: 'Hybrid' },
        ]}
      />
      <Slider label="প্রতি সেকেন্ডে নতুন post" value={postsPerSecond} min={1} max={20} unit="টা" onChange={setPosts} />
      <Slider label="প্রতি সেকেন্ডে feed খোলা" value={feedReadsPerSecond} min={100} max={10000} step={100} unit="বার" onChange={setReads} />
      <Slider label="একজন সাধারণ seller-এর গড় follower" value={avgFollowers} min={100} max={10000} step={100} unit="জন" onChange={setFollowers} />
      <Slider label="একটা বড় brand post করল, তার follower" value={bigSellerFollowers} min={0} max={1000000} step={20000} unit={bigSellerFollowers === 0 ? undefined : "জন"} onChange={setBig} format={(v) => (v === 0 ? 'কেউ না' : v.toLocaleString('en-US'))} />
    </>
  );

  return (
    <SimulationFrame
      title="Fan-out lab: একই feature, আলাদা load"
      instruction="Pull দিয়ে শুরু করো, তারপর Push-এ যাও আর read আর write-এর সংখ্যা তুলনা করো। এবার বড় brand-এর follower 4,00,000 করো। শেষে Hybrid দেখো।"
      controls={controls}
      simplifications={[
        `প্রতিটা customer ${FOLLOWS_PER_CUSTOMER} জন seller follow করে, তার মধ্যে ${BIG_SELLERS_FOLLOWED} জন বড় seller ধরা হয়েছে।`,
        `Feed store প্রতি সেকেন্ডে ${n(FEED_WRITE_CAPACITY)}টা entry লিখতে পারে ধরা হয়েছে। Pull-এর খোঁজগুলো database-এ যায়, তার সীমা এখানে দেখানো নেই।`,
        `Hybrid-এ ${n(HYBRID_THRESHOLD)}-এর বেশি follower থাকলে সেই seller-কে push করা হয় না।`,
        'একটা "খোঁজ" বা "write"-এর খরচ সব জায়গায় সমান ধরা। বাস্তবে একটা merge করা feed query একটা তালিকা পড়ার চেয়ে অনেক ভারী।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2" aria-live="polite">
          <Readout label="Feed পড়তে খোঁজ / সেকেন্ড" value={n(r.readOps)} tone={r.readOps > 100_000 ? 'warn' : 'neutral'} />
          <Readout label="Feed-এ লেখা / সেকেন্ড" value={n(r.writeOps)} tone={r.writeOverloaded ? 'error' : r.writeOps > FEED_WRITE_CAPACITY * 0.7 ? 'warn' : 'neutral'} />
          <Readout label="বড় post-এ বাড়তি write" value={n(r.bigPostWrites)} tone={r.bigPostWrites > 100_000 ? 'warn' : 'neutral'} />
          <Readout
            label="বড় post সবার কাছে পৌঁছাতে"
            value={bigSellerFollowers === 0 ? '-' : r.bigPostDeliverySeconds === 0 ? 'feed খোলার সময়' : n(r.bigPostDeliverySeconds)}
            unit={bigSellerFollowers > 0 && r.bigPostDeliverySeconds > 0 && Number.isFinite(r.bigPostDeliverySeconds) ? 'সেকেন্ড' : undefined}
            tone={r.bigPostDeliverySeconds > 5 ? 'error' : 'neutral'}
          />
        </div>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          Feed খোলা আর post-এর অনুপাত: <strong>{n(readWriteRatio)} : 1</strong>।{' '}
          {strategy === 'pull' && 'Pull-এ লেখা প্রায় বিনা খরচে, কিন্তু প্রতিটা feed খোলায় 50টা খোঁজ। পড়া যত বেশি, তত ভারী।'}
          {strategy === 'push' && !r.writeOverloaded && 'Push-এ feed খোলা একটা খোঁজ। কিন্তু প্রতিটা post follower-এর সংখ্যা দিয়ে গুণ হয়। বড় follower-ওয়ালা কেউ post করলে সেটাই চাপ।'}
          {strategy === 'push' && r.writeOverloaded && 'সাধারণ post-গুলোই feed store-এর ক্ষমতার বেশি write তৈরি করছে। Push আর চলে না।'}
          {strategy === 'hybrid' && `সাধারণ seller push হয়, ${n(HYBRID_THRESHOLD)}-এর বেশি follower-ওয়ালা seller feed খোলার সময় মেশানো হয়। প্রতিটা feed খোলায় ${1 + BIG_SELLERS_FOLLOWED}টা খোঁজ, আর বড় post কোনো write-এর ঝড় তোলে না।`}
        </p>
      </div>
    </SimulationFrame>
  );
}
