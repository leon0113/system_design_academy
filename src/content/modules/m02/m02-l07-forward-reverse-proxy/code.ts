/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const reverseCode = `import http from 'node:http';
import express from 'express';

// The real app: it only knows what the proxy tells it.
const app = express();
app.get('/api/products', (req, res) => {
  res.json({ seenFrom: req.socket.remoteAddress, xForwardedFor: req.headers['x-forwarded-for'] });
});
const appServer = app.listen(4711, '127.0.0.1'); // not reachable from outside the machine

// The reverse proxy: the only thing customers can reach.
const proxy = http.createServer((req, res) => {
  const url = req.url ?? '/';
  if (url === '/' || url.startsWith('/images/')) {
    res.end(\`static file \${url === '/' ? 'index.html' : url}, served by the proxy\`); // app never sees it
    return;
  }
  if (!url.startsWith('/api/')) {
    res.statusCode = 404;
    res.end('no route');
    return;
  }
  const clientIp = req.socket.remoteAddress ?? '';
  const prior = req.headers['x-forwarded-for'];
  const upstream = http.request(
    {
      host: '127.0.0.1',
      port: 4711,
      localAddress: '127.0.0.9', // the proxy's own address towards the app
      method: req.method,
      path: url,
      headers: {
        ...req.headers,
        'x-forwarded-for': prior ? \`\${prior}, \${clientIp}\` : clientIp, // append, never replace
        'x-forwarded-proto': 'http',
        'x-forwarded-host': req.headers.host ?? '',
      },
    },
    (upRes) => {
      res.writeHead(upRes.statusCode ?? 502, upRes.headers);
      upRes.pipe(res);
    },
  );
  req.pipe(upstream);
});
proxy.listen(4710, '127.0.0.1');

async function get(path: string) {
  // The customer: here it connects from 127.0.0.5 so the two addresses differ.
  const res = await new Promise<http.IncomingMessage>((resolve) =>
    http.get({ host: '127.0.0.1', port: 4710, path, localAddress: '127.0.0.5' }, resolve),
  );
  let body = '';
  for await (const chunk of res) body += chunk;
  console.log(\`GET \${path.padEnd(16)} -> \${res.statusCode} \${body}\`);
}

await new Promise((r) => setTimeout(r, 200));
await get('/');
await get('/images/shoe.jpg');
await get('/api/products');
await get('/admin');
proxy.close();
appServer.close();
process.exit(0);`;

export const reverseInput = `$ npx tsx reverse.ts     # npm i express`;

export const reverseOutput = `GET /                -> 200 static file index.html, served by the proxy
GET /images/shoe.jpg -> 200 static file /images/shoe.jpg, served by the proxy
GET /api/products    -> 200 {"seenFrom":"127.0.0.9","xForwardedFor":"127.0.0.5"}
GET /admin           -> 404 no route`;

export const reversePython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request, Response
from fastapi.responses import PlainTextResponse

# The real app: it only knows what the proxy tells it.
app = FastAPI()


@app.get("/api/products")
def products(request: Request):
    return {"seenFrom": request.client.host, "xForwardedFor": request.headers.get("x-forwarded-for")}


# The reverse proxy: the only thing customers can reach.
proxy = FastAPI()
upstream = httpx.AsyncClient(
    base_url="http://127.0.0.1:4721",
    transport=httpx.AsyncHTTPTransport(local_address="127.0.0.9"),  # the proxy's own address towards the app
)


