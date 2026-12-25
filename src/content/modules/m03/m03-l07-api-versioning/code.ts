/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const routesCode = `import express from 'express';

// One product in the database. The API has two shapes for it.
const product = { id: 42, name: 'Running shoe', priceTaka: 2499 };
const v1 = (p: typeof product) => ({ id: p.id, name: p.name, price: p.priceTaka }); // v1: price is a number
const v2 = (p: typeof product) => ({ id: p.id, name: p.name, price: { amount: p.priceTaka, currency: 'BDT' } }); // v2: price is an object
const shapes: Record<string, typeof v1 | typeof v2> = { '1': v1, '2': v2 };

const app = express();

// Way 1: version in the URL path
app.get('/v1/products/:id', (_req, res) => res.json(v1(product)));
app.get('/v2/products/:id', (_req, res) => res.json(v2(product)));

// Way 2: version in a header (custom header, or a vendor media type in Accept)
app.get('/products/:id', (req, res) => {
  const fromAccept = /application\\/vnd\\.shop\\.v(\\d+)\\+json/.exec(req.get('accept') ?? '')?.[1];
  const version = req.get('api-version') ?? fromAccept ?? '1'; // no version sent: the oldest, so old clients keep working
  const shape = shapes[version];
  res.vary('API-Version').vary('Accept'); // caches must keep one copy per version
  if (!shape) return res.status(400).type('application/problem+json').json({ status: 400, title: \`unknown API version \${version}\` });
  res.set('API-Version', version).json(shape(product));
});

const server = app.listen(4993);
await new Promise((ok) => server.once('listening', ok));

async function call(path: string, headers: Record<string, string> = {}) {
  const res = await fetch(\`http://127.0.0.1:4993\${path}\`, { headers });
  const shown = Object.entries(headers).map(([k, v]) => \`\${k}: \${v}\`).join(', ');
  console.log(\`GET \${path}\${shown ? \` [\${shown}]\` : ''}\`);
  console.log(\`  \${res.status} vary=\${res.headers.get('vary') ?? '-'} \${await res.text()}\`);
}

await call('/v1/products/42');
await call('/v2/products/42');
await call('/products/42');
await call('/products/42', { 'API-Version': '2' });
await call('/products/42', { Accept: 'application/vnd.shop.v2+json' });
await call('/products/42', { 'API-Version': '7' });
server.close();`;

export const routesInput = `$ npx tsx routes.ts     # npm i express`;

export const routesOutput = `GET /v1/products/42
  200 vary=- {"id":42,"name":"Running shoe","price":2499}
GET /v2/products/42
  200 vary=- {"id":42,"name":"Running shoe","price":{"amount":2499,"currency":"BDT"}}
GET /products/42
  200 vary=API-Version, Accept {"id":42,"name":"Running shoe","price":2499}
GET /products/42 [API-Version: 2]
  200 vary=API-Version, Accept {"id":42,"name":"Running shoe","price":{"amount":2499,"currency":"BDT"}}
GET /products/42 [Accept: application/vnd.shop.v2+json]
  200 vary=API-Version, Accept {"id":42,"name":"Running shoe","price":{"amount":2499,"currency":"BDT"}}
GET /products/42 [API-Version: 7]
  400 vary=API-Version, Accept {"status":400,"title":"unknown API version 7"}`;

