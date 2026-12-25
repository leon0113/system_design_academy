/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const checkerCode = `// An active health checker: four servers, four rounds, fall = 2 and rise = 2.
import http from 'node:http';

const BASE = 5520;
const TIMEOUT_MS = 3000; // a check with no answer in 3 s counts as failed
const FALL = 2; // failed checks in a row before removal
const RISE = 2; // passed checks in a row before coming back
let databaseUp = false;

type Handler = (req: http.IncomingMessage, res: http.ServerResponse) => void;
const handlers: Record<string, Handler> = {
  'app-1': (_req, res) => res.writeHead(200).end('ok'),
  'app-2': (_req, res) => (databaseUp ? res.writeHead(200).end('ok') : res.writeHead(500).end('database down')),
  'app-3': () => {
    // event loop stuck in a long loop: the request is accepted but never answered
  },
};
const servers = Object.values(handlers).map((h, i) => http.createServer(h).listen(BASE + i));
// app-4 crashed: nothing listens on its port

const names = ['app-1', 'app-2', 'app-3', 'app-4'];
const state = names.map((name, i) => ({ name, port: BASE + i, inPool: true, fails: 0, passes: 0 }));

async function check(port: number): Promise<string> {
  try {
    const res = await fetch(\`http://127.0.0.1:\${port}/health\`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    return res.ok ? 'ok' : \`HTTP \${res.status}\`;
  } catch (err) {
    return (err as Error).name === 'TimeoutError' ? 'timeout' : 'refused';
  }
}

for (let round = 1; round <= 4; round++) {
  if (round === 3) databaseUp = true;
  const results = await Promise.all(state.map((s) => check(s.port)));
  const notes: string[] = [];
  const parts = state.map((s, i) => {
    const r = results[i]!;
    if (r === 'ok') {
      s.passes++;
      s.fails = 0;
      if (!s.inPool && s.passes >= RISE) {
        s.inPool = true;
        notes.push(\`\${s.name} back in pool\`);
      }
      return \`\${s.name} ok\`;
    }
    s.fails++;
    s.passes = 0;
    if (s.inPool && s.fails >= FALL) {
      s.inPool = false;
      notes.push(\`\${s.name} removed\`);
    }
    return \`\${s.name} \${r} (\${Math.min(s.fails, FALL)}/\${FALL})\`;
  });
  console.log(\`round \${round}: \${parts.join(' | ')}\`);
  for (const n of notes) console.log(\`  -> \${n}\`);
  console.log(\`  pool: \${state.filter((s) => s.inPool).map((s) => s.name).join(', ')}\`);
}

for (const s of servers) {
  s.closeAllConnections();
  s.close();
}`;

export const checkerInput = `$ npx tsx checker.ts`;

export const checkerOutput = `round 1: app-1 ok | app-2 HTTP 500 (1/2) | app-3 timeout (1/2) | app-4 refused (1/2)
  pool: app-1, app-2, app-3, app-4
round 2: app-1 ok | app-2 HTTP 500 (2/2) | app-3 timeout (2/2) | app-4 refused (2/2)
  -> app-2 removed
  -> app-3 removed
  -> app-4 removed
  pool: app-1
round 3: app-1 ok | app-2 ok | app-3 timeout (2/2) | app-4 refused (2/2)
  pool: app-1
round 4: app-1 ok | app-2 ok | app-3 timeout (2/2) | app-4 refused (2/2)
  -> app-2 back in pool
  pool: app-1, app-2`;

