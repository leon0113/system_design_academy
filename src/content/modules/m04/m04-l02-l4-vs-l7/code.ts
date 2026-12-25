/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const l4Code = `import http from 'node:http';
import net from 'node:net';

// Three app servers. Each answers with its name.
const apps = ['app-1', 'app-2', 'app-3'].map((name, i) =>
  http.createServer((_req, res) => res.end(name)).listen(5421 + i),
);

// L4 load balancer: picks a server per TCP connection and then only copies bytes.
// It never reads the HTTP request, so it cannot see the path, headers or cookies.
let next = 0;
const l4 = net.createServer((client) => {
  const port = 5421 + (next++ % 3);
  const upstream = net.connect(port, '127.0.0.1');
  client.pipe(upstream).pipe(client);
  client.on('error', () => upstream.destroy());
  upstream.on('error', () => client.destroy());
});
l4.listen(5420);

async function run(label: string, agent: http.Agent) {
  const seen: string[] = [];
  for (let i = 0; i < 6; i++) {
    const body = await new Promise<string>((resolve) => {
      http.get({ host: '127.0.0.1', port: 5420, path: \`/products/\${i}\`, agent }, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve(data));
      });
    });
    seen.push(body);
  }
  console.log(\`\${label.padEnd(34)} \${seen.join(' ')}\`);
}

// A client that reuses one connection (keep-alive), like a browser tab, an app or a gRPC channel
const oneConnection = new http.Agent({ keepAlive: true, maxSockets: 1 });
await run('L4, one keep-alive connection:', oneConnection);
// A client that opens a new connection for every request
await run('L4, new connection per request:', new http.Agent({ keepAlive: false }));
oneConnection.destroy();
l4.close();
apps.forEach((a) => a.close());`;

export const l4Input = `$ npx tsx l4.ts`;

export const l4Output = `L4, one keep-alive connection:     app-1 app-1 app-1 app-1 app-1 app-1
L4, new connection per request:    app-2 app-3 app-1 app-2 app-3 app-1`;

export const l4Python = {
  code: `import asyncio
import http.client
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def make_handler(name: str):
    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"  # allow keep-alive

        def do_GET(self):
            body = name.encode()
            self.send_response(200)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *args):
            pass

    return Handler


# Three app servers. Each answers with its name.
apps = [ThreadingHTTPServer(("127.0.0.1", 5441 + i), make_handler(f"app-{i + 1}")) for i in range(3)]
for a in apps:
    threading.Thread(target=a.serve_forever, daemon=True).start()

# L4 load balancer: picks a server per TCP connection and then only copies bytes.
# It never reads the HTTP request, so it cannot see the path, headers or cookies.
state = {"next": 0}


async def pipe(reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
    try:
        while data := await reader.read(65536):
            writer.write(data)
            await writer.drain()
    finally:
        writer.close()


async def handle(client_reader, client_writer):
    port = 5441 + state["next"] % 3
    state["next"] += 1
    up_reader, up_writer = await asyncio.open_connection("127.0.0.1", port)
    await asyncio.gather(pipe(client_reader, up_writer), pipe(up_reader, client_writer), return_exceptions=True)


ready = threading.Event()


def run_l4():
    async def main():
        server = await asyncio.start_server(handle, "127.0.0.1", 5440)
        ready.set()
        async with server:
            await server.serve_forever()

    asyncio.run(main())


threading.Thread(target=run_l4, daemon=True).start()
ready.wait()


def get(conn: http.client.HTTPConnection, path: str) -> str:
    conn.request("GET", path)
    return conn.getresponse().read().decode()


# A client that reuses one connection (keep-alive), like a browser tab, an app or a gRPC channel
conn = http.client.HTTPConnection("127.0.0.1", 5440)
print(f"{'L4, one keep-alive connection:':<34} " + " ".join(get(conn, f"/products/{i}") for i in range(6)))
conn.close()
# A client that opens a new connection for every request
seen = []
for i in range(6):
    c = http.client.HTTPConnection("127.0.0.1", 5440)
    seen.append(get(c, f"/products/{i}"))
    c.close()
print(f"{'L4, new connection per request:':<34} " + " ".join(seen))`,
  input: `$ python l4.py`,
  output: `L4, one keep-alive connection:     app-1 app-1 app-1 app-1 app-1 app-1
L4, new connection per request:    app-2 app-3 app-1 app-2 app-3 app-1`,
  note: `কোনো package লাগে না: Node-এ node:net আর node:http, Python-এ asyncio আর http.server। Windows-এ 5200-5399-এর মতো কিছু port সংরক্ষিত থাকে; bind error দিলে port বদলাও।`,
};

