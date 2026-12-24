import { useMemo, useState } from 'react';
import { COMPONENT_TYPES, STATE_STYLES } from '@/components/diagram/component-types';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramGroup, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { Icon } from '@/components/ui/Icon';
import {
  APP_MS_PER_REQUEST,
  CPU_MS_PER_SECOND,
  DB_MS_PER_REQUEST,
  MACHINE,
  NODE_MAX_CPU_MS,
  REPORT_DB_MS,
  SAFE_UTILIZATION,
  simulateOneServer,
  type ServerStatus,
} from './one-server-model';

/* ------------------------------------------------------------------ */
/* Diagram: one request's journey to the one-server e-commerce app      */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Browser (React)', x: 0, y: 60,
    info: {
      what: 'Customer-এর browser। প্রথমে React app-এর file নামায়, তারপর সেই app API-তে request পাঠিয়ে product, cart, order-এর data আনে।',
      why: 'Web customer-রা এখান থেকেই দোকানে ঢোকে। Traffic-এর একটা উৎস।',
      ifFails: 'একজন user-এর browser বন্ধ হলে শুধু তার কাজ থামে। Server বা অন্য user-দের কিছু হয় না।',
    },
  },
  {
    id: 'mobile', type: 'client', label: 'Mobile App', x: 0, y: 220,
    info: {
      what: 'Android বা iPhone app। HTML নামায় না, শুধু API-তে request পাঠিয়ে JSON নেয়, আর নিজের screen নিজে আঁকে।',
      why: 'Traffic-এর দ্বিতীয় উৎস। একই API web আর mobile দুটোকেই সেবা দেয়।',
      ifFails: 'শুধু সেই phone-এর user আটকায়। Server-এর কিছু হয় না।',
    },
  },
  {
    id: 'dns', type: 'dns', label: 'DNS', x: 230, y: -90,
    info: {
      what: '"shop.example.com" নামটাকে server-এর IP address-এ (যেমন 203.0.113.10) বদলে দেয়।',
      why: 'মানুষ নাম মনে রাখে, কিন্তু network-এ request পাঠাতে লাগে IP address। এই service সাধারণত তোমার server-এ চলে না, domain কেনা কোম্পানি বা আলাদা DNS provider চালায়।',
      ifFails: 'নতুন user দোকানের ঠিকানাই খুঁজে পায় না, যদিও server পুরো ঠিক আছে। যাদের কাছে আগের উত্তর মনে রাখা আছে, তারা কিছুক্ষণ চালাতে পারে। বিস্তারিত M02-এ।',
    },
  },
  {
    id: 'app', type: 'server', label: 'Node.js App', x: 470, y: 140,
    info: {
      what: 'একটা Node.js (Express) process। React app-এর build করা file পাঠায়, API request নেয়, database থেকে data এনে JSON বানায়।',
      why: 'Business-এর সব নিয়ম এখানে: দাম, stock, order। Browser আর mobile দুজনেই এর সাথে কথা বলে।',
      ifFails: 'Process crash করলে website আর API দুটোই বন্ধ, যদিও machine আর database চালু। PM2 বা systemd সাধারণত process আবার চালু করে দেয়।',
    },
  },
  {
    id: 'db', type: 'database', label: 'Database', x: 740, y: 60,
    info: {
      what: 'MongoDB বা PostgreSQL। Product, user, cart, order-এর data disk-এ রাখে আর query-র উত্তর দেয়।',
      why: 'Server restart হলেও data যেন থাকে। App-এর memory-তে রাখলে restart-এ সব হারাত।',
      ifFails: 'App চালু থাকে, কিন্তু প্রায় সব API error দেয়: product দেখা, cart, order কিছুই হয় না।',
    },
  },
  {
    id: 'files', type: 'disk', label: 'ছবি আর log', x: 740, y: 220,
    info: {
      what: 'একই machine-এর disk-এ product-এর ছবি, upload করা file আর log file।',
      why: 'শুরুতে আলাদা storage service না নিয়ে নিজের disk-এ রাখাই কম খরচের।',
      ifFails: 'Disk ভরে গেলে শুধু ছবি না, database-ও আর লিখতে পারে না, কারণ একই disk। তখন order নেওয়াও বন্ধ।',
    },
  },
];

