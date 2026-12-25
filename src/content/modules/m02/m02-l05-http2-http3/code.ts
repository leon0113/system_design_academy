/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const streamsCode = `import http2 from 'node:http2';

// HTTP/2 without TLS (h2c) so the demo runs locally; browsers only use HTTP/2 over HTTPS.
const server = http2.createServer();
server.on('stream', (stream, headers) => {
  stream.respond({ ':status': 200, 'content-type': 'application/json' });
  stream.end(
    JSON.stringify({
      path: headers[':path'],
      stream: stream.id,                              // a new stream for every request
      clientPort: stream.session?.socket.remotePort,   // the same TCP connection for all
    }),
  );
});

server.listen(3511, async () => {
  const session = http2.connect('http://127.0.0.1:3511');
  const paths = ['/api/products', '/api/cart', '/api/user', '/img/logo.webp', '/js/app.js'];

  // All five requests leave at once on the same connection, each on its own stream.
  const answers = await Promise.all(
    paths.map(
      (path) =>
        new Promise<string>((resolve) => {
          const req = session.request({ ':path': path });
          let body = '';
          req.setEncoding('utf8');
          req.on('data', (d) => (body += d));
          req.on('end', () => resolve(body));
          req.end();
        }),
    ),
  );
  for (const a of answers) console.log(a);
  session.close();
  server.close();
});`;

export const streamsInput = `$ npx tsx streams.ts     # the port number will differ`;

export const streamsOutput = `{"path":"/api/products","stream":1,"clientPort":9224}
{"path":"/api/cart","stream":3,"clientPort":9224}
{"path":"/api/user","stream":5,"clientPort":9224}
{"path":"/img/logo.webp","stream":7,"clientPort":9224}
{"path":"/js/app.js","stream":9,"clientPort":9224}`;

export const streamsPython = {
  code: `import asyncio

import httpx  # pip install "httpx[http2]"
from fastapi import FastAPI, Request
from hypercorn.asyncio import serve  # pip install hypercorn
from hypercorn.config import Config

# HTTP/2 without TLS (h2c) so the demo runs locally; browsers only use HTTP/2 over HTTPS.
app = FastAPI()


@app.get("/{path:path}")
async def any_path(path: str, request: Request):
    return {
        "path": "/" + path,
        "httpVersion": request.scope["http_version"],
        "clientPort": request.scope["client"][1],  # the same TCP connection for all
    }


async def main() -> None:
    config = Config()
    config.bind = ["127.0.0.1:3521"]
    config.loglevel = "ERROR"
    shutdown = asyncio.Event()
    server = asyncio.create_task(serve(app, config, shutdown_trigger=shutdown.wait))
    await asyncio.sleep(0.5)

    paths = ["/api/products", "/api/cart", "/api/user", "/img/logo.webp", "/js/app.js"]
    # http1=False + http2=True: speak HTTP/2 directly. All five go at once on one connection.
    async with httpx.AsyncClient(http1=False, http2=True, base_url="http://127.0.0.1:3521") as client:
        answers = await asyncio.gather(*(client.get(p) for p in paths))
    for res in answers:
        print(res.text)
    shutdown.set()
    await server


asyncio.run(main())`,
  input: `$ pip install fastapi hypercorn "httpx[http2]"
$ python streams.py`,
  output: `{"path":"/api/products","httpVersion":"2","clientPort":9228}
{"path":"/api/cart","httpVersion":"2","clientPort":9228}
{"path":"/api/user","httpVersion":"2","clientPort":9228}
{"path":"/img/logo.webp","httpVersion":"2","clientPort":9228}
{"path":"/js/app.js","httpVersion":"2","clientPort":9228}`,
  note: `Uvicorn HTTP/2 বোঝে না, তাই এখানে hypercorn দিয়ে FastAPI চালানো হয়েছে। httpx-এর http2=True-এর জন্য h2 package লাগে, httpx[http2] দিলে আসে। Stream-এর নম্বর FastAPI-র request-এ পাওয়া যায় না, তাই শুধু version আর client port দেখানো।`,
};

