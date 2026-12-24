/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const sessionsCode = `import express from 'express';
import { randomUUID } from 'node:crypto';

// The same app code. The only question is where \`store\` lives.
// In production the shared store is Redis; here a Map with the same get/set shape stands in for it.
interface SessionStore {
  get(id: string): Promise<{ userId: string; cart: string[] } | undefined>;
  set(id: string, value: { userId: string; cart: string[] }): Promise<void>;
}

function mapStore(): SessionStore {
  const m = new Map<string, { userId: string; cart: string[] }>();
  return { get: async (id) => m.get(id), set: async (id, v) => void m.set(id, v) };
}

function createApp(name: string, store: SessionStore) {
  const app = express();
  app.use(express.json());

  app.post('/login', async (req, res) => {
    const sid = randomUUID();
    await store.set(sid, { userId: req.body.userId, cart: [] });
    res.cookie('sid', sid, { httpOnly: true }).json({ server: name, ok: true });
  });

  app.post('/cart', async (req, res) => {
    const sid = req.headers.cookie?.match(/sid=([^;]+)/)?.[1];
    const session = sid ? await store.get(sid) : undefined;
    if (!session) return res.status(401).json({ server: name, error: 'please log in again' });
    session.cart.push(req.body.item);
    await store.set(sid!, session);
    res.json({ server: name, cart: session.cart });
  });

  return app;
}

async function run(label: string, storeA: SessionStore, storeB: SessionStore, port: number) {
  const a = createApp('server-1', storeA).listen(port);
  const b = createApp('server-2', storeB).listen(port + 1);
  const post = (port: number, path: string, body: object, cookie = '') =>
    fetch(\`http://localhost:\${port}\${path}\`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify(body),
    });

  console.log(\`--- \${label}\`);
  const login = await post(port, '/login', { userId: 'u42' }); // load balancer sent login to server-1
  const cookie = login.headers.get('set-cookie')!.split(';')[0]!;
  console.log('login   ->', await login.json());
  const add = await post(port + 1, '/cart', { item: 'panjabi' }, cookie); // next request went to server-2
  console.log('cart    ->', add.status, await add.json());
  for (const server of [a, b]) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
}

await run('each server keeps sessions in its own memory (stateful)', mapStore(), mapStore(), 3101);
const shared = mapStore();
await run('both servers use one shared store (stateless servers)', shared, shared, 3103);`;

export const sessionsInput = `$ npm install express
$ npx tsx sessions.ts     # uses ports 3101-3104`;

export const sessionsOutput = `--- each server keeps sessions in its own memory (stateful)
login   -> { server: 'server-1', ok: true }
cart    -> 401 { server: 'server-2', error: 'please log in again' }
--- both servers use one shared store (stateless servers)
login   -> { server: 'server-1', ok: true }
cart    -> 200 { server: 'server-2', cart: [ 'panjabi' ] }`;

export const sessionsPython = {
  code: `import asyncio
import uuid

import httpx
from fastapi import Cookie, FastAPI, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel

# The same app code. The only question is where \`store\` lives.
# In production the shared store is Redis; here a dict stands in for it.


class Login(BaseModel):
    user_id: str


class Item(BaseModel):
    item: str


def create_app(name: str, store: dict[str, dict]) -> FastAPI:
    app = FastAPI()

    @app.post("/login")
    async def login(body: Login, response: Response):
        sid = str(uuid.uuid4())
        store[sid] = {"user_id": body.user_id, "cart": []}
        response.set_cookie("sid", sid, httponly=True)
        return {"server": name, "ok": True}

    @app.post("/cart")
    async def add_to_cart(body: Item, sid: str | None = Cookie(default=None)):
        session = store.get(sid) if sid else None
        if session is None:
            return JSONResponse({"server": name, "error": "please log in again"}, status_code=401)
        session["cart"].append(body.item)
        return {"server": name, "cart": session["cart"]}

    return app


async def run(label: str, store_a: dict, store_b: dict) -> None:
    server1 = httpx.AsyncClient(transport=httpx.ASGITransport(app=create_app("server-1", store_a)), base_url="http://shop")
    server2 = httpx.AsyncClient(transport=httpx.ASGITransport(app=create_app("server-2", store_b)), base_url="http://shop")
    print(f"--- {label}")
    login = await server1.post("/login", json={"user_id": "u42"})  # load balancer sent login to server-1
    print("login   ->", login.json())
    sid = login.cookies["sid"]
    add = await server2.post("/cart", json={"item": "panjabi"}, cookies={"sid": sid})  # next request: server-2
    print("cart    ->", add.status_code, add.json())
    await server1.aclose()
    await server2.aclose()


async def main() -> None:
    await run("each server keeps sessions in its own memory (stateful)", {}, {})
    shared: dict[str, dict] = {}
    await run("both servers use one shared store (stateless servers)", shared, shared)


asyncio.run(main())`,
  input: `$ pip install fastapi httpx
$ python sessions.py`,
  output: `token length        84 characters
server-3 verifies   ok, user u42
changed user id     rejected: bad signature
16 minutes later    rejected: expired`,
  note: `httpx-এর ASGITransport app-কে আসল network port ছাড়াই ডাকে, তাই দুটো "server" একই process-এ চালানো গেল। আসল deploy-এ দুটো আলাদা uvicorn process, আর store হবে Redis (redis.asyncio), dict না।`,
};

