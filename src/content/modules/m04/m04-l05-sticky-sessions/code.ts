/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const stickyCode = `// A tiny L7 load balancer with a sticky cookie, in front of three app servers.
// Compare: no stickiness, sticky cookie, and a shared session store (a Map standing in for Redis).
import http from 'node:http';
import { randomUUID } from 'node:crypto';

const LB_PORT = 5540;
const APPS = ['app-1', 'app-2', 'app-3'];
const appPort = (name: string) => 5541 + APPS.indexOf(name);

type Mode = { sticky: boolean; shared: boolean };

async function scenario(title: string, mode: Mode) {
  console.log(\`== \${title} ==\`);
  const sharedStore = new Map<string, string>();
  const up = new Set(APPS);
  let turn = 0;

  // App servers: each keeps sessions in its own memory unless the store is shared.
  const apps = APPS.map((name) => {
    const local = new Map<string, string>();
    const store = mode.shared ? sharedStore : local;
    return http
      .createServer((req, res) => {
        if (req.url === '/login') {
          const sid = randomUUID();
          store.set(sid, 'u42');
          res.writeHead(200, { 'set-cookie': \`sid=\${sid}; Path=/; HttpOnly\` }).end(\`\${name} 200 logged in as u42\`);
          return;
        }
        const sid = /sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
        const user = sid ? store.get(sid) : undefined;
        res.writeHead(user ? 200 : 401).end(user ? \`\${name} 200 cart of \${user}\` : \`\${name} 401 not logged in\`);
      })
      .listen(appPort(name));
  });

  // Load balancer: honour the lb cookie if that server is up, otherwise pick the next one and set the cookie.
  const lb = http
    .createServer((req, res) => {
      const wanted = /lb=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
      let target = mode.sticky && wanted && up.has(wanted) ? wanted : undefined;
      let setLb: string | undefined;
      if (!target) {
        const alive = APPS.filter((a) => up.has(a));
        target = alive[turn++ % alive.length]!;
        if (mode.sticky) setLb = \`lb=\${target}; Path=/; HttpOnly\`;
      }
      const upstream = http.request({ port: appPort(target), path: req.url, method: req.method, headers: req.headers }, (r) => {
        const cookies = [...(r.headers['set-cookie'] ?? []), ...(setLb ? [setLb] : [])];
        res.writeHead(r.statusCode ?? 502, cookies.length ? { 'set-cookie': cookies } : {});
        r.pipe(res);
      });
      req.pipe(upstream);
    })
    .listen(LB_PORT);

  // Client with a small cookie jar.
  const jar = new Map<string, string>();
  async function call(method: string, path: string) {
    const cookie = [...jar].map(([k, v]) => \`\${k}=\${v}\`).join('; ');
    const headers: Record<string, string> = { connection: 'close' }; // a fresh connection per call, like separate page loads
    if (cookie) headers.cookie = cookie;
    const res = await fetch(\`http://127.0.0.1:\${LB_PORT}\${path}\`, { method, headers });
    const notes: string[] = [];
    for (const c of res.headers.getSetCookie()) {
      const [k, v] = c.split(';')[0]!.split('=') as [string, string];
      jar.set(k, v);
      if (k === 'lb') notes.push(\`lb cookie -> \${v}\`);
    }
    const body = await res.text();
    console.log(\`\${\`\${method} \${path}\`.padEnd(12)} \${body}\${notes.length ? \`   (\${notes.join(', ')})\` : ''}\`);
    return body.split(' ')[0]!;
  }

  const home = await call('POST', '/login');
  await call('GET', '/cart');
  await call('GET', '/cart');
  up.delete(home);
  apps[APPS.indexOf(home)]!.close();
  console.log(\`\${home} crashed (load balancer marks it down)\`);
  await call('GET', '/cart');
  await call('GET', '/cart');

  await Promise.all(
    [...apps, lb].map((s) => new Promise((done) => {
      s.closeAllConnections();
      s.close(() => done(null));
    })),
  );
}

await scenario('no stickiness, session in memory', { sticky: false, shared: false });
await scenario('sticky cookie, session in memory', { sticky: true, shared: false });
await scenario('no stickiness, shared session store', { sticky: false, shared: true });`;

export const stickyInput = `$ npx tsx sticky.ts`;

