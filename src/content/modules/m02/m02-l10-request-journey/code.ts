/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const timingCode = `import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';

const HOST = 'cdn.jsdelivr.net';
const PATH = '/npm/react@19.0.0/package.json';

const ms = (from: number) => \`\${Math.round(performance.now() - from)} ms\`.padStart(7);

// Send one HEAD request on an open TLS socket and wait for the end of the headers.
function head(socket: tls.TLSSocket): Promise<string> {
  return new Promise((resolve) => {
    let text = '';
    const onData = (chunk: Buffer) => {
      text += chunk.toString('latin1');
      if (text.includes('\\r\\n\\r\\n')) {
        socket.off('data', onData);
        resolve(text.split('\\r\\n\\r\\n')[0]!);
      }
    };
    socket.on('data', onData);
    socket.write(\`HEAD \${PATH} HTTP/1.1\\r\\nHost: \${HOST}\\r\\nConnection: keep-alive\\r\\n\\r\\n\`);
  });
}

// 1. DNS: name -> IP (the OS cache may already know it)
let t = performance.now();
const { address } = await dns.lookup(HOST, { family: 4 });
console.log(\`DNS      \${ms(t)}   \${HOST} -> \${address}\`);

// 2. TCP: three-way handshake with port 443
t = performance.now();
const raw = net.connect(443, address);
await new Promise((ok) => raw.once('connect', ok));
console.log(\`TCP      \${ms(t)}   connected\`);

// 3. TLS: SNI tells the server which certificate to send; ALPN picks the protocol
t = performance.now();
const socket = tls.connect({ socket: raw, servername: HOST, ALPNProtocols: ['http/1.1'] });
await new Promise((ok) => socket.once('secureConnect', ok));
const cert = socket.getPeerCertificate();
console.log(\`TLS      \${ms(t)}   \${socket.getProtocol()}, cert for \${cert.subject.CN}\`);

// 4. First request: wait for the first byte of the answer (TTFB)
t = performance.now();
const first = await head(socket);
const pick = (h: string, name: string) => new RegExp(\`^\${name}: (.*)$\`, 'im').exec(h)?.[1] ?? '-';
console.log(\`Request  \${ms(t)}   \${first.split('\\r\\n')[0]}, x-cache: \${pick(first, 'x-cache')}\`);

// 5. Second request on the same connection: no DNS, no TCP, no TLS
t = performance.now();
const second = await head(socket);
console.log(\`Again    \${ms(t)}   \${second.split('\\r\\n')[0]} (same connection)\`);
socket.end();`;

export const timingInput = `$ npx tsx timing.ts     # real internet: numbers will differ`;

export const timingOutput = `DNS         8 ms   cdn.jsdelivr.net -> 151.101.1.229
TCP        10 ms   connected
TLS        20 ms   TLSv1.3, cert for jsdelivr.net
Request    11 ms   HTTP/1.1 200 OK, x-cache: HIT, HIT
Again       9 ms   HTTP/1.1 200 OK (same connection)`;

export const timingPython = {
  code: `import re
import socket
import ssl
import time

HOST = "cdn.jsdelivr.net"
PATH = "/npm/react@19.0.0/package.json"


def ms(start: float) -> str:
    return f"{round((time.perf_counter() - start) * 1000)} ms".rjust(7)


# Send one HEAD request on an open TLS socket and wait for the end of the headers.
def head(sock: ssl.SSLSocket) -> str:
    sock.sendall(f"HEAD {PATH} HTTP/1.1\\r\\nHost: {HOST}\\r\\nConnection: keep-alive\\r\\n\\r\\n".encode())
    text = ""
    while "\\r\\n\\r\\n" not in text:
        text += sock.recv(4096).decode("latin1")
    return text.split("\\r\\n\\r\\n")[0]


def pick(headers: str, name: str) -> str:
    m = re.search(rf"^{name}: (.*)$", headers, re.I | re.M)
    return m.group(1) if m else "-"


# 1. DNS: name -> IP (the OS cache may already know it)
t = time.perf_counter()
address = socket.getaddrinfo(HOST, 443, socket.AF_INET, socket.SOCK_STREAM)[0][4][0]
print(f"DNS      {ms(t)}   {HOST} -> {address}")

# 2. TCP: three-way handshake with port 443
t = time.perf_counter()
raw = socket.create_connection((address, 443))
print(f"TCP      {ms(t)}   connected")

# 3. TLS: SNI tells the server which certificate to send; ALPN picks the protocol
t = time.perf_counter()
context = ssl.create_default_context()
context.set_alpn_protocols(["http/1.1"])
sock = context.wrap_socket(raw, server_hostname=HOST)
cn = dict(x[0] for x in sock.getpeercert()["subject"])["commonName"]
print(f"TLS      {ms(t)}   {sock.version()}, cert for {cn}")

# 4. First request: wait for the first byte of the answer (TTFB)
t = time.perf_counter()
first = head(sock)
print(f"Request  {ms(t)}   {first.splitlines()[0]}, x-cache: {pick(first, 'x-cache')}")

# 5. Second request on the same connection: no DNS, no TCP, no TLS
t = time.perf_counter()
second = head(sock)
print(f"Again    {ms(t)}   {second.splitlines()[0]} (same connection)")
sock.close()`,
  input: `$ python timing.py`,
  output: `DNS        11 ms   cdn.jsdelivr.net -> 151.101.1.229
TCP         9 ms   connected
TLS        35 ms   TLSv1.3, cert for jsdelivr.net
Request    17 ms   HTTP/1.1 200 OK, x-cache: HIT, HIT

Again       9 ms   HTTP/1.1 200 OK (same connection)`,
  note: `Python-এর ssl module-এ একই কাজ: getaddrinfo দিয়ে DNS, create_connection দিয়ে TCP, wrap_socket দিয়ে TLS। TLS-এর সময়ে certificate যাচাইয়ের CPU কাজও ঢোকে, তাই সেটা এক round trip-এর চেয়ে কিছুটা বেশি দেখায়।`,
};

