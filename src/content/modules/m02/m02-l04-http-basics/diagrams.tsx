import { useState } from 'react';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { rawRequest, rawResponse, shopRespond, waterfall, type AppState, type Method, type ShopPath } from './http-model';

/* ------------------------------------------------------------------ */
/* Lab 1: send a request to the shop API, read the raw messages         */
/* ------------------------------------------------------------------ */

const METHODS: { value: Method; label: string }[] = [
  { value: 'GET', label: 'GET' },
  { value: 'POST', label: 'POST' },
  { value: 'PUT', label: 'PUT' },
  { value: 'DELETE', label: 'DELETE' },
];

const PATHS: { value: ShopPath; label: string }[] = [
  { value: '/api/products', label: '/api/products' },
  { value: '/api/products/7', label: '/api/products/7' },
  { value: '/api/products/999', label: '/api/products/999' },
  { value: '/api/orders', label: '/api/orders' },
  { value: '/api/orders/42', label: '/api/orders/42' },
];

const APP_STATES: { value: AppState; label: string }[] = [
  { value: 'up', label: 'চালু' },
  { value: 'down', label: 'বন্ধ' },
  { value: 'slow', label: 'খুব ধীর' },
];

function statusTone(status: number): 'ok' | 'warn' | 'error' | 'neutral' {
  if (status < 300) return 'ok';
  if (status < 400) return 'neutral';
  if (status < 500) return 'warn';
  return 'error';
}

const CLASS_TEXT: Record<string, string> = {
  '2': '2xx: সফল',
  '3': '3xx: অন্য জায়গায় দেখো বা আগেরটাই ব্যবহার করো',
  '4': '4xx: client-এর request-এ সমস্যা; একই request আবার পাঠালে একই ফল',
  '5': '5xx: server-এর দিকে সমস্যা; পরে আবার চেষ্টা করলে হয়তো হবে',
};