export const stickyOutput = `== no stickiness, session in memory ==
POST /login  app-1 200 logged in as u42
GET /cart    app-2 401 not logged in
GET /cart    app-3 401 not logged in
app-1 crashed (load balancer marks it down)
GET /cart    app-3 401 not logged in
GET /cart    app-2 401 not logged in
== sticky cookie, session in memory ==
POST /login  app-1 200 logged in as u42   (lb cookie -> app-1)
GET /cart    app-1 200 cart of u42
GET /cart    app-1 200 cart of u42
app-1 crashed (load balancer marks it down)
GET /cart    app-3 401 not logged in   (lb cookie -> app-3)
GET /cart    app-3 401 not logged in
== no stickiness, shared session store ==
POST /login  app-1 200 logged in as u42
GET /cart    app-2 200 cart of u42
GET /cart    app-3 200 cart of u42
app-1 crashed (load balancer marks it down)
GET /cart    app-3 200 cart of u42
GET /cart    app-2 200 cart of u42`;

export const stickyPython = {
  code: `# A tiny L7 load balancer with a sticky cookie, in front of three app servers.
# Compare: no stickiness, sticky cookie, and a shared session store (a dict standing in for Redis).
import http.client
import re
import threading
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LB_PORT = 5540
APPS = ["app-1", "app-2", "app-3"]


def app_port(name):
    return 5541 + APPS.index(name)


def cookie_value(header, key):
    m = re.search(rf"{key}=([^;]+)", header or "")
    return m.group(1) if m else None


def serve(port, handler):
    srv = ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def scenario(title, sticky, shared):
    print(f"== {title} ==")
    shared_store = {}
    up = set(APPS)
    state = {"turn": 0}

    # App servers: each keeps sessions in its own memory unless the store is shared.
    def make_app(name):
        local = {}
        store = shared_store if shared else local

        class App(BaseHTTPRequestHandler):
            def reply(self, code, body, cookie=None):
                self.send_response(code)
                if cookie:
                    self.send_header("Set-Cookie", cookie)
                self.end_headers()
                self.wfile.write(body.encode())

            def do_POST(self):
                sid = str(uuid.uuid4())
                store[sid] = "u42"
                self.reply(200, f"{name} 200 logged in as u42", f"sid={sid}; Path=/; HttpOnly")

            def do_GET(self):
                sid = cookie_value(self.headers.get("Cookie"), "sid")
                user = store.get(sid) if sid else None
                if user:
                    self.reply(200, f"{name} 200 cart of {user}")
                else:
                    self.reply(401, f"{name} 401 not logged in")

            def log_message(self, *args):
                pass

        return App

    apps = {name: serve(app_port(name), make_app(name)) for name in APPS}

    # Load balancer: honour the lb cookie if that server is up, otherwise pick the next one and set the cookie.
    class Lb(BaseHTTPRequestHandler):
        def forward(self):
            wanted = cookie_value(self.headers.get("Cookie"), "lb")
            target = wanted if sticky and wanted in up else None
            set_lb = None
            if not target:
                alive = [a for a in APPS if a in up]
                target = alive[state["turn"] % len(alive)]
                state["turn"] += 1
                if sticky:
                    set_lb = f"lb={target}; Path=/; HttpOnly"
            length = int(self.headers.get("Content-Length") or 0)
            body = self.rfile.read(length) if length else None
            conn = http.client.HTTPConnection("127.0.0.1", app_port(target))
            headers = {k: v for k, v in self.headers.items() if k.lower() not in ("host", "connection")}
            conn.request(self.command, self.path, body=body, headers=headers)
            r = conn.getresponse()
            data = r.read()
            self.send_response(r.status)
            for c in r.headers.get_all("Set-Cookie") or []:
                self.send_header("Set-Cookie", c)
            if set_lb:
                self.send_header("Set-Cookie", set_lb)
            self.end_headers()
            self.wfile.write(data)
            conn.close()

        do_GET = forward
        do_POST = forward

        def log_message(self, *args):
            pass

    lb = serve(LB_PORT, Lb)

    # Client with a small cookie jar.
    jar = {}

    def call(method, path):
        conn = http.client.HTTPConnection("127.0.0.1", LB_PORT)
        headers = {"Cookie": "; ".join(f"{k}={v}" for k, v in jar.items())} if jar else {}
        if method == "POST":
            headers["Content-Length"] = "0"
        conn.request(method, path, headers=headers)
        res = conn.getresponse()
        notes = []
        for c in res.headers.get_all("Set-Cookie") or []:
            k, v = c.split(";")[0].split("=", 1)
            jar[k] = v
            if k == "lb":
                notes.append(f"lb cookie -> {v}")
        body = res.read().decode()
        conn.close()
        extra = f"   ({', '.join(notes)})" if notes else ""
        print(f"{method + ' ' + path:<12} {body}{extra}")
        return body.split(" ")[0]

    home = call("POST", "/login")
    call("GET", "/cart")
    call("GET", "/cart")
    up.discard(home)
    apps[home].shutdown()
    apps[home].server_close()
    print(f"{home} crashed (load balancer marks it down)")
    call("GET", "/cart")
    call("GET", "/cart")

    for name, srv in apps.items():
        if name != home:
            srv.shutdown()
            srv.server_close()
    lb.shutdown()
    lb.server_close()


scenario("no stickiness, session in memory", sticky=False, shared=False)
scenario("sticky cookie, session in memory", sticky=True, shared=False)
scenario("no stickiness, shared session store", sticky=False, shared=True)`,
  input: `$ python sticky.py`,
  output: `== no stickiness, session in memory ==
POST /login  app-1 200 logged in as u42
GET /cart    app-2 401 not logged in
GET /cart    app-3 401 not logged in
app-1 crashed (load balancer marks it down)
GET /cart    app-3 401 not logged in
GET /cart    app-2 401 not logged in
== sticky cookie, session in memory ==
POST /login  app-1 200 logged in as u42   (lb cookie -> app-1)
GET /cart    app-1 200 cart of u42
GET /cart    app-1 200 cart of u42
app-1 crashed (load balancer marks it down)
GET /cart    app-3 401 not logged in   (lb cookie -> app-3)
GET /cart    app-3 401 not logged in
== no stickiness, shared session store ==
POST /login  app-1 200 logged in as u42
GET /cart    app-2 200 cart of u42
GET /cart    app-3 200 cart of u42
app-1 crashed (load balancer marks it down)
GET /cart    app-3 200 cart of u42
GET /cart    app-2 200 cart of u42`,
  note: `শুধু built-in module। Map বা dict এখানে Redis-এর জায়গায়; আসল app-এ Node-এ express-session-এর সাথে একটা Redis store, Python-এ Redis client দিয়ে একই কাজ। Port 5540-5543 ব্যস্ত হলে বদলাও।`,
};