export const revisitCode = `import { createHash } from 'node:crypto';
import express from 'express';

// --- The shop's origin ---
const html = \`<html><script src="/assets/app.3f9c2a.js"></script>\${' '.repeat(18_000)}</html>\`;
const js = 'x'.repeat(250_000); // the bundled app, about 250 KB
const etag = \`"\${createHash('sha1').update(html).digest('hex').slice(0, 12)}"\`;

const app = express();
app.set('etag', false); // we set ETag ourselves to keep the example clear
app.get('/', (req, res) => {
  res.set({ 'Cache-Control': 'no-cache', ETag: etag }); // may store, but must check first
  if (req.headers['if-none-match'] === etag) return res.status(304).end();
  res.type('html').send(html);
});
app.get('/assets/app.3f9c2a.js', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=31536000, immutable').type('js').send(js);
});
app.get('/api/products', (_req, res) => {
  res.set('Cache-Control', 'no-store').json([{ id: 42, name: 'Running shoe', price: 2499 }]);
});
const server = app.listen(4941);

// --- A tiny browser cache ---
type Saved = { body: string; etag?: string; immutable: boolean };
const cache = new Map<string, Saved>();
const BASE = 'http://127.0.0.1:4941';
let bytes = 0;

async function load(path: string): Promise<string> {
  const saved = cache.get(path);
  if (saved?.immutable) return \`\${path.padEnd(24)} from browser cache, no request\`;
  const headers: Record<string, string> = saved?.etag ? { 'If-None-Match': saved.etag } : {};
  const res = await fetch(BASE + path, { headers });
  const body = await res.text();
  const cc = res.headers.get('cache-control') ?? '';
  if (res.status === 200 && !cc.includes('no-store')) {
    cache.set(path, { body, etag: res.headers.get('etag') ?? undefined, immutable: cc.includes('immutable') });
  }
  bytes += body.length;
  return \`\${path.padEnd(24)} \${res.status}, \${body.length.toLocaleString('en-US')} bytes\`;
}

for (const visit of ['first visit', 'next day']) {
  bytes = 0;
  console.log(\`--- \${visit} ---\`);
  for (const path of ['/', '/assets/app.3f9c2a.js', '/api/products']) console.log(await load(path));
  console.log(\`downloaded: \${bytes.toLocaleString('en-US')} bytes\\n\`);
}
server.close();`;

export const revisitInput = `$ npx tsx revisit.ts     # npm i express`;

export const revisitOutput = `--- first visit ---
/                        200, 18,058 bytes
/assets/app.3f9c2a.js    200, 250,000 bytes
/api/products            200, 46 bytes
downloaded: 268,104 bytes

--- next day ---
/                        304, 0 bytes
/assets/app.3f9c2a.js    from browser cache, no request
/api/products            200, 46 bytes
downloaded: 46 bytes`;