export const timingCode = `import http from 'node:http';
import http2 from 'node:http2';

// The server waits 20 ms before each answer, like a far-away server. 30 small files.
const DELAY_MS = 20;
const FILES = 30;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const h1 = http.createServer(async (_req, res) => { await wait(DELAY_MS); res.end('ok'); });
const h2 = http2.createServer();
h2.on('stream', async (stream) => { await wait(DELAY_MS); stream.respond({ ':status': 200 }); stream.end('ok'); });
await new Promise<void>((r) => h1.listen(3512, r));
await new Promise<void>((r) => h2.listen(3513, r));

// HTTP/1.1: like a browser, at most 6 connections, one request at a time on each.
const agent = new http.Agent({ keepAlive: true, maxSockets: 6 });
const get1 = () => new Promise<void>((resolve) => {
  http.get({ port: 3512, agent }, (res) => { res.resume(); res.on('end', resolve); });
});
let t = performance.now();
await Promise.all(Array.from({ length: FILES }, get1));
console.log(\`HTTP/1.1, 6 connections: \${Math.round(performance.now() - t)} ms\`);

// HTTP/2: one connection, all requests at once as separate streams.
const session = http2.connect('http://127.0.0.1:3513');
await new Promise((r) => session.once('connect', r));
const get2 = () => new Promise<void>((resolve) => {
  const req = session.request({ ':path': '/' });
  req.resume();
  req.on('end', resolve);
  req.end();
});
t = performance.now();
await Promise.all(Array.from({ length: FILES }, get2));
console.log(\`HTTP/2, 1 connection:     \${Math.round(performance.now() - t)} ms\`);

agent.destroy();
session.close();
h1.close();
h2.close();`;

export const timingInput = `$ npx tsx timing.ts     # times differ on every run`;

export const timingOutput = `HTTP/1.1, 6 connections: 177 ms
HTTP/2, 1 connection:     31 ms`;

export const timingPython = {
  code: `import asyncio
import time

import httpx  # pip install "httpx[http2]"
from fastapi import FastAPI
from hypercorn.asyncio import serve  # pip install hypercorn
from hypercorn.config import Config

# The server waits 20 ms before each answer, like a far-away server. 30 small files.
DELAY_S = 0.02
FILES = 30
app = FastAPI()


@app.get("/")
async def file():
    await asyncio.sleep(DELAY_S)
    return "ok"


async def main() -> None:
    config = Config()
    config.bind = ["127.0.0.1:3522"]
    config.loglevel = "ERROR"
    shutdown = asyncio.Event()
    server = asyncio.create_task(serve(app, config, shutdown_trigger=shutdown.wait))
    await asyncio.sleep(0.5)
    url = "http://127.0.0.1:3522/"

    # HTTP/1.1: like a browser, at most 6 connections, one request at a time on each.
    limits = httpx.Limits(max_connections=6)
    async with httpx.AsyncClient(limits=limits) as client:
        await client.get(url)  # warm up: open a connection first
        t = time.perf_counter()
        await asyncio.gather(*(client.get(url) for _ in range(FILES)))
        print(f"HTTP/1.1, 6 connections: {round((time.perf_counter() - t) * 1000)} ms")

    # HTTP/2: one connection, all requests at once as separate streams.
    async with httpx.AsyncClient(http1=False, http2=True) as client:
        await client.get(url)
        t = time.perf_counter()
        await asyncio.gather(*(client.get(url) for _ in range(FILES)))
        print(f"HTTP/2, 1 connection:     {round((time.perf_counter() - t) * 1000)} ms")

    shutdown.set()
    await server


asyncio.run(main())`,
  input: `$ python timing.py`,
  output: `HTTP/1.1, 6 connections: 191 ms
HTTP/2, 1 connection:     70 ms`,
  note: `Windows-এ timer প্রায় 15 ms-এর ধাপে চলে, তাই সংখ্যা একটু বেশি আর প্রতিবার আলাদা আসে। অনুপাতটাই আসল।`,
};

