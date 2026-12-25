/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const gatewayCode = `import { createHmac, timingSafeEqual } from 'node:crypto';
import express from 'express';

const JWT_SECRET = 'test-only-secret'; // a real one comes from env or a secrets manager
const b64url = (s: string | Buffer) => Buffer.from(s).toString('base64url');

// HS256 JWT, enough for this example. In a real gateway use a tested library.
function makeToken(payload: object) {
  const head = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify(payload));
  return \`\${head}.\${body}.\${b64url(createHmac('sha256', JWT_SECRET).update(\`\${head}.\${body}\`).digest())}\`;
}
function verifyToken(token: string, now: number): { sub: string } | null {
  const [head = '', body = '', sig = ''] = token.split('.');
  const expected = createHmac('sha256', JWT_SECRET).update(\`\${head}.\${body}\`).digest();
  const given = Buffer.from(sig, 'base64url');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const claims = JSON.parse(Buffer.from(body, 'base64url').toString()) as { sub: string; exp: number };
  return claims.exp > now ? claims : null;
}

// --- Two backend services. They trust X-User-Id because only the gateway can reach them.
const catalog = express();
catalog.get('/products/:id', (req, res) => {
  res.json({ id: Number(req.params.id), name: 'Running shoe', seenUser: req.get('x-user-id') ?? null });
});
const orders = express();
orders.get('/orders', (req, res) => res.json({ user: req.get('x-user-id'), orders: [9001] }));
orders.get('/orders/slow', async (_req, res) => {
  await new Promise((r) => setTimeout(r, 800));
  res.json({ late: true });
});

// --- The gateway
const ROUTES = [
  { prefix: '/api/products', target: 'http://127.0.0.1:5101', auth: false },
  { prefix: '/api/orders', target: 'http://127.0.0.1:5102', auth: true },
];
const LIMIT_PER_MINUTE = 3;
const used = new Map<string, number>(); // user -> requests this minute (one window, for the demo)
let requestCounter = 0;
const NOW = 1767000000;

const gateway = express();
gateway.use(async (req, res) => {
  const requestId = \`req-\${++requestCounter}\`;
  res.set('x-request-id', requestId);
  // 1) Longest matching prefix wins
  const route = ROUTES.filter((r) => req.path.startsWith(r.prefix)).sort((a, b) => b.prefix.length - a.prefix.length)[0];
  if (!route) return void res.status(404).json({ error: 'no such route' });
  // 2) Never trust identity headers from outside
  const headers: Record<string, string> = { 'x-request-id': requestId };
  // 3) Check the token once, here, instead of in every service
  if (route.auth) {
    const claims = verifyToken((req.get('authorization') ?? '').replace(/^Bearer /, ''), NOW);
    if (!claims) return void res.status(401).json({ error: 'missing or invalid token' });
    headers['x-user-id'] = claims.sub;
    // 4) Rate limit per user
    const count = (used.get(claims.sub) ?? 0) + 1;
    used.set(claims.sub, count);
    if (count > LIMIT_PER_MINUTE) return void res.status(429).set('retry-after', '60').json({ error: 'too many requests' });
  }
  // 5) Forward with a timeout; the service sees /orders, not /api/orders
  try {
    const upstream = await fetch(route.target + req.path.slice('/api'.length), { headers, signal: AbortSignal.timeout(500) });
    res.status(upstream.status).type('application/json').send(await upstream.text());
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === 'TimeoutError';
    res.status(timedOut ? 504 : 502).json({ error: timedOut ? 'upstream timed out' : 'upstream unreachable' });
  }
});

const servers = [catalog.listen(5101), orders.listen(5102), gateway.listen(5100)];
const good = makeToken({ sub: 'user_7', exp: NOW + 900 });
const expired = makeToken({ sub: 'user_7', exp: NOW - 1 });
const call = async (label: string, path: string, h: Record<string, string> = {}) => {
  const res = await fetch('http://127.0.0.1:5100' + path, { headers: h });
  console.log(\`\${label.padEnd(24)} \${res.status} \${res.headers.get('x-request-id')} \${await res.text()}\`);
};

await call('public product', '/api/products/42');
await call('forged X-User-Id', '/api/products/42', { 'x-user-id': 'admin' });
await call('orders, no token', '/api/orders');
await call('orders, expired token', '/api/orders', { authorization: \`Bearer \${expired}\` });
await call('orders, valid token', '/api/orders', { authorization: \`Bearer \${good}\` });
await call('again', '/api/orders', { authorization: \`Bearer \${good}\` });
await call('slow service', '/api/orders/slow', { authorization: \`Bearer \${good}\` });
await call('fourth in a minute', '/api/orders', { authorization: \`Bearer \${good}\` });
await call('unknown path', '/api/payments/1');
servers.forEach((s) => s.close());`;

