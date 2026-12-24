import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramGroup, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { simulateSeparate, type Layout } from './separate-db-model';

/* ------------------------------------------------------------------ */
/* Diagram: moving the database to its own machine                      */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Browser / App', x: 0, y: 110,
    info: {
      what: 'Customer-এর browser বা mobile app। শুধু app server-এর সাথে কথা বলে, database কোথায় আছে জানেই না।',
      why: 'Traffic-এর উৎস। Database সরানোর পরও এর দিক থেকে কিছু বদলায় না: একই domain, একই API।',
      ifFails: 'শুধু সেই customer-এর কাজ থামে। Server-এর কিছু হয় না।',
    },
  },
  {
    id: 'app', type: 'server', label: 'Node.js App', x: 270, y: 110,
    info: {
      what: 'Express app। Request নেয়, database-এ query পাঠায়, JSON বানিয়ে ফেরত দেয়। Database-এর ঠিকানা পায় DATABASE_URL environment variable থেকে।',
      why: 'Business-এর নিয়ম এখানে। আলাদা হওয়ার পর এই machine-এর পুরো CPU শুধু app-এর।',
      ifFails: 'Website আর API বন্ধ। কিন্তু data নিরাপদ, কারণ data অন্য machine-এ। একই DATABASE_URL দিয়ে নতুন app machine চালু করলেই আবার চলে।',
    },
  },
  {
    id: 'dbLocal', type: 'database', label: 'Database', x: 270, y: 250,
    info: {
      what: 'আগের অবস্থা: database app-এর পাশেই, একই CPU, RAM আর disk ভাগ করে চলে। App তাকে localhost দিয়ে ডাকে।',
      why: 'শুরুতে খরচ আর ঝামেলা কম ছিল, আর query-তে network-এর সময় প্রায় লাগে না।',
      ifFails: 'Database আর app একই machine-এ, তাই machine বন্ধ হলে দুটোই একসাথে যায়। আর ভারী query app-এর CPU-ও খেয়ে ফেলে।',
    },
  },
  {
    id: 'db', type: 'database', label: 'Database server', x: 640, y: 110,
    info: {
      what: 'নিজের machine-এ PostgreSQL বা MongoDB। শুধু private network-এ app server-এর জন্য খোলা, internet থেকে দেখা যায় না।',
      why: 'নিজের CPU, অনেক RAM (যাতে বেশি data memory-তে থাকে) আর দ্রুত disk। App থেকে আলাদা করে বড় করা যায়।',
      ifFails: 'App চালু থাকে কিন্তু প্রায় সব API error দেয়। এটা এখনো single point of failure; সমাধান পরে replica দিয়ে।',
    },
  },
];

const groups: DiagramGroup[] = [
  { id: 'oneBox', label: 'একটা server: app আর database একসাথে', x: 220, y: 60, width: 320, height: 300 },
  { id: 'appBox', label: 'App server (2 vCPU, 4 GB RAM)', x: 220, y: 60, width: 320, height: 160 },
  { id: 'dbBox', label: 'Database server (4 vCPU, 16 GB RAM, SSD)', x: 600, y: 60, width: 300, height: 160 },
];

const edges: DiagramEdge[] = [
  { id: 'b-app', from: 'browser', to: 'app', label: 'HTTPS' },
  { id: 'app-local', from: 'app', to: 'dbLocal', fromSide: 'bottom', toSide: 'top', label: 'localhost' },
  { id: 'app-db', from: 'app', to: 'db', label: 'private network, 10.0.1.25:5432' },
];

const BEFORE = { hiddenNodes: ['db', 'appBox', 'dbBox'], hiddenEdges: ['app-db'] };
const AFTER = { hiddenNodes: ['dbLocal', 'oneBox'], hiddenEdges: ['app-local'] };

