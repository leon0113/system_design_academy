import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { PLACES, journey, totalMs, type DnsState, type PhaseId, type PlaceId, type Protocol } from './journey-model';

/* ------------------------------------------------------------------ */
/* Diagram: the full journey, first visit                               */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Browser', x: 0, y: 150,
    info: {
      what: 'Dhaka-র customer-এর browser। URL নেয়, DNS জিজ্ঞেস করে, connection খোলে, HTML পড়ে আর page আঁকে।',
      why: 'যাত্রা এখান থেকে শুরু, এখানেই শেষ। নিজের cache (DNS, HSTS, file) থাকলে অনেক ধাপ বাদ দিতে পারে।',
      ifFails: 'একজন customer-এর সমস্যা, বাকিদের না।',
    },
  },
  {
    id: 'resolver', type: 'dns', label: 'Resolver', x: 200, y: 0,
    info: {
      what: 'ISP বা 1.1.1.1-এর মতো recursive resolver। নামের IP খুঁজে দেয় আর TTL পর্যন্ত মনে রাখে।',
      why: 'Browser নিজে root, TLD, authoritative ঘোরে না; resolver ঘোরে, আর অনেক user-এর জন্য একই উত্তর cache করে।',
      ifFails: 'নাম থেকে IP পাওয়া যায় না, তাই server চালু থাকলেও customer দোকানে পৌঁছায় না।',
    },
  },
  {
    id: 'edge', type: 'cdn', label: 'CDN edge', x: 260, y: 150,
    info: {
      what: 'Dhaka-র কাছের CDN server। Customer-এর TCP আর TLS এখানে শেষ হয়।',
      why: 'কাছে, তাই handshake-এর round trip ছোট। JS, CSS, ছবি নিজের cache থেকে দেয়; HTML আর API origin-এ পাঠায়।',
      ifFails: 'CDN অন্য edge-এ পাঠায়; পুরো CDN সমস্যায় পড়লে আগে থেকে রাখা fallback ছাড়া দোকান বন্ধ দেখায়।',
    },
  },
  {
    id: 'nginx', type: 'proxy', label: 'Nginx', x: 520, y: 150,
    info: {
      what: 'Singapore-এর origin-এ reverse proxy। Static file নিজে দেয়, /api/ যায় Node.js-এ।',
      why: 'TLS, compression, rate limit আর routing এক জায়গায়; app শুধু নিজের কাজ করে।',
      ifFails: 'Edge-এ যা cache আছে তা চলে, কিন্তু HTML আর API কাজ করে না।',
    },
  },
  {
    id: 'node', type: 'server', label: 'Node.js', x: 760, y: 150,
    info: {
      what: 'দোকানের API server। /api/products-এর মতো request-এ database পড়ে JSON বানায়।',
      why: 'যে উত্তর user ভেদে বদলায় (cart, দাম, stock), সেটা এখানেই তৈরি হয়।',
      ifFails: 'Nginx 502 দেয়। Page-এর কাঠামো আসে, কিন্তু product-এর list আসে না।',
    },
  },
  {
    id: 'db', type: 'database', label: 'Database', x: 760, y: 300,
    info: {
      what: 'Product, order আর user-এর data।',
      why: 'যাত্রার সবচেয়ে ভেতরের ধাপ, আর প্রায়ই সবচেয়ে ধীর অংশ।',
      ifFails: 'API ভুল বা ধীর উত্তর দেয়। এটা নিয়ে M05-এ বিস্তারিত।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'b-r', from: 'browser', to: 'resolver' },
  { id: 'b-e', from: 'browser', to: 'edge' },
  { id: 'e-n', from: 'edge', to: 'nginx' },
  { id: 'n-a', from: 'nginx', to: 'node' },
  { id: 'a-d', from: 'node', to: 'db' },
];

const steps: DiagramStep[] = [
  {
    text: 'Customer লিখল shop.example.com, Enter চাপল। Browser আগে দেখে: এই নামের HSTS আছে কি না (থাকলে http:// না, সরাসরি https://), আর page-টা নিজের cache-এ আছে কি না। প্রথমবার, তাই কিছু নেই।',
    activeNodes: ['browser'],
    states: { browser: 'active' },
  },
  {
    text: 'DNS: browser-এর cache-এ IP নেই, তাই resolver-কে জিজ্ঞেস। Resolver root, .com TLD আর authoritative server ঘোরে। উত্তর আসে CNAME: shop.cdn.example.net, যার A record কাছের edge-এর IP 203.0.113.10। সময়: 130 ms।',
    activeNodes: ['browser', 'resolver'],
    activeEdges: ['b-r'],
    states: { resolver: 'busy' },
  },
  {
    text: 'TCP: browser edge-এর 443 port-এ SYN পাঠায়, SYN-ACK আসে। Edge মাত্র 10 ms দূরে, তাই এক round trip = 10 ms।',
    activeNodes: ['browser', 'edge'],
    activeEdges: ['b-e'],
    states: { edge: 'active' },
  },
  {
    text: 'TLS 1.3: ClientHello-তে SNI (shop.example.com) আর ALPN (h2, http/1.1)। Edge ঠিক certificate পাঠায় আর h2 বেছে নেয়। Browser certificate যাচাই করে। আরও এক round trip, 10 ms। এখন connection encrypted, HTTP/2 চলছে।',
    activeNodes: ['browser', 'edge'],
    activeEdges: ['b-e'],
    states: { edge: 'active' },
  },
  {
    text: 'GET /: HTML প্রায়ই বদলায়, তাই origin বলে রেখেছে খুব ছোট cache। Edge আগে থেকে খোলা connection দিয়ে Singapore-এ যায় (60 ms)। TCP আর TLS আবার করতে হয় না।',
    activeNodes: ['edge', 'nginx'],
    activeEdges: ['b-e', 'e-n'],
    states: { edge: 'busy', nginx: 'active' },
  },
  {
    text: 'Nginx location / মিলিয়ে disk থেকে index.html পাঠায় (প্রায় 5 ms), সাথে gzip আর ETag। Edge HTML browser-কে দেয়। এই ধাপ: 10 + 60 + 5 = 75 ms।',
    activeNodes: ['nginx', 'edge', 'browser'],
    activeEdges: ['e-n', 'b-e'],
    states: { nginx: 'active' },
  },
  {
    text: 'Browser HTML পড়ে দেখে app.3f9c2a.js আর style.8e1d47.css লাগবে। একই HTTP/2 connection-এ দুটো একসাথে চায়। নামে hash, তাই লম্বা cache: edge-এ HIT, 10 ms-এ আসে।',
    activeNodes: ['browser', 'edge'],
    activeEdges: ['b-e'],
    states: { browser: 'active', edge: 'active' },
  },
  {
    text: 'JavaScript চালু হয়ে fetch(\'/api/products\') করে। একই connection। Edge-এর নিয়ম: /api/ cache হবে না (BYPASS), তাই সরাসরি origin-এ পাঠায়।',
    activeNodes: ['browser', 'edge', 'nginx'],
    activeEdges: ['b-e', 'e-n'],
    states: { edge: 'busy' },
  },
  {
    text: 'Nginx /api/ মিলিয়ে proxy_pass করে Node.js-এ। Node.js database থেকে product পড়ে JSON বানায় (প্রায় 40 ms)। উত্তর একই পথে ফেরে। এই ধাপ: 10 + 60 + 40 = 110 ms।',
    activeNodes: ['nginx', 'node', 'db'],
    activeEdges: ['n-a', 'a-d'],
    states: { node: 'active', db: 'active' },
  },
  {
    text: 'Browser JSON দিয়ে product-এর তালিকা আঁকে। মোট: 130 + 20 + 75 + 10 + 110 = 345 ms। পরের বার DNS আর JS, CSS cache থেকে আসবে, তাই অনেক কম লাগবে।',
    activeNodes: ['browser'],
    states: { browser: 'active' },
  },
];

export function JourneyFlowDiagram() {
  return <FlowDiagram title="প্রথম visit: Enter থেকে product-এর তালিকা" nodes={nodes} edges={edges} steps={steps} height={440} />;
}

/* ------------------------------------------------------------------ */
/* Lab: where the milliseconds go                                       */
/* ------------------------------------------------------------------ */

const PHASE_COLOR: Record<PhaseId, string> = {
  dns: 'var(--c-network)',
  connect: 'var(--c-security)',
  html: 'var(--c-lb)',
  assets: 'var(--c-cache)',
  api: 'var(--c-server)',
};

const DNS_OPTIONS: { value: DnsState; label: string }[] = [
  { value: 'full', label: 'পুরো খোঁজ (130 ms)' },
  { value: 'resolver', label: 'Resolver-এর cache (10 ms)' },
  { value: 'browser', label: 'Browser-এর cache (0 ms)' },
];

const PROTOCOL_OPTIONS: { value: Protocol; label: string }[] = [
  { value: 'h2', label: 'HTTP/2 (TCP + TLS)' },
  { value: 'h3', label: 'HTTP/3 (QUIC)' },
];

export function JourneyLab() {
  const [place, setPlace] = useState<PlaceId>('dhaka');
  const [cdn, setCdn] = useState(true);
  const [protocol, setProtocol] = useState<Protocol>('h2');
  const [dns, setDns] = useState<DnsState>('full');
  const [repeatVisit, setRepeatVisit] = useState(false);

  const phases = useMemo(() => journey({ place, cdn, protocol, dns, repeatVisit }), [place, cdn, protocol, dns, repeatVisit]);
  const total = totalMs(phases);
  const scaleMax = Math.max(total, 600);
  const biggest = phases.reduce((a, b) => (b.durationMs > a.durationMs ? b : a));

  return (
    <SimulationFrame
      title="Journey lab: millisecond কোথায় যায়"
      instruction="শুরুতে London বেছে CDN বন্ধ করো, মোট সময় দেখো। তারপর CDN চালু করো: কোন ধাপ কমল, কোনটা কমল না? এরপর DNS cache আর ফেরত আসা customer চালু করো, শেষে HTTP/3।"
      controls={
        <>
          <Choice label="Customer কোথায়" value={place} onChange={setPlace} options={PLACES.map((p) => ({ value: p.id, label: p.label }))} />
          <Toggle label="CDN" checked={cdn} onChange={setCdn} description="বন্ধ থাকলে সব কিছু Singapore-এর origin থেকে" />
          <Choice label="DNS" value={dns} onChange={setDns} options={DNS_OPTIONS} />
          <Choice label="Protocol" value={protocol} onChange={setProtocol} options={PROTOCOL_OPTIONS} />
          <Toggle label="ফেরত আসা customer" checked={repeatVisit} onChange={setRepeatVisit} description="Hash-ওয়ালা JS আর CSS browser-এর cache-এ আছে" />
        </>
      }
      simplifications={[
        'শুধু round trip আর server-এর সময় গোনা হয়েছে; bandwidth, HTML parse আর JavaScript চালানোর সময় বাদ।',
        'Round trip উদাহরণ: কাছের edge 10 ms, Dhaka-Singapore 60 ms, London-Singapore 170 ms। Nginx 5 ms, Node.js আর database 40 ms। মাপা benchmark না।',
        'HTTP/3 বাছলে ধরা হয়েছে browser আগে থেকেই জানে (আগের Alt-Svc বা DNS-এর HTTPS record থেকে); আসলে প্রথম visit-এ প্রায়ই TCP-তেই আসে।',
        'Edge থেকে origin-এ connection আগে থেকে খোলা ধরা হয়েছে। HTML প্রতিবার origin থেকে আসে; repeat visit-এও (304 হলেও round trip একই)।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Readout label="মোট সময়" value={total.toLocaleString('en-US')} unit="ms" tone={total > 500 ? 'warn' : 'ok'} />
          <Readout label="সবচেয়ে বড় ধাপ" value={`${biggest.label} · ${biggest.durationMs} ms`} />
          <Readout label="Origin-এ request" value={cdn || repeatVisit ? "2" : "3"} unit="টা" />
        </div>
        <div className="space-y-2" role="list" aria-label="ধাপ অনুযায়ী সময়">
          {phases.map((p) => (
            <div key={p.id} role="listitem" className="grid grid-cols-[6.5rem_1fr] items-center gap-2 text-sm sm:grid-cols-[8rem_1fr]">
              <div className="font-semibold">
                {p.label}
                <div className="font-mono text-xs opacity-80">{p.startMs}–{p.startMs + p.durationMs} ms</div>
              </div>
              <div>
                <div className="relative h-5 rounded" style={{ background: 'var(--surface-2)' }}>
                  <div
                    className="absolute top-0 h-5 rounded"
                    style={{
                      left: `${(p.startMs / scaleMax) * 100}%`,
                      width: `${Math.max(p.durationMs > 0 ? 0.8 : 0, (p.durationMs / scaleMax) * 100)}%`,
                      background: PHASE_COLOR[p.id],
                    }}
                  />
                </div>
                <div className="mt-0.5 text-xs opacity-80">
                  <span className="font-mono font-semibold">{p.durationMs} ms</span> · {p.note}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SimulationFrame>
  );
}