export const gatewayInput = `$ npx tsx gateway.ts     # npm i express`;

export const gatewayOutput = `public product           200 req-1 {"id":42,"name":"Running shoe","seenUser":null}
forged X-User-Id         200 req-2 {"id":42,"name":"Running shoe","seenUser":null}
orders, no token         401 req-3 {"error":"missing or invalid token"}
orders, expired token    401 req-4 {"error":"missing or invalid token"}
orders, valid token      200 req-5 {"user":"user_7","orders":[9001]}
again                    200 req-6 {"user":"user_7","orders":[9001]}
slow service             504 req-7 {"error":"upstream timed out"}
fourth in a minute       429 req-8 {"error":"too many requests"}
unknown path             404 req-9 {"error":"no such route"}`;

export const gatewayPython = {
  code: `import asyncio
import base64
import hashlib
import hmac
import json
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, Response

JWT_SECRET = b"test-only-secret"  # a real one comes from env or a secrets manager


def b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def b64url_decode(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


# HS256 JWT, enough for this example. In a real gateway use a tested library.
def make_token(payload: dict) -> str:
    head = b64url(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    body = b64url(json.dumps(payload).encode())
    sig = hmac.new(JWT_SECRET, f"{head}.{body}".encode(), hashlib.sha256).digest()
    return f"{head}.{body}.{b64url(sig)}"


def verify_token(token: str, now: int):
    parts = token.split(".")
    if len(parts) != 3:
        return None
    head, body, sig = parts
    expected = hmac.new(JWT_SECRET, f"{head}.{body}".encode(), hashlib.sha256).digest()
    if not hmac.compare_digest(expected, b64url_decode(sig)):
        return None
    claims = json.loads(b64url_decode(body))
    return claims if claims["exp"] > now else None


# --- Two backend services. They trust X-User-Id because only the gateway can reach them.
catalog = FastAPI()


@catalog.get("/products/{pid}")
def product(pid: int, request: Request):
    return {"id": pid, "name": "Running shoe", "seenUser": request.headers.get("x-user-id")}


orders = FastAPI()


@orders.get("/orders")
def list_orders(request: Request):
    return {"user": request.headers.get("x-user-id"), "orders": [9001]}


@orders.get("/orders/slow")
async def slow():
    await asyncio.sleep(0.8)
    return {"late": True}


# --- The gateway
ROUTES = [
    {"prefix": "/api/products", "target": "http://127.0.0.1:5111", "auth": False},
    {"prefix": "/api/orders", "target": "http://127.0.0.1:5112", "auth": True},
]
LIMIT_PER_MINUTE = 3
used: dict[str, int] = {}  # user -> requests this minute (one window, for the demo)
counter = {"n": 0}
NOW = 1767000000
gateway = FastAPI()
upstream_client = httpx.AsyncClient(timeout=0.5)


def error(status: int, message: str, request_id: str, extra: dict | None = None):
    return JSONResponse({"error": message}, status, headers={"x-request-id": request_id, **(extra or {})})


@gateway.api_route("/{path:path}", methods=["GET"])
async def proxy(path: str, request: Request):
    counter["n"] += 1
    request_id = f"req-{counter['n']}"
    full = "/" + path
    # 1) Longest matching prefix wins
    matches = sorted((r for r in ROUTES if full.startswith(r["prefix"])), key=lambda r: -len(r["prefix"]))
    if not matches:
        return error(404, "no such route", request_id)
    route = matches[0]
    # 2) Never trust identity headers from outside
    headers = {"x-request-id": request_id}
    # 3) Check the token once, here, instead of in every service
    if route["auth"]:
        claims = verify_token(request.headers.get("authorization", "").removeprefix("Bearer "), NOW)
        if not claims:
            return error(401, "missing or invalid token", request_id)
        headers["x-user-id"] = claims["sub"]
        # 4) Rate limit per user
        used[claims["sub"]] = used.get(claims["sub"], 0) + 1
        if used[claims["sub"]] > LIMIT_PER_MINUTE:
            return error(429, "too many requests", request_id, {"retry-after": "60"})
    # 5) Forward with a timeout; the service sees /orders, not /api/orders
    try:
        upstream = await upstream_client.get(route["target"] + full[len("/api"):], headers=headers)
    except httpx.TimeoutException:
        return error(504, "upstream timed out", request_id)
    except httpx.TransportError:
        return error(502, "upstream unreachable", request_id)
    return Response(upstream.content, upstream.status_code, media_type="application/json", headers={"x-request-id": request_id})


servers = [uvicorn.Server(uvicorn.Config(a, port=p, log_level="critical")) for a, p in [(catalog, 5111), (orders, 5112), (gateway, 5110)]]
for s in servers:
    threading.Thread(target=s.run, daemon=True).start()
while not all(s.started for s in servers):
    time.sleep(0.05)

good = make_token({"sub": "user_7", "exp": NOW + 900})
expired = make_token({"sub": "user_7", "exp": NOW - 1})
client = httpx.Client(base_url="http://127.0.0.1:5110")


def call(label, path, headers=None):
    res = client.get(path, headers=headers or {})
    print(f"{label:<24} {res.status_code} {res.headers.get('x-request-id')} {res.text}")


call("public product", "/api/products/42")
call("forged X-User-Id", "/api/products/42", {"x-user-id": "admin"})
call("orders, no token", "/api/orders")
call("orders, expired token", "/api/orders", {"authorization": f"Bearer {expired}"})
call("orders, valid token", "/api/orders", {"authorization": f"Bearer {good}"})
call("again", "/api/orders", {"authorization": f"Bearer {good}"})
call("slow service", "/api/orders/slow", {"authorization": f"Bearer {good}"})
call("fourth in a minute", "/api/orders", {"authorization": f"Bearer {good}"})
call("unknown path", "/api/payments/1")
for s in servers:
    s.should_exit = True`,
  input: `$ python gateway.py     # pip install fastapi uvicorn httpx`,
  output: `public product           200 req-1 {"id":42,"name":"Running shoe","seenUser":null}
forged X-User-Id         200 req-2 {"id":42,"name":"Running shoe","seenUser":null}
orders, no token         401 req-3 {"error":"missing or invalid token"}
orders, expired token    401 req-4 {"error":"missing or invalid token"}
orders, valid token      200 req-5 {"user":"user_7","orders":[9001]}
again                    200 req-6 {"user":"user_7","orders":[9001]}
slow service             504 req-7 {"error":"upstream timed out"}
fourth in a minute       429 req-8 {"error":"too many requests"}
unknown path             404 req-9 {"error":"no such route"}`,
  note: `একই file-এ দুটো ছোট service আর gateway চলে, আলাদা port-এ। Windows-এ কিছু port সংরক্ষিত থাকে; bind error দিলে port বদলাও। JWT এখানে হাতে বানানো শুধু বোঝার জন্য; আসল code-এ jose (Node) বা PyJWT-এর মতো পরীক্ষিত library।`,
};