const groups: DiagramGroup[] = [
  { id: 'machine', label: 'একটা server (2 vCPU, 4 GB RAM, 50 GB disk)', x: 440, y: 20, width: 500, height: 290 },
];

const edges: DiagramEdge[] = [
  { id: 'b-dns', from: 'browser', to: 'dns', fromSide: 'top', label: 'IP কী?' },
  { id: 'b-app', from: 'browser', to: 'app', label: 'HTTP' },
  { id: 'm-app', from: 'mobile', to: 'app', label: 'HTTP' },
  { id: 'app-db', from: 'app', to: 'db' },
  { id: 'app-files', from: 'app', to: 'files' },
];

const steps: DiagramStep[] = [
  {
    text: 'Customer browser-এ লিখল shop.example.com। Browser জানে না এই নামের computer কোথায়। তাই আগে DNS-কে জিজ্ঞেস করে: "এই নামের IP address কী?"',
    activeNodes: ['browser', 'dns'],
    activeEdges: ['b-dns'],
  },
  {
    text: 'DNS উত্তর দিল: 203.0.113.10। এটা তোমার server-এর ঠিকানা। Browser উত্তরটা কিছুক্ষণ মনে রাখে, তাই পরের request-এ আবার জিজ্ঞেস করতে হয় না।',
    activeNodes: ['dns'],
    states: { dns: 'active' },
  },
  {
    text: 'Browser সেই IP-তে HTTP request পাঠাল: "GET /"। Node.js app React-এর build করা HTML, JavaScript আর CSS ফেরত পাঠাল। Page-এর কাঠামো তৈরি, কিন্তু product-এর data এখনো নেই।',
    activeNodes: ['browser', 'app'],
    activeEdges: ['b-app'],
    states: { app: 'active' },
  },
  {
    text: 'React app এবার data চাইল: "GET /api/products?page=1"। Node.js database-এ query পাঠাল, database 20টা product ফেরত দিল।',
    activeNodes: ['app', 'db'],
    activeEdges: ['b-app', 'app-db'],
    states: { app: 'active', db: 'active' },
  },
  {
    text: 'Node.js data থেকে JSON response বানিয়ে পাঠাল। Browser সেটা দিয়ে product-এর তালিকা আঁকল। পুরো যাত্রা সাধারণত এক সেকেন্ডের কম।',
    activeNodes: ['browser'],
    activeEdges: ['b-app'],
  },
  {
    text: 'Product-এর ছবি: browser প্রতিটা ছবির জন্য আলাদা request পাঠায়, যেমন "GET /images/42.jpg"। Node.js সেটা একই machine-এর disk থেকে পড়ে পাঠায়।',
    activeNodes: ['app', 'files'],
    activeEdges: ['b-app', 'app-files'],
    states: { files: 'active' },
  },
  {
    text: 'Mobile app-ও আগে DNS থেকে একই IP নেয়, তারপর একই API-তে যায়, একই JSON পায়। পার্থক্য একটাই: সে HTML নামায় না, নিজের screen নিজে আঁকে। একটা backend, দুই রকম client।',
    activeNodes: ['mobile', 'app', 'db'],
    activeEdges: ['m-app', 'app-db'],
    states: { app: 'active', db: 'active' },
  },
  {
    text: 'এবার machine-টা বন্ধ হলো (বিদ্যুৎ, hardware, বা update-এর restart)। App, database, ছবি সব একই box-এ, তাই সব একসাথে বন্ধ। Browser আর mobile দুজনেই অপেক্ষা করতে করতে error দেখায়।',
    states: { app: 'down', db: 'down', files: 'down', browser: 'busy', mobile: 'busy' },
  },
];