@proxy.api_route("/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def route(path: str, request: Request):
    url = "/" + path
    if url == "/" or url.startswith("/images/"):
        name = "index.html" if url == "/" else url
        return PlainTextResponse(f"static file {name}, served by the proxy")  # app never sees it
    if not url.startswith("/api/"):
        return PlainTextResponse("no route", status_code=404)
    client_ip = request.client.host
    prior = request.headers.get("x-forwarded-for")
    headers = dict(request.headers)
    headers["x-forwarded-for"] = f"{prior}, {client_ip}" if prior else client_ip  # append, never replace
    headers["x-forwarded-proto"] = "http"
    headers["x-forwarded-host"] = request.headers.get("host", "")
    up = await upstream.request(request.method, url, headers=headers, content=await request.body())
    return Response(up.content, status_code=up.status_code, media_type=up.headers.get("content-type"))


def start(asgi, host: str, port: int) -> None:
    server = uvicorn.Server(uvicorn.Config(asgi, host=host, port=port, log_level="critical"))
    threading.Thread(target=server.run, daemon=True).start()
    while not server.started:
        time.sleep(0.05)


start(app, "127.0.0.1", 4721)  # not reachable from outside the machine
start(proxy, "127.0.0.1", 4720)

# The customer: here it connects from 127.0.0.5 so the two addresses differ.
customer = httpx.Client(base_url="http://127.0.0.1:4720", transport=httpx.HTTPTransport(local_address="127.0.0.5"))
for path in ["/", "/images/shoe.jpg", "/api/products", "/admin"]:
    res = customer.get(path)
    print(f"GET {path:<16} -> {res.status_code} {res.text}")`,
  input: `$ python reverse.py     # pip install fastapi uvicorn httpx`,
  output: `GET /                -> 200 static file index.html, served by the proxy
GET /images/shoe.jpg -> 200 static file /images/shoe.jpg, served by the proxy
GET /api/products    -> 200 {"seenFrom":"127.0.0.9","xForwardedFor":"127.0.0.5"}
GET /admin           -> 404 no route`,
  note: `Proxy-টা FastAPI আর httpx দিয়ে বানানো, যাতে Node version-এর সাথে লাইন ধরে মেলানো যায়। Production-এ এই কাজ Nginx করে; Python-এ নিজে proxy লেখার দরকার প্রায় পড়ে না।`,
};

export const errorsCode = `import http from 'node:http';

const TIMEOUT_MS = 1000; // how long the proxy waits for the app

// Two app servers: one healthy, one stuck on a slow database query.
const healthy = http.createServer((_req, res) => res.end('ok')).listen(4751);
const slow = http.createServer((_req, res) => setTimeout(() => res.end('ok, finally'), 2000)).listen(4752);
// Port 4753: the app crashed, nothing is listening.

const upstreams: Record<string, number> = { '/healthy': 4751, '/slow': 4752, '/crashed': 4753 };

const proxy = http.createServer((req, res) => {
  const port = upstreams[req.url ?? ''];
  const up = http.request({ host: '127.0.0.1', port, path: '/', timeout: TIMEOUT_MS }, (upRes) => {
    res.writeHead(upRes.statusCode ?? 502);
    upRes.pipe(res);
  });
  up.on('timeout', () => {
    up.destroy();
    if (!res.headersSent) res.writeHead(504).end('Gateway Timeout: the app did not answer in time');
  });
  up.on('error', (err: NodeJS.ErrnoException) => {
    if (!res.headersSent) res.writeHead(502).end(\`Bad Gateway: \${err.code}\`);
  });
  up.end();
});
proxy.listen(4750);

async function get(path: string) {
  const start = performance.now();
  const res = await new Promise<http.IncomingMessage>((resolve) => http.get({ port: 4750, path }, resolve));
  let body = '';
  for await (const chunk of res) body += chunk;
  const ms = Math.round((performance.now() - start) / 100) * 100; // rounded to 100 ms
  console.log(\`\${path.padEnd(9)} -> \${res.statusCode} after ~\${ms} ms: \${body}\`);
}

await get('/healthy');
await get('/crashed');
await get('/slow');
proxy.close();
healthy.close();
slow.close();
process.exit(0);`;

export const errorsInput = `$ npx tsx errors.ts`;

export const errorsOutput = `/healthy  -> 200 after ~0 ms: ok
/crashed  -> 502 after ~0 ms: Bad Gateway: ECONNREFUSED
/slow     -> 504 after ~1000 ms: Gateway Timeout: the app did not answer in time`;