export const checkerPython = {
  code: `# An active health checker: four servers, four rounds, fall = 2 and rise = 2.
import threading
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

BASE = 5520
TIMEOUT_S = 3  # a check with no answer in 3 s counts as failed
FALL = 2  # failed checks in a row before removal
RISE = 2  # passed checks in a row before coming back
database_up = False
stop = threading.Event()


def make_handler(name):
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            if name == "app-3":
                stop.wait()  # event loop stuck: the request is accepted but never answered
                return
            ok = name == "app-1" or database_up
            self.send_response(200 if ok else 500)
            self.end_headers()
            self.wfile.write(b"ok" if ok else b"database down")

        def log_message(self, *args):
            pass

    return Handler


servers = []
for i, name in enumerate(["app-1", "app-2", "app-3"]):
    srv = ThreadingHTTPServer(("127.0.0.1", BASE + i), make_handler(name))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    servers.append(srv)
# app-4 crashed: nothing listens on its port

names = ["app-1", "app-2", "app-3", "app-4"]
state = [{"name": n, "port": BASE + i, "in_pool": True, "fails": 0, "passes": 0} for i, n in enumerate(names)]


def check(port):
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/health", timeout=TIMEOUT_S) as res:
            return "ok" if res.status == 200 else f"HTTP {res.status}"
    except urllib.error.HTTPError as err:
        return f"HTTP {err.code}"
    except urllib.error.URLError as err:
        return "refused" if isinstance(err.reason, ConnectionRefusedError) else "timeout"
    except TimeoutError:
        return "timeout"


with ThreadPoolExecutor(max_workers=4) as pool:
    for rnd in range(1, 5):
        if rnd == 3:
            database_up = True
        results = list(pool.map(lambda s: check(s["port"]), state))
        notes, parts = [], []
        for s, r in zip(state, results):
            if r == "ok":
                s["passes"] += 1
                s["fails"] = 0
                if not s["in_pool"] and s["passes"] >= RISE:
                    s["in_pool"] = True
                    notes.append(f"{s['name']} back in pool")
                parts.append(f"{s['name']} ok")
                continue
            s["fails"] += 1
            s["passes"] = 0
            if s["in_pool"] and s["fails"] >= FALL:
                s["in_pool"] = False
                notes.append(f"{s['name']} removed")
            parts.append(f"{s['name']} {r} ({min(s['fails'], FALL)}/{FALL})")
        print(f"round {rnd}: {' | '.join(parts)}")
        for n in notes:
            print(f"  -> {n}")
        print(f"  pool: {', '.join(s['name'] for s in state if s['in_pool'])}")

stop.set()
for srv in servers:
    srv.shutdown()
    srv.server_close()`,
  input: `$ python checker.py`,
  output: `round 1: app-1 ok | app-2 HTTP 500 (1/2) | app-3 timeout (1/2) | app-4 refused (1/2)
  pool: app-1, app-2, app-3, app-4
round 2: app-1 ok | app-2 HTTP 500 (2/2) | app-3 timeout (2/2) | app-4 refused (2/2)
  -> app-2 removed
  -> app-3 removed
  -> app-4 removed
  pool: app-1
round 3: app-1 ok | app-2 ok | app-3 timeout (2/2) | app-4 refused (2/2)
  pool: app-1
round 4: app-1 ok | app-2 ok | app-3 timeout (2/2) | app-4 refused (2/2)
  -> app-2 back in pool
  pool: app-1, app-2`,
  note: `শুধু built-in module। প্রতিটা round একটা health check interval; আটকে থাকা server-এর জন্য প্রতিটা round প্রায় 3 s নেয়। Windows-এ বন্ধ port থেকে refused আসতে প্রায় 2 s লাগতে পারে, তাই timeout 3 s। Port ব্যস্ত বা সংরক্ষিত থাকলে BASE বদলাও।`,
};

export const gracefulCode = `// Graceful shutdown on SIGTERM: fail readiness, wait for the load balancer, stop accepting, finish in-flight work.
import http from 'node:http';

const PORT = 5530;
const LB_NOTICE_MS = 500; // in production: about fall x interval of the load balancer's check, e.g. 2 x 5 s
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let ready = true;
let inFlight = 0;

const server = http.createServer(async (req, res) => {
  if (req.url === '/health') {
    res.writeHead(ready ? 200 : 503).end(ready ? 'ok' : 'draining');
    return;
  }
  inFlight++;
  console.log(\`\${req.url} started (in flight: \${inFlight})\`);
  await sleep(req.url === '/export' ? 1500 : 50);
  if (!ready) res.setHeader('Connection', 'close'); // do not keep this connection for more requests
  res.end('done');
  inFlight--;
  console.log(\`\${req.url} finished with 200 (in flight: \${inFlight})\`);
});

async function shutdown() {
  console.log('SIGTERM: readiness off, /health now answers 503');
  ready = false;
  await sleep(LB_NOTICE_MS);
  console.log('load balancer has stopped sending; stop accepting new connections');
  server.close(() => console.log('all requests finished, process exits'));
  server.closeIdleConnections();
}
process.on('SIGTERM', shutdown);

server.listen(PORT, async () => {
  const get = (path: string) => fetch(\`http://127.0.0.1:\${PORT}\${path}\`, { headers: { connection: 'close' } });
  const exportDone = get('/export'); // a long request already running
  await sleep(200);
  console.log(\`check before: \${(await get('/health')).status}\`);
  process.emit('SIGTERM'); // what Kubernetes, systemd or PM2 sends before stopping the process
  await sleep(100);
  console.log(\`check after:  \${(await get('/health')).status}\`);
  console.log(\`export response: \${await (await exportDone).text()}\`);
});`;

