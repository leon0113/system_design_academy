/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const edgeCode = `import http from 'node:http';
import express from 'express';

// --- Origin: the shop's own server in Singapore ---
let originHits = 0;
const origin = express();
origin.use((_req, _res, next) => {
  originHits++;
  next();
});
origin.get('/assets/app.3f9a1c.js', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=31536000, immutable').type('js').send('console.log("shop")');
});
origin.get('/api/flash-price', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=2').json({ price: 499 }); // changes often: 2 s
});
origin.get('/api/me', (_req, res) => {
  res.set('Cache-Control', 'private, no-store').json({ name: 'Rahim' }); // one user's data
});
origin.get('/logo.png', (req, res) => {
  res.set('Cache-Control', 'public, max-age=86400').send(\`logo version \${req.query.v}\`);
});
const originServer = origin.listen(4901);

// --- Edge: a tiny CDN server near the user ---
type Entry = { status: number; headers: http.IncomingHttpHeaders; body: Buffer; expires: number; stored: number };
const cache = new Map<string, Entry>(); // cache key = path + query

function maxAge(cc: string | undefined): number | null {
  if (!cc || /private|no-store/.test(cc)) return null; // never store personal responses
  const m = /max-age=(\\d+)/.exec(cc);
  return cc.includes('public') && m ? Number(m[1]) : null;
}

const edge = http.createServer((req, res) => {
  const key = req.url ?? '/';
  if (req.method === 'PURGE') {
    cache.delete(key);
    res.end('purged');
    return;
  }
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) {
    const age = Math.floor((Date.now() - hit.stored) / 1000);
    res.writeHead(hit.status, { ...hit.headers, 'x-cache': 'HIT', age: String(age) });
    res.end(hit.body);
    return;
  }
  http.get({ port: 4901, path: key }, (up) => {
    const chunks: Buffer[] = [];
    up.on('data', (c: Buffer) => chunks.push(c));
    up.on('end', () => {
      const body = Buffer.concat(chunks);
      const ttl = maxAge(up.headers['cache-control']);
      if (ttl !== null) cache.set(key, { status: up.statusCode ?? 200, headers: up.headers, body, expires: Date.now() + ttl * 1000, stored: Date.now() });
      res.writeHead(up.statusCode ?? 502, { ...up.headers, 'x-cache': ttl === null ? 'BYPASS' : 'MISS' });
      res.end(body);
    });
  });
});
edge.listen(4900);

// --- Users ---
async function get(path: string, method = 'GET') {
  const res = await fetch(\`http://127.0.0.1:4900\${path}\`, { method });
  await res.text();
  console.log(\`\${method.padEnd(5)} \${path.padEnd(22)} \${res.headers.get('x-cache') ?? ''}\`);
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

await get('/assets/app.3f9a1c.js');
await get('/assets/app.3f9a1c.js');
await get('/api/flash-price');
await get('/api/flash-price');
await wait(2100); // the 2 s TTL runs out
await get('/api/flash-price');
await get('/api/me');
await get('/api/me');
await get('/logo.png?v=1');
await get('/logo.png?v=2'); // a new URL is a new cache key
await get('/assets/app.3f9a1c.js', 'PURGE');
await get('/assets/app.3f9a1c.js');
console.log(\`\\norigin served \${originHits} of 10 GET requests\`);
edge.close();
originServer.close();
process.exit(0);`;

export const edgeInput = `$ npx tsx edge.ts     # npm i express`;

export const edgeOutput = `GET   /assets/app.3f9a1c.js  MISS
GET   /assets/app.3f9a1c.js  HIT
GET   /api/flash-price       MISS
GET   /api/flash-price       HIT
GET   /api/flash-price       MISS
GET   /api/me                BYPASS
GET   /api/me                BYPASS
GET   /logo.png?v=1          MISS
GET   /logo.png?v=2          MISS
PURGE /assets/app.3f9a1c.js  
GET   /assets/app.3f9a1c.js  MISS

origin served 8 of 10 GET requests`;

