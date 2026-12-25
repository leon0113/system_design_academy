import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { LazyLineChart } from '@/components/simulation/LazyLineChart';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { DETECT_S, NOTICE_S, RESTART_S, dnsShares, failover, type Method } from './lb-model';

/* ------------------------------------------------------------------ */
/* Diagram: one public address in front of private servers             */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'user', type: 'user', label: 'Customer', x: 0, y: 140,
    info: {
      what: 'Browser বা mobile app, যে shop.example.com খোলে।',
      why: 'শুধু একটা ঠিকানা জানে; পেছনে কয়টা server, জানে না।',
      ifFails: 'অন্য customer-দের কিছু হয় না।',
    },
  },
  {
    id: 'dns', type: 'dns', label: 'DNS', x: 0, y: 0,
    info: {
      what: 'shop.example.com-এর উত্তরে load balancer-এর public IP (203.0.113.10) দেয়।',
      why: 'App server যোগ বা বাদ দিলেও DNS বদলাতে হয় না, তাই TTL-এর অপেক্ষাও নেই।',
      ifFails: 'নতুন customer ঠিকানা পায় না; যাদের cache-এ আছে তারা চলে।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load balancer', x: 280, y: 140,
    info: {
      what: 'একমাত্র public ঠিকানা। প্রতিটা request নিয়ে pool-এর একটা সুস্থ server-এ পাঠায়।',
      why: 'Server বাড়ানো, কমানো, বা একটা মরে যাওয়া customer টের পায় না।',
      ifFails: 'সব বন্ধ। তাই load balancer নিজেও জোড়ায় বা cloud-এর managed সেবায় চলে (lesson 4)।',
    },
  },
  {
    id: 'a1', type: 'server', label: 'app-1 (10.0.1.11)', x: 560, y: 20,
    info: {
      what: 'Node.js app-এর একটা copy, private IP-তে।',
      why: 'Internet থেকে সরাসরি পৌঁছানো যায় না, শুধু load balancer পারে।',
      ifFails: 'Load balancer এটাকে বাদ দেয়, বাকি দুটো কাজ নেয়।',
    },
  },
  {
    id: 'a2', type: 'server', label: 'app-2 (10.0.1.12)', x: 560, y: 140,
    info: {
      what: 'একই code-এর আরেকটা copy।',
      why: 'Stateless, তাই যেকোনো request যেকোনো copy নিতে পারে।',
      ifFails: 'Load balancer এটাকে বাদ দেয়।',
    },
  },
  {
    id: 'a3', type: 'server', label: 'app-3 (10.0.1.13)', x: 560, y: 260,
    info: {
      what: 'তৃতীয় copy, sale-এর আগে যোগ করা।',
      why: 'Pool-এ যোগ করলেই load balancer তাকে কাজ দিতে শুরু করে।',
      ifFails: 'Load balancer এটাকে বাদ দেয়।',
    },
  },
  {
    id: 'db', type: 'database', label: 'Database', x: 840, y: 140,
    info: {
      what: 'সব copy-র ভাগের data।',
      why: 'App server-এ state না রাখায় copy বাড়ানো যায় (M01)।',
      ifFails: 'সব copy অচল। এর সমাধান replication, Module 5-এ।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'u-d', from: 'user', to: 'dns' },
  { id: 'u-l', from: 'user', to: 'lb' },
  { id: 'l-1', from: 'lb', to: 'a1' },
  { id: 'l-2', from: 'lb', to: 'a2' },
  { id: 'l-3', from: 'lb', to: 'a3' },
  { id: '1-d', from: 'a1', to: 'db' },
  { id: '2-d', from: 'a2', to: 'db' },
  { id: '3-d', from: 'a3', to: 'db' },
];

const steps: DiagramStep[] = [
  { text: 'Customer shop.example.com চাইল। DNS দিল একটাই IP: load balancer-এর 203.0.113.10।', activeNodes: ['user', 'dns'], activeEdges: ['u-d'] },
  { text: 'Request গেল load balancer-এ। পেছনের তিনটা server-এর ঠিকানা customer কখনো দেখে না।', activeNodes: ['user', 'lb'], activeEdges: ['u-l'], states: { lb: 'active' } },
  { text: 'Load balancer pool থেকে পালা অনুযায়ী app-2 বাছল, আর তার private IP 10.0.1.12-এ পাঠাল।', activeNodes: ['lb', 'a2'], activeEdges: ['l-2'], states: { a2: 'busy' } },
  { text: 'app-2 database থেকে product পড়ে উত্তর দিল; উত্তর load balancer হয়ে customer-এ।', activeNodes: ['a2', 'db', 'lb', 'user'], activeEdges: ['2-d', 'l-2', 'u-l'], states: { a2: 'active' } },
  { text: 'app-2 crash করল। পরের request-এ load balancer connect করতে পারল না; app-2-কে pool থেকে বাদ দিল আর একই request app-3-এ পাঠাল।', activeNodes: ['lb', 'a2', 'a3'], activeEdges: ['l-3'], states: { a2: 'down', a3: 'busy' } },
  { text: 'এখন থেকে request যায় app-1 আর app-3-এ। Customer কিছুই টের পেল না, DNS-ও বদলাতে হয়নি।', activeNodes: ['lb', 'a1', 'a3'], activeEdges: ['l-1', 'l-3'], states: { a2: 'down', a1: 'active', a3: 'active' } },
];

export function LoadBalancerFlowDiagram() {
  return <FlowDiagram title="একটা public ঠিকানা, পেছনে private server" nodes={nodes} edges={edges} steps={steps} height={420} />;
}

/* ------------------------------------------------------------------ */
/* Lab: one server dies — single server, DNS round robin, load balancer */
/* ------------------------------------------------------------------ */

const METHODS: { value: Method; label: string }[] = [
  { value: 'single', label: 'একটাই server' },
  { value: 'dns', label: 'DNS round robin' },
  { value: 'lb', label: 'Load balancer' },
];

export function FailoverCompareLab() {
  const [method, setMethod] = useState<Method>('dns');
  const [servers, setServers] = useState(3);
  const [ttl, setTtl] = useState(300);
  const [bigResolver, setBigResolver] = useState(false);
  const [util, setUtil] = useState(60);
  const o = failover({ method, servers, ttlSeconds: ttl, bigResolver, utilization: util });
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  return (
    <SimulationFrame
      title="Failover lab: একটা server মরলে কে কতক্ষণ ভোগে"
      instruction="1 মিনিটে একটা server মারা যায়, chart 10 মিনিটের। তিনটা পদ্ধতি পালা করে দেখো। DNS-এ TTL কমাও আর বড় resolver চালু করো। Load balancer-এ server 2টা করে ব্যস্ততা 60% রাখো: বাকিটার কী হয়?"
      controls={
        <div className="space-y-3">
          <Choice label="ভাগ করার পদ্ধতি" value={method} onChange={setMethod} options={METHODS} />
          {method !== 'single' && <Slider label="Server" value={servers} min={2} max={6} onChange={setServers} unit="টা" />}
          {method === 'dns' && (
            <>
              <Slider label="DNS TTL" value={ttl} min={30} max={3600} step={30} onChange={setTtl} unit="s" />
              <Toggle label="একটা বড় ISP-এর resolver" checked={bigResolver} onChange={setBigResolver} description="65% user একই উত্তর cache করে" />
            </>
          )}
          {method === 'lb' && <Slider label="মরার আগে প্রতিটা server ব্যস্ত" value={util} min={10} max={90} step={5} onChange={setUtil} unit="%" />}
        </div>
      }
      simplifications={[
        `কেউ টের পেয়ে কাজ করতে ${NOTICE_S} s; একটা server আবার চালু করতে ${RESTART_S} s; load balancer-এর health check ${DETECT_S} s-এ টের পায়।`,
        'DNS-এ ধরা হয়েছে client মরা IP-তেই চেষ্টা করে যায়। কিছু browser connection না পেলে তালিকার পরের IP চেষ্টা করে, কিন্তু অনেক app আর SDK করে না, আর ধীর server-এ সেটাও কাজে আসে না।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Readout label="মরা server-এ যায় এমন request" value={pct(o.deadShare)} tone={o.deadShare > 0.5 ? 'error' : 'warn'} />
          <Readout label="কতক্ষণ ব্যর্থ" value={String(o.failSeconds)} unit="s" tone={o.failSeconds > 60 ? 'error' : 'ok'} />
          <Readout label="10 মিনিটে মোট ব্যর্থ" value={pct(o.failedInWindow)} tone={o.failedInWindow > 0.05 ? 'error' : o.failedInWindow > 0.005 ? 'warn' : 'ok'} />
        </div>
        {o.survivorUtilization !== null && (
          <Readout
            label="বাকি প্রতিটা server এখন ব্যস্ত"
            value={o.survivorUtilization.toFixed(0)}
            unit="%"
            tone={o.survivorUtilization > 100 ? 'error' : o.survivorUtilization > 85 ? 'warn' : 'ok'}
          />
        )}
        <LazyLineChart
          data={o.points}
          xKey="t"
          xLabel="সময় (s)"
          yLabel="ব্যর্থ request"
          formatY={(v) => `${v}%`}
          marker={{ x: 60, label: 'server মরল' }}
          series={[{ key: 'failed', label: 'ব্যর্থ request', color: 'var(--error)', curve: 'stepAfter' }]}
          height={220}
        />
        {o.survivorUtilization !== null && o.survivorUtilization > 100 && (
          <p className="text-sm">বাকিরা মরা server-এর ভাগ নিতে পারছে না: তারাও ধীর হবে, হয়তো একে একে পড়বে। Copy থাকলেই হয় না, খালি জায়গাও লাগে।</p>
        )}
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: why DNS round robin is not even                                 */
/* ------------------------------------------------------------------ */

export function DnsSkewLab() {
  const [big, setBig] = useState(60);
  const rest = 100 - big;
  const resolvers = [
    { name: 'ISP-A', users: big * 100 },
    { name: 'ISP-B', users: Math.round(rest * 0.625) * 100 },
    { name: 'ISP-C', users: Math.round(rest * 0.25) * 100 },
    { name: 'office', users: (rest - Math.round(rest * 0.625) - Math.round(rest * 0.25)) * 100 },
  ];
  const windows = dnsShares(resolvers, 3, 3);
  return (
    <SimulationFrame
      title="DNS skew lab: সমান ভাগ কেন হয় না"
      instruction="DNS প্রতিটা প্রশ্নে তিনটা IP ঘুরিয়ে দেয়, কিন্তু প্রশ্ন করে resolver, user না। সবচেয়ে বড় ISP-এর ভাগ বাড়াও আর কমাও: একটা TTL-এ একটা server কতটা চাপ পায়?"
      controls={<Slider label="সবচেয়ে বড় ISP-এর user" value={big} min={25} max={90} step={5} onChange={setBig} unit="%" />}
      simplifications={['চারটা resolver, প্রতিটা প্রতি TTL-এ একবার প্রশ্ন করে আর তার সব user প্রথম IP-টা ব্যবহার করে। বাকি user ISP-B, ISP-C আর office-এ 5:2:1 অনুপাতে।']}
    >
      <div className="space-y-2" aria-live="polite">
        {windows.map((w, i) => (
          <div key={i}>
            <p className="text-sm font-semibold">TTL window {i + 1}</p>
            <div className="grid grid-cols-3 gap-2">
              {w.map((share, s) => (
                <Readout key={s} label={`Server .1${s + 1}`} value={`${Math.round(share * 100)}%`} tone={share > 0.5 ? 'error' : share > 0.4 ? 'warn' : 'neutral'} />
              ))}
            </div>
          </div>
        ))}
        <p className="text-sm">আদর্শ ভাগ প্রতিটায় 33%। Load balancer প্রতিটা request ধরে ভাগ করে, তাই এই ঝোঁক থাকে না।</p>
      </div>
    </SimulationFrame>
  );
}