export const gracefulInput = `$ npx tsx graceful.ts`;

export const gracefulOutput = `/export started (in flight: 1)
check before: 200
SIGTERM: readiness off, /health now answers 503
check after:  503
load balancer has stopped sending; stop accepting new connections
/export finished with 200 (in flight: 0)
all requests finished, process exits
export response: done`;

export const gracefulPython = {
  code: `# Graceful shutdown on SIGTERM: fail readiness, wait for the load balancer, stop accepting, finish in-flight work.
import signal
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 5530
LB_NOTICE_S = 0.5  # in production: about fall x interval of the load balancer's check, e.g. 2 x 5 s
ready = True
in_flight = 0
lock = threading.Lock()


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        global in_flight
        if self.path == "/health":
            self.send_response(200 if ready else 503)
            self.end_headers()
            self.wfile.write(b"ok" if ready else b"draining")
            return
        with lock:
            in_flight += 1
            print(f"{self.path} started (in flight: {in_flight})", flush=True)
        time.sleep(1.5 if self.path == "/export" else 0.05)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"done")
        with lock:
            in_flight -= 1
            print(f"{self.path} finished with 200 (in flight: {in_flight})", flush=True)

    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
server.daemon_threads = False  # server_close() then waits for running requests
threading.Thread(target=server.serve_forever).start()


def drain():
    time.sleep(LB_NOTICE_S)
    print("load balancer has stopped sending; stop accepting new connections", flush=True)
    server.shutdown()
    server.server_close()  # joins request threads still running
    print("all requests finished, process exits", flush=True)


def on_sigterm(signum, frame):
    global ready
    print("SIGTERM: readiness off, /health now answers 503", flush=True)
    ready = False
    threading.Thread(target=drain).start()


signal.signal(signal.SIGTERM, on_sigterm)


def get(path):
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{PORT}{path}", timeout=10) as res:
            return res.status, res.read().decode()
    except urllib.error.HTTPError as err:
        return err.code, ""


result = {}
t = threading.Thread(target=lambda: result.update(export=get("/export")))
t.start()  # a long request already running
time.sleep(0.2)
print(f"check before: {get('/health')[0]}", flush=True)
signal.raise_signal(signal.SIGTERM)  # what Kubernetes, systemd or PM2 sends before stopping the process
time.sleep(0.1)
print(f"check after:  {get('/health')[0]}", flush=True)
t.join()
print(f"export response: {result['export'][1]}", flush=True)`,
  input: `$ python graceful.py`,
  output: `/export started (in flight: 1)
check before: 200
SIGTERM: readiness off, /health now answers 503
check after:  503
load balancer has stopped sending; stop accepting new connections
/export finished with 200 (in flight: 0)
all requests finished, process exits
export response: done`,
  note: `Windows-এ বাইরে থেকে SIGTERM পাঠানো যায় না, তাই script নিজেই signal তোলে (Node-এ process.emit, Python-এ signal.raise_signal)। Linux-এ অন্য terminal থেকে kill -TERM <pid> দিয়েও দেখা যায়।`,
};

