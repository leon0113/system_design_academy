/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const lbCode = `import http from 'node:http';
import express from 'express';

// Three copies of the same app. Each one only says who it is.
function startApp(name: string, port: number) {
  const app = express();
  app.get('/products/42', (req, res) => res.json({ server: name, clientIp: req.get('x-forwarded-for') }));
  return app.listen(port);
}
const apps = { 'app-1': startApp('app-1', 5121), 'app-2': startApp('app-2', 5122), 'app-3': startApp('app-3', 5123) };

// The load balancer: one public address, a pool of private ones.
const pool = [
  { name: 'app-1', url: 'http://127.0.0.1:5121', up: true },
  { name: 'app-2', url: 'http://127.0.0.1:5122', up: true },
  { name: 'app-3', url: 'http://127.0.0.1:5123', up: true },
];
let next = 0;

function pickServer() {
  // Round robin over servers that are not marked down
  for (let tried = 0; tried < pool.length; tried++) {
    const s = pool[next % pool.length]!;
    next++;
    if (s.up) return s;
  }
  return null;
}

const lb = http.createServer(async (req, res) => {
  for (let attempt = 0; attempt < pool.length; attempt++) {
    const server = pickServer();
    if (!server) break;
    try {
      const upstream = await fetch(server.url + req.url, {
        headers: { 'x-forwarded-for': req.socket.remoteAddress ?? '' },
        signal: AbortSignal.timeout(1000),
      });
      res.writeHead(upstream.status, { 'content-type': 'application/json' });
      res.end(await upstream.text());
      return;
    } catch {
      // Could not connect: stop sending to this server and try the next one
      server.up = false;
      console.log(\`  lb: \${server.name} is not answering, removed from the pool\`);
    }
  }
  res.writeHead(503, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'no healthy server' }));
});
lb.listen(5120);

async function send(count: number) {
  const seen: string[] = [];
  for (let i = 0; i < count; i++) {
    const r = await fetch('http://127.0.0.1:5120/products/42');
    const body = (await r.json()) as { server?: string; error?: string };
    seen.push(body.server ?? \`\${r.status}\`);
  }
  return seen.join(' ');
}

console.log('6 requests :', await send(6));
await new Promise((done) => apps['app-2'].close(done)); // app-2 crashes
console.log('app-2 stopped');
console.log('6 requests :', await send(6));
await new Promise((done) => apps['app-1'].close(done));
await new Promise((done) => apps['app-3'].close(done));
console.log('all stopped');
console.log('2 requests :', await send(2));
lb.close();`;

export const lbInput = `$ npx tsx lb.ts     # npm i express`;

export const lbOutput = `6 requests : app-1 app-2 app-3 app-1 app-2 app-3
app-2 stopped
  lb: app-2 is not answering, removed from the pool
6 requests : app-1 app-3 app-1 app-3 app-1 app-3
all stopped
  lb: app-1 is not answering, removed from the pool
  lb: app-3 is not answering, removed from the pool
2 requests : 503 503`;

export const lbPython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, Response


def make_app(name: str) -> FastAPI:
    # Three copies of the same app. Each one only says who it is.
    app = FastAPI()

    @app.get("/products/42")
    def product(request: Request):
        return {"server": name, "clientIp": request.headers.get("x-forwarded-for")}

    return app


def start(app: FastAPI, port: int):
    server = uvicorn.Server(uvicorn.Config(app, port=port, log_level="critical"))
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    while not server.started:
        time.sleep(0.02)
    return server, thread


def stop(running):
    server, thread = running
    server.should_exit = True
    thread.join()  # wait until the port is really closed


apps = {name: start(make_app(name), port) for name, port in [("app-1", 5141), ("app-2", 5142), ("app-3", 5143)]}

# The load balancer: one public address, a pool of private ones.
pool = [
    {"name": "app-1", "url": "http://127.0.0.1:5141", "up": True},
    {"name": "app-2", "url": "http://127.0.0.1:5142", "up": True},
    {"name": "app-3", "url": "http://127.0.0.1:5143", "up": True},
]
state = {"next": 0}
lb = FastAPI()
upstream = httpx.AsyncClient(timeout=1.0)


