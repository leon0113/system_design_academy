import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { LazyLineChart } from '@/components/simulation/LazyLineChart';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { HIT_MS, MISS_MS, RESOLVERS, STICKY_HOLD_SECONDS, STICKY_SHARE, evaluateTtl, staleCurve } from './dns-model';

/* ------------------------------------------------------------------ */
/* Diagram: resolving shop.example.com for the first time               */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Browser আর OS', x: 0, y: 140,
    info: {
      what: 'Customer-এর browser, আর তার নিচে laptop-এর operating system। দুজনেরই ছোট একটা DNS cache আছে, আর OS আগে hosts file দেখে।',
      why: 'একবার পাওয়া উত্তর TTL শেষ না হওয়া পর্যন্ত এখানেই রাখা হয়, তাই একই site-এর পরের request-এ DNS-এর জন্য network-এ যেতেই হয় না।',
      ifFails: 'Cache-এ ভুল বা পুরোনো উত্তর আটকে থাকলে শুধু এই customer পুরোনো IP-তে যায়। Browser বন্ধ করে খোলা বা OS-এর cache মুছলে ঠিক হয়।',
    },
  },
  {
    id: 'resolver', type: 'dns', label: 'Resolver', x: 260, y: 140,
    info: {
      what: 'ISP-এর DNS server, বা 1.1.1.1 / 8.8.8.8-এর মতো public resolver। Customer-এর হয়ে পুরো খোঁজটা করে, আর উত্তর cache-এ রাখে।',
      why: 'হাজার customer একই নাম চাইলে resolver একবার খোঁজে, বাকিদের cache থেকে দেয়। এতে root আর authoritative server-এর ওপর চাপ কমে, আর উত্তর আসে প্রায় 10 ms-এ।',
      ifFails: 'Resolver সাড়া না দিলে customer-এর কাছে কোনো site-ই খোলে না, যদিও internet ঠিক আছে। এজন্য OS-এ দুটো resolver দেওয়া থাকে।',
    },
  },
  {
    id: 'root', type: 'dns', label: 'Root server', x: 540, y: 0,
    info: {
      what: 'DNS গাছের মাথা। 13টা নাম (a থেকে m), কিন্তু পৃথিবীজুড়ে হাজারের বেশি machine; একই ঠিকানা অনেক জায়গা থেকে উত্তর দেয় (anycast)।',
      why: 'Root কোনো site-এর IP জানে না। শুধু জানে .com, .org, .bd-এর মতো প্রতিটা TLD-এর দায়িত্ব কোন server-এর।',
      ifFails: 'একটা machine নষ্ট হলে কেউ টের পায় না; একই ঠিকানার অন্য machine উত্তর দেয়। আর resolver-রা TLD-এর ঠিকানা দীর্ঘ সময় cache-এ রাখে।',
    },
  },
  {
    id: 'tld', type: 'dns', label: '.com TLD', x: 540, y: 140,
    info: {
      what: '.com-এর সব domain-এর তালিকা রাখে, কিন্তু কোনো site-এর IP না। শুধু বলে "example.com-এর authoritative server এগুলো"।',
      why: 'দায়িত্ব ভাগ করা: .com চালায় এক প্রতিষ্ঠান, .bd আরেক। কেউ একা পুরো internet-এর নাম রাখে না।',
      ifFails: 'Root-এর মতোই অনেক machine-এ ছড়ানো, তাই খুব কমই সমস্যা হয়।',
    },
  },
  {
    id: 'auth', type: 'dns', label: 'Authoritative', x: 540, y: 280,
    info: {
      what: 'example.com-এর record যেখানে আসলে লেখা থাকে। তুমি domain কিনে DNS provider-এর panel-এ যে A record বসাও, সেটা থাকে এখানে।',
      why: 'চূড়ান্ত উত্তর এখান থেকেই আসে: "shop.example.com = 203.0.113.10, TTL 300"। TTL ঠিক করো তুমি।',
      ifFails: 'নতুন customer তোমার site খুঁজে পায় না, যদিও server চালু। শুধু যাদের resolver-এ cache আছে, TTL শেষ হওয়া পর্যন্ত তারা পারে। এজন্য provider-রা কয়েকটা আলাদা authoritative server রাখে।',
    },
  },
  {
    id: 'shop', type: 'loadBalancer', label: 'দোকানের LB', x: 0, y: 300,
    info: {
      what: 'দোকানের public ঠিকানা 203.0.113.10, port 443।',
      why: 'DNS-এর কাজ শুধু এই ঠিকানাটা দেওয়া। আসল request এখানেই আসে, DNS server-এর ভেতর দিয়ে না।',
      ifFails: 'DNS ঠিক উত্তর দিলেও দোকান বন্ধ দেখাবে। DNS আর server আলাদা জিনিস, আলাদাভাবে নষ্ট হয়।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'b-r', from: 'browser', to: 'resolver', label: 'UDP 53' },
  { id: 'r-root', from: 'resolver', to: 'root' },
  { id: 'r-tld', from: 'resolver', to: 'tld' },
  { id: 'r-auth', from: 'resolver', to: 'auth' },
  { id: 'b-shop', from: 'browser', to: 'shop', fromSide: 'bottom', toSide: 'top', label: 'HTTPS 443' },
];

const steps: DiagramStep[] = [
  {
    text: 'Customer টাইপ করল shop.example.com। Browser আগে নিজের cache দেখে, তারপর OS-এর cache আর hosts file। কোথাও নেই।',
    activeNodes: ['browser'],
    states: { browser: 'active' },
  },
  {
    text: 'OS প্রশ্ন পাঠাল recursive resolver-কে, UDP port 53-এ: "shop.example.com-এর A record কী?" Resolver-এর cache-ও খালি, তাই সে নিজে খুঁজতে নামল।',
    activeNodes: ['browser', 'resolver'],
    activeEdges: ['b-r'],
    states: { resolver: 'busy' },
  },
  {
    text: 'Resolver root server-কে জিজ্ঞেস করল। Root IP জানে না, কিন্তু বলল: ".com-এর দায়িত্ব এই server-গুলোর, ওদের জিজ্ঞেস করো।"',
    activeNodes: ['resolver', 'root'],
    activeEdges: ['r-root'],
    states: { root: 'active' },
  },
  {
    text: '.com TLD server বলল: "example.com-এর authoritative server হলো ns1 আর ns2, এই ঠিকানায়।" এখনো IP পাওয়া যায়নি, শুধু ঠিকানা কার কাছে আছে তা জানা গেল।',
    activeNodes: ['resolver', 'tld'],
    activeEdges: ['r-tld'],
    states: { tld: 'active' },
  },
  {
    text: 'Authoritative server চূড়ান্ত উত্তর দিল: shop.example.com → 203.0.113.10, TTL 300 সেকেন্ড। এটা তুমি নিজে DNS provider-এর panel-এ লিখেছিলে।',
    activeNodes: ['resolver', 'auth'],
    activeEdges: ['r-auth'],
    states: { auth: 'active' },
  },
  {
    text: 'Resolver উত্তরটা 300 সেকেন্ডের জন্য cache-এ রাখল আর OS-কে দিল। OS আর browser-ও রাখল। প্রথমবার মোট সময় প্রায় 10 + 3 × 40 = 130 ms।',
    activeNodes: ['resolver', 'browser'],
    activeEdges: ['b-r'],
    states: { browser: 'active', resolver: 'active' },
  },
  {
    text: 'এবার browser সরাসরি 203.0.113.10-এর port 443-এ connection খুলল। DNS-এর কাজ শেষ; আসল request DNS server ছুঁয়েও যায় না।',
    activeNodes: ['browser', 'shop'],
    activeEdges: ['b-shop'],
    states: { shop: 'active' },
  },
  {
    text: '2 মিনিট পর একই ISP-এর আরেক customer একই নাম চাইল। Resolver cache থেকে উত্তর দিল, প্রায় 10 ms-এ। Root, TLD, authoritative কাউকে জিজ্ঞেস করতে হলো না।',
    activeNodes: ['browser', 'resolver'],
    activeEdges: ['b-r'],
    states: { resolver: 'active', root: 'normal', tld: 'normal', auth: 'normal' },
  },
  {
    text: '300 সেকেন্ড পর resolver-এর cache-এর উত্তরের মেয়াদ শেষ। পরের প্রশ্নে resolver আবার authoritative-কে জিজ্ঞেস করে। .com-এর server-এর ঠিকানা তার কাছে আরও অনেক দিন থাকে, তাই root আর TLD-তে যেতে হয় না।',
    activeNodes: ['resolver', 'auth'],
    activeEdges: ['r-auth'],
    states: { auth: 'active' },
  },
];

export function DnsLookupDiagram() {
  return <FlowDiagram title="shop.example.com থেকে 203.0.113.10: প্রথমবারের খোঁজ" nodes={nodes} edges={edges} steps={steps} height={430} />;
}

/* ------------------------------------------------------------------ */
/* Lab: what the TTL decides                                             */
/* ------------------------------------------------------------------ */

const TTL_OPTIONS = [
  { value: '60', label: '60 সেকেন্ড' },
  { value: '300', label: '5 মিনিট' },
  { value: '3600', label: '1 ঘণ্টা' },
  { value: '86400', label: '1 দিন' },
] as const;

type TtlValue = (typeof TTL_OPTIONS)[number]['value'];

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} সেকেন্ড`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} মিনিট`;
  if (seconds < 86400) return `${Number((seconds / 3600).toFixed(1))} ঘণ্টা`;
  return `${Number((seconds / 86400).toFixed(1))} দিন`;
}