export const l7Code = `import http from 'node:http';

// Two pools: API servers and image servers. Each answers with its name.
const start = (name: string, port: number) => http.createServer((_req, res) => res.end(name)).listen(port);
const servers = [start('api-1', 5461), start('api-2', 5462), start('api-3', 5463), start('img-1', 5471)];
const POOLS: Record<string, number[]> = { api: [5461, 5462, 5463], images: [5471] };
const counters: Record<string, number> = { api: 0, images: 0 };

// L7 load balancer: ends the client's connection, reads each HTTP request,
// picks a pool by path and a server per request, and opens its own connection upstream.
const l7 = http.createServer((req, res) => {
  const pool = req.url?.startsWith('/images/') ? 'images' : 'api';
  const ports = POOLS[pool]!;
  const port = ports[counters[pool]!++ % ports.length]!;
  const upstream = http.request(
    { host: '127.0.0.1', port, path: req.url, method: req.method, headers: { ...req.headers, 'x-forwarded-for': req.socket.remoteAddress ?? '' } },
    (up) => {
      res.writeHead(up.statusCode ?? 502, up.headers);
      up.pipe(res);
    },
  );
  req.pipe(upstream);
});
l7.listen(5460);

const oneConnection = new http.Agent({ keepAlive: true, maxSockets: 1 });
const get = (path: string) =>
  new Promise<string>((resolve) => {
    http.get({ host: '127.0.0.1', port: 5460, path, agent: oneConnection }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(data));
    });
  });

const apiSeen: string[] = [];
for (let i = 0; i < 6; i++) apiSeen.push(await get(\`/api/products/\${i}\`));
console.log(\`\${'L7, one connection, /api/*:'.padEnd(30)} \${apiSeen.join(' ')}\`);
const imgSeen: string[] = [];
for (let i = 0; i < 3; i++) imgSeen.push(await get(\`/images/shoe-\${i}.webp\`));
console.log(\`\${'L7, same connection, /images/*:'.padEnd(30)} \${imgSeen.join(' ')}\`);
oneConnection.destroy();
l7.close();
servers.forEach((s) => s.close());`;

export const l7Input = `$ npx tsx l7.ts`;

export const l7Output = `L7, one connection, /api/*:    api-1 api-2 api-3 api-1 api-2 api-3
L7, same connection, /images/*: img-1 img-1 img-1`;

export const l7Python = {
  code: `import http.client
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def reply(handler: BaseHTTPRequestHandler, status: int, body: bytes):
    handler.send_response(status)
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def make_app(name: str):
    class App(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def do_GET(self):
            reply(self, 200, name.encode())

        def log_message(self, *args):
            pass

    return App


def serve(handler, port):
    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


# Two pools: API servers and image servers. Each answers with its name.
servers = [serve(make_app(n), p) for n, p in [("api-1", 5481), ("api-2", 5482), ("api-3", 5483), ("img-1", 5491)]]
POOLS = {"api": [5481, 5482, 5483], "images": [5491]}
counters = {"api": 0, "images": 0}
lock = threading.Lock()


class L7(BaseHTTPRequestHandler):
    """Ends the client's connection, reads each HTTP request, picks a pool by path
    and a server per request, and opens its own connection upstream."""

    protocol_version = "HTTP/1.1"

    def do_GET(self):
        pool = "images" if self.path.startswith("/images/") else "api"
        with lock:
            port = POOLS[pool][counters[pool] % len(POOLS[pool])]
            counters[pool] += 1
        upstream = http.client.HTTPConnection("127.0.0.1", port)
        upstream.request("GET", self.path, headers={"X-Forwarded-For": self.client_address[0]})
        r = upstream.getresponse()
        reply(self, r.status, r.read())
        upstream.close()

    def log_message(self, *args):
        pass


servers.append(serve(L7, 5480))
conn = http.client.HTTPConnection("127.0.0.1", 5480)  # one keep-alive connection


def get(path: str) -> str:
    conn.request("GET", path)
    return conn.getresponse().read().decode()


print(f"{'L7, one connection, /api/*:':<30} " + " ".join(get(f"/api/products/{i}") for i in range(6)))
print(f"{'L7, same connection, /images/*:':<30} " + " ".join(get(f"/images/shoe-{i}.webp") for i in range(3)))`,
  input: `$ python l7.py`,
  output: `L7, one connection, /api/*:    api-1 api-2 api-3 api-1 api-2 api-3
L7, same connection, /images/*: img-1 img-1 img-1`,
  note: `এখানেও শুধু built-in module। আসল L7 load balancer (Nginx, Envoy, cloud ALB) একই কাজ config দিয়ে করে।`,
};