def pick_server():
    # Round robin over servers that are not marked down
    for _ in range(len(pool)):
        server = pool[state["next"] % len(pool)]
        state["next"] += 1
        if server["up"]:
            return server
    return None


@lb.get("/{path:path}")
async def forward(path: str, request: Request):
    for _ in range(len(pool)):
        server = pick_server()
        if server is None:
            break
        try:
            r = await upstream.get(f"{server['url']}/{path}", headers={"x-forwarded-for": request.client.host})
            return Response(r.content, r.status_code, media_type="application/json")
        except httpx.TransportError:
            # Could not connect: stop sending to this server and try the next one
            server["up"] = False
            print(f"  lb: {server['name']} is not answering, removed from the pool")
    return JSONResponse({"error": "no healthy server"}, 503)


lb_server = start(lb, 5140)
client = httpx.Client(base_url="http://127.0.0.1:5140")


def send(count: int) -> str:
    seen = []
    for _ in range(count):
        r = client.get("/products/42")
        seen.append(r.json().get("server", str(r.status_code)))
    return " ".join(seen)


print("6 requests :", send(6))
stop(apps["app-2"])  # app-2 crashes
print("app-2 stopped")
print("6 requests :", send(6))
stop(apps["app-1"])
stop(apps["app-3"])
print("all stopped")
print("2 requests :", send(2))
stop(lb_server)`,
  input: `$ python lb.py     # pip install fastapi uvicorn httpx`,
  output: `6 requests : app-1 app-2 app-3 app-1 app-2 app-3
app-2 stopped
  lb: app-2 is not answering, removed from the pool
6 requests : app-1 app-3 app-1 app-3 app-1 app-3
all stopped
  lb: app-1 is not answering, removed from the pool
  lb: app-3 is not answering, removed from the pool
2 requests : 503 503`,
  note: `একই file-এ তিনটা app আর load balancer, আলাদা port-এ; বাস্তবে এরা আলাদা machine, আর app-গুলো private IP-তে। Windows-এ কোনো port সংরক্ষিত থাকলে bind error দেয়; তখন port বদলাও।`,
};

export const dnsCode = `// DNS round robin: the domain returns all three server IPs, rotated on every query.
// Resolvers (ISPs, offices) cache the answer for the TTL, and their users mostly use the first IP.
const SERVERS = ['203.0.113.11', '203.0.113.12', '203.0.113.13'];
const RESOLVERS = [
  { name: 'ISP-A', users: 6000 },
  { name: 'ISP-B', users: 2500 },
  { name: 'ISP-C', users: 1000 },
  { name: 'office', users: 500 },
];
const TOTAL = RESOLVERS.reduce((sum, r) => sum + r.users, 0);

let queryCount = 0;
function resolve() {
  // The DNS server rotates the list by one on each query
  const shift = queryCount++ % SERVERS.length;
  return [...SERVERS.slice(shift), ...SERVERS.slice(0, shift)];
}

const lastAnswer = new Map<string, string>(); // resolver -> cached first IP
const pct = (n: number) => \`\${Math.round((n / TOTAL) * 100)}%\`.padStart(4);
for (let window = 1; window <= 3; window++) {
  // Every TTL each resolver asks once and caches what it gets
  const load = new Map(SERVERS.map((ip) => [ip, 0]));
  for (const r of RESOLVERS) {
    const first = resolve()[0]!;
    lastAnswer.set(r.name, first);
    load.set(first, load.get(first)! + r.users);
  }
  console.log(\`TTL window \${window}: \` + SERVERS.map((ip) => \`\${ip.slice(-2)}=\${pct(load.get(ip)!)}\`).join('  '));
}

// Server .13 dies right after window 3. DNS still hands out its IP until we remove it and every cache expires.
const TTL_S = 300;
const NOTICE_AND_EDIT_S = 120; // someone notices and edits the record
const usersOnDead = RESOLVERS.filter((r) => lastAnswer.get(r.name) === '203.0.113.13').reduce((s, r) => s + r.users, 0);
console.log(\`server .13 down: \${usersOnDead} users (\${pct(usersOnDead).trim()}) keep trying it\`);
console.log(\`worst case they wait \${NOTICE_AND_EDIT_S} s + \${TTL_S} s TTL = \${NOTICE_AND_EDIT_S + TTL_S} s\`);`;