export const routesPython = {
  code: `import re
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Header
from fastapi.responses import JSONResponse

# One product in the database. The API has two shapes for it.
product = {"id": 42, "name": "Running shoe", "price_taka": 2499}


def v1(p):  # v1: price is a number
    return {"id": p["id"], "name": p["name"], "price": p["price_taka"]}


def v2(p):  # v2: price is an object
    return {"id": p["id"], "name": p["name"], "price": {"amount": p["price_taka"], "currency": "BDT"}}


shapes = {"1": v1, "2": v2}
app = FastAPI()


# Way 1: version in the URL path
@app.get("/v1/products/{pid}")
def get_v1(pid: int):
    return v1(product)


@app.get("/v2/products/{pid}")
def get_v2(pid: int):
    return v2(product)


# Way 2: version in a header (custom header, or a vendor media type in Accept)
@app.get("/products/{pid}")
def get_by_header(pid: int, api_version: str | None = Header(None), accept: str = Header("")):
    m = re.search(r"application/vnd\\.shop\\.v(\\d+)\\+json", accept)
    version = api_version or (m.group(1) if m else None) or "1"  # no version sent: the oldest
    vary = {"Vary": "API-Version, Accept"}  # caches must keep one copy per version
    if version not in shapes:
        return JSONResponse({"status": 400, "title": f"unknown API version {version}"}, 400, headers=vary, media_type="application/problem+json")
    return JSONResponse(shapes[version](product), headers={**vary, "API-Version": version})


server = uvicorn.Server(uvicorn.Config(app, port=4994, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)
client = httpx.Client(base_url="http://127.0.0.1:4994")


def call(path, headers=None):
    headers = headers or {}
    res = client.get(path, headers=headers)
    shown = ", ".join(f"{k}: {v}" for k, v in headers.items())
    print(f"GET {path}" + (f" [{shown}]" if shown else ""))
    print(f"  {res.status_code} vary={res.headers.get('vary', '-')} {res.text}")


call("/v1/products/42")
call("/v2/products/42")
call("/products/42")
call("/products/42", {"API-Version": "2"})
call("/products/42", {"Accept": "application/vnd.shop.v2+json"})
call("/products/42", {"API-Version": "7"})
server.should_exit = True`,
  input: `$ python routes.py     # pip install fastapi uvicorn httpx`,
  output: `GET /v1/products/42
  200 vary=- {"id":42,"name":"Running shoe","price":2499}
GET /v2/products/42
  200 vary=- {"id":42,"name":"Running shoe","price":{"amount":2499,"currency":"BDT"}}
GET /products/42
  200 vary=API-Version, Accept {"id":42,"name":"Running shoe","price":2499}
GET /products/42 [API-Version: 2]
  200 vary=API-Version, Accept {"id":42,"name":"Running shoe","price":{"amount":2499,"currency":"BDT"}}
GET /products/42 [Accept: application/vnd.shop.v2+json]
  200 vary=API-Version, Accept {"id":42,"name":"Running shoe","price":{"amount":2499,"currency":"BDT"}}
GET /products/42 [API-Version: 7]
  400 vary=API-Version, Accept {"status":400,"title":"unknown API version 7"}`,
  note: `FastAPI-তে Header(None) দিয়ে api_version লিখলে সে নিজে থেকে API-Version header পড়ে (underscore থেকে hyphen)। Vary header দুই server-এই একই।`,
};