export const imbalanceCode = `// Six clients, each keeps ONE long connection (HTTP/2 app, gRPC channel, partner integration).
// Their request rates are very different.
const clients = [400, 300, 100, 100, 50, 50]; // requests per second
const total = clients.reduce((a, b) => a + b, 0);

function l4(servers: number, assign: number[]) {
  // L4 balances connections: a client's whole traffic goes where its connection went
  const load = new Array<number>(servers).fill(0);
  clients.forEach((rps, i) => (load[assign[i]!]! += rps));
  return load;
}
const l7 = (servers: number) => new Array<number>(servers).fill(total / servers); // per request
const show = (load: number[]) => load.map((l, i) => \`s\${i + 1}=\${Math.round(l)}\`).join(' ');

// Connections were opened in order and spread round robin over 3 servers
const firstAssign = clients.map((_, i) => i % 3);
console.log('3 servers, L4:', show(l4(3, firstAssign)));
console.log('3 servers, L7:', show(l7(3)));

// Server 4 is added. Existing connections stay where they are.
console.log('4 servers, L4:', show(l4(4, firstAssign)), ' <- s4 gets nothing');
console.log('4 servers, L7:', show(l7(4)));

// With a maximum connection age, clients reconnect one by one and spread over 4 servers
const afterReconnect = clients.map((_, i) => i % 4);
console.log('4 servers, L4 after reconnect:', show(l4(4, afterReconnect)));
const busiest = Math.max(...l4(4, afterReconnect));
console.log(\`busiest L4 server: \${busiest} rps, \${(busiest / (total / 4)).toFixed(1)}x the fair share\`);`;

export const imbalanceInput = `$ npx tsx imbalance.ts`;

export const imbalanceOutput = `3 servers, L4: s1=500 s2=350 s3=150
3 servers, L7: s1=333 s2=333 s3=333
4 servers, L4: s1=500 s2=350 s3=150 s4=0  <- s4 gets nothing
4 servers, L7: s1=250 s2=250 s3=250 s4=250
4 servers, L4 after reconnect: s1=450 s2=350 s3=100 s4=100
busiest L4 server: 450 rps, 1.8x the fair share`;

export const imbalancePython = {
  code: `# Six clients, each keeps ONE long connection (HTTP/2 app, gRPC channel, partner integration).
# Their request rates are very different.
clients = [400, 300, 100, 100, 50, 50]  # requests per second
total = sum(clients)


def l4(servers, assign):
    # L4 balances connections: a client's whole traffic goes where its connection went
    load = [0] * servers
    for i, rps in enumerate(clients):
        load[assign[i]] += rps
    return load


def l7(servers):
    return [total / servers] * servers  # per request


def show(load):
    return " ".join(f"s{i + 1}={round(x)}" for i, x in enumerate(load))


# Connections were opened in order and spread round robin over 3 servers
first_assign = [i % 3 for i in range(len(clients))]
print("3 servers, L4:", show(l4(3, first_assign)))
print("3 servers, L7:", show(l7(3)))

# Server 4 is added. Existing connections stay where they are.
print("4 servers, L4:", show(l4(4, first_assign)), " <- s4 gets nothing")
print("4 servers, L7:", show(l7(4)))

# With a maximum connection age, clients reconnect one by one and spread over 4 servers
after_reconnect = [i % 4 for i in range(len(clients))]
print("4 servers, L4 after reconnect:", show(l4(4, after_reconnect)))
busiest = max(l4(4, after_reconnect))
print(f"busiest L4 server: {busiest} rps, {busiest / (total / 4):.1f}x the fair share")`,
  input: `$ python imbalance.py`,
  output: `3 servers, L4: s1=500 s2=350 s3=150
3 servers, L7: s1=333 s2=333 s3=333
4 servers, L4: s1=500 s2=350 s3=150 s4=0  <- s4 gets nothing
4 servers, L7: s1=250 s2=250 s3=250 s4=250
4 servers, L4 after reconnect: s1=450 s2=350 s3=100 s4=100
busiest L4 server: 450 rps, 1.8x the fair share`,
  note: `কোনো network নেই; client-দের request হার বানানো, ভাগটা হিসাব করে দেখানো।`,
};