export const detectCode = `// How long until a dead server leaves the pool, and how many requests fail meanwhile?
// The server can die at any moment between two checks, so there is a best, an average and a worst case.
type Config = { name: string; intervalS: number; fall: number; timeoutS: number };

const configs: Config[] = [
  { name: 'AWS ALB default', intervalS: 30, fall: 2, timeoutS: 5 },
  { name: 'k8s readiness default', intervalS: 10, fall: 3, timeoutS: 1 },
  { name: 'HAProxy default', intervalS: 2, fall: 3, timeoutS: 2 },
  { name: 'tuned', intervalS: 5, fall: 2, timeoutS: 2 },
];
const RPS_TO_DEAD_SERVER = 100;

function detection(c: Config, hung: boolean) {
  const wait = hung ? c.timeoutS : 0; // a hung server costs the timeout on the last check
  const best = (c.fall - 1) * c.intervalS + wait; // died just before a check
  const worst = c.fall * c.intervalS + wait; // died just after a check
  return { best, avg: (best + worst) / 2, worst };
}

for (const hung of [false, true]) {
  console.log(hung ? 'process hung (check times out):' : 'process crashed (refused at once):');
  for (const c of configs) {
    const d = detection(c, hung);
    const failed = Math.round(d.avg * RPS_TO_DEAD_SERVER);
    console.log(\`  \${c.name.padEnd(22)} \${d.best}-\${d.worst} s (avg \${d.avg} s) -> ~\${failed} failed requests\`);
  }
}

// Passive: 5 failed real requests in a row at 100 request/s
console.log(\`passive, 5 errors in a row: \${(5 / RPS_TO_DEAD_SERVER) * 1000} ms if errors are instant\`);`;

export const detectInput = `$ npx tsx detect.ts`;

export const detectOutput = `process crashed (refused at once):
  AWS ALB default        30-60 s (avg 45 s) -> ~4500 failed requests
  k8s readiness default  20-30 s (avg 25 s) -> ~2500 failed requests
  HAProxy default        4-6 s (avg 5 s) -> ~500 failed requests
  tuned                  5-10 s (avg 7.5 s) -> ~750 failed requests
process hung (check times out):
  AWS ALB default        35-65 s (avg 50 s) -> ~5000 failed requests
  k8s readiness default  21-31 s (avg 26 s) -> ~2600 failed requests
  HAProxy default        6-8 s (avg 7 s) -> ~700 failed requests
  tuned                  7-12 s (avg 9.5 s) -> ~950 failed requests
passive, 5 errors in a row: 50 ms if errors are instant`;

export const detectPython = {
  code: `# How long until a dead server leaves the pool, and how many requests fail meanwhile?
# The server can die at any moment between two checks, so there is a best, an average and a worst case.
configs = [
    {"name": "AWS ALB default", "interval_s": 30, "fall": 2, "timeout_s": 5},
    {"name": "k8s readiness default", "interval_s": 10, "fall": 3, "timeout_s": 1},
    {"name": "HAProxy default", "interval_s": 2, "fall": 3, "timeout_s": 2},
    {"name": "tuned", "interval_s": 5, "fall": 2, "timeout_s": 2},
]
RPS_TO_DEAD_SERVER = 100


def fmt(x):
    return str(int(x)) if x == int(x) else str(x)


def detection(c, hung):
    wait = c["timeout_s"] if hung else 0  # a hung server costs the timeout on the last check
    best = (c["fall"] - 1) * c["interval_s"] + wait  # died just before a check
    worst = c["fall"] * c["interval_s"] + wait  # died just after a check
    return best, (best + worst) / 2, worst


for hung in [False, True]:
    print("process hung (check times out):" if hung else "process crashed (refused at once):")
    for c in configs:
        best, avg, worst = detection(c, hung)
        failed = round(avg * RPS_TO_DEAD_SERVER)
        print(f"  {c['name']:<22} {best}-{worst} s (avg {fmt(avg)} s) -> ~{failed} failed requests")

# Passive: 5 failed real requests in a row at 100 request/s
print(f"passive, 5 errors in a row: {fmt(5 / RPS_TO_DEAD_SERVER * 1000)} ms if errors are instant")`,
  input: `$ python detect.py`,
  output: `process crashed (refused at once):
  AWS ALB default        30-60 s (avg 45 s) -> ~4500 failed requests
  k8s readiness default  20-30 s (avg 25 s) -> ~2500 failed requests
  HAProxy default        4-6 s (avg 5 s) -> ~500 failed requests
  tuned                  5-10 s (avg 7.5 s) -> ~750 failed requests
process hung (check times out):
  AWS ALB default        35-65 s (avg 50 s) -> ~5000 failed requests
  k8s readiness default  21-31 s (avg 26 s) -> ~2600 failed requests
  HAProxy default        6-8 s (avg 7 s) -> ~700 failed requests
  tuned                  7-12 s (avg 9.5 s) -> ~950 failed requests
passive, 5 errors in a row: 50 ms if errors are instant`,
  note: `কোনো network নেই, শুধু হিসাব। নিজের load balancer-এর interval, fall আর timeout বসিয়ে দেখো।`,
};