export const dnsInput = `$ npx tsx dns.ts`;

export const dnsOutput = `TTL window 1: 11= 65%  12= 25%  13= 10%
TTL window 2: 11= 10%  12= 65%  13= 25%
TTL window 3: 11= 25%  12= 10%  13= 65%
server .13 down: 6500 users (65%) keep trying it
worst case they wait 120 s + 300 s TTL = 420 s`;

export const dnsPython = {
  code: `# DNS round robin: the domain returns all three server IPs, rotated on every query.
# Resolvers (ISPs, offices) cache the answer for the TTL, and their users mostly use the first IP.
SERVERS = ["203.0.113.11", "203.0.113.12", "203.0.113.13"]
RESOLVERS = [("ISP-A", 6000), ("ISP-B", 2500), ("ISP-C", 1000), ("office", 500)]
TOTAL = sum(users for _, users in RESOLVERS)

query_count = 0


def resolve():
    # The DNS server rotates the list by one on each query
    global query_count
    shift = query_count % len(SERVERS)
    query_count += 1
    return SERVERS[shift:] + SERVERS[:shift]


last_answer = {}  # resolver -> cached first IP


def pct(n):
    return f"{round(n / TOTAL * 100)}%".rjust(4)


for window in range(1, 4):
    # Every TTL each resolver asks once and caches what it gets
    load = {ip: 0 for ip in SERVERS}
    for name, users in RESOLVERS:
        first = resolve()[0]
        last_answer[name] = first
        load[first] += users
    print(f"TTL window {window}: " + "  ".join(f"{ip[-2:]}={pct(load[ip])}" for ip in SERVERS))

# Server .13 dies right after window 3. DNS still hands out its IP until we remove it and every cache expires.
TTL_S = 300
NOTICE_AND_EDIT_S = 120  # someone notices and edits the record
users_on_dead = sum(users for name, users in RESOLVERS if last_answer[name] == "203.0.113.13")
print(f"server .13 down: {users_on_dead} users ({pct(users_on_dead).strip()}) keep trying it")
print(f"worst case they wait {NOTICE_AND_EDIT_S} s + {TTL_S} s TTL = {NOTICE_AND_EDIT_S + TTL_S} s")`,
  input: `$ python dns.py`,
  output: `TTL window 1: 11= 65%  12= 25%  13= 10%
TTL window 2: 11= 10%  12= 65%  13= 25%
TTL window 3: 11= 25%  12= 10%  13= 65%
server .13 down: 6500 users (65%) keep trying it
worst case they wait 120 s + 300 s TTL = 420 s`,
  note: `কোনো network call নেই; DNS-এর আচরণ হিসাব করে দেখানো। Resolver-এর user সংখ্যা বানানো।`,
};