export const aggregateCode = `// The product page needs: product (gives variant ids), then stock for those variants,
// plus reviews and recommendations. Time is counted, not slept, so the output is the same every run:
// calls one after another add up, calls in parallel take as long as the slowest one.
const MOBILE_RTT = 300; // one round trip over a slow mobile network, ms
const INSIDE_RTT = 2; // gateway to service in the same data center, ms

type Call<T> = { ms: number; ok: boolean; value: T };
const services = {
  product: (id: number): Call<{ id: number; title: string; variantIds: number[]; description: string; supplierCost: number }> => ({
    ms: 100, ok: true,
    value: { id, title: 'Running shoe', variantIds: [421, 422], description: 'Light running shoe. '.repeat(40), supplierCost: 1400 },
  }),
  stock: (ids: number[]): Call<{ variantId: number; available: number; warehouse: string; lastAudit: string }[]> => ({
    ms: 150, ok: true,
    value: ids.map((v) => ({ variantId: v, available: v === 421 ? 12 : 0, warehouse: 'DHK-1', lastAudit: '2026-12-01' })),
  }),
  reviews: (id: number): Call<{ productId: number; average: number; count: number; latest: { by: string; text: string }[] }> => ({
    ms: 200, ok: true,
    value: { productId: id, average: 4.4, count: 128, latest: [{ by: 'user_3', text: 'Comfortable, true to size.' }] },
  }),
  recommendations: (_id: number): Call<number[]> => ({ ms: 50, ok: false, value: [] }), // this service is down today
};
const size = (x: unknown) => JSON.stringify(x).length;

// A) The app calls every service over the mobile network, in parallel where it can
function appCallsEach() {
  const product = services.product(42);
  const rest = [services.stock(product.value.variantIds), services.reviews(42), services.recommendations(42)];
  const ms = MOBILE_RTT + product.ms + Math.max(...rest.map((c) => MOBILE_RTT + c.ms));
  const bytes = [product, ...rest].filter((c) => c.ok).reduce((sum, c) => sum + size(c.value), 0);
  return { ms, calls: 4, bytes };
}

// B) The app makes one call; the gateway fans out inside the data center and trims the answer
function gatewayAggregates() {
  const product = services.product(42);
  const stock = services.stock(product.value.variantIds);
  const reviews = services.reviews(42);
  const recs = services.recommendations(42);
  const ms = MOBILE_RTT + INSIDE_RTT + product.ms + Math.max(...[stock, reviews, recs].map((c) => INSIDE_RTT + c.ms));
  const page = {
    id: product.value.id,
    title: product.value.title,
    summary: product.value.description.slice(0, 40),
    inStock: stock.ok ? stock.value.filter((s) => s.available > 0).map((s) => s.variantId) : [],
    rating: reviews.ok ? { average: reviews.value.average, count: reviews.value.count } : null,
    recommendations: recs.ok ? recs.value : [],
    degraded: ![stock, reviews, recs].every((c) => c.ok), // the page still works without recommendations
  };
  return { ms, calls: 1, bytes: size(page), page };
}

const a = appCallsEach();
const b = gatewayAggregates();
console.log(\`app calls each service   \${a.ms} ms, \${a.calls} mobile requests, \${a.bytes} bytes to the phone\`);
console.log(\`gateway aggregates       \${b.ms} ms, \${b.calls} mobile request,  \${b.bytes} bytes to the phone\`);
console.log('page:', JSON.stringify(b.page));`;