export const pinnedCode = `import express from 'express';

// Dated versions, oldest first. Each entry says how to turn the NEWER shape back into this one.
type Body = Record<string, unknown>;
const VERSIONS: { date: string; downgrade?: (b: Body) => Body; note: string }[] = [
  { date: '2025-01-15', note: 'first version' },
  {
    date: '2025-06-01', note: 'price became an object',
    downgrade: ({ price, ...rest }) => ({ ...rest, price: (price as { amount: number }).amount }),
  },
  { date: '2026-03-10', note: 'name renamed to title', downgrade: ({ title, ...rest }) => ({ ...rest, name: title }) },
];
const LATEST = VERSIONS.at(-1)!.date;

// The core code knows only the latest shape
const render = () => ({ id: 42, title: 'Running shoe', price: { amount: 2499, currency: 'BDT' } });

// Walk back from the latest version to the client's version, undoing one change at a time
function forVersion(body: Body, clientVersion: string): Body {
  let out = body;
  for (let i = VERSIONS.length - 1; i > 0 && VERSIONS[i].date > clientVersion; i--) out = VERSIONS[i].downgrade!(out);
  return out;
}

// Each API key is pinned to the latest version on the day it was created
const keys: Record<string, string> = { key_partner_a: '2025-01-15', key_mobile: '2025-06-01', key_web: '2026-03-10' };

const app = express();
app.get('/products/:id', (req, res) => {
  const pinned = keys[req.get('authorization')?.replace('Bearer ', '') ?? ''];
  if (!pinned) return res.status(401).end();
  const version = req.get('shop-version') ?? pinned; // a header can try a newer version before switching
  if (!VERSIONS.some((v) => v.date === version)) return res.status(400).json({ title: \`unknown version \${version}\` });
  res.set('Shop-Version', version).json(forVersion(render(), version));
});

const server = app.listen(4995);
await new Promise((ok) => server.once('listening', ok));
async function call(key: string, version?: string) {
  const res = await fetch('http://127.0.0.1:4995/products/42', {
    headers: { authorization: \`Bearer \${key}\`, ...(version ? { 'shop-version': version } : {}) },
  });
  console.log(\`\${key.padEnd(13)} \${version ? \`(asks \${version}) \` : ''}-> \${res.headers.get('shop-version')} \${await res.text()}\`);
}

console.log(\`latest version: \${LATEST}\`);
await call('key_partner_a');
await call('key_mobile');
await call('key_web');
await call('key_partner_a', '2026-03-10'); // the partner tests the newest shape first
server.close();`;

export const pinnedInput = `$ npx tsx pinned.ts`;

export const pinnedOutput = `latest version: 2026-03-10
key_partner_a -> 2025-01-15 {"id":42,"name":"Running shoe","price":2499}
key_mobile    -> 2025-06-01 {"id":42,"price":{"amount":2499,"currency":"BDT"},"name":"Running shoe"}
key_web       -> 2026-03-10 {"id":42,"title":"Running shoe","price":{"amount":2499,"currency":"BDT"}}
key_partner_a (asks 2026-03-10) -> 2026-03-10 {"id":42,"title":"Running shoe","price":{"amount":2499,"currency":"BDT"}}`;

export const pinnedPython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Header
from fastapi.responses import JSONResponse, Response


def undo_price(b):
    b = dict(b)
    b["price"] = b["price"]["amount"]
    return b


def undo_title(b):
    rest = {k: v for k, v in b.items() if k != "title"}
    return {**rest, "name": b["title"]}


# Dated versions, oldest first. Each entry says how to turn the NEWER shape back into this one.
VERSIONS = [
    {"date": "2025-01-15", "note": "first version"},
    {"date": "2025-06-01", "note": "price became an object", "downgrade": undo_price},
    {"date": "2026-03-10", "note": "name renamed to title", "downgrade": undo_title},
]
LATEST = VERSIONS[-1]["date"]


def render():  # the core code knows only the latest shape
    return {"id": 42, "title": "Running shoe", "price": {"amount": 2499, "currency": "BDT"}}


def for_version(body, client_version):
    # Walk back from the latest version to the client's version, undoing one change at a time
    for v in reversed(VERSIONS[1:]):
        if v["date"] > client_version:
            body = v["downgrade"](body)
    return body


# Each API key is pinned to the latest version on the day it was created
keys = {"key_partner_a": "2025-01-15", "key_mobile": "2025-06-01", "key_web": "2026-03-10"}
app = FastAPI()


@app.get("/products/{pid}")
def get_product(pid: int, authorization: str = Header(""), shop_version: str | None = Header(None)):
    pinned = keys.get(authorization.removeprefix("Bearer "))
    if not pinned:
        return Response(status_code=401)
    version = shop_version or pinned  # a header can try a newer version before switching
    if version not in {v["date"] for v in VERSIONS}:
        return JSONResponse({"title": f"unknown version {version}"}, 400)
    return JSONResponse(for_version(render(), version), headers={"Shop-Version": version})


