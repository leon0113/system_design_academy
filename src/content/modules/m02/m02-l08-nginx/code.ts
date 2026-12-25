/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const siteCode = `import http from 'node:http';
import express from 'express';

// The app only handles /api. Nginx is already running with site.conf on port 8080.
const app = express();
app.get('/api/products', (req, res) => {
  res.json({
    host: req.headers.host,
    xForwardedFor: req.headers['x-forwarded-for'],
    xForwardedProto: req.headers['x-forwarded-proto'],
  });
});
const server = app.listen(3000, '127.0.0.1');

function get(path: string, headers: Record<string, string> = {}) {
  return new Promise<void>((resolve) => {
    http.get({ host: '127.0.0.1', port: 8080, path, headers: { Host: 'shop.local', ...headers } }, (res) => {
      let bytes = 0;
      let body = '';
      res.on('data', (chunk: Buffer) => {
        bytes += chunk.length;
        body += chunk.toString('latin1');
      });
      res.on('end', () => {
        const h = res.headers;
        const what = h['content-type']?.startsWith('application/json') ? body : \`\${h['content-type']}, \${bytes} bytes\`;
        console.log(\`\${path.padEnd(24)} \${res.statusCode}  \${what}\`);
        if (h['content-encoding']) console.log(\`\${''.padEnd(29)}Content-Encoding: \${h['content-encoding']}\`);
        if (h['cache-control']) console.log(\`\${''.padEnd(29)}Cache-Control: \${h['cache-control']}\`);
        resolve();
      });
    });
  });
}

await get('/');
await get('/products/42');                                     // a React Router page
await get('/assets/app.3f9a1c.js');                            // no gzip asked
await get('/assets/app.3f9a1c.js', { 'Accept-Encoding': 'gzip' });
await get('/assets/old.js');                                   // missing file
await get('/api/products');
server.close();`;

export const siteInput = `$ nginx -c site.conf          # Nginx 1.30, config above
$ npx tsx site.ts`;

export const siteOutput = `/                        200  text/html, 154 bytes
/products/42             200  text/html, 154 bytes
/assets/app.3f9a1c.js    200  application/javascript, 33670 bytes
                             Cache-Control: public, max-age=31536000, immutable
/assets/app.3f9a1c.js    200  application/javascript, 4171 bytes
                             Content-Encoding: gzip
                             Cache-Control: public, max-age=31536000, immutable
/assets/old.js           404  text/html, 153 bytes
/api/products            200  {"host":"shop.local","xForwardedFor":"127.0.0.1","xForwardedProto":"http"}`;

export const sitePython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request

# The app only handles /api. Nginx is already running with site.conf on port 8080.
app = FastAPI()


@app.get("/api/products")
def products(request: Request):
    return {
        "host": request.headers.get("host"),
        "xForwardedFor": request.headers.get("x-forwarded-for"),
        "xForwardedProto": request.headers.get("x-forwarded-proto"),
    }


server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=3000, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)


def get(path: str, headers: dict | None = None) -> None:
    # Read raw bytes so we can see the compressed size, like the Node version.
    with httpx.stream("GET", f"http://127.0.0.1:8080{path}", headers={"Host": "shop.local", "Accept-Encoding": "identity", **(headers or {})}) as res:
        raw = b"".join(res.iter_raw())
    h = res.headers
    ctype = h.get("content-type", "")
    what = raw.decode() if ctype.startswith("application/json") else f"{ctype}, {len(raw)} bytes"
    print(f"{path:<24} {res.status_code}  {what}")
    if "content-encoding" in h:
        print(" " * 29 + f"Content-Encoding: {h['content-encoding']}")
    if "cache-control" in h:
        print(" " * 29 + f"Cache-Control: {h['cache-control']}")


get("/")
get("/products/42")  # a React Router page
get("/assets/app.3f9a1c.js")  # no gzip asked
get("/assets/app.3f9a1c.js", {"Accept-Encoding": "gzip"})
get("/assets/old.js")  # missing file
get("/api/products")
server.should_exit = True
time.sleep(0.3)`,
  input: `$ nginx -c site.conf
$ python site.py`,
  output: `/                        200  text/html, 154 bytes
/products/42             200  text/html, 154 bytes
/assets/app.3f9a1c.js    200  application/javascript, 33670 bytes
                             Cache-Control: public, max-age=31536000, immutable