export function HttpLab() {
  const [method, setMethod] = useState<Method>('POST');
  const [path, setPath] = useState<ShopPath>('/api/orders');
  const [auth, setAuth] = useState(false);
  const [jsonContentType, setJsonContentType] = useState(true);
  const [validBody, setValidBody] = useState(true);
  const [ifNoneMatch, setIfNoneMatch] = useState(false);
  const [app, setApp] = useState<AppState>('up');

  const req = { method, path, auth, jsonContentType, validBody, ifNoneMatch, app };
  const res = shopRespond(req);
  const tone = statusTone(res.status);

  return (
    <SimulationFrame
      title="HTTP lab: দোকানের API-কে request পাঠাও"
      instruction="শুরুতে login ছাড়া একটা order পাঠানো হচ্ছে: 401। এবার Authorization চালু করো, তারপর Content-Type বন্ধ করো, body ভুল করো। GET /api/products-এ If-None-Match চালু করে দেখো 304। শেষে app server বন্ধ বা ধীর করে দেখো কে উত্তর দেয়।"
      controls={
        <>
          <Choice label="Method" value={method} onChange={setMethod} options={METHODS} />
          <Choice label="Path" value={path} onChange={setPath} options={PATHS} />
          <Toggle label="Authorization header" checked={auth} onChange={setAuth} description="Login করা user-এর token" />
          {method === 'POST' && (
            <>
              <Toggle label="Content-Type: application/json" checked={jsonContentType} onChange={setJsonContentType} />
              <Toggle label="Body ঠিক আছে (qty 2)" checked={validBody} onChange={setValidBody} description="বন্ধ করলে qty 0 যায়" />
            </>
          )}
          {method === 'GET' && path === '/api/products' && (
            <Toggle label="If-None-Match: &quot;v7&quot;" checked={ifNoneMatch} onChange={setIfNoneMatch} description="আগের উত্তরের ETag ফেরত পাঠানো" />
          )}
          <Choice label="App server" value={app} onChange={setApp} options={APP_STATES} />
        </>
      }
      simplifications={[
        'এটা একটা বানানো ছোট API; আসল app-এ route আর নিয়ম আরও অনেক।',
        'Token, Date, Server-এর মতো header ছোট করে বা বাদ দিয়ে দেখানো। Wire-এ প্রতিটা লাইন শেষ হয় \\r\\n দিয়ে, এখানে শুধু নতুন লাইন।',
      ]}
    >
      <div className="space-y-3">
        <div className="grid gap-3">
          <div>
            <p className="text-sm font-semibold">Request (browser → server)</p>
            <pre className="mt-1 overflow-x-auto rounded-md border border-line bg-surface-2 p-2 font-mono text-xs leading-relaxed">{rawRequest(req)}</pre>
          </div>
          <div>
            <p className="text-sm font-semibold">Response ({res.from === 'app' ? 'app server' : 'load balancer'} → browser)</p>
            <pre
              className="mt-1 overflow-x-auto rounded-md border p-2 font-mono text-xs leading-relaxed"
              style={{ borderColor: `var(--${tone === 'neutral' ? 'info' : tone})`, background: `var(--${tone === 'neutral' ? 'info' : tone}-soft)` }}
            >
              {rawResponse(res)}
            </pre>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2" aria-live="polite">
          <Readout label={`Status: ${res.reason}`} value={String(res.status)} tone={tone === 'warn' ? 'neutral' : tone} />
          <Readout label="কে উত্তর দিল" value={res.from === 'app' ? 'App' : 'LB'} />
        </div>
        <p className="text-sm font-semibold">{CLASS_TEXT[String(res.status)[0] ?? '2'] ?? ''}</p>
        <p className="text-sm">{res.why}</p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab 2: one request per connection at a time                          */
/* ------------------------------------------------------------------ */

export function ConnectionLab() {
  const [files, setFiles] = useState(60);
  const [connections, setConnections] = useState(6);
  const [rttMs, setRttMs] = useState(70);
  const w = waterfall(files, connections, rttMs);
  const one = waterfall(files, 1, rttMs);

  return (
    <SimulationFrame
      title="Connection lab: HTTP/1.1-এ একটা connection, এক সময়ে একটা request"
      instruction="একটা page-এ কতগুলো ছোট file, আর browser কয়টা connection খোলে, বদলাও। প্রতিটা সারি একটা connection; প্রতিটা ঘর একটা file, প্রতিটা ঘরে একটা পুরো round trip।"
      controls={
        <>
          <Slider label="Page-এর file" value={files} min={1} max={100} onChange={setFiles} />
          <Slider label="একটা host-এ connection" value={connections} min={1} max={6} onChange={setConnections} />
          <Slider label="Round trip time" value={rttMs} min={10} max={300} step={10} unit="ms" onChange={setRttMs} />
        </>
      }
      simplifications={[
        'প্রতিটা file ছোট ধরা হয়েছে, এক round trip-এই আসে। বড় file-এ আরও সময় লাগে।',
        'Connection আগেই খোলা (keep-alive)। নতুন connection হলে প্রতিটায় handshake আর TLS যোগ হতো।',
        'বেশিরভাগ browser একটা host-এ প্রায় 6টা connection খোলে; এটা নিয়ম না, browser-এর সিদ্ধান্ত।',
      ]}
    >
      <div className="space-y-3">
        <ol className="space-y-1" aria-label="Files carried by each connection">
          {w.lanes.map((lane, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-16 shrink-0 text-xs text-muted">Conn {i + 1}</span>
              <span className="flex flex-wrap gap-0.5">
                {lane.map((f) => (
                  <span
                    key={f}
                    className="inline-block min-w-[1.6rem] rounded border px-0.5 text-center font-mono text-[10px]"
                    style={{ borderColor: 'var(--c-server)', background: 'var(--c-server-soft)' }}
                  >
                    {f}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ol>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="Round trip লাগবে" value={String(w.rounds)} />
          <Readout label="শুধু অপেক্ষার সময়" value={w.totalMs.toLocaleString('en-US')} unit="ms" />
          <Readout label="একটা connection হলে" value={one.totalMs.toLocaleString('en-US')} unit="ms" />
        </div>
        <p className="text-sm">
          {files}টা file ÷ {connections}টা connection = প্রতিটা connection-এ সর্বোচ্চ {w.rounds}টা file, প্রতিটায় {rttMs} ms। প্রতিটা connection পরের request পাঠাতে আগের উত্তর পুরো আসার অপেক্ষা করে; এই অপেক্ষাই HTTP/1.1-এর প্রধান সীমা।
        </p>
      </div>
    </SimulationFrame>
  );
}