export const errorsPython = {
  code: `import asyncio
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI
from fastapi.responses import PlainTextResponse

TIMEOUT_S = 1.0  # how long the proxy waits for the app

# Two app servers: one healthy, one stuck on a slow database query.
healthy = FastAPI()
slow = FastAPI()


@healthy.get("/")
def ok():
    return PlainTextResponse("ok")


@slow.get("/")
async def slow_ok():
    await asyncio.sleep(2)
    return PlainTextResponse("ok, finally")


# Port 4763: the app crashed, nothing is listening.
upstreams = {"healthy": 4761, "slow": 4762, "crashed": 4763}

proxy = FastAPI()
client = httpx.AsyncClient(timeout=httpx.Timeout(TIMEOUT_S, connect=5.0))  # answer within 1 s; connect may take longer on Windows


@proxy.get("/{name}")
async def forward(name: str):
    try:
        up = await client.get(f"http://127.0.0.1:{upstreams[name]}/")
        return PlainTextResponse(up.text, status_code=up.status_code)
    except httpx.TimeoutException:
        return PlainTextResponse("Gateway Timeout: the app did not answer in time", status_code=504)
    except httpx.ConnectError as err:
        return PlainTextResponse(f"Bad Gateway: {type(err).__name__}", status_code=502)


def start(asgi, port: int) -> None:
    server = uvicorn.Server(uvicorn.Config(asgi, port=port, log_level="critical"))
    threading.Thread(target=server.run, daemon=True).start()
    while not server.started:
        time.sleep(0.05)


start(healthy, 4761)
start(slow, 4762)
start(proxy, 4760)

for path in ["/healthy", "/crashed", "/slow"]:
    begin = time.perf_counter()
    res = httpx.get(f"http://127.0.0.1:4760{path}", timeout=10)
    ms = round((time.perf_counter() - begin) * 10) * 100  # rounded to 100 ms
    print(f"{path:<9} -> {res.status_code} after ~{ms} ms: {res.text}")`,
  input: `$ python errors.py`,
  output: `/healthy  -> 200 after ~300 ms: ok
/crashed  -> 502 after ~2300 ms: Bad Gateway: ConnectError
/slow     -> 504 after ~1300 ms: Gateway Timeout: the app did not answer in time`,
  note: `Windows-এ বন্ধ port-এ connect করলে OS কয়েকবার চেষ্টা করে তারপর ব্যর্থ বলে, তাই /crashed-এ 2 সেকেন্ডের বেশি লাগল; Linux-এ এটা প্রায় সাথে সাথেই আসে। এজন্য connect-এর সময়সীমা আলাদা করে বড় রাখা হয়েছে। বাকি সময়েও Windows-এ প্রায় 300 ms বাড়তি দেখা যায়।`,
};

export const forwardCode = `import http from 'node:http';
import net from 'node:net';
import tls from 'node:tls';

// A shop server on plain HTTP (for the first test).
const shop = http.createServer((_req, res) => res.end('order list')).listen(4731);

// The office forward proxy: every employee's browser is configured to use it.
const proxy = http.createServer((req, res) => {
  // Plain HTTP: the browser sends the full URL, and the proxy reads everything.
  console.log(\`proxy sees: \${req.method} \${req.url}  cookie=\${req.headers.cookie}\`);
  const target = new URL(req.url ?? '');
  const up = http.request({ host: target.hostname, port: target.port, path: target.pathname + target.search, method: req.method, headers: req.headers }, (upRes) => {
    res.writeHead(upRes.statusCode ?? 502, upRes.headers);
    upRes.pipe(res);
  });
  req.pipe(up);
});
proxy.on('connect', (req, clientSocket: net.Socket, head) => {
  // HTTPS: the browser only asks for a tunnel to host:port. After that, the bytes are encrypted.
  console.log(\`proxy sees: CONNECT \${req.url}  (nothing else)\`);
  const [host, port] = (req.url ?? '').split(':');
  const upSocket = net.connect(Number(port), host, () => {
    clientSocket.write('HTTP/1.1 200 Connection Established\\r\\n\\r\\n');
    upSocket.write(head);
    upSocket.pipe(clientSocket);
    clientSocket.pipe(upSocket);
  });
  upSocket.on('error', () => clientSocket.destroy());
});
proxy.listen(4730);

// 1. Plain HTTP through the proxy: ask the proxy for an absolute URL.
await new Promise<void>((resolve) => {
  http
    .get({ host: '127.0.0.1', port: 4730, path: 'http://127.0.0.1:4731/orders?coupon=EID50', headers: { cookie: 'session=a7f3' } }, (res) => {
      res.resume();
      res.on('end', () => {
        console.log(\`client got: \${res.statusCode}\\n\`);
        resolve();
      });
    });
});

// 2. HTTPS through the proxy: CONNECT, then TLS inside the tunnel.
await new Promise<void>((resolve) => {
  const req = http.request({ host: '127.0.0.1', port: 4730, method: 'CONNECT', path: 'example.com:443' });
  req.on('connect', (_res, socket) => {
    const secure = tls.connect({ socket, servername: 'example.com' }, () => {
      secure.write('GET /secret-page?token=xyz HTTP/1.1\\r\\nHost: example.com\\r\\nCookie: session=a7f3\\r\\nConnection: close\\r\\n\\r\\n');
    });
    secure.once('data', (chunk) => {
      console.log(\`client got: \${chunk.toString().split('\\r\\n')[0]} (TLS checked: \${secure.authorized})\`);
      secure.destroy();
      resolve();
    });
  });
  req.end();
});

proxy.close();
shop.close();
process.exit(0);`;