export const aggregateInput = `$ npx tsx aggregate.ts`;

export const aggregateOutput = `app calls each service   900 ms, 4 mobile requests, 1153 bytes to the phone
gateway aggregates       604 ms, 1 mobile request,  175 bytes to the phone
page: {"id":42,"title":"Running shoe","summary":"Light running shoe. Light running shoe. ","inStock":[421],"rating":{"average":4.4,"count":128},"recommendations":[],"degraded":true}`;

export const aggregatePython = {
  code: `# The product page needs: product (gives variant ids), then stock for those variants,
# plus reviews and recommendations. Time is counted, not slept, so the output is the same every run:
# calls one after another add up, calls in parallel take as long as the slowest one.
import json

MOBILE_RTT = 300  # one round trip over a slow mobile network, ms
INSIDE_RTT = 2  # gateway to service in the same data center, ms


def product(pid):
    return {"ms": 100, "ok": True, "value": {"id": pid, "title": "Running shoe", "variantIds": [421, 422], "description": "Light running shoe. " * 40, "supplierCost": 1400}}


def stock(ids):
    return {"ms": 150, "ok": True, "value": [{"variantId": v, "available": 12 if v == 421 else 0, "warehouse": "DHK-1", "lastAudit": "2026-12-01"} for v in ids]}


def reviews(pid):
    return {"ms": 200, "ok": True, "value": {"productId": pid, "average": 4.4, "count": 128, "latest": [{"by": "user_3", "text": "Comfortable, true to size."}]}}


def recommendations(_pid):
    return {"ms": 50, "ok": False, "value": []}  # this service is down today


def size(x):
    return len(json.dumps(x, separators=(",", ":")))


def app_calls_each():
    # A) The app calls every service over the mobile network, in parallel where it can
    p = product(42)
    rest = [stock(p["value"]["variantIds"]), reviews(42), recommendations(42)]
    ms = MOBILE_RTT + p["ms"] + max(MOBILE_RTT + c["ms"] for c in rest)
    sent = sum(size(c["value"]) for c in [p, *rest] if c["ok"])
    return {"ms": ms, "calls": 4, "bytes": sent}


def gateway_aggregates():
    # B) The app makes one call; the gateway fans out inside the data center and trims the answer
    p = product(42)
    s, r, recs = stock(p["value"]["variantIds"]), reviews(42), recommendations(42)
    ms = MOBILE_RTT + INSIDE_RTT + p["ms"] + max(INSIDE_RTT + c["ms"] for c in (s, r, recs))
    page = {
        "id": p["value"]["id"],
        "title": p["value"]["title"],
        "summary": p["value"]["description"][:40],
        "inStock": [v["variantId"] for v in s["value"] if v["available"] > 0] if s["ok"] else [],
        "rating": {"average": r["value"]["average"], "count": r["value"]["count"]} if r["ok"] else None,
        "recommendations": recs["value"] if recs["ok"] else [],
        "degraded": not all(c["ok"] for c in (s, r, recs)),  # the page still works without recommendations
    }
    return {"ms": ms, "calls": 1, "bytes": size(page), "page": page}


a = app_calls_each()
b = gateway_aggregates()
print(f"app calls each service   {a['ms']} ms, {a['calls']} mobile requests, {a['bytes']} bytes to the phone")
print(f"gateway aggregates       {b['ms']} ms, {b['calls']} mobile request,  {b['bytes']} bytes to the phone")
print("page:", json.dumps(b["page"], separators=(",", ":")))`,
  input: `$ python aggregate.py`,
  output: `app calls each service   900 ms, 4 mobile requests, 1153 bytes to the phone
gateway aggregates       604 ms, 1 mobile request,  175 bytes to the phone
page: {"id":42,"title":"Running shoe","summary":"Light running shoe. Light running shoe. ","inStock":[421],"rating":{"average":4.4,"count":128},"recommendations":[],"degraded":true}`,
  note: `এখানে সময় আসলে অপেক্ষা করে মাপা হয়নি, হিসাব করা হয়েছে (পরপর call যোগ, একসাথে call-এ সবচেয়ে ধীরটা), যাতে প্রতিবার একই output আসে।`,
};