const steps: DiagramStep[] = [
  {
    text: 'আগের অবস্থা: একটা machine-এ Node.js app আর database। App database-কে localhost দিয়ে ডাকে, query-র যাওয়া-আসায় প্রায় কোনো সময় লাগে না।',
    activeNodes: ['browser', 'app', 'dbLocal'],
    activeEdges: ['b-app', 'app-local'],
    ...BEFORE,
  },
  {
    text: 'মাস শেষে ভারী sales report চলল। Database CPU খাচ্ছে, আর একই CPU-তে চলা app-ও ধীর। Customer-এর checkout ঘুরছে, যদিও customer-এর সাথে report-এর কোনো সম্পর্ক নেই।',
    activeNodes: ['app', 'dbLocal'],
    states: { app: 'busy', dbLocal: 'overloaded', browser: 'busy' },
    ...BEFORE,
  },
  {
    text: 'Database-কে নিজের machine-এ সরানো হলো। নতুন machine-এ বেশি RAM আর দ্রুত disk, কারণ database-এর এগুলোই বেশি লাগে। App-এর code বদলায়নি, বদলেছে শুধু DATABASE_URL।',
    activeNodes: ['db'],
    states: { db: 'active' },
    ...AFTER,
  },
  {
    text: 'এখন একটা request: browser → app server → private network দিয়ে database server → ফেরত। প্রতিটা query-তে এখন একটা network round trip যোগ হলো, একই data center-এ প্রায় 0.5 ms।',
    activeNodes: ['browser', 'app', 'db'],
    activeEdges: ['b-app', 'app-db'],
    states: { app: 'active', db: 'active' },
    ...AFTER,
  },
  {
    text: 'আবার report চলল। Database server ব্যস্ত, কিন্তু app server-এর CPU আলাদা, তাই page বানানো আর ধীর হয় না। Database-এর query একটু ধীর হতে পারে, কিন্তু চাপ আর app-এর ঘাড়ে পড়ে না।',
    activeNodes: ['db'],
    states: { db: 'busy', app: 'normal' },
    ...AFTER,
  },
  {
    text: 'Database server internet-এ খোলা না। Firewall শুধু app server-এর private IP থেকে port 5432-এ ঢুকতে দেয়। Browser সরাসরি database-এ পৌঁছাতেই পারে না।',
    activeNodes: ['app', 'db'],
    activeEdges: ['app-db'],
    ...AFTER,
  },
  {
    text: 'App server বন্ধ হলো। Website বন্ধ, কিন্তু order, user, product সব data নিরাপদে database server-এ। একই DATABASE_URL দিয়ে নতুন app machine চালু করলেই দোকান আবার খোলে।',
    states: { app: 'down', browser: 'busy', db: 'normal' },
    ...AFTER,
  },
  {
    text: 'Database server বন্ধ হলে? App চালু, কিন্তু প্রায় সব API error দেয়। এখন দুটো machine, আর যেকোনো একটা বন্ধ হলেই দোকান বন্ধ। এই সমস্যার সমাধান পরের lesson-গুলোতে।',
    states: { db: 'down', app: 'busy', browser: 'busy' },
    ...AFTER,
  },
];

export function MoveDatabaseDiagram() {
  return <FlowDiagram title="Database-কে নিজের machine-এ সরানো" nodes={nodes} edges={edges} groups={groups} steps={steps} height={420} />;
}

/* ------------------------------------------------------------------ */
/* Simulation: shared machine vs separate machines                      */
/* ------------------------------------------------------------------ */

const pct = (v: number) => (Number.isFinite(v) ? `${Math.round(v * 100)}%` : '—');
const ms = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : 'overload');
const toneFor = (u: number) => (u >= 1 ? 'error' : u > 0.7 ? 'warn' : 'ok');

const BOTTLENECK_TEXT = {
  node: 'Node.js process-এর একটা core (JavaScript একটা thread-এ চলে)',
  'app-machine': 'App machine-এর CPU',
  'db-machine': 'Database machine-এর CPU',
  'shared-machine': 'একই machine-এর ভাগ করা CPU',
} as const;