export const edgePython = {
  code: `import re
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request, Response

# --- Origin: the shop's own server in Singapore ---
origin = FastAPI()
origin_hits = 0


@origin.middleware("http")
async def count(request: Request, call_next):
    global origin_hits
    origin_hits += 1
    return await call_next(request)


@origin.get("/assets/app.3f9a1c.js")
def app_js():
    return Response('console.log("shop")', media_type="text/javascript", headers={"Cache-Control": "public, max-age=31536000, immutable"})


@origin.get("/api/flash-price")
def flash_price():
    return Response('{"price":499}', media_type="application/json", headers={"Cache-Control": "public, max-age=2"})  # changes often: 2 s


@origin.get("/api/me")
def me():
    return Response('{"name":"Rahim"}', media_type="application/json", headers={"Cache-Control": "private, no-store"})  # one user's data


@origin.get("/logo.png")
def logo(v: str = ""):
    return Response(f"logo version {v}", headers={"Cache-Control": "public, max-age=86400"})


# --- Edge: a tiny CDN server near the user ---
edge = FastAPI()
cache: dict[str, dict] = {}  # cache key = path + query
upstream = httpx.AsyncClient(base_url="http://127.0.0.1:4911")


def max_age(cc: str | None) -> int | None:
    if not cc or re.search("private|no-store", cc):
        return None  # never store personal responses
    m = re.search(r"max-age=(\\d+)", cc)
    return int(m.group(1)) if "public" in cc and m else None


@edge.api_route("/{path:path}", methods=["GET", "PURGE"])
async def serve(path: str, request: Request):
    key = request.url.path + (f"?{request.url.query}" if request.url.query else "")
    if request.method == "PURGE":
        cache.pop(key, None)
        return Response("purged")
    hit = cache.get(key)
    if hit and hit["expires"] > time.time():
        age = int(time.time() - hit["stored"])
        return Response(hit["body"], status_code=hit["status"], headers={"cache-control": hit["cc"], "x-cache": "HIT", "age": str(age)})
    up = await upstream.get(key)
    ttl = max_age(up.headers.get("cache-control"))
    if ttl is not None:
        cache[key] = {"status": up.status_code, "cc": up.headers["cache-control"], "body": up.content, "expires": time.time() + ttl, "stored": time.time()}
    return Response(up.content, status_code=up.status_code, headers={"cache-control": up.headers.get("cache-control", ""), "x-cache": "BYPASS" if ttl is None else "MISS"})


def start(asgi, port: int) -> None:
    server = uvicorn.Server(uvicorn.Config(asgi, port=port, log_level="critical"))
    threading.Thread(target=server.run, daemon=True).start()
    while not server.started:
        time.sleep(0.05)


start(origin, 4911)
start(edge, 4910)


# --- Users ---
def get(path: str, method: str = "GET") -> None:
    res = httpx.request(method, f"http://127.0.0.1:4910{path}")
    print(f"{method:<5} {path:<22} {res.headers.get('x-cache', '')}")


get("/assets/app.3f9a1c.js")
get("/assets/app.3f9a1c.js")
get("/api/flash-price")
get("/api/flash-price")
time.sleep(2.1)  # the 2 s TTL runs out
get("/api/flash-price")
get("/api/me")
get("/api/me")
get("/logo.png?v=1")
get("/logo.png?v=2")  # a new URL is a new cache key
get("/assets/app.3f9a1c.js", "PURGE")
get("/assets/app.3f9a1c.js")
print(f"\\norigin served {origin_hits} of 10 GET requests")`,
  input: `$ python edge.py     # pip install fastapi uvicorn httpx`,
  output: `GET   /assets/app.3f9a1c.js  MISS
GET   /assets/app.3f9a1c.js  HIT
GET   /api/flash-price       MISS
GET   /api/flash-price       HIT
GET   /api/flash-price       MISS
GET   /api/me                BYPASS
GET   /api/me                BYPASS
GET   /logo.png?v=1          MISS
GET   /logo.png?v=2          MISS
PURGE /assets/app.3f9a1c.js  
GET   /assets/app.3f9a1c.js  MISS

origin served 8 of 10 GET requests`,
  note: `Edge-টা FastAPI দিয়ে লেখা, যাতে Node version-এর সাথে লাইন ধরে মেলানো যায়। আসল CDN এই কাজ অনেক বড় আকারে করে, আর ভেতরে প্রায়ই Nginx-এর মতো proxy চালায়।`,
};

export const fallbackCode = `import http from 'node:http';

const ORIGIN = 'http://127.0.0.1:4921';
const CDN = 'http://127.0.0.1:4922';

// Origin always works. The CDN can be healthy, broken (5xx) or stuck (never answers).
let cdnMode: 'healthy' | 'broken' | 'stuck' = 'healthy';
const originServer = http.createServer((_req, res) => res.end('from origin')).listen(4921);
const cdnServer = http
  .createServer((_req, res) => {
    if (cdnMode === 'healthy') res.end('from CDN');
    else if (cdnMode === 'broken') res.writeHead(503).end();
    // stuck: never answer
  })
  .listen(4922);

// Try the CDN first, but never wait more than 300 ms for it; then go to the origin.
async function loadAsset(path: string): Promise<string> {
  try {
    const res = await fetch(CDN + path, { signal: AbortSignal.timeout(300) });
    if (res.ok) return await res.text();
  } catch {
    // timeout or network error: fall through to the origin
  }
  const res = await fetch(ORIGIN + path);
  return await res.text();
}

for (const mode of ['healthy', 'broken', 'stuck'] as const) {
  cdnMode = mode;
  const start = performance.now();
  const body = await loadAsset('/catalog.json');
  console.log(\`CDN \${mode.padEnd(8)} -> \${body.padEnd(12)} after ~\${Math.round((performance.now() - start) / 100) * 100} ms\`);
}
cdnServer.closeAllConnections();
cdnServer.close();
originServer.close();
process.exit(0);`;

export const fallbackInput = `$ npx tsx fallback.ts`;