export const canaryCode = `import { createHash } from 'node:crypto';

// Route a fixed share of users to the new version of the orders service.
// Hashing the user id (not picking at random) keeps each user on the same version on every request.
function bucket(userId: string) {
  const digest = createHash('sha256').update(userId).digest();
  return digest.readUInt32BE(0) % 100; // 0..99
}
const pick = (userId: string, percentToV2: number) => (bucket(userId) < percentToV2 ? 'orders-v2' : 'orders-v1');

const users = Array.from({ length: 10_000 }, (_, i) => \`user_\${i + 1}\`);
for (const percent of [1, 10, 50]) {
  const toV2 = users.filter((u) => pick(u, percent) === 'orders-v2').length;
  console.log(\`\${String(percent).padStart(2)}% rule -> \${toV2} of \${users.length} users on v2\`);
}
// Same user, ten requests: always the same answer
console.log('user_7, 10 requests at 10%:', [...new Set(Array.from({ length: 10 }, () => pick('user_7', 10)))].join(', '));
// Raising the share only moves users from v1 to v2, never back
const at10 = new Set(users.filter((u) => pick(u, 10) === 'orders-v2'));
const at50 = new Set(users.filter((u) => pick(u, 50) === 'orders-v2'));
console.log('everyone on v2 at 10% is still on v2 at 50%:', [...at10].every((u) => at50.has(u)));`;

export const canaryInput = `$ npx tsx canary.ts`;

export const canaryOutput = ` 1% rule -> 110 of 10000 users on v2
10% rule -> 978 of 10000 users on v2
50% rule -> 4912 of 10000 users on v2
user_7, 10 requests at 10%: orders-v1
everyone on v2 at 10% is still on v2 at 50%: true`;

export const canaryPython = {
  code: `import hashlib

# Route a fixed share of users to the new version of the orders service.
# Hashing the user id (not picking at random) keeps each user on the same version on every request.


def bucket(user_id: str) -> int:
    digest = hashlib.sha256(user_id.encode()).digest()
    return int.from_bytes(digest[:4], "big") % 100  # 0..99


def pick(user_id: str, percent_to_v2: int) -> str:
    return "orders-v2" if bucket(user_id) < percent_to_v2 else "orders-v1"


users = [f"user_{i + 1}" for i in range(10_000)]
for percent in [1, 10, 50]:
    to_v2 = sum(1 for u in users if pick(u, percent) == "orders-v2")
    print(f"{percent:>2}% rule -> {to_v2} of {len(users)} users on v2")
# Same user, ten requests: always the same answer
print("user_7, 10 requests at 10%:", ", ".join(sorted({pick("user_7", 10) for _ in range(10)})))
# Raising the share only moves users from v1 to v2, never back
at10 = {u for u in users if pick(u, 10) == "orders-v2"}
at50 = {u for u in users if pick(u, 50) == "orders-v2"}
print("everyone on v2 at 10% is still on v2 at 50%:", str(all(u in at50 for u in at10)).lower())`,
  input: `$ python canary.py`,
  output: ` 1% rule -> 110 of 10000 users on v2
10% rule -> 978 of 10000 users on v2
50% rule -> 4912 of 10000 users on v2
user_7, 10 requests at 10%: orders-v1
everyone on v2 at 10% is still on v2 at 50%: true`,
  note: `SHA-256 দুই ভাষায় একই, তাই কোন user কোন version-এ যাবে সেটাও হুবহু এক।`,
};
