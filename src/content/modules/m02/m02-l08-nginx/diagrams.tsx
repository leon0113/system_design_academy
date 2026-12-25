import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { matchLocation, shopLocations, upstreamUri } from './nginx-model';

/* ------------------------------------------------------------------ */
/* Diagram: one request through Nginx, and a reload                     */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Browser', x: 0, y: 130,
    info: {
      what: 'Customer-এর browser, https://shop.example.com খুলছে।',
      why: 'সে জানে শুধু একটা IP আর port 443। পেছনে কী আছে জানে না।',
      ifFails: 'একজন customer-এর সমস্যা শুধু তার নিজের।',
    },
  },
  {
    id: 'nginx', type: 'proxy', label: 'Nginx', x: 260, y: 130,
    info: {
      what: 'একটা master process (config পড়ে, worker চালায়) আর কয়েকটা worker (প্রতিটা হাজারো connection একসাথে সামলায়)।',
      why: 'TLS, server আর location বাছাই, static file, gzip, rate limit, timeout, তারপর দরকার হলে app-এ পাঠানো: সব এক জায়গায়।',
      ifFails: 'Nginx বন্ধ মানে পুরো site বন্ধ। Config-এ ভুল থাকলে reload ব্যর্থ হয়, কিন্তু পুরোনো worker চলতে থাকে; তাই reload-এর আগে nginx -t।',
    },
  },
  {
    id: 'disk', type: 'disk', label: 'React build', x: 540, y: 0,
    info: {
      what: '/var/www/shop/dist: index.html, hash করা JS আর CSS, ছবি।',
      why: 'sendfile চালু থাকলে Nginx kernel-কে দিয়ে disk থেকে সরাসরি network-এ file পাঠায়; Node.js-কে লাগে না।',
      ifFails: 'File না থাকলে 404, বা try_files-এর নিয়মে index.html।',
    },
  },
  {
    id: 'app1', type: 'server', label: 'App 1 :3000', x: 540, y: 130,
    info: {
      what: 'একটা Node.js process, 127.0.0.1:3000-এ।',
      why: 'শুধু /api/* পায়। Internet থেকে সরাসরি পৌঁছানো যায় না।',
      ifFails: 'Nginx connect করতে না পারলে, GET-এর মতো নিরাপদ request পরের server-এ আবার চেষ্টা করে; POST নিজে থেকে আবার পাঠায় না।',
    },
  },
  {
    id: 'app2', type: 'server', label: 'App 2 :3001', x: 540, y: 260,
    info: {
      what: 'একই app-এর দ্বিতীয় process।',
      why: 'একটা restart বা crash হলে অন্যটা চালু থাকে; দুটোয় পালা করে request যায়।',
      ifFails: 'দুটোই বন্ধ হলে Nginx 502 দেয়।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'b-n', from: 'browser', to: 'nginx' },
  { id: 'n-d', from: 'nginx', to: 'disk', label: '/, /assets/*' },
  { id: 'n-1', from: 'nginx', to: 'app1', label: '/api/*' },
  { id: 'n-2', from: 'nginx', to: 'app2', label: '/api/*' },
];

const steps: DiagramStep[] = [
  {
    text: 'Browser port 443-এ connect করল। Nginx TLS handshake করল, SNI দেখে shop.example.com-এর certificate দিল। তারপর Host header দেখে ঠিক server block বাছল।',
    activeNodes: ['browser', 'nginx'],
    activeEdges: ['b-n'],
    states: { nginx: 'active' },
  },
  {
    text: 'Request: GET /assets/app.3f9a1c.js। Location-এর নিয়মে /assets/ block জিতল। Nginx disk থেকে file পড়ল, gzip করল, Cache-Control: max-age=31536000 লাগাল। কোনো app জাগল না।',
    activeNodes: ['nginx', 'disk'],
    activeEdges: ['n-d'],
    states: { nginx: 'active', disk: 'active' },
  },
  {
    text: 'Request: GET /api/cart। /api/ block জিতল। upstream-এর প্রথম পালা App 1-এর। Nginx আগে খোলা একটা keep-alive connection দিয়ে পাঠাল, X-Forwarded-For আর X-Forwarded-Proto সহ।',
    activeNodes: ['nginx', 'app1'],
    activeEdges: ['n-1'],
    states: { app1: 'active' },
  },
  {
    text: 'পরের API request গেল App 2-তে। Default-এ Nginx পালা করে দেয় (round robin)। অন্য নিয়ম Load Balancing module-এ।',
    activeNodes: ['nginx', 'app2'],
    activeEdges: ['n-2'],
    states: { app2: 'active' },
  },
  {
    text: 'App 1 crash করল। পরের GET App 1-এ connect করতে ব্যর্থ। GET নিরাপদ, তাই Nginx নিজেই App 2-তে আবার পাঠাল; customer কিছু টের পেল না। App 1 কিছুক্ষণের জন্য বাদ।',
    activeNodes: ['nginx', 'app1', 'app2'],
    activeEdges: ['n-2'],
    states: { app1: 'down', app2: 'active' },
  },
  {
    text: 'নতুন config deploy: nginx -t (ভুল আছে কি না), তারপর nginx -s reload। Master নতুন config পড়ে নতুন worker চালু করল; পুরোনো worker চলতি request শেষ করে বিদায় নিল। একটা connection-ও কাটল না।',
    activeNodes: ['nginx'],
    states: { nginx: 'busy', app1: 'normal' },
  },
];

export function NginxFlowDiagram() {
  return <FlowDiagram title="Nginx-এর ভেতর দিয়ে একটা request, আর একটা reload" nodes={nodes} edges={edges} steps={steps} height={400} />;
}

/* ------------------------------------------------------------------ */
/* Lab: which location wins?                                             */
/* ------------------------------------------------------------------ */

const URIS = [
  '/health',
  '/health/db',
  '/products/42',
  '/api/products?page=2',
  '/api/v2/products',
  '/api/v2/logo.png',
  '/assets/logo.png',
  '/images/SHOE.JPG',
].map((u) => ({ value: u, label: u }));

export function LocationLab() {
  const [uri, setUri] = useState('/api/v2/products');
  const [caret, setCaret] = useState(true);

  const locations = shopLocations(caret);
  const { winner, steps } = matchLocation(uri, locations);
  const sent = winner ? upstreamUri(uri, winner) : null;

  return (
    <SimulationFrame
      title="Location lab: কোন block জিতবে?"
      instruction="একটা URI বাছো আর দেখো Nginx ধাপে ধাপে কোন location বাছে। /api/v2/logo.png দেখো: লম্বা prefix থাকা সত্ত্বেও regex জেতে। তারপর /assets/-এর ^~ বন্ধ করে /assets/logo.png আবার দেখো।"
      controls={
        <>
          <Choice label="Request URI" value={uri} onChange={setUri} options={URIS} />
          <Toggle label="/assets/ block-এ ^~" checked={caret} onChange={setCaret} description="চালু থাকলে এই prefix মিললে regex দেখা হয় না" />
        </>
      }
      simplifications={[
        'Nested location আর named location (@name) বাদ। নিয়মগুলো আসল Nginx 1.30-এ চালিয়ে মিলিয়ে দেখা হয়েছে।',
        'proxy_pass-এ variable থাকলে URI-র নিয়ম আলাদা; এখানে শুধু সাধারণ রূপ।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <ol className="space-y-1 font-mono text-xs sm:text-sm">
          {locations.map((l) => {
            const won = winner?.id === l.id;
            return (
              <li
                key={l.id}
                className="rounded-md border px-3 py-1.5"
                style={{ borderColor: won ? 'var(--ok)' : 'var(--border)', background: won ? 'var(--ok-soft)' : 'transparent' }}
              >
                <span className="font-semibold">
                  location {l.modifier ? `${l.modifier} ` : ''}
                  {l.pattern}
                </span>
                {l.proxyPass && <span className="block whitespace-nowrap pl-4">→ proxy_pass {l.proxyPass}</span>}
                {won && <span className="ml-2 font-sans font-semibold">জিতল</span>}
                <span className="block font-sans text-xs opacity-80">{l.does}</span>
              </li>
            );
          })}
        </ol>
        <div className="rounded-md border p-3 text-sm" style={{ borderColor: 'var(--border)', background: 'var(--surface-2)' }}>
          <p className="mb-1 font-semibold">Nginx যেভাবে বাছল</p>
          <ol className="list-decimal space-y-0.5 pl-5">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Readout label="যে block জিতল" value={winner ? `${winner.modifier ? `${winner.modifier} ` : ''}${winner.pattern}` : 'কোনোটা না (404)'} />
          <Readout label="App যে URI পায়" value={sent ?? 'App-এ যায় না'} />
        </div>
      </div>
    </SimulationFrame>
  );
}