export const signedCode = `// The load balancer's sticky cookie should not be trusted blindly: sign it, and ignore it if it does not verify.
import { createHmac, timingSafeEqual } from 'node:crypto';

const SECRET = 'lb-cookie-secret-from-config'; // in production: from a secrets manager, rotated
const POOL = ['app-1', 'app-2', 'app-3'];

function sign(server: string): string {
  const mac = createHmac('sha256', SECRET).update(server).digest('hex').slice(0, 16);
  return \`\${server}.\${mac}\`;
}

function verify(cookie: string | undefined): string | null {
  if (!cookie) return null;
  const dot = cookie.lastIndexOf('.');
  const server = cookie.slice(0, dot);
  const expected = Buffer.from(sign(server));
  const given = Buffer.from(cookie);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return POOL.includes(server) ? server : null;
}

const good = sign('app-2');
console.log('cookie set by LB    :', good);
console.log('honest client       :', verify(good) ?? 'rejected -> pick normally');
console.log('edited to app-3     :', verify(good.replace('app-2', 'app-3')) ?? 'rejected -> pick normally');
console.log('made up             :', verify('app-1.0000000000000000') ?? 'rejected -> pick normally');
console.log('server left the pool:', verify(sign('app-9')) ?? 'rejected -> pick normally');`;

export const signedInput = `$ npx tsx signed.ts`;

export const signedOutput = `cookie set by LB    : app-2.6ae80047548357bf
honest client       : app-2
edited to app-3     : rejected -> pick normally
made up             : rejected -> pick normally
server left the pool: rejected -> pick normally`;

export const signedPython = {
  code: `# The load balancer's sticky cookie should not be trusted blindly: sign it, and ignore it if it does not verify.
import hashlib
import hmac

SECRET = b"lb-cookie-secret-from-config"  # in production: from a secrets manager, rotated
POOL = ["app-1", "app-2", "app-3"]


def sign(server):
    mac = hmac.new(SECRET, server.encode(), hashlib.sha256).hexdigest()[:16]
    return f"{server}.{mac}"


def verify(cookie):
    if not cookie:
        return None
    server = cookie[: cookie.rfind(".")]
    if not hmac.compare_digest(sign(server), cookie):
        return None
    return server if server in POOL else None


good = sign("app-2")
print("cookie set by LB    :", good)
print("honest client       :", verify(good) or "rejected -> pick normally")
print("edited to app-3     :", verify(good.replace("app-2", "app-3")) or "rejected -> pick normally")
print("made up             :", verify("app-1.0000000000000000") or "rejected -> pick normally")
print("server left the pool:", verify(sign("app-9")) or "rejected -> pick normally")`,
  input: `$ python signed.py`,
  output: `cookie set by LB    : app-2.6ae80047548357bf
honest client       : app-2
edited to app-3     : rejected -> pick normally
made up             : rejected -> pick normally
server left the pool: rejected -> pick normally`,
  note: `কোনো network নেই। Secret-টা উদাহরণ; আসল secret code-এ লেখা থাকে না।`,
};