export const revisitPython = {
  code: `import hashlib
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request, Response

# --- The shop's origin ---
html = '<html><script src="/assets/app.3f9c2a.js"></script>' + " " * 18_000 + "</html>"
js = "x" * 250_000  # the bundled app, about 250 KB
etag = '"' + hashlib.sha1(html.encode()).hexdigest()[:12] + '"'

app = FastAPI()


@app.get("/")
def home(request: Request):
    headers = {"Cache-Control": "no-cache", "ETag": etag}  # may store, but must check first
    if request.headers.get("if-none-match") == etag:
        return Response(status_code=304, headers=headers)
    return Response(html, media_type="text/html", headers=headers)


@app.get("/assets/app.3f9c2a.js")
def bundle():
    return Response(js, media_type="text/javascript", headers={"Cache-Control": "public, max-age=31536000, immutable"})


@app.get("/api/products")
def products(response: Response):
    response.headers["Cache-Control"] = "no-store"
    return [{"id": 42, "name": "Running shoe", "price": 2499}]


server = uvicorn.Server(uvicorn.Config(app, port=4951, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

# --- A tiny browser cache ---
cache: dict[str, dict] = {}
client = httpx.Client(base_url="http://127.0.0.1:4951")
downloaded = 0


def load(path: str) -> str:
    global downloaded
    saved = cache.get(path)
    if saved and saved["immutable"]:
        return f"{path:<24} from browser cache, no request"
    headers = {"If-None-Match": saved["etag"]} if saved and saved["etag"] else {}
    res = client.get(path, headers=headers)
    cc = res.headers.get("cache-control", "")
    if res.status_code == 200 and "no-store" not in cc:
        cache[path] = {"body": res.text, "etag": res.headers.get("etag"), "immutable": "immutable" in cc}
    downloaded += len(res.content)
    return f"{path:<24} {res.status_code}, {len(res.content):,} bytes"


for visit in ["first visit", "next day"]:
    downloaded = 0
    print(f"--- {visit} ---")
    for path in ["/", "/assets/app.3f9c2a.js", "/api/products"]:
        print(load(path))
    print(f"downloaded: {downloaded:,} bytes\\n")`,
  input: `$ python revisit.py     # pip install fastapi uvicorn httpx`,
  output: `--- first visit ---
/                        200, 18,058 bytes
/assets/app.3f9c2a.js    200, 250,000 bytes
/api/products            200, 46 bytes
downloaded: 268,104 bytes

--- next day ---
/                        304, 0 bytes
/assets/app.3f9c2a.js    from browser cache, no request
/api/products            200, 46 bytes
downloaded: 46 bytes`,
  note: `FastAPI-তে 304 দেওয়ার সময়ও ETag আর Cache-Control header পাঠানো হয়েছে, যাতে browser জানে copy-টা আবার কতক্ষণ রাখবে।`,
};

export const servertimingCode = `import express from 'express';

const app = express();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

app.get('/api/products', async (_req, res) => {
  const start = performance.now();
  await sleep(35); // stands in for the database query
  const db = performance.now() - start;
  const body = JSON.stringify([{ id: 42, name: 'Running shoe', price: 2499 }]);
  const total = performance.now() - start;
  // Server-Timing: the browser's DevTools shows these numbers under "Timing"
  res.set('Server-Timing', \`db;dur=\${db.toFixed(1)}, app;dur=\${total.toFixed(1)}\`);
  res.type('json').send(body);
});
const server = app.listen(4961);

const url = 'http://127.0.0.1:4961/api/products';
await fetch(url); // warm up: open the connection once
const start = performance.now();
const res = await fetch(url);
await res.text();
const seen = performance.now() - start;
const header = res.headers.get('server-timing') ?? '';
const appMs = Number(/app;dur=([\\d.]+)/.exec(header)?.[1]);
console.log(\`Server-Timing: \${header}\`);
console.log(\`client waited: \${seen.toFixed(1)} ms\`);
console.log(\`outside the app (network, Node's HTTP layer): \${(seen - appMs).toFixed(1)} ms\`);
server.close();`;

export const servertimingInput = `$ npx tsx servertiming.ts`;

export const servertimingOutput = `Server-Timing: db;dur=34.6, app;dur=34.6
client waited: 40.4 ms
outside the app (network, Node's HTTP layer): 5.8 ms`;

export const servertimingPython = {
  code: `import asyncio
import json
import re
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Response

app = FastAPI()


@app.get("/api/products")
async def products():
    start = time.perf_counter()
    await asyncio.sleep(0.035)  # stands in for the database query
    db = (time.perf_counter() - start) * 1000
    body = json.dumps([{"id": 42, "name": "Running shoe", "price": 2499}])
    total = (time.perf_counter() - start) * 1000
    # Server-Timing: the browser's DevTools shows these numbers under "Timing"
    return Response(body, media_type="application/json", headers={"Server-Timing": f"db;dur={db:.1f}, app;dur={total:.1f}"})


server = uvicorn.Server(uvicorn.Config(app, port=4971, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

client = httpx.Client()
url = "http://127.0.0.1:4971/api/products"
client.get(url)  # warm up: open the connection once
start = time.perf_counter()
res = client.get(url)
seen = (time.perf_counter() - start) * 1000
header = res.headers.get("server-timing", "")
app_ms = float(re.search(r"app;dur=([\\d.]+)", header).group(1))
print(f"Server-Timing: {header}")
print(f"client waited: {seen:.1f} ms")
print(f"outside the app (network, Python's HTTP layer): {seen - app_ms:.1f} ms")`,
  input: `$ python servertiming.py`,
  output: `Server-Timing: db;dur=44.6, app;dur=44.7
client waited: 46.9 ms
outside the app (network, Python's HTTP layer): 2.2 ms`,
  note: `asyncio.sleep(0.035) চাইলেও Windows-এ প্রায়ই 40-45 ms লাগে, কারণ timer প্রায় 15 ms ধাপে চলে। Header ঠিক সেটাই দেখায় যা আসলে ঘটেছে, আর সেটাই এর কাজ।`,
};