export function RequestJourneyDiagram() {
  return (
    <FlowDiagram
      title="একটা request-এর যাত্রা: এক server-এ পুরো দোকান"
      nodes={nodes}
      edges={edges}
      groups={groups}
      steps={steps}
      height={400}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Simulation: everything shares one machine's CPU                      */
/* ------------------------------------------------------------------ */

const num = (value: number) => Math.round(value).toLocaleString('en-US');
const pct = (value: number) => `${Math.round(value * 100)}%`;

const STATUS_LABEL: Record<ServerStatus, string> = {
  ok: 'ঠিক আছে',
  busy: 'চাপে আছে',
  overloaded: 'Overloaded',
  down: 'সব বন্ধ',
};

const STATUS_STATE = { ok: 'active', busy: 'busy', overloaded: 'overloaded', down: 'down' } as const;

/** One stacked bar segment with a visible label, so color is never the only signal. */
interface Segment {
  label: string;
  ms: number;
  color: string;
}

function CpuBar({ title, capacityMs, segments }: { title: string; capacityMs: number; segments: Segment[] }) {
  const used = segments.reduce((sum, s) => sum + s.ms, 0);
  const over = used > capacityMs;
  return (
    <div>
      <p className="flex flex-wrap justify-between gap-x-3 text-sm">
        <span className="font-semibold">{title}</span>
        <span className={over ? 'font-semibold text-error' : 'text-muted'}>
          চাইছে {num(used)} / আছে {num(capacityMs)} ms প্রতি সেকেন্ডে{over && ' (কুলাচ্ছে না)'}
        </span>
      </p>
      <div
        className="mt-1 flex h-5 overflow-hidden rounded-md border border-line bg-surface-2"
        role="img"
        aria-label={`${title}: ${segments.map((s) => `${s.label} ${num(s.ms)} ms`).join(', ')}; মোট ${pct(used / capacityMs)}`}
      >
        {segments.map((s) => (
          <span
            key={s.label}
            className="block h-full transition-[width] duration-300"
            style={{ width: `${Math.min(100, (s.ms / Math.max(used, capacityMs)) * 100)}%`, background: s.color }}
          />
        ))}
      </div>
      <ul className="m-0 mt-1 flex list-none flex-wrap gap-x-4 gap-y-0.5 p-0 text-xs text-muted">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} aria-hidden="true" />
            {s.label}: {num(s.ms)} ms
          </li>
        ))}
      </ul>
    </div>
  );
}

const DOWN_LIST = ['Website খোলে না', 'Mobile app-এর API বন্ধ', 'Database-এ পড়া-লেখা বন্ধ', 'Product-এর ছবি আসে না', 'Order নেওয়া বন্ধ'];

