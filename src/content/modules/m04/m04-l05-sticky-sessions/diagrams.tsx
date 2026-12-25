import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { EVENTS, MODES, NAT_SHARE, POWER_SHARE, POWER_WEIGHT, USERS, simulateSticky, type Mode, type StickyEvent } from './sticky-model';

/* ------------------------------------------------------------------ */
/* Diagram: how a load balancer cookie pins a user, and what a crash does */
/* ------------------------------------------------------------------ */

const app = (id: string, label: string, y: number): DiagramNode => ({
  id, type: 'server', label, x: 600, y,
  info: {
    what: 'Express app-এর একটা copy; পুরোনো admin অংশ session নিজের memory-তে রাখে।',
    why: 'Pool-এর সদস্য; sticky cookie থাকলে একই user বারবার এখানেই আসে।',
    ifFails: 'তার memory-র সব session হারায়; সেই user-রা অন্য server-এ গিয়ে logged out দেখে।',
  },
});

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Browser', x: 0, y: 150,
    info: {
      what: 'দুটো cookie রাখে: app-এর sid আর load balancer-এর lb।',
      why: 'প্রতিটা request-এ দুটোই ফেরত পাঠায়; browser জানে না lb cookie-র মানে কী।',
      ifFails: 'Cookie মুছে দিলে load balancer আবার নতুন করে server বাছে।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load balancer', x: 300, y: 150,
    info: {
      what: 'lb cookie পড়ে; সেই server সুস্থ থাকলে সেখানে পাঠায়, না থাকলে নতুন server বেছে cookie বদলে দেয়।',
      why: 'যাতে memory-তে session রাখা server-এ user ফেরে।',
      ifFails: 'Cookie থাকলেও কাজ হয় না; জোড়ার অন্যটা একই cookie পড়ে একই নিয়মে পাঠায়।',
    },
  },
  app('a1', 'app-1', 30),
  app('a2', 'app-2', 150),
  app('a3', 'app-3', 270),
];

const edges: DiagramEdge[] = [
  { id: 'b-lb', from: 'browser', to: 'lb' },
  { id: 'lb-1', from: 'lb', to: 'a1' },
  { id: 'lb-2', from: 'lb', to: 'a2' },
  { id: 'lb-3', from: 'lb', to: 'a3' },
];

const steps: DiagramStep[] = [
  { text: 'প্রথম request, কোনো cookie নেই। Load balancer তার সাধারণ নিয়মে (round robin) app-2 বাছে।', activeNodes: ['browser', 'lb', 'a2'], activeEdges: ['b-lb', 'lb-2'], states: { a2: 'active' } },
  { text: 'app-2 login সামলায়, session নিজের memory-তে রাখে, আর Set-Cookie: sid=7f3a দেয়। ফেরার পথে load balancer নিজের Set-Cookie: lb=app-2 যোগ করে।', activeNodes: ['lb', 'a2', 'browser'], activeEdges: ['lb-2', 'b-lb'], states: { a2: 'busy' } },
  { text: 'পরের প্রতিটা request-এ browser দুটো cookie পাঠায়। Load balancer lb=app-2 দেখে algorithm না চালিয়েই app-2-এ পাঠায়। Cart কাজ করছে।', activeNodes: ['browser', 'lb', 'a2'], activeEdges: ['b-lb', 'lb-2'], states: { a2: 'active' } },
  { text: 'app-2 crash করল, health check তাকে বাদ দিল। lb=app-2 আর মানা যাচ্ছে না।', activeNodes: ['lb', 'a2'], activeEdges: [], states: { a2: 'down' } },
  { text: 'Load balancer নতুন server বাছে (app-3), আর cookie বদলে lb=app-3 করে। কিন্তু app-3-এর memory-তে sid=7f3a নেই: user logged out, cart খালি।', activeNodes: ['browser', 'lb', 'a3'], activeEdges: ['b-lb', 'lb-3'], states: { a3: 'active', a2: 'down' } },
  { text: 'Session Redis-এ থাকলে একই ঘটনায় কেউ টের পেত না: app-3 Redis থেকে sid=7f3a পড়ত। Sticky শুধু তখন কাজে লাগে যখন state server-এ; state বের করলে sticky-র দরকারই থাকে না।', activeNodes: ['browser', 'lb', 'a1', 'a3'], activeEdges: ['b-lb', 'lb-1', 'lb-3'], states: { a1: 'active', a3: 'active', a2: 'down' } },
];