export const forwardInput = `$ npx tsx forward.ts     # needs internet for example.com`;

export const forwardOutput = `proxy sees: GET http://127.0.0.1:4731/orders?coupon=EID50  cookie=session=a7f3
client got: 200

proxy sees: CONNECT example.com:443  (nothing else)
client got: HTTP/1.1 404 Not Found (TLS checked: true)`;

export const forwardPython = {
  code: `import asyncio
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI
from fastapi.responses import PlainTextResponse

# A shop server on plain HTTP (for the first test).
shop = FastAPI()


@shop.get("/orders")
def orders():
    return PlainTextResponse("order list")


async def pipe(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    try:
        while data := await reader.read(65536):
            writer.write(data)
            await writer.drain()
    finally:
        writer.close()


# The office forward proxy: every employee's browser is configured to use it.
async def handle(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    head = await reader.readuntil(b"\\r\\n\\r\\n")
    request_line, *header_lines = head.decode().split("\\r\\n")
    method, target, _ = request_line.split(" ")
    headers = {k.lower(): v for k, v in (h.split(": ", 1) for h in header_lines if h)}
    if method == "CONNECT":
        # HTTPS: the browser only asks for a tunnel to host:port. After that, the bytes are encrypted.
        print(f"proxy sees: CONNECT {target}  (nothing else)")
        host, port = target.split(":")
        up_reader, up_writer = await asyncio.open_connection(host, int(port))
        writer.write(b"HTTP/1.1 200 Connection Established\\r\\n\\r\\n")
        await writer.drain()
        await asyncio.gather(pipe(reader, up_writer), pipe(up_reader, writer))
        return
    # Plain HTTP: the browser sends the full URL, and the proxy reads everything.
    print(f"proxy sees: {method} {target}  cookie={headers.get('cookie')}")
    async with httpx.AsyncClient() as client:
        up = await client.request(method, target, headers={"cookie": headers.get("cookie", "")})
    writer.write(f"HTTP/1.1 {up.status_code} OK\\r\\nContent-Length: {len(up.content)}\\r\\nConnection: close\\r\\n\\r\\n".encode() + up.content)
    await writer.drain()
    writer.close()


def run_proxy() -> None:
    async def main():
        server = await asyncio.start_server(handle, "127.0.0.1", 4740)
        async with server:
            await server.serve_forever()

    asyncio.run(main())


server = uvicorn.Server(uvicorn.Config(shop, port=4741, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
threading.Thread(target=run_proxy, daemon=True).start()
while not server.started:
    time.sleep(0.05)

with httpx.Client(proxy="http://127.0.0.1:4740") as client:
    # 1. Plain HTTP through the proxy: httpx asks the proxy for an absolute URL.
    res = client.get("http://127.0.0.1:4741/orders?coupon=EID50", headers={"cookie": "session=a7f3"})
    print(f"client got: {res.status_code}\\n")
    # 2. HTTPS through the proxy: httpx sends CONNECT, then TLS inside the tunnel.
    res = client.get("https://example.com/secret-page?token=xyz", headers={"cookie": "session=a7f3"})
    print(f"client got: {res.http_version} {res.status_code} (TLS checked: certificate verified by httpx)")`,
  input: `$ python forward.py`,
  output: `proxy sees: GET http://127.0.0.1:4741/orders?coupon=EID50  cookie=session=a7f3
client got: 200

proxy sees: CONNECT example.com:443  (nothing else)
client got: HTTP/1.1 404 (TLS checked: certificate verified by httpx)`,
  note: `httpx-এ proxy= দিলেই সে নিজে ঠিক করে: http:// হলে পুরো URL proxy-কে পাঠায়, https:// হলে CONNECT দিয়ে tunnel খোলে। Proxy-টা asyncio দিয়ে লেখা, কারণ CONNECT-এর পরে শুধু byte এদিক-ওদিক পাঠাতে হয়।`,
};