export const fallbackOutput = `CDN healthy  -> from CDN     after ~0 ms
CDN broken   -> from origin  after ~0 ms
CDN stuck    -> from origin  after ~300 ms`;

export const fallbackPython = {
  code: `import asyncio
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Response
from fastapi.responses import PlainTextResponse

ORIGIN = "http://127.0.0.1:4931"
CDN = "http://127.0.0.1:4932"

# Origin always works. The CDN can be healthy, broken (5xx) or stuck (never answers).
cdn_mode = "healthy"
origin = FastAPI()
cdn = FastAPI()


@origin.get("/{path:path}")
def from_origin(path: str):
    return PlainTextResponse("from origin")


@cdn.get("/{path:path}")
async def from_cdn(path: str):
    if cdn_mode == "healthy":
        return PlainTextResponse("from CDN")
    if cdn_mode == "broken":
        return Response(status_code=503)
    await asyncio.sleep(30)  # stuck: never answer in time


def start(asgi, port: int) -> None:
    server = uvicorn.Server(uvicorn.Config(asgi, port=port, log_level="critical"))
    threading.Thread(target=server.run, daemon=True).start()
    while not server.started:
        time.sleep(0.05)


start(origin, 4931)
start(cdn, 4932)


client = httpx.Client()  # one client, reused: no new connection setup per call


# Try the CDN first, but never wait more than 300 ms for it; then go to the origin.
def load_asset(path: str) -> str:
    try:
        res = client.get(CDN + path, timeout=0.3)
        if res.is_success:
            return res.text
    except httpx.HTTPError:
        pass  # timeout or network error: fall through to the origin
    return client.get(ORIGIN + path).text


for mode in ["healthy", "broken", "stuck"]:
    cdn_mode = mode
    start_t = time.perf_counter()
    body = load_asset("/catalog.json")
    print(f"CDN {mode:<8} -> {body:<12} after ~{round((time.perf_counter() - start_t) * 10) * 100} ms")`,
  input: `$ python fallback.py`,
  output: `CDN healthy  -> from CDN     after ~0 ms
CDN broken   -> from origin  after ~0 ms
CDN stuck    -> from origin  after ~300 ms`,
  note: `httpx-এ timeout=0.3 মানে 300 ms। একটা Client বারবার ব্যবহার করা হয়েছে; প্রতিবার নতুন httpx.get দিলে Windows-এ প্রতিটা call-এ কয়েকশো ms বাড়তি দেখা যায়।`,
};

export const realcdnCode = `// Ask a real public CDN for the same file twice and read its cache headers.
const url = 'https://cdn.jsdelivr.net/npm/react@18.3.1/package.json';

for (const attempt of [1, 2]) {
  const start = performance.now();
  const res = await fetch(url);
  await res.arrayBuffer();
  const h = res.headers;
  const cacheStatus = h.get('cf-cache-status') ?? h.get('x-cache') ?? 'n/a';
  console.log(\`request \${attempt}: \${res.status} in \${Math.round(performance.now() - start)} ms\`);
  console.log(\`  cache status:  \${cacheStatus}\`);
  console.log(\`  age:           \${h.get('age') ?? 'n/a'} s (how long the edge has had it)\`);
  console.log(\`  cache-control: \${h.get('cache-control')}\`);
}`;

export const realcdnInput = `$ npx tsx realcdn.ts     # real internet: numbers will differ`;

export const realcdnOutput = `request 1: 200 in 101 ms
  cache status:  HIT
  age:           3218967 s (how long the edge has had it)
  cache-control: public, max-age=31536000, s-maxage=31536000, immutable
request 2: 200 in 10 ms
  cache status:  HIT
  age:           3218967 s (how long the edge has had it)
  cache-control: public, max-age=31536000, s-maxage=31536000, immutable`;

export const realcdnPython = {
  code: `import time

import httpx

# Ask a real public CDN for the same file twice and read its cache headers.
url = "https://cdn.jsdelivr.net/npm/react@18.3.1/package.json"

with httpx.Client() as client:
    for attempt in [1, 2]:
        start = time.perf_counter()
        res = client.get(url)
        h = res.headers
        cache_status = h.get("cf-cache-status") or h.get("x-cache") or "n/a"
        print(f"request {attempt}: {res.status_code} in {round((time.perf_counter() - start) * 1000)} ms")
        print(f"  cache status:  {cache_status}")
        print(f"  age:           {h.get('age', 'n/a')} s (how long the edge has had it)")
        print(f"  cache-control: {h.get('cache-control')}")`,
  input: `$ python realcdn.py`,
  output: `request 1: 200 in 29 ms
  cache status:  HIT
  age:           3218968 s (how long the edge has had it)
  cache-control: public, max-age=31536000, s-maxage=31536000, immutable
request 2: 200 in 8 ms
  cache status:  HIT
  age:           3218968 s (how long the edge has had it)
  cache-control: public, max-age=31536000, s-maxage=31536000, immutable`,
  note: `httpx.Client একটা connection খোলা রাখে, তাই দ্বিতীয় request-এ TLS handshake লাগে না, যেমন Node-এর fetch-এ।`,
};