export const tokenCode = `import { createHmac, timingSafeEqual } from 'node:crypto';

// State in the client: the server signs a small token, any server with the same secret can verify it.
// This is the idea behind JWT. In a real app, use a maintained library and read the secret from the environment.
const SECRET = process.env.TOKEN_SECRET ?? 'dev-only-secret';

const b64 = (s: string) => Buffer.from(s).toString('base64url');
const sign = (data: string) => createHmac('sha256', SECRET).update(data).digest('base64url');

function issue(userId: string, ttlSeconds: number, now: number): string {
  const payload = b64(JSON.stringify({ sub: userId, exp: now + ttlSeconds }));
  return \`\${payload}.\${sign(payload)}\`;
}

function verify(token: string, now: number): string {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return 'rejected: malformed';
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return 'rejected: bad signature';
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sub: string; exp: number };
  if (claims.exp < now) return 'rejected: expired';
  return \`ok, user \${claims.sub}\`;
}

const now = 1_766_000_000; // fixed clock so the output is repeatable
const token = issue('u42', 900, now); // made by server-1

const fake = b64(JSON.stringify({ sub: 'admin', exp: now + 900 }));
const tampered = \`\${fake}.\${token.split('.')[1]}\`;

console.log('token length       ', token.length, 'characters');
console.log('server-3 verifies  ', verify(token, now + 60));
console.log('changed user id    ', verify(tampered, now + 60));
console.log('16 minutes later   ', verify(token, now + 960));`;

export const tokenInput = `$ npx tsx token.ts`;

export const tokenOutput = `token length        84 characters
server-3 verifies   ok, user u42
changed user id     rejected: bad signature
16 minutes later    rejected: expired`;

export const tokenPython = {
  code: `import base64
import hashlib
import hmac
import json
import os

# State in the client: the server signs a small token, any server with the same secret can verify it.
# This is the idea behind JWT. In a real app, use a maintained library and read the secret from the environment.
SECRET = os.environ.get("TOKEN_SECRET", "dev-only-secret").encode()


def b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def unb64(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def sign(data: str) -> str:
    return b64(hmac.new(SECRET, data.encode(), hashlib.sha256).digest())


def issue(user_id: str, ttl_seconds: int, now: int) -> str:
    payload = b64(json.dumps({"sub": user_id, "exp": now + ttl_seconds}, separators=(",", ":")).encode())
    return f"{payload}.{sign(payload)}"


def verify(token: str, now: int) -> str:
    payload, _, signature = token.partition(".")
    if not payload or not signature:
        return "rejected: malformed"
    if not hmac.compare_digest(signature, sign(payload)):
        return "rejected: bad signature"
    claims = json.loads(unb64(payload))
    if claims["exp"] < now:
        return "rejected: expired"
    return f"ok, user {claims['sub']}"


now = 1_766_000_000  # fixed clock so the output is repeatable
token = issue("u42", 900, now)  # made by server-1

fake = b64(json.dumps({"sub": "admin", "exp": now + 900}, separators=(",", ":")).encode())
tampered = f"{fake}.{token.split('.')[1]}"

print("token length       ", len(token), "characters")
print("server-3 verifies  ", verify(token, now + 60))
print("changed user id    ", verify(tampered, now + 60))
print("16 minutes later   ", verify(token, now + 960))`,
  input: `$ python token.py`,
  output: `token length        84 characters
server-3 verifies   ok, user u42
changed user id     rejected: bad signature
16 minutes later    rejected: expired`,
  note: `Python-এ hmac.compare_digest, Node-এ timingSafeEqual: দুটোই সময়ের পার্থক্য দেখে signature অনুমান করা ঠেকায়। আসল project-এ PyJWT-এর মতো প্রতিষ্ঠিত library ব্যবহার করো।`,
};