/assets/app.3f9a1c.js    200  application/javascript, 4171 bytes
                             Content-Encoding: gzip
                             Cache-Control: public, max-age=31536000, immutable
/assets/old.js           404  text/html, 153 bytes
/api/products            200  {"host":"shop.local","xForwardedFor":"127.0.0.1","xForwardedProto":"http"}`,
  note: `একই site.conf দুই app-এর জন্যই; Nginx জানে না পেছনে Node.js না FastAPI। httpx নিজে gzip খুলে দেয়, তাই এখানে raw byte পড়া হয়েছে যাতে compressed আকার দেখা যায়।`,
};

export const limitsCode = `import http from 'node:http';
import express from 'express';

// Nginx is already running with limits.conf on port 8081.
const app = express();
app.get('/api/products', (_req, res) => res.json({ ok: true }));
app.get('/api/report', (_req, res) => setTimeout(() => res.json({ ok: 'late' }), 3000)); // a slow query
app.post('/api/reviews', (_req, res) => res.json({ saved: true }));
let server = app.listen(3000, '127.0.0.1');

function call(method: string, path: string, body?: Buffer) {
  const start = performance.now();
  return new Promise<{ status: number; ms: number }>((resolve) => {
    const req = http.request({ host: '127.0.0.1', port: 8081, method, path }, (res) => {
      res.resume();
      res.on('end', () => resolve({ status: res.statusCode ?? 0, ms: Math.round((performance.now() - start) / 100) * 100 }));
    });
    req.end(body);
  });
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// 1. 15 requests at the same moment from one IP.
const results = await Promise.all(Array.from({ length: 15 }, () => call('GET', '/api/products')));
const count = (s: number) => results.filter((r) => r.status === s).length;
console.log(\`15 requests at once: \${count(200)} x 200, \${count(429)} x 429\`);

await wait(2500); // let the limiter refill
// 2. A 2 MB upload.
const upload = await call('POST', '/api/reviews', Buffer.alloc(2 * 1024 * 1024));
console.log(\`2 MB upload:         \${upload.status}\`);

// 3. The app takes 3 s, Nginx waits 1 s.
const slow = await call('GET', '/api/report');
console.log(\`slow report:         \${slow.status} after ~\${slow.ms} ms\`);

// 4. The app is stopped.
await new Promise((r) => server.close(r));
server.closeAllConnections();
await wait(500);
const down = await call('GET', '/api/products');
console.log(\`app stopped:         \${down.status}\`);
process.exit(0);`;

export const limitsInput = `$ nginx -c limits.conf
$ npx tsx limits.ts`;

export const limitsOutput = `15 requests at once: 6 x 200, 9 x 429
2 MB upload:         413
slow report:         504 after ~1000 ms
app stopped:         502`;

export const limitsPython = {
  code: `import asyncio
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI

# Nginx is already running with limits.conf on port 8081.
app = FastAPI()


@app.get("/api/products")
def products():
    return {"ok": True}


@app.get("/api/report")
async def report():
    await asyncio.sleep(3)  # a slow query
    return {"ok": "late"}


@app.post("/api/reviews")
def reviews():
    return {"saved": True}


server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=3000, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

BASE = "http://127.0.0.1:8081"


async def burst() -> list[int]:
    async with httpx.AsyncClient() as client:
        responses = await asyncio.gather(*(client.get(f"{BASE}/api/products") for _ in range(15)))
    return [r.status_code for r in responses]


# 1. 15 requests at the same moment from one IP.
codes = asyncio.run(burst())
print(f"15 requests at once: {codes.count(200)} x 200, {codes.count(429)} x 429")

time.sleep(2.5)  # let the limiter refill
# 2. A 2 MB upload.
print(f"2 MB upload:         {httpx.post(f'{BASE}/api/reviews', content=bytes(2 * 1024 * 1024)).status_code}")

# 3. The app takes 3 s, Nginx waits 1 s.
start = time.perf_counter()
res = httpx.get(f"{BASE}/api/report", timeout=10)
print(f"slow report:         {res.status_code} after ~{round((time.perf_counter() - start) * 10) * 100} ms")

# 4. The app is stopped.
server.should_exit = True
time.sleep(1)
print(f"app stopped:         {httpx.get(f'{BASE}/api/products', timeout=10).status_code}")`,
  input: `$ nginx -c limits.conf
$ python limits.py`,
  output: `15 requests at once: 6 x 200, 9 x 429
2 MB upload:         413
slow report:         504 after ~1300 ms
app stopped:         502`,
  note: `Windows-এ প্রতিটা request-এ প্রায় 300 ms বাড়তি দেখা যায়, তাই 504 এসেছে ~1300 ms-এ; Nginx নিজে ঠিক 1 সেকেন্ডেই হাল ছেড়েছে।`,
};

export const streamCode = `import http from 'node:http';
import zlib from 'node:zlib';
import express from 'express';

// Nginx is already running with stream.conf on port 8082.
// The app streams 5 small events, one every 300 ms, like AI tokens or order status updates.
const app = express();
app.get('/events', async (_req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  for (let i = 1; i <= 5; i++) {
    res.write(\`data: step \${i}\\n\\n\`);
    await new Promise((r) => setTimeout(r, 300));
  }
  res.end();
});
const server = app.listen(3000, '127.0.0.1');

function watch(path: string) {
  return new Promise<void>((resolve) => {
    const start = performance.now();
    const arrivals: number[] = [];
    http.get({ host: '127.0.0.1', port: 8082, path, headers: { 'Accept-Encoding': 'gzip' } }, (res) => {
      const gzip = res.headers['content-encoding'] === 'gzip';
      const body = gzip ? res.pipe(zlib.createGunzip()) : res;
      body.on('data', (chunk: Buffer) => {
        const events = chunk.toString().split('\\n\\n').filter(Boolean).length;
        for (let i = 0; i < events; i++) arrivals.push(Math.round((performance.now() - start) / 100) * 100);
      });
      body.on('end', () => {
        console.log(\`\${path.padEnd(15)} \${gzip ? 'gzip' : 'plain'}  events arrived at (ms): \${arrivals.join(', ')}\`);
        resolve();
      });
    });
  });
}

await watch('/plain/events');
await watch('/stream/events');
server.close();`;

export const streamInput = `$ nginx -c stream.conf
$ npx tsx stream.ts`;

export const streamOutput = `/plain/events   gzip  events arrived at (ms): 1600, 1600, 1600, 1600, 1600
/stream/events  gzip  events arrived at (ms): 0, 300, 600, 900, 1200`;

export const streamPython = {
  code: `import asyncio
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

# Nginx is already running with stream.conf on port 8082.
# The app streams 5 small events, one every 300 ms, like AI tokens or order status updates.
app = FastAPI()


@app.get("/events")
async def events():
    async def gen():
        for i in range(1, 6):
            yield f"data: step {i}\\n\\n"
            await asyncio.sleep(0.3)

    return StreamingResponse(gen(), media_type="text/event-stream")


server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=3000, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)


def watch(path: str) -> None:
    start = time.perf_counter()
    arrivals = []
    with httpx.stream("GET", f"http://127.0.0.1:8082{path}", headers={"Accept-Encoding": "gzip"}, timeout=10) as res:
        for chunk in res.iter_bytes():  # httpx un-gzips for us
            for _ in [e for e in chunk.decode().split("\\n\\n") if e]:
                arrivals.append(round((time.perf_counter() - start) * 10) * 100)
    kind = "gzip" if res.headers.get("content-encoding") == "gzip" else "plain"
    print(f"{path:<15} {kind}  events arrived at (ms): {', '.join(map(str, arrivals))}")


watch("/plain/events")
watch("/stream/events")
server.should_exit = True
time.sleep(0.3)`,
  input: `$ nginx -c stream.conf
$ python stream.py`,
  output: `/plain/events   gzip  events arrived at (ms): 2000, 2000, 2000, 2000, 2000
/stream/events  gzip  events arrived at (ms): 300, 600, 900, 1200, 1500`,
  note: `FastAPI-তে StreamingResponse দিয়ে stream পাঠানো হয়। Windows-এর বাড়তি সময়ের জন্য সংখ্যাগুলো প্রায় 300 ms পিছিয়ে, কিন্তু নকশা একই: একটায় সব শেষে একসাথে, অন্যটায় একটা একটা করে।`,
};