export function OneServerLab() {
  const [users, setUsers] = useState(100);
  const [report, setReport] = useState(false);
  const [down, setDown] = useState(false);

  const result = useMemo(() => simulateOneServer({ onlineUsers: users, reportRunning: report, serverDown: down }), [users, report, down]);
  const appColor = COMPONENT_TYPES.server.color;
  const dbColor = COMPONENT_TYPES.database.color;
  const reportColor = 'var(--warn)';
  const state = STATE_STYLES[STATUS_STATE[result.status]];

  const controls = (
    <>
      <Slider label="একসাথে online user" value={users} min={0} max={6000} step={50} unit="জন" onChange={setUsers} />
      <Toggle
        label="মাসের sales report চালাও"
        checked={report}
        onChange={setReport}
        description="সব order যোগ করার একটা ভারী database query। চলার সময় database প্রতি সেকেন্ডে আরও 800 ms CPU খায়।"
      />
      <Toggle label="Server বন্ধ করো" checked={down} onChange={setDown} description="বিদ্যুৎ গেল, hardware নষ্ট, বা update-এর পর restart।" />
    </>
  );

  return (
    <SimulationFrame
      title="এক server-এ সবাই একই CPU ভাগ করে"
      instruction="User বাড়াও আর দেখো কোন সীমা আগে ভরে। তারপর report চালু করে একই সংখ্যার user-এ দেখো কী বদলায়। শেষে server বন্ধ করো।"
      controls={controls}
      simplifications={[
        `Machine ধরা হয়েছে ${MACHINE.vcpu} vCPU, মানে প্রতি সেকেন্ডে মোট ${num(CPU_MS_PER_SECOND)} ms CPU সময়। RAM আর disk-এর হিসাব এখানে নেই।`,
        `প্রতি request-এ Node.js-এর ${APP_MS_PER_REQUEST} ms আর database-এর ${DB_MS_PER_REQUEST} ms CPU লাগে ধরা হয়েছে। বাস্তবে request-ভেদে অনেক আলাদা, তাই নিজের app-এ মেপে দেখতে হয়।`,
        'প্রতি online user গড়ে 10 সেকেন্ডে একটা request পাঠায় ধরা হয়েছে।',
        `একটা Node.js process সর্বোচ্চ একটা core (${num(NODE_MAX_CPU_MS)} ms প্রতি সেকেন্ডে) ব্যবহার করতে পারে ধরা হয়েছে, কারণ তোমার JavaScript একটা thread-এ চলে।`,
        `Report চলার সময় database-কে প্রতি সেকেন্ডে বাড়তি ${num(REPORT_DB_MS)} ms CPU দিতে হয় ধরা হয়েছে।`,
        'CPU কুলালে উত্তর সাথে সাথে যায়, না কুলালে request লাইনে দাঁড়ায়। বাস্তবে 100%-এর অনেক আগেই latency বাড়তে শুরু করে।',
      ]}
    >
      <div className="space-y-4">
        {down ? (
          <div className="rounded-lg border-2 p-3" style={{ borderColor: 'var(--error)', background: 'var(--error-soft)' }}>
            <p className="flex items-center gap-2 font-semibold" style={{ color: 'var(--error)' }}>
              <Icon name="close" size={18} /> Machine বন্ধ: সবকিছু একসাথে থেমে গেছে
            </p>
            <ul className="m-0 mt-2 grid list-none gap-1 p-0 text-sm sm:grid-cols-2">
              {DOWN_LIST.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Icon name="close" size={14} /> {item}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="space-y-3 rounded-lg border border-line bg-bg p-3">
            <CpuBar
              title={`পুরো machine (${MACHINE.vcpu} vCPU)`}
              capacityMs={CPU_MS_PER_SECOND}
              segments={[
                { label: 'Node.js app', ms: result.appMs, color: appColor },
                { label: 'Database', ms: result.dbMs, color: dbColor },
                ...(report ? [{ label: 'Sales report', ms: result.reportMs, color: reportColor }] : []),
              ]}
            />
            <CpuBar title="Node.js-এর একটা core" capacityMs={NODE_MAX_CPU_MS} segments={[{ label: 'Node.js app', ms: result.appMs, color: appColor }]} />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2" aria-live="polite">
          <Readout label="প্রতি সেকেন্ডে request" value={num(result.rps)} unit="req/s" />
          <Readout label="সবচেয়ে ভরা সীমা" value={down ? '-' : pct(result.utilization)} unit={down ? undefined : result.limit === 'node' ? 'Node core' : 'পুরো CPU'} tone={down || result.utilization > 1 ? 'error' : result.utilization > SAFE_UTILIZATION ? 'warn' : 'ok'} />
          <Readout label="সর্বোচ্চ কতজন online" value={down ? '0' : num(result.maxUsers)} unit="জন" tone="neutral" />
          <Readout label="Machine-এ CPU বাকি" value={down ? '-' : num(Math.max(0, CPU_MS_PER_SECOND - result.appMs - result.dbMs - result.reportMs))} unit={down ? undefined : 'ms/সেকেন্ড'} tone="neutral" />
        </div>

        <p className="rounded-lg px-3 py-2 text-sm" style={{ background: state?.soft }}>
          <strong>{STATUS_LABEL[result.status]}: </strong>
          {down && 'App, database আর ছবি একই machine-এ, তাই একটা জিনিস বন্ধ হওয়ায় পুরো দোকান বন্ধ। এই সমস্যার নাম single point of failure।'}
          {!down && result.status === 'ok' && `সব request সাথে সাথে উত্তর পাচ্ছে। সবচেয়ে ভরা সীমাও ${pct(SAFE_UTILIZATION)}-এর নিচে।`}
          {!down && result.status === 'busy' && `চলছে, কিন্তু ${pct(SAFE_UTILIZATION)}-এর বেশি ভরা। আর একটু traffic এলেই লাইন শুরু হবে।`}
          {!down && result.status === 'overloaded' && 'যত কাজ আসছে, CPU তত দিতে পারছে না। Request লাইনে জমছে, page ধীর হচ্ছে, শেষে timeout।'}
          {!down && (result.limit === 'node'
            ? ' এখন আগে ভরছে Node.js-এর একটা core। Machine-এ CPU বাকি থাকলেও একটা Node process তা ব্যবহার করতে পারে না।'
            : ' এখন আগে ভরছে পুরো machine-এর CPU। App আর database একই CPU-র জন্য কাড়াকাড়ি করছে।')}
        </p>
      </div>
    </SimulationFrame>
  );
}
