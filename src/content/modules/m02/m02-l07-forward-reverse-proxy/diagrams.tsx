import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { CLIENT_IP, PROXY_IP, clientIp, forwardedFor, proxyRequest, type AppState, type Trust } from './proxy-model';

/* ------------------------------------------------------------------ */
/* Diagram: an office forward proxy and the shop's reverse proxy        */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'laptop', type: 'client', label: 'অফিসের laptop', x: 0, y: 0,
    info: {
      what: 'একটা অফিসের কর্মী browser থেকে দোকানের site খুলছে।',
      why: 'অফিসের IT সব laptop-এর browser-এ proxy-র ঠিকানা বসিয়ে দিয়েছে, তাই প্রতিটা request আগে proxy-তে যায়।',
      ifFails: 'Laptop নিজে ঠিক আছে, কিন্তু proxy বন্ধ হলে কোনো site-ই খুলবে না, কারণ browser সরাসরি যেতে জানে না।',
    },
  },
  {
    id: 'fwd', type: 'proxy', label: 'Forward proxy', x: 260, y: 0,
    info: {
      what: 'অফিসের কর্মীদের হয়ে বাইরের site-এ request পাঠায়। Client-এর পক্ষে কাজ করে।',
      why: 'কোন site খোলা যাবে তার নিয়ম, log, আর বাইরে একটাই নির্দিষ্ট IP। বাইরের site দেখে শুধু proxy-র IP, laptop-এর না।',
      ifFails: 'পুরো অফিসের internet বন্ধ। তাই বড় অফিসে একাধিক proxy থাকে।',
    },
  },
  {
    id: 'phone', type: 'client', label: 'Customer', x: 0, y: 220,
    info: {
      what: 'সাধারণ একজন customer, কোনো proxy ছাড়া সরাসরি দোকানে আসছে।',
      why: 'সে জানে শুধু shop.example.com আর তার একটা IP (203.0.113.10)। পেছনে কয়টা server, জানে না।',
      ifFails: 'একজন customer-এর সমস্যা শুধু তার নিজের।',
    },
  },
  {
    id: 'net', type: 'external', label: 'Internet', x: 520, y: 110,
    info: {
      what: 'অনেক ISP আর router-এর জাল।',
      why: 'দুই proxy-ই এর দুই পাশে বসে: একটা client-এর দিকে, একটা server-এর দিকে।',
      ifFails: 'কোনো পথ বন্ধ হলে router-রা অন্য পথ খোঁজে।',
    },
  },
  {
    id: 'rev', type: 'proxy', label: 'Reverse proxy', x: 780, y: 110,
    info: {
      what: 'দোকানের সামনের দরজা। Customer ভাবে এটাই দোকান। Server-এর পক্ষে কাজ করে।',
      why: 'TLS খোলে, path দেখে ঠিক জায়গায় পাঠায়, static file নিজে দেয়, ভেতরের server লুকিয়ে রাখে, আর আসল client IP header-এ লিখে দেয়।',
      ifFails: 'সব traffic এর ভেতর দিয়ে, তাই এটা বন্ধ মানে পুরো দোকান বন্ধ: একটা single point of failure। তাই সাধারণত দুটো রাখা হয়।',
    },
  },
  {
    id: 'app', type: 'server', label: 'Node.js app', x: 1040, y: 20,
    info: {
      what: 'আসল business logic: product, cart, order। Private network-এ 10.0.0.5:3000।',
      why: 'Internet থেকে সরাসরি পৌঁছানো যায় না; শুধু reverse proxy কথা বলে। TLS, static file, compression নিয়ে মাথা ঘামাতে হয় না।',
      ifFails: 'Reverse proxy 502 Bad Gateway দেয়। Static page তবু খোলে।',
    },
  },
  {
    id: 'static', type: 'disk', label: 'Static files', x: 1040, y: 200,
    info: {
      what: 'React build-এর HTML, JS, CSS আর product-এর ছবি।',
      why: 'এগুলো বদলায় না, তাই Node.js-কে না জাগিয়ে proxy নিজেই disk থেকে দিতে পারে, অনেক দ্রুত।',
      ifFails: 'File হারালে 404; app-এর API তবু চলে।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'l-f', from: 'laptop', to: 'fwd' },
  { id: 'f-n', from: 'fwd', to: 'net' },
  { id: 'p-n', from: 'phone', to: 'net' },
  { id: 'n-r', from: 'net', to: 'rev' },
  { id: 'r-a', from: 'rev', to: 'app', label: '/api/*' },
  { id: 'r-s', from: 'rev', to: 'static', label: '/, /images/*' },
];

const steps: DiagramStep[] = [
  {
    text: 'অফিসের laptop দোকানের site চাইল। Browser-এ proxy বসানো, তাই request আগে গেল অফিসের forward proxy-তে। Proxy নিয়ম দেখল (এই site খোলা যাবে কি না) আর log-এ লিখল।',
    activeNodes: ['laptop', 'fwd'],
    activeEdges: ['l-f'],
    states: { fwd: 'busy' },
  },
  {
    text: 'Forward proxy নিজের নামে request পাঠাল। দোকান দেখছে request এসেছে অফিসের proxy-র IP থেকে, laptop-এর না। Forward proxy client-কে লুকায়।',
    activeNodes: ['fwd', 'net', 'rev'],
    activeEdges: ['f-n', 'n-r'],
    states: { fwd: 'active' },
  },
  {
    text: 'একই সময়ে একজন customer phone থেকে সরাসরি আসছে। সে connect করল 203.0.113.10-এ, ভাবছে এটাই দোকান। আসলে এটা reverse proxy।',
    activeNodes: ['phone', 'net', 'rev'],
    activeEdges: ['p-n', 'n-r'],
    states: { phone: 'active' },
  },
  {
    text: 'Customer চাইল /images/shoe.jpg। Reverse proxy নিয়ম দেখল: ছবি static, তাই নিজেই disk থেকে দিয়ে দিল। Node.js app জানলই না।',
    activeNodes: ['rev', 'static'],
    activeEdges: ['r-s'],
    states: { rev: 'active' },
  },
  {
    text: 'এবার /api/cart। Reverse proxy request-টা private network-এ app-এর কাছে পাঠাল, সাথে X-Forwarded-For: 198.51.100.23 (আসল customer)। App-এর চোখে TCP connection এসেছে proxy থেকে (10.0.0.2)।',
    activeNodes: ['rev', 'app'],
    activeEdges: ['r-a'],
    states: { rev: 'active', app: 'active' },
  },
  {
    text: 'App crash করল। Reverse proxy app-এর port-এ connect করতে পারল না, customer-কে দিল 502 Bad Gateway। ছবি আর home page তবু খুলছে, কারণ ওগুলো proxy নিজে দেয়।',
    activeNodes: ['rev', 'app', 'static'],
    activeEdges: ['r-s'],
    states: { app: 'down', rev: 'busy' },
  },
  {
    text: 'মোট কথা: forward proxy বসে client-দের পাশে, তাদের হয়ে কাজ করে, client-রাই তাকে বেছে নেয়। Reverse proxy বসে server-দের সামনে, server-এর মালিক তাকে বসায়, আর client জানেই না সে আছে।',
    activeNodes: ['fwd', 'rev'],
    states: { fwd: 'active', rev: 'active' },
  },
];

export function ProxyMapDiagram() {
  return <FlowDiagram title="অফিসের forward proxy আর দোকানের reverse proxy" nodes={nodes} edges={edges} steps={steps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Lab: the shop's reverse proxy                                         */
/* ------------------------------------------------------------------ */

const PATHS = [
  { value: '/', label: '/' },
  { value: '/images/shoe.jpg', label: '/images/shoe.jpg' },
  { value: '/api/cart', label: '/api/cart' },
  { value: '/admin', label: '/admin' },
];

const APP_STATES: { value: AppState; label: string }[] = [
  { value: 'up', label: 'চালু' },
  { value: 'slow', label: 'ধীর' },
  { value: 'down', label: 'Crash করেছে' },
];

const TRUSTS: { value: Trust; label: string }[] = [
  { value: 'none', label: 'কাউকে না' },
  { value: 'proxy', label: 'শুধু নিজের proxy' },
  { value: 'all', label: 'সবাইকে' },
];

export function ReverseProxyLab() {
  const [path, setPath] = useState('/api/cart');
  const [app, setApp] = useState<AppState>('up');
  const [slowMs, setSlowMs] = useState(2000);
  const [timeoutMs, setTimeoutMs] = useState(1000);
  const [spoof, setSpoof] = useState(false);
  const [trust, setTrust] = useState<Trust>('proxy');

  const r = proxyRequest(path, app, slowMs, timeoutMs);
  const xff = forwardedFor(spoof);
  const seenIp = clientIp(PROXY_IP, xff, trust);
  const ipCorrect = seenIp === CLIENT_IP;

  return (
    <SimulationFrame
      title="Reverse proxy lab: কে উত্তর দেয়, কোন status, app কাকে দেখে"
      instruction="Path বদলে দেখো কোনটা proxy নিজে দেয় আর কোনটা app-এ যায়। App crash করাও: ছবি তবু খোলে কি? App ধীর করে timeout-এর চেয়ে বেশি করো। শেষে customer-কে নিজের বানানো X-Forwarded-For পাঠাতে দাও আর app-এর বিশ্বাস বদলে দেখো।"
      controls={
        <>
          <Choice label="Customer কোন path চাইছে" value={path} onChange={setPath} options={PATHS} />
          <Choice label="Node.js app" value={app} onChange={setApp} options={APP_STATES} />
          {app === 'slow' && <Slider label="App উত্তর দিতে কত সময় নেয়" value={slowMs} min={100} max={5000} step={100} unit=" ms" onChange={setSlowMs} />}
          <Slider label="Proxy-র timeout" value={timeoutMs} min={200} max={5000} step={100} unit=" ms" onChange={setTimeoutMs} />
          <Toggle label="Customer নিজে X-Forwarded-For: 192.0.2.66 পাঠায়" checked={spoof} onChange={setSpoof} description="Rate limit এড়াতে মিথ্যা IP" />
          <Choice label="App কার X-Forwarded-For বিশ্বাস করে" value={trust} onChange={setTrust} options={TRUSTS} />
        </>
      }
      simplifications={[
        'পেছনে একটাই app server; অনেক server-এ ভাগ করা Load Balancing module-এর বিষয়।',
        'সময়গুলো উদাহরণ: proxy-র hop 1 ms, চালু app 30 ms। আসল সংখ্যা মেপে দেখতে হয়।',
        'App ধীর হলে proxy 504 দেয়, কিন্তু app-এর কাজ থামে না; সেটা এখানে দেখানো হয়নি।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Status" value={String(r.status)} tone={r.status === 200 ? 'ok' : 'error'} />
          <Readout label="সময়" value={String(r.ms)} unit="ms" />
          <Readout label="কে উত্তর দিল" value={r.answeredBy === 'proxy' ? 'Proxy' : 'Node.js app'} />
        </div>
        <p className="text-sm">{r.reason}</p>
        {r.reachedApp && (
          <div className="rounded-md border p-3 text-sm" style={{ borderColor: 'var(--border)', background: 'var(--surface-2)' }}>
            <p className="mb-1 font-semibold">App যা পেল</p>
            <pre className="overflow-x-auto font-mono text-xs leading-relaxed">{`TCP from:        ${PROXY_IP} (proxy)
X-Forwarded-For: ${xff.join(', ')}`}</pre>
            <p className="mt-2">
              App-এর চোখে customer-এর IP: <strong className="font-mono">{seenIp}</strong>{' '}
              {ipCorrect ? '(ঠিক)' : trust === 'none' ? '(ভুল: সব customer একই IP দেখাবে)' : '(ভুল: customer যা খুশি লিখে rate limit পার হলো)'}
            </p>
          </div>
        )}
      </div>
    </SimulationFrame>
  );
}