server = uvicorn.Server(uvicorn.Config(app, port=4996, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)
client = httpx.Client(base_url="http://127.0.0.1:4996")


def call(key, version=None):
    headers = {"authorization": f"Bearer {key}", **({"shop-version": version} if version else {})}
    res = client.get("/products/42", headers=headers)
    asks = f"(asks {version}) " if version else ""
    print(f"{key:<13} {asks}-> {res.headers.get('shop-version')} {res.content.decode()}")


print(f"latest version: {LATEST}")
call("key_partner_a")
call("key_mobile")
call("key_web")
call("key_partner_a", "2026-03-10")  # the partner tests the newest shape first
server.should_exit = True`,
  input: `$ python pinned.py`,
  output: `latest version: 2026-03-10
key_partner_a -> 2025-01-15 {"id":42,"price":2499,"name":"Running shoe"}
key_mobile    -> 2025-06-01 {"id":42,"price":{"amount":2499,"currency":"BDT"},"name":"Running shoe"}
key_web       -> 2026-03-10 {"id":42,"title":"Running shoe","price":{"amount":2499,"currency":"BDT"}}
key_partner_a (asks 2026-03-10) -> 2026-03-10 {"id":42,"title":"Running shoe","price":{"amount":2499,"currency":"BDT"}}`,
  note: `JSON-এ key-এর ক্রম দুই ভাষায় সামান্য আলাদা হতে পারে (partner-এর উত্তরে price আর name-এর ক্রম); JSON-এ ক্রমের কোনো অর্থ নেই, মানগুলো এক।`,
};

export const sunsetCode = `import express from 'express';

// The plan for v1, announced in advance
const DEPRECATED_AT = new Date('2026-01-01T00:00:00Z'); // from now on: still works, but please move
const SUNSET_AT = new Date('2026-07-01T00:00:00Z'); // from then on: gone

let now = new Date('2025-12-01T00:00:00Z'); // the demo moves this clock forward
const usage = new Map<string, number>(); // "v1 key_partner_a" -> calls

const app = express();
app.get('/v1/products/:id', (req, res) => {
  const key = req.get('authorization')?.replace('Bearer ', '') ?? 'anonymous';
  usage.set(\`v1 \${key}\`, (usage.get(\`v1 \${key}\`) ?? 0) + 1); // who still calls v1, and how often
  if (now >= SUNSET_AT) {
    return res.status(410).type('application/problem+json').json({ status: 410, title: 'v1 was retired on 2026-07-01', see: '/v2/products/42' });
  }
  if (now >= DEPRECATED_AT) {
    res.set('Deprecation', \`@\${DEPRECATED_AT.getTime() / 1000}\`); // RFC 9745: a date as @unix-seconds
    res.set('Sunset', SUNSET_AT.toUTCString()); // RFC 8594: an HTTP date
    res.set('Link', '</v2/products/42>; rel="successor-version"');
  }
  res.json({ id: 42, name: 'Running shoe', price: 2499 });
});

const server = app.listen(4997);
await new Promise((ok) => server.once('listening', ok));
async function call(day: string, key: string) {
  now = new Date(\`\${day}T10:00:00Z\`);
  const res = await fetch('http://127.0.0.1:4997/v1/products/42', { headers: { authorization: \`Bearer \${key}\` } });
  const h = ['deprecation', 'sunset', 'link'].map((n) => res.headers.get(n)).filter(Boolean);
  console.log(\`\${day} \${key.padEnd(13)} \${res.status} \${h.length ? h.join(' | ') : '(no warning)'}\`);
}

await call('2025-12-15', 'key_partner_a');
await call('2026-02-01', 'key_partner_a');
await call('2026-02-01', 'key_mobile');
await call('2026-05-20', 'key_partner_a');
await call('2026-07-02', 'key_partner_a');
console.log('usage report:', JSON.stringify(Object.fromEntries(usage)));
server.close();`;

export const sunsetInput = `$ npx tsx sunset.ts`;

export const sunsetOutput = `2025-12-15 key_partner_a 200 (no warning)
2026-02-01 key_partner_a 200 @1767225600 | Wed, 01 Jul 2026 00:00:00 GMT | </v2/products/42>; rel="successor-version"
2026-02-01 key_mobile    200 @1767225600 | Wed, 01 Jul 2026 00:00:00 GMT | </v2/products/42>; rel="successor-version"
2026-05-20 key_partner_a 200 @1767225600 | Wed, 01 Jul 2026 00:00:00 GMT | </v2/products/42>; rel="successor-version"
2026-07-02 key_partner_a 410 (no warning)
usage report: {"v1 key_partner_a":4,"v1 key_mobile":1}`;

export const sunsetPython = {
  code: `import threading
import time
from datetime import datetime, timezone
from email.utils import format_datetime

import httpx
import uvicorn
from fastapi import FastAPI, Header
from fastapi.responses import JSONResponse

# The plan for v1, announced in advance
DEPRECATED_AT = datetime(2026, 1, 1, tzinfo=timezone.utc)  # from now on: still works, but please move
SUNSET_AT = datetime(2026, 7, 1, tzinfo=timezone.utc)  # from then on: gone

clock = {"now": datetime(2025, 12, 1, tzinfo=timezone.utc)}  # the demo moves this clock forward
usage: dict[str, int] = {}  # "v1 key_partner_a" -> calls
app = FastAPI()


@app.get("/v1/products/{pid}")
def get_v1(pid: int, authorization: str = Header("anonymous")):
    key = authorization.removeprefix("Bearer ")
    usage[f"v1 {key}"] = usage.get(f"v1 {key}", 0) + 1  # who still calls v1, and how often
    now = clock["now"]
    if now >= SUNSET_AT:
        body = {"status": 410, "title": "v1 was retired on 2026-07-01", "see": "/v2/products/42"}
        return JSONResponse(body, 410, media_type="application/problem+json")
    headers = {}
    if now >= DEPRECATED_AT:
        headers = {
            "Deprecation": f"@{int(DEPRECATED_AT.timestamp())}",  # RFC 9745: a date as @unix-seconds
            "Sunset": format_datetime(SUNSET_AT, usegmt=True),  # RFC 8594: an HTTP date
            "Link": '</v2/products/42>; rel="successor-version"',
        }
    return JSONResponse({"id": 42, "name": "Running shoe", "price": 2499}, headers=headers)


server = uvicorn.Server(uvicorn.Config(app, port=4998, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)
client = httpx.Client(base_url="http://127.0.0.1:4998")


def call(day, key):
    clock["now"] = datetime.fromisoformat(f"{day}T10:00:00+00:00")
    res = client.get("/v1/products/42", headers={"authorization": f"Bearer {key}"})
    h = [res.headers[n] for n in ("deprecation", "sunset", "link") if n in res.headers]
    print(f"{day} {key:<13} {res.status_code} {' | '.join(h) if h else '(no warning)'}")


call("2025-12-15", "key_partner_a")
call("2026-02-01", "key_partner_a")
call("2026-02-01", "key_mobile")
call("2026-05-20", "key_partner_a")
call("2026-07-02", "key_partner_a")
print("usage report:", usage)
server.should_exit = True`,
  input: `$ python sunset.py`,
  output: `2025-12-15 key_partner_a 200 (no warning)
2026-02-01 key_partner_a 200 @1767225600 | Wed, 01 Jul 2026 00:00:00 GMT | </v2/products/42>; rel="successor-version"
2026-02-01 key_mobile    200 @1767225600 | Wed, 01 Jul 2026 00:00:00 GMT | </v2/products/42>; rel="successor-version"
2026-05-20 key_partner_a 200 @1767225600 | Wed, 01 Jul 2026 00:00:00 GMT | </v2/products/42>; rel="successor-version"
2026-07-02 key_partner_a 410 (no warning)
usage report: {'v1 key_partner_a': 4, 'v1 key_mobile': 1}`,
  note: `Python-এ HTTP date বানাতে email.utils.format_datetime(..., usegmt=True); Node-এ Date.toUTCString()। দুটো একই লেখা দেয়।`,
};