export const headersCode = `import http2 from 'node:http2';
import net from 'node:net';

// The same request headers three times: how many bytes go on the wire with HTTP/1.1 and HTTP/2?
const headers = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
  accept: 'application/json',
  'accept-language': 'bn-BD,bn;q=0.9,en;q=0.8',
  cookie: 'session=' + 'a7f3'.repeat(40) + '; theme=dark; cart=3',
};

// HTTP/1.1 is plain text: every request carries the full text again.
const h1Text = 'GET /api/cart HTTP/1.1\\r\\nHost: shop.example.com\\r\\n' +
  Object.entries(headers).map(([k, v]) => \`\${k}: \${v}\\r\\n\`).join('') + '\\r\\n';
console.log(\`HTTP/1.1: \${Buffer.byteLength(h1Text)} bytes per request, every time\`);

// A small TCP relay in the middle counts every byte the HTTP/2 client sends.
let received = 0;
const server = http2.createServer();
server.on('stream', (stream) => { stream.respond({ ':status': 204 }); stream.end(); });
server.listen(3514);
const relay = net.createServer((client) => {
  const upstream = net.connect(3514, '127.0.0.1');
  client.on('data', (chunk) => { received += chunk.length; upstream.write(chunk); });
  upstream.pipe(client);
});
relay.listen(3515, async () => {
  const session = http2.connect('http://127.0.0.1:3515');
  await new Promise((r) => session.once('remoteSettings', r));
  await new Promise((r) => setTimeout(r, 50)); // let the connection setup bytes pass
  for (let i = 1; i <= 3; i++) {
    const before = received;
    await new Promise<void>((resolve) => {
      const req = session.request({ ':path': '/api/cart', ':authority': 'shop.example.com', ...headers });
      req.resume();
      req.on('end', resolve);
      req.end();
    });
    await new Promise((r) => setTimeout(r, 20));
    console.log(\`HTTP/2 request \${i}: \${received - before} bytes\`);
  }
  session.destroy();
  relay.close();
  server.close();
  setTimeout(() => process.exit(0), 50);
});`;

export const headersInput = `$ npx tsx headers.ts`;

export const headersOutput = `HTTP/1.1: 417 bytes per request, every time
HTTP/2 request 1: 274 bytes
HTTP/2 request 2: 25 bytes
HTTP/2 request 3: 25 bytes`;

export const headersPython = {
  code: `from hpack import Encoder  # installed with: pip install h2

# The same request headers three times: how many bytes go on the wire with HTTP/1.1 and HTTP/2?
headers = [
    (":method", "GET"),
    (":scheme", "http"),
    (":authority", "shop.example.com"),
    (":path", "/api/cart"),
    ("user-agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"),
    ("accept", "application/json"),
    ("accept-language", "bn-BD,bn;q=0.9,en;q=0.8"),
    ("cookie", "session=" + "a7f3" * 40 + "; theme=dark; cart=3"),
]

# HTTP/1.1 is plain text: every request carries the full text again.
h1_text = "GET /api/cart HTTP/1.1\\r\\nHost: shop.example.com\\r\\n" + "".join(
    f"{k}: {v}\\r\\n" for k, v in headers if not k.startswith(":")
) + "\\r\\n"
print(f"HTTP/1.1: {len(h1_text.encode())} bytes per request, every time")

# HPACK: one encoder per connection; it remembers headers it has already sent.
encoder = Encoder()
for i in range(1, 4):
    block = encoder.encode(headers)
    print(f"HTTP/2 request {i}: {len(block)} bytes of header block (+9 bytes frame header)")`,
  input: `$ pip install h2
$ python headers.py`,
  output: `HTTP/1.1: 417 bytes per request, every time
HTTP/2 request 1: 265 bytes of header block (+9 bytes frame header)
HTTP/2 request 2: 8 bytes of header block (+9 bytes frame header)
HTTP/2 request 3: 8 bytes of header block (+9 bytes frame header)`,
  note: `Python version-এ connection খোলা হয়নি; h2-এর সাথে আসা hpack encoder সরাসরি ব্যবহার করে header block-এর আকার মাপা হয়েছে। Node-এ মাপা হয়েছে আসল connection-এর byte, তাই সেখানে frame header আর ছোট নিয়ন্ত্রণ frame-ও যোগ হয়েছে।`,
};