export const impactCode = `// 30,000 logged-in users, sessions in server memory. What does each event cost?
function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

const USERS = 30000;
const ips = Array.from({ length: USERS }, (_, i) => \`10.\${i >> 16}.\${(i >> 8) & 255}.\${i & 255}\`);
const fmt = (n: number) => n.toLocaleString('en-US');

// Cookie stickiness: users were spread in turn, so each server holds a third.
console.log(\`crash, cookie   : \${fmt(USERS / 3)} logged out (the crashed server's users)\`);

// IP hash over the servers that are up: % 3 becomes % 2 over the two survivors.
const alive = [0, 2];
const movedCrash = ips.filter((ip) => alive[hash32(ip) % 2] !== hash32(ip) % 3).length;
console.log(\`crash, IP hash  : \${fmt(movedCrash)} logged out (\${((movedCrash / USERS) * 100).toFixed(1)}%)\`);

console.log(\`rolling deploy  : \${fmt(USERS)} logged out with either, 0 with a shared store\`);

const movedScale = ips.filter((ip) => hash32(ip) % 3 !== hash32(ip) % 4).length;
console.log(\`scale out, IP hash: \${fmt(movedScale)} logged out (\${((movedScale / USERS) * 100).toFixed(1)}%)\`);

// Cookie stickiness after adding a 4th server: only new sessions can land there.
const SESSION_MIN = 20;
for (const t of [0, 5, 10, 20]) {
  const share = (Math.min(1, t / SESSION_MIN) / 4) * 100;
  console.log(\`scale out, cookie, after \${String(t).padStart(2)} min: new server gets \${share.toFixed(2)}% of traffic\`);
}`;

export const impactInput = `$ npx tsx impact.ts`;

export const impactOutput = `crash, cookie   : 10,000 logged out (the crashed server's users)
crash, IP hash  : 20,052 logged out (66.8%)
rolling deploy  : 30,000 logged out with either, 0 with a shared store
scale out, IP hash: 22,503 logged out (75.0%)
scale out, cookie, after  0 min: new server gets 0.00% of traffic
scale out, cookie, after  5 min: new server gets 6.25% of traffic
scale out, cookie, after 10 min: new server gets 12.50% of traffic
scale out, cookie, after 20 min: new server gets 25.00% of traffic`;

export const impactPython = {
  code: `# 30,000 logged-in users, sessions in server memory. What does each event cost?
def hash32(s):
    h = 2166136261
    for ch in s.encode():
        h = ((h ^ ch) * 16777619) & 0xFFFFFFFF
    h ^= h >> 16
    h = (h * 0x85EBCA6B) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * 0xC2B2AE35) & 0xFFFFFFFF
    return h ^ (h >> 16)


USERS = 30000
ips = [f"10.{i >> 16}.{(i >> 8) & 255}.{i & 255}" for i in range(USERS)]


def fmt(n):
    return f"{n:,}"


# Cookie stickiness: users were spread in turn, so each server holds a third.
print(f"crash, cookie   : {fmt(USERS // 3)} logged out (the crashed server's users)")

# IP hash over the servers that are up: % 3 becomes % 2 over the two survivors.
alive = [0, 2]
moved_crash = sum(1 for ip in ips if alive[hash32(ip) % 2] != hash32(ip) % 3)
print(f"crash, IP hash  : {fmt(moved_crash)} logged out ({moved_crash / USERS * 100:.1f}%)")

print(f"rolling deploy  : {fmt(USERS)} logged out with either, 0 with a shared store")

moved_scale = sum(1 for ip in ips if hash32(ip) % 3 != hash32(ip) % 4)
print(f"scale out, IP hash: {fmt(moved_scale)} logged out ({moved_scale / USERS * 100:.1f}%)")

# Cookie stickiness after adding a 4th server: only new sessions can land there.
SESSION_MIN = 20
for t in [0, 5, 10, 20]:
    share = min(1, t / SESSION_MIN) / 4 * 100
    print(f"scale out, cookie, after {t:>2} min: new server gets {share:.2f}% of traffic")`,
  input: `$ python impact.py`,
  output: `crash, cookie   : 10,000 logged out (the crashed server's users)
crash, IP hash  : 20,052 logged out (66.8%)
rolling deploy  : 30,000 logged out with either, 0 with a shared store
scale out, IP hash: 22,503 logged out (75.0%)
scale out, cookie, after  0 min: new server gets 0.00% of traffic
scale out, cookie, after  5 min: new server gets 6.25% of traffic
scale out, cookie, after 10 min: new server gets 12.50% of traffic
scale out, cookie, after 20 min: new server gets 25.00% of traffic`,
  note: `বানানো 30,000 user আর IP। Session-এর গড় দৈর্ঘ্য 20 মিনিট ধরা; নিজের সংখ্যা বসিয়ে দেখো।`,
};