export function TtlLab() {
  const [ttl, setTtl] = useState<TtlValue>('300');
  const [rate, setRate] = useState(10);
  const [sticky, setSticky] = useState(false);
  const ttlSeconds = Number(ttl);
  const result = evaluateTtl({ ttlSeconds, lookupsPerResolverPerMinute: rate, sticky });
  const curve = useMemo(() => staleCurve(ttlSeconds, sticky), [ttlSeconds, sticky]);
  const switchTone = result.secondsUntilAllNew <= 300 ? 'ok' : result.secondsUntilAllNew <= 3600 ? 'warn' : 'error';
  const loadTone = result.authoritativePerHour > 50000 ? 'warn' : 'neutral';

  return (
    <SimulationFrame
      title="TTL lab: দ্রুত বদল, নাকি কম খোঁজ"
      instruction="TTL 60 সেকেন্ড থেকে 1 দিন পর্যন্ত বদলাও। দেখো authoritative server-এ কত প্রশ্ন যায়, আর server-এর IP বদলালে সবাই নতুন IP-তে যেতে কত সময় লাগে। তারপর 'কিছু resolver TTL মানে না' চালু করে দেখো ছোট TTL-এর ভরসা কতটা।"
      controls={
        <>
          <Choice label="Record-এর TTL" value={ttl} onChange={setTtl} options={[...TTL_OPTIONS]} />
          <Slider label="প্রতি resolver-এ lookup" value={rate} min={1} max={300} unit="/মিনিট" onChange={setRate} />
          <Toggle
            label="কিছু resolver TTL মানে না"
            checked={sticky}
            onChange={setSticky}
            description={`${Math.round(STICKY_SHARE * 100)}% resolver উত্তর ${formatDuration(STICKY_HOLD_SECONDS)} পর্যন্ত ধরে রাখে`}
          />
        </>
      }
      simplifications={[
        `ধরে নেওয়া: ${RESOLVERS}টা resolver তোমার দোকানের নাম খোঁজে, প্রত্যেকের কাছে lookup আসে এলোমেলো কিন্তু গড়ে স্থির হারে।`,
        `Cache থেকে উত্তর ধরা হয়েছে ${HIT_MS} ms, পুরো খোঁজ ${MISS_MS} ms। আসল সংখ্যা জায়গা আর network ভেদে বদলায়।`,
        'IP বদলের মুহূর্তে প্রতিটা resolver-এর cache-এর বাকি মেয়াদ 0 থেকে TTL-এর মধ্যে সমানভাবে ছড়ানো ধরা হয়েছে। Browser আর OS-এর নিজের cache আলাদা করে ধরা হয়নি।',
      ]}
    >
      <div className="space-y-4" aria-live="polite">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Resolver cache থেকে উত্তর" value={(result.hitRatio * 100).toFixed(1)} unit="%" />
          <Readout label="গড় DNS সময়" value={result.avgLookupMs.toFixed(0)} unit="ms" />
          <Readout label="Authoritative-এ প্রশ্ন" value={Math.round(result.authoritativePerHour).toLocaleString('en-US')} unit="/ঘণ্টা" tone={loadTone} />
          <Readout label="IP বদলের পর সবাই নতুন IP-তে" value={formatDuration(result.secondsUntilAllNew)} tone={switchTone} />
        </div>
        <div>
          <p className="text-sm font-semibold">Server-এর IP বদলানোর পর কত % customer এখনো পুরোনো IP-তে যাচ্ছে</p>
          <p className="text-xs text-muted">পুরোনো server বন্ধ করলে এই customer-রা দোকান খুলতে পারবে না। তাই পুরোনোটা অন্তত এই সময় পর্যন্ত চালু রাখতে হয়।</p>
          <LazyLineChart
            data={curve}
            xKey="minute"
            xLabel="IP বদলের পর মিনিট"
            yLabel="পুরোনো IP-তে"
            formatY={(v) => `${v}%`}
            series={[{ key: 'old', label: 'পুরোনো IP পাচ্ছে (%)', color: 'var(--warn)', curve: 'linear' }]}
            height={240}
          />
        </div>
      </div>
    </SimulationFrame>
  );
}