export function SeparateDbLab() {
  const [layout, setLayout] = useState<Layout>('together');
  const [users, setUsers] = useState(3000);
  const [queries, setQueries] = useState(5);
  const [report, setReport] = useState(false);
  const [appVcpu, setAppVcpu] = useState('2');
  const [dbVcpu, setDbVcpu] = useState('2');

  const r = useMemo(
    () => simulateSeparate({ layout, onlineUsers: users, queriesPerRequest: queries, reportRunning: report, appVcpu: Number(appVcpu), dbVcpu: Number(dbVcpu) }),
    [layout, users, queries, report, appVcpu, dbVcpu],
  );

  const controls = (
    <>
      <Choice
        label="Database কোথায়"
        value={layout}
        onChange={setLayout}
        options={[
          { value: 'together', label: 'App-এর সাথে একই machine' },
          { value: 'separate', label: 'আলাদা machine' },
        ]}
      />
      <Slider label="একসাথে online user" value={users} min={500} max={8000} step={500} unit="জন" onChange={setUsers} />
      <Slider label="একটা request-এ কয়টা query" value={queries} min={1} max={30} unit="টা" onChange={setQueries} />
      <Toggle label="মাস শেষের ভারী report চলছে" checked={report} onChange={setReport} description="Database-এর 0.8 vCPU সমান কাজ নেয়, যতক্ষণ চলে।" />
      <Choice
        label={layout === 'together' ? 'Machine-এর আকার' : 'App machine-এর আকার'}
        value={appVcpu}
        onChange={setAppVcpu}
        options={[
          { value: '2', label: '2 vCPU' },
          { value: '4', label: '4 vCPU' },
        ]}
      />
      {layout === 'separate' && (
        <Choice
          label="Database machine-এর আকার"
          value={dbVcpu}
          onChange={setDbVcpu}
          options={[
            { value: '2', label: '2 vCPU' },
            { value: '4', label: '4 vCPU' },
            { value: '8', label: '8 vCPU' },
          ]}
        />
      )}
    </>
  );

  const netShare = Number.isFinite(r.responseMs) ? r.networkMs / r.responseMs : 0;

  return (
    <SimulationFrame
      title="Lab: একই machine বনাম আলাদা machine"
      instruction="প্রথমে একই machine রেখে report চালু করো, response time দেখো। তারপর 'আলাদা machine' বাছো, আবার দেখো। শেষে query-র সংখ্যা 30 করো: network-এর খরচ কোথায় যায় দেখো।"
      controls={controls}
      simplifications={[
        'ধরা হয়েছে: একজন online user প্রতি 10 সেকেন্ডে একটা request পাঠায়; একটা request-এ app-এর 2 ms CPU; একটা query-তে database-এর 0.2 ms CPU।',
        'Network round trip: একই machine-এ 0.05 ms, একই data center-এর private network-এ 0.5 ms। আসল সংখ্যা তোমার cloud আর setup-এ আলাদা হবে।',
        'Response time = কাজের সময় ÷ (1 − utilization), যা "যত ভরা, তত লাইন" ধারণাটা দেখায়। RAM, disk আর connection-এর সীমা এখানে নেই।',
        'App একটা Node.js process, তাই machine বড় হলেও app-এর JavaScript একটা core-এর বেশি পায় না। একাধিক process চালানো পরে শিখবে।',
      ]}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="গড় response time" value={ms(r.responseMs)} unit={Number.isFinite(r.responseMs) ? 'ms' : ''} tone={Number.isFinite(r.responseMs) ? (r.responseMs > 15 ? 'warn' : 'ok') : 'error'} />
          <Readout label="App-এর CPU" value={pct(r.appUtil)} tone={toneFor(r.appUtil)} />
          <Readout label="Database-এর CPU" value={pct(r.dbUtil)} tone={toneFor(r.dbUtil)} />
          <Readout label="সর্বোচ্চ online user" value={r.maxUsers.toLocaleString('en-US')} unit="জন" />
          <Readout label="Network-এ যায়" value={Number.isFinite(r.responseMs) ? `${r.networkMs.toFixed(1)} ms (${pct(netShare)})` : '—'} />
          <Readout label="মোট vCPU (খরচ)" value={String(r.vcpuTotal)} />
        </div>
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
          প্রথমে যেটা ফুরাবে: <strong>{BOTTLENECK_TEXT[r.bottleneck]}</strong>।{' '}
          {layout === 'together' && report && 'Report আর customer একই CPU ভাগ করছে, তাই report চললে সবার page ধীর।'}
          {layout === 'separate' && report && 'Report শুধু database machine-কে ব্যস্ত রাখছে; app-এর CPU একই আছে।'}
          {layout === 'separate' && queries >= 15 && ' একটা request-এ অনেক query: প্রতিটায় 0.5 ms network, তাই একসাথে আনা (batch বা join) এখন আরও জরুরি।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
