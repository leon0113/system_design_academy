import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { REGIONS, averageFirstByteMs, dailyGb, edgeStats, firstByteMs } from './cdn-model';

/* ------------------------------------------------------------------ */
/* Diagram: pull CDN, hit and miss, purge, origin failure               */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'userA', type: 'client', label: 'Dhaka user A', x: 0, y: 0,
    info: {
      what: 'Dhaka-র একজন customer, প্রথমবার দোকানের একটা product-এর ছবি চাইছে।',
      why: 'DNS তাকে সবচেয়ে কাছের CDN edge-এর IP দিয়েছে, Singapore-এর origin-এর না।',
      ifFails: 'একজনের সমস্যা শুধু তার নিজের।',
    },
  },
  {
    id: 'userB', type: 'client', label: 'Dhaka user B', x: 0, y: 140,
    info: {
      what: 'একই শহরের আরেকজন, কয়েক মিনিট পরে একই ছবি চাইছে।',
      why: 'একই edge-এ আসে, তাই A-র আনা copy-টাই পায়।',
      ifFails: 'একজনের সমস্যা শুধু তার নিজের।',
    },
  },
  {
    id: 'userC', type: 'client', label: 'London user', x: 0, y: 290,
    info: {
      what: 'London-এর একজন customer।',
      why: 'তার জন্য কাছের edge London-এ। সেই edge-এর cache আলাদা, Dhaka-র copy সেখানে নেই।',
      ifFails: 'একজনের সমস্যা শুধু তার নিজের।',
    },
  },
  {
    id: 'edgeDhaka', type: 'cdn', label: 'Dhaka edge', x: 280, y: 60,
    info: {
      what: 'CDN-এর একটা server, Dhaka-র কাছে। Customer-এর TLS এখানেই শেষ হয়।',
      why: 'কাছে, তাই round trip ছোট। জনপ্রিয় file নিজের disk বা memory-তে রাখে, origin-এ যেতে হয় না।',
      ifFails: 'CDN অন্য কাছের edge-এ পাঠায়। পুরো CDN বিপদে পড়লে client বা DNS origin-এ ফিরে যেতে পারে, যদি আগে থেকে ব্যবস্থা থাকে।',
    },
  },
  {
    id: 'edgeLondon', type: 'cdn', label: 'London edge', x: 280, y: 290,
    info: {
      what: 'CDN-এর আরেকটা server, London-এ।',
      why: 'প্রতিটা edge-এর cache আলাদা, তাই প্রথম customer-এর জন্য প্রতিটা edge একবার করে miss করে।',
      ifFails: 'Traffic পাশের edge-এ যায়।',
    },
  },
  {
    id: 'origin', type: 'server', label: 'Origin', x: 580, y: 170,
    info: {
      what: 'তোমার আসল server বা object storage, Singapore-এ, যেখানে সব file-এর মূল copy।',
      why: 'CDN miss হলে এখান থেকে আনে। Origin-এর Cache-Control header বলে দেয় কতক্ষণ রাখা যাবে।',
      ifFails: 'Edge-এ থাকা copy তবু দেওয়া যায়; setting থাকলে মেয়াদ শেষ হওয়া copy-ও (stale-if-error)। নতুন file আর API কাজ করবে না।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'a-d', from: 'userA', to: 'edgeDhaka' },
  { id: 'b-d', from: 'userB', to: 'edgeDhaka' },
  { id: 'c-l', from: 'userC', to: 'edgeLondon' },
  { id: 'd-o', from: 'edgeDhaka', to: 'origin' },
  { id: 'l-o', from: 'edgeLondon', to: 'origin' },
];

const steps: DiagramStep[] = [
  {
    text: 'User A চাইল cdn.shop.example.com/img/shoe-42.webp। DNS তাকে কাছের Dhaka edge-এর IP দিল। TCP আর TLS হলো মাত্র 10 ms দূরের server-এর সাথে।',
    activeNodes: ['userA', 'edgeDhaka'],
    activeEdges: ['a-d'],
    states: { userA: 'active' },
  },
  {
    text: 'Edge-এ ছবিটা নেই: cache miss। Edge আগে থেকে খোলা একটা connection দিয়ে Singapore-এর origin থেকে আনল। Origin বলল: Cache-Control: public, max-age=86400 (1 দিন রাখতে পারো)।',
    activeNodes: ['edgeDhaka', 'origin'],
    activeEdges: ['d-o'],
    states: { edgeDhaka: 'busy', origin: 'active' },
  },
  {
    text: 'Edge ছবিটা রাখল আর A-কে দিল। A-র জন্য এবার কিছুটা বেশি সময় লাগল, কারণ edge-কে origin পর্যন্ত যেতে হয়েছে।',
    activeNodes: ['edgeDhaka', 'userA'],
    activeEdges: ['a-d'],
    states: { edgeDhaka: 'active' },
  },
  {
    text: 'কয়েক মিনিট পরে User B একই ছবি চাইল। Edge-এ আছে, মেয়াদও আছে: cache hit। Origin জানলই না। B পেল শুধু 10 ms-এর round trip-এ।',
    activeNodes: ['userB', 'edgeDhaka'],
    activeEdges: ['b-d'],
    states: { userB: 'active', edgeDhaka: 'active' },
  },
  {
    text: 'London-এর customer একই ছবি চাইল। তার edge London-এ, আর সেখানে copy নেই: আবার miss, আবার origin। প্রতিটা edge-এর cache আলাদা।',
    activeNodes: ['userC', 'edgeLondon', 'origin'],
    activeEdges: ['c-l', 'l-o'],
    states: { edgeLondon: 'busy' },
  },
  {
    text: 'দোকান ছবি বদলাল, কিন্তু একই নামে রাখল। Edge-গুলো 1 দিন পর্যন্ত পুরোনোটাই দেবে। উপায় দুটো: CDN-এর API দিয়ে সব edge থেকে মুছে ফেলা (purge), অথবা নতুন নাম (shoe-42.v2.webp), যা নিজেই নতুন cache key।',
    activeNodes: ['edgeDhaka', 'edgeLondon', 'origin'],
    states: { edgeDhaka: 'busy', edgeLondon: 'busy' },
  },
  {
    text: 'Origin হঠাৎ বন্ধ। Edge-এ যা আছে তা তবু চলছে, আর stale-if-error চালু থাকলে মেয়াদ শেষ হওয়া copy-ও দেওয়া যায়। Customer ছবি দেখছে; শুধু নতুন বা না-রাখা file আসছে না।',
    activeNodes: ['userB', 'edgeDhaka', 'origin'],
    activeEdges: ['b-d'],
    states: { origin: 'down', edgeDhaka: 'active' },
  },
];

export function CdnFlowDiagram() {
  return <FlowDiagram title="Pull CDN: miss, hit, আলাদা edge, purge আর origin বন্ধ" nodes={nodes} edges={edges} steps={steps} height={420} />;
}

/* ------------------------------------------------------------------ */
/* Lab: TTL, catalogue size and traffic → hit ratio, origin load, speed */
/* ------------------------------------------------------------------ */

const TTLS = [
  { value: '10', label: '10 সেকেন্ড' },
  { value: '60', label: '1 মিনিট' },
  { value: '600', label: '10 মিনিট' },
  { value: '3600', label: '1 ঘণ্টা' },
  { value: '86400', label: '1 দিন' },
];

const CATALOGS = [
  { value: '100', label: '100 file (শুধু JS, CSS, logo)' },
  { value: '10000', label: '10,000 (product-এর ছবি)' },
  { value: '1000000', label: '10 লাখ (বিশাল catalog)' },
];

const KB_PER_FILE = 100;

export function CdnLab() {
  const [cdn, setCdn] = useState(true);
  const [ttl, setTtl] = useState('3600');
  const [files, setFiles] = useState('10000');
  const [rps, setRps] = useState(100);

  const stats = useMemo(() => edgeStats(rps, Number(ttl), Number(files)), [rps, ttl, files]);
  const edgesCount = REGIONS.length;
  const hitRatio = cdn ? stats.hitRatio : 0;
  const originRps = cdn ? stats.originRps * edgesCount : rps * edgesCount;
  const originGb = dailyGb(originRps, KB_PER_FILE);

  return (
    <SimulationFrame
      title="CDN lab: TTL, file-এর সংখ্যা আর traffic"
      instruction="শুরুতে CDN বন্ধ করে দেখো London-এর customer কত অপেক্ষা করে আর origin-এ কত request যায়। তারপর CDN চালু করো। TTL ছোট করো, catalog বড় করো (অনেক কম-দেখা ছবি), traffic কমাও: প্রতিবার hit ratio আর origin-এর চাপ দেখো।"
      controls={
        <>
          <Toggle label="CDN" checked={cdn} onChange={setCdn} />
          <Choice label="TTL (কতক্ষণ edge-এ থাকবে)" value={ttl} onChange={setTtl} options={TTLS} />
          <Choice label="কতগুলো আলাদা file" value={files} onChange={setFiles} options={CATALOGS} />
          <Slider label="প্রতি edge-এ request" value={rps} min={1} max={500} unit=" req/s" onChange={setRps} />
        </>
      }
      simplifications={[
        'Request এলোমেলো সময়ে আসে; জনপ্রিয়তা Zipf নিয়মে (কয়েকটা file খুব জনপ্রিয়, বেশিরভাগ কম)।',
        'Edge-এর জায়গা অসীম ধরা হয়েছে; আসলে কম-দেখা file আগেই মুছে যেতে পারে, তাতে hit ratio আরও কমে।',
        'Round trip-এর সংখ্যাগুলো উদাহরণ (Dhaka-Singapore 60 ms, London-Singapore 170 ms, কাছের edge 5-10 ms), মাপা benchmark না। প্রতিটা file গড়ে 100 KB।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Readout label="Hit ratio" value={cdn ? `${(hitRatio * 100).toFixed(1)}%` : 'CDN নেই'} />
          <Readout label={`Origin-এ (${edgesCount}টা edge মিলিয়ে)`} value={originRps < 10 ? originRps.toFixed(1) : Math.round(originRps).toLocaleString('en-US')} unit="req/s" tone={cdn ? 'neutral' : 'warn'} />
          <Readout label="Origin থেকে data" value={originGb < 10 ? originGb.toFixed(1) : Math.round(originGb).toLocaleString('en-US')} unit="GB/দিন" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[22rem] text-sm">
            <caption className="mb-1 text-left text-xs opacity-80">নতুন connection-এ একটা ছবির প্রথম byte পর্যন্ত (TCP + TLS 1.3 + request)</caption>
            <thead>
              <tr className="text-left">
                <th className="py-1 pr-2">কোথা থেকে</th>
                <th className="py-1 pr-2">CDN ছাড়া</th>
                <th className="py-1 pr-2">Hit</th>
                <th className="py-1 pr-2">Miss</th>
                <th className="py-1">এখন গড়ে</th>
              </tr>
            </thead>
            <tbody>
              {REGIONS.map((r) => (
                <tr key={r.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                  <td className="py-1 pr-2 font-semibold">{r.label}</td>
                  <td className="whitespace-nowrap py-1 pr-2 font-mono">{firstByteMs(r, false, false)} ms</td>
                  <td className="whitespace-nowrap py-1 pr-2 font-mono">{firstByteMs(r, true, true)} ms</td>
                  <td className="whitespace-nowrap py-1 pr-2 font-mono">{firstByteMs(r, true, false)} ms</td>
                  <td className="whitespace-nowrap py-1 font-mono font-semibold">{Math.round(averageFirstByteMs(r, cdn, hitRatio))} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SimulationFrame>
  );
}