export const cronCode = `// Hidden state: a scheduled job inside the app. With 3 servers, the job runs 3 times.
// A short lock in a shared store lets only one server run it. Redis does this with SET key value NX EX seconds.
class SharedStore {
  private locks = new Map<string, number>(); // key -> expires at (ms)
  setIfAbsent(key: string, ttlMs: number, now: number): boolean {
    const until = this.locks.get(key);
    if (until !== undefined && until > now) return false;
    this.locks.set(key, now + ttlMs);
    return true;
  }
}

const sent: string[] = [];
const sendDailyReportEmail = (server: string) => sent.push(server);

function nightlyJob(server: string, store: SharedStore | null, now: number) {
  if (store && !store.setIfAbsent('job:daily-report:2026-12-25', 10 * 60_000, now)) {
    return \`\${server}: skipped, another server holds the lock\`;
  }
  sendDailyReportEmail(server);
  return \`\${server}: sent the email\`;
}

const servers = ['server-1', 'server-2', 'server-3'];
const midnight = Date.UTC(2026, 11, 25);

console.log('--- no lock');
for (const s of servers) console.log(nightlyJob(s, null, midnight));
console.log('emails sent:', sent.length);

sent.length = 0;
const store = new SharedStore();
console.log('--- lock in shared store');
servers.forEach((s, i) => console.log(nightlyJob(s, store, midnight + i * 5))); // a few ms apart
console.log('emails sent:', sent.length);`;

export const cronInput = `$ npx tsx cron.ts`;

export const cronOutput = `--- no lock
server-1: sent the email
server-2: sent the email
server-3: sent the email
emails sent: 3
--- lock in shared store
server-1: sent the email
server-2: skipped, another server holds the lock
server-3: skipped, another server holds the lock
emails sent: 1`;

export const cronPython = {
  code: `from datetime import datetime, timezone

# Hidden state: a scheduled job inside the app. With 3 servers, the job runs 3 times.
# A short lock in a shared store lets only one server run it. Redis does this with SET key value NX EX seconds.


class SharedStore:
    def __init__(self) -> None:
        self.locks: dict[str, float] = {}  # key -> expires at (ms)

    def set_if_absent(self, key: str, ttl_ms: int, now: float) -> bool:
        until = self.locks.get(key)
        if until is not None and until > now:
            return False
        self.locks[key] = now + ttl_ms
        return True


sent: list[str] = []


def send_daily_report_email(server: str) -> None:
    sent.append(server)


def nightly_job(server: str, store: SharedStore | None, now: float) -> str:
    if store and not store.set_if_absent("job:daily-report:2026-12-25", 10 * 60_000, now):
        return f"{server}: skipped, another server holds the lock"
    send_daily_report_email(server)
    return f"{server}: sent the email"


servers = ["server-1", "server-2", "server-3"]
midnight = datetime(2026, 12, 25, tzinfo=timezone.utc).timestamp() * 1000

print("--- no lock")
for s in servers:
    print(nightly_job(s, None, midnight))
print("emails sent:", len(sent))

sent.clear()
store = SharedStore()
print("--- lock in shared store")
for i, s in enumerate(servers):
    print(nightly_job(s, store, midnight + i * 5))  # a few ms apart
print("emails sent:", len(sent))`,
  input: `$ python cron.py`,
  output: `--- no lock
server-1: sent the email
server-2: sent the email
server-3: sent the email
emails sent: 3
--- lock in shared store
server-1: sent the email
server-2: skipped, another server holds the lock
server-3: skipped, another server holds the lock
emails sent: 1`,
  note: `আসল Redis-এ এক লাইনে: await redis.set(key, server_id, nx=True, ex=600)। উত্তর None হলে অন্য কেউ lock ধরে আছে।`,
};