export const growCode = `import http from 'node:http';
import express from 'express';

// Sale day: two app servers are busy, a third one is started and added to the pool.
// The client keeps using the same address the whole time.
function startApp(name: string, port: number) {
  const app = express();
  app.get('/products/42', (_req, res) => res.json({ server: name }));
  return app.listen(port);
}
const running = [startApp('app-1', 5151), startApp('app-2', 5152)];

const pool: { name: string; url: string }[] = [
  { name: 'app-1', url: 'http://127.0.0.1:5151' },
  { name: 'app-2', url: 'http://127.0.0.1:5152' },
];
let next = 0;

const lb = http.createServer(async (req, res) => {
  // Admin endpoint, reachable only from the private network in real life
  if (req.method === 'POST' && req.url === '/admin/servers') {
    let body = '';
    for await (const chunk of req) body += chunk;
    pool.push(JSON.parse(body) as { name: string; url: string });
    res.writeHead(201).end();
    return;
  }
  const server = pool[next++ % pool.length]!;
  const upstream = await fetch(server.url + req.url);
  res.writeHead(upstream.status, { 'content-type': 'application/json' }).end(await upstream.text());
});
lb.listen(5150);

async function burst(count: number) {
  const perServer: Record<string, number> = {};
  for (let i = 0; i < count; i++) {
    const { server } = (await (await fetch('http://127.0.0.1:5150/products/42')).json()) as { server: string };
    perServer[server] = (perServer[server] ?? 0) + 1;
  }
  return Object.entries(perServer).map(([s, n]) => \`\${s}=\${n}\`).join(' ');
}

console.log('12 requests, 2 servers:', await burst(12));
running.push(startApp('app-3', 5153));
await fetch('http://127.0.0.1:5150/admin/servers', { method: 'POST', body: JSON.stringify({ name: 'app-3', url: 'http://127.0.0.1:5153' }) });
console.log('app-3 added to the pool, no client changed anything');
console.log('12 requests, 3 servers:', await burst(12));
running.forEach((s) => s.close());
lb.close();`;

export const growInput = `$ npx tsx grow.ts     # npm i express`;

export const growOutput = `12 requests, 2 servers: app-1=6 app-2=6
app-3 added to the pool, no client changed anything
12 requests, 3 servers: app-1=4 app-2=4 app-3=4`;

export const growPython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request
from fastapi.responses import Response

# Sale day: two app servers are busy, a third one is started and added to the pool.
# The client keeps using the same address the whole time.


def make_app(name: str) -> FastAPI:
    app = FastAPI()

    @app.get("/products/42")
    def product():
        return {"server": name}

    return app


def start(app: FastAPI, port: int):
    server = uvicorn.Server(uvicorn.Config(app, port=port, log_level="critical"))
    threading.Thread(target=server.run, daemon=True).start()
    while not server.started:
        time.sleep(0.02)
    return server


running = [start(make_app("app-1"), 5161), start(make_app("app-2"), 5162)]
pool = [{"name": "app-1", "url": "http://127.0.0.1:5161"}, {"name": "app-2", "url": "http://127.0.0.1:5162"}]
state = {"next": 0}
lb = FastAPI()
upstream = httpx.AsyncClient()


@lb.post("/admin/servers", status_code=201)
async def add_server(request: Request):
    # Admin endpoint, reachable only from the private network in real life
    pool.append(await request.json())


@lb.get("/{path:path}")
async def forward(path: str):
    server = pool[state["next"] % len(pool)]
    state["next"] += 1
    r = await upstream.get(f"{server['url']}/{path}")
    return Response(r.content, r.status_code, media_type="application/json")


running.append(start(lb, 5160))
client = httpx.Client(base_url="http://127.0.0.1:5160")


def burst(count: int) -> str:
    per_server: dict[str, int] = {}
    for _ in range(count):
        name = client.get("/products/42").json()["server"]
        per_server[name] = per_server.get(name, 0) + 1
    return " ".join(f"{s}={n}" for s, n in per_server.items())


print("12 requests, 2 servers:", burst(12))
running.append(start(make_app("app-3"), 5163))
client.post("/admin/servers", json={"name": "app-3", "url": "http://127.0.0.1:5163"})
print("app-3 added to the pool, no client changed anything")
print("12 requests, 3 servers:", burst(12))
for s in running:
    s.should_exit = True`,
  input: `$ python grow.py     # pip install fastapi uvicorn httpx`,
  output: `12 requests, 2 servers: app-1=6 app-2=6
app-3 added to the pool, no client changed anything
12 requests, 3 servers: app-1=4 app-2=4 app-3=4`,
  note: `Admin endpoint-এ এখানে কোনো যাচাই নেই, শুধু বোঝানোর জন্য। বাস্তবে এটা private network-এ আর auth-সহ, বা cloud-এর API দিয়ে।`,
};