export function StickyFlowDiagram() {
  return <FlowDiagram title="Load balancer-এর cookie দিয়ে একই server-এ ফেরানো" nodes={nodes} edges={edges} steps={steps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Lab: stickiness methods against crash, deploy and scale out            */
/* ------------------------------------------------------------------ */

export function StickyLab() {
  const [mode, setMode] = useState<Mode>('cookie');
  const [event, setEvent] = useState<StickyEvent>('none');
  const r = useMemo(() => simulateSticky(mode, event), [mode, event]);
  const fair = 1 / r.servers;
  return (
    <SimulationFrame
      title="Sticky lab: কোন পদ্ধতি কোন ঘটনায় কী হারায়"
      instruction="প্রথমে 'Sticky নেই, session memory-তে' দেখো। তারপর cookie আর IP hash, প্রতিটায় চারটা ঘটনা চালাও: crash-এ কতজন logout হয়? 4র্থ server নতুন কত ভাগ পায়? শেষে 'session Redis-এ' দিয়ে একই কাজ করো।"
      controls={
        <div className="space-y-3">
          <Choice label="পদ্ধতি" value={mode} onChange={setMode} options={MODES} />
          <Choice label="ঘটনা" value={event} onChange={setEvent} options={EVENTS} />
        </div>
      }
      simplifications={[
        `${USERS.toLocaleString('en-US')} logged-in user, তিনটা server। ${Math.round(POWER_SHARE * 100)}% user বাকিদের চেয়ে ${POWER_WEIGHT} গুণ বেশি request পাঠায়; ${Math.round(NAT_SHARE * 100)}% user একটা mobile operator-এর একই NAT IP দিয়ে আসে।`,
        'Cookie-তে নতুন session পালা করে বসে। IP hash = hash(IP) % চালু server-এর সংখ্যা। সংখ্যাগুলো ঘটনার ঠিক পরের মুহূর্তের।',
      ]}
    >
      <div className="space-y-4" aria-live="polite">
        <ul className="space-y-1">
          {r.share.map((sh, i) => {
            const name = event === 'crash' ? ['app-1', 'app-3'][i] : `app-${i + 1}`;
            return (
              <li key={name} className="flex items-center gap-2 text-sm">
                <span className="w-14 shrink-0">{name}</span>
                <span className="h-3 rounded bg-[var(--c-server)]" style={{ width: `${sh * 100}%`, minWidth: sh > 0 ? 2 : 0 }} aria-hidden />
                <span className="shrink-0 tabular-nums">{(sh * 100).toFixed(0)}%</span>
                {sh === 0 && <span className="text-sm text-[var(--warn)]">কেউ আসছে না</span>}
              </li>
            );
          })}
        </ul>
        <div className="grid gap-2 sm:grid-cols-2">
          <Readout label="এই ঘটনায় logout হওয়া user" value={r.loggedOutPct.toFixed(1)} unit="%" tone={r.loggedOutPct > 50 ? 'error' : r.loggedOutPct > 0 ? 'warn' : 'ok'} />
          <Readout label="যে request-এ 'login করুন' দেখায়" value={r.brokenRequestPct.toFixed(1)} unit="%" tone={r.brokenRequestPct > 0 ? 'error' : 'ok'} />
          <Readout label="সবচেয়ে ব্যস্ত server, ন্যায্য ভাগের তুলনায়" value={`${r.imbalance.toFixed(2)}x`} tone={r.imbalance > 1.3 ? 'error' : r.imbalance > 1.1 ? 'warn' : 'ok'} />
          <Readout label="ন্যায্য ভাগ" value={(fair * 100).toFixed(0)} unit="%" />
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Diagram: the shop at the end of M04                                    */
/* ------------------------------------------------------------------ */

const archNodes: DiagramNode[] = [
  {
    id: 'cust', type: 'user', label: 'Customer', x: 0, y: 170,
    info: { what: 'Browser বা mobile app।', why: 'শুধু shop.example.com জানে।', ifFails: 'অন্য customer-দের কিছু হয় না।' },
  },
  {
    id: 'dns', type: 'dns', label: 'DNS', x: 220, y: 20,
    info: { what: 'shop.example.com-এর জন্য load balancer-এর ঠিকানা দেয়।', why: 'Server-দের IP আর বাইরে যায় না।', ifFails: 'নতুন visitor ঠিকানা পায় না; তাই DNS-ও কয়েকটা server-এ চলে।' },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'L7 load balancer (managed)', x: 300, y: 170,
    info: {
      what: 'TLS শেষ করে, প্রতিটা request least outstanding requests নিয়মে পাঠায়, প্রতি 10 s-এ /health দেখে, আসল error দেখেও বাদ দেয়, deploy-এ drain করে। কোনো sticky নেই।',
      why: 'M04-এর পাঁচটা lesson-এর সব সিদ্ধান্ত এখানে।',
      ifFails: 'Managed সেবা অনেক machine আর zone-এ চলে; নিজের হলে জোড়া আর floating IP।',
    },
  },
  {
    id: 'apps', type: 'server', label: 'app × 4 (N+1)', x: 620, y: 170,
    info: {
      what: 'Stateless Node.js API; /health আর SIGTERM-এ graceful shutdown আছে।',
      why: '300 request/s-এ একটা বাদ পড়লেও বাকি তিনটা প্রায় 71% ব্যস্ত থাকে।',
      ifFails: 'Load balancer বাদ দেয়; session Redis-এ, তাই কেউ logout হয় না।',
    },
  },
  {
    id: 'redis', type: 'cache', label: 'Redis (session)', x: 900, y: 60,
    info: { what: 'সব server-এর ভাগের session store।', why: 'যেকোনো server যেকোনো user-কে চেনে; sticky লাগে না।', ifFails: 'সবাই logout; তাই এরও copy রাখতে হয় (M06)।' },
  },
  {
    id: 'db', type: 'database', label: 'Database', x: 900, y: 280,
    info: { what: 'Product, order, user-এর আসল data।', why: 'একটাই সত্যের উৎস।', ifFails: 'এখনো single point of failure; replication আসবে M05-এ।' },
  },
];

const archEdges: DiagramEdge[] = [
  { id: 'c-dns', from: 'cust', to: 'dns' },
  { id: 'c-lb', from: 'cust', to: 'lb' },
  { id: 'lb-apps', from: 'lb', to: 'apps' },
  { id: 'apps-redis', from: 'apps', to: 'redis' },
  { id: 'apps-db', from: 'apps', to: 'db' },
];

const archSteps: DiagramStep[] = [
  { text: 'M04-এর শুরুতে ছিল একটা app server। এখন customer DNS থেকে পায় শুধু load balancer-এর ঠিকানা।', activeNodes: ['cust', 'dns'], activeEdges: ['c-dns'] },
  { text: 'L7 load balancer TLS শেষ করে request পড়ে, আর যার কাছে কম request চলছে তাকে দেয় (lesson 2 আর 3)।', activeNodes: ['cust', 'lb', 'apps'], activeEdges: ['c-lb', 'lb-apps'], states: { lb: 'active' } },
  { text: 'চারটা stateless server, একটা বাড়তি। /health আর passive check মরা server সরায়, deploy-এ drain (lesson 4)।', activeNodes: ['lb', 'apps'], activeEdges: ['lb-apps'], states: { apps: 'active' } },
  { text: 'Session Redis-এ, তাই sticky নেই; যেকোনো server যেকোনো user সামলায় (lesson 5)।', activeNodes: ['apps', 'redis'], activeEdges: ['apps-redis'], states: { redis: 'active' } },
  { text: 'বাকি থাকল database: এখনো একটা, আর প্রতিটা request তার কাছে যায়। পরের module সেখান থেকে শুরু।', activeNodes: ['apps', 'db'], activeEdges: ['apps-db'], states: { db: 'busy' } },
];

export function M04ArchitectureDiagram() {
  return <FlowDiagram title="M04-এর শেষে দোকানের চেহারা" nodes={archNodes} edges={archEdges} steps={archSteps} height={380} />;
}
