/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const keysCode = `import express from 'express';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER, qty INTEGER);
         CREATE TABLE idempotency_keys (
           scope TEXT, key TEXT, fingerprint TEXT, status TEXT, response_code INTEGER, response_body TEXT,
           created_at INTEGER, PRIMARY KEY (scope, key));\`);
let charges = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const app = express();
app.use(express.json());

app.post('/orders', async (req, res) => {
  const key = req.get('idempotency-key');
  if (!key) return res.status(400).json({ title: 'Idempotency-Key header is required' });
  const scope = req.get('authorization') ?? 'anonymous'; // keys belong to one customer
  const fingerprint = createHash('sha256').update(JSON.stringify(req.body)).digest('hex').slice(0, 16);

  // Claim the key atomically. Only one request can insert this row; the database decides, not our code.
  const claimed = db
    .prepare(\`INSERT INTO idempotency_keys (scope, key, fingerprint, status, created_at)
              VALUES (?, ?, ?, 'processing', ?) ON CONFLICT DO NOTHING\`)
    .run(scope, key, fingerprint, Date.now()).changes === 1;

  if (!claimed) {
    const row = db.prepare('SELECT * FROM idempotency_keys WHERE scope = ? AND key = ?').get(scope, key) as Record<string, string | number>;
    if (row.fingerprint !== fingerprint) return res.status(422).json({ title: 'this key was used with a different request' });
    if (row.status === 'processing') return res.status(409).json({ title: 'a request with this key is still running' });
    return res.status(row.response_code as number).set('Idempotent-Replayed', 'true').type('json').send(row.response_body as string);
  }

  // The real work, done once per key
  await sleep(100); // talking to the payment gateway
  charges++;
  const order = db.prepare('INSERT INTO orders (product_id, qty) VALUES (?, ?) RETURNING id').get(req.body.productId, req.body.qty) as { id: number };
  const body = JSON.stringify({ orderId: order.id, charged: req.body.qty * 2499 });
  db.prepare("UPDATE idempotency_keys SET status = 'done', response_code = 201, response_body = ? WHERE scope = ? AND key = ?").run(body, scope, key);
  res.status(201).type('json').send(body);
});

const server = app.listen(5001);
await new Promise((ok) => server.once('listening', ok));

const post = async (label: string, key: string | null, body: object, print = true) => {
  const res = await fetch('http://127.0.0.1:5001/orders', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer user_7', ...(key ? { 'idempotency-key': key } : {}) },
    body: JSON.stringify(body),
  });
  const replay = res.headers.get('idempotent-replayed') ? ' (replayed)' : '';
  const line = \`\${label.padEnd(26)} \${res.status}\${replay} \${await res.text()}\`;
  if (print) console.log(line);
  return line;
};

const cart = { productId: 42, qty: 1 };
await post('first try', 'a1b2-order-1', cart);
await post('retry after timeout', 'a1b2-order-1', cart);
await post('same key, other body', 'a1b2-order-1', { productId: 42, qty: 5 });
await post('no key', null, cart);
// Double click: two requests with the same key at the same moment
const both = await Promise.all([post('double click A', 'c3d4-order-2', cart, false), post('double click B', 'c3d4-order-2', cart, false)]);
both.sort().forEach((line) => console.log(line)); // print in a fixed order; which one wins is up to timing
console.log(\`orders in database: \${(db.prepare('SELECT COUNT(*) n FROM orders').get() as { n: number }).n}, charges: \${charges}\`);
server.close();`;

export const keysInput = `$ npx tsx keys.ts     # npm i express   (Node 22.5+ দরকার, node:sqlite-এর জন্য)`;

export const keysOutput = `first try                  201 {"orderId":1,"charged":2499}
retry after timeout        201 (replayed) {"orderId":1,"charged":2499}
same key, other body       422 {"title":"this key was used with a different request"}
no key                     400 {"title":"Idempotency-Key header is required"}
double click A             201 {"orderId":2,"charged":2499}
double click B             409 {"title":"a request with this key is still running"}
orders in database: 2, charges: 2`;

export const keysPython = {
  code: `import asyncio
import hashlib
import json
import sqlite3
import threading
import time
from concurrent.futures import ThreadPoolExecutor

import httpx
import uvicorn
from fastapi import FastAPI, Header, Request
from fastapi.responses import JSONResponse, Response

db = sqlite3.connect(":memory:", check_same_thread=False, isolation_level=None)
db.executescript("""
CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER, qty INTEGER);
CREATE TABLE idempotency_keys (
  scope TEXT, key TEXT, fingerprint TEXT, status TEXT, response_code INTEGER, response_body TEXT,
  created_at INTEGER, PRIMARY KEY (scope, key));
""")
db_lock = threading.Lock()  # one shared connection, used by several server threads
charges = 0
app = FastAPI()


def sql(query, args=()):
    with db_lock:
        cur = db.execute(query, args)
        return cur.rowcount, cur.fetchone()


@app.post("/orders")
async def create_order(request: Request, idempotency_key: str | None = Header(None), authorization: str = Header("anonymous")):
    global charges
    if not idempotency_key:
        return JSONResponse({"title": "Idempotency-Key header is required"}, 400)
    body = await request.json()
    scope = authorization  # keys belong to one customer
    fingerprint = hashlib.sha256(json.dumps(body, separators=(",", ":")).encode()).hexdigest()[:16]

    # Claim the key atomically. Only one request can insert this row; the database decides, not our code.
    changed, _ = sql(
        "INSERT INTO idempotency_keys (scope, key, fingerprint, status, created_at) VALUES (?, ?, ?, 'processing', ?) ON CONFLICT DO NOTHING",
        (scope, idempotency_key, fingerprint, int(time.time() * 1000)),
    )
    if changed != 1:
        _, row = sql("SELECT fingerprint, status, response_code, response_body FROM idempotency_keys WHERE scope = ? AND key = ?", (scope, idempotency_key))
        if row[0] != fingerprint:
            return JSONResponse({"title": "this key was used with a different request"}, 422)
        if row[1] == "processing":
            return JSONResponse({"title": "a request with this key is still running"}, 409)
        return Response(row[3], status_code=row[2], media_type="application/json", headers={"Idempotent-Replayed": "true"})

    # The real work, done once per key
    await asyncio.sleep(0.1)  # talking to the payment gateway
    charges += 1
    _, (order_id,) = sql("INSERT INTO orders (product_id, qty) VALUES (?, ?) RETURNING id", (body["productId"], body["qty"]))
    result = json.dumps({"orderId": order_id, "charged": body["qty"] * 2499}, separators=(",", ":"))
    sql("UPDATE idempotency_keys SET status = 'done', response_code = 201, response_body = ? WHERE scope = ? AND key = ?", (result, scope, idempotency_key))
    return Response(result, status_code=201, media_type="application/json")


server = uvicorn.Server(uvicorn.Config(app, port=5002, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)
client = httpx.Client(base_url="http://127.0.0.1:5002")


def post(label, key, body, show=True):
    headers = {"authorization": "Bearer user_7", **({"idempotency-key": key} if key else {})}
    res = client.post("/orders", json=body, headers=headers)
    replay = " (replayed)" if "idempotent-replayed" in res.headers else ""
    line = f"{label:<26} {res.status_code}{replay} {res.text}"
    if show:
        print(line)
    return line


cart = {"productId": 42, "qty": 1}
post("first try", "a1b2-order-1", cart)
post("retry after timeout", "a1b2-order-1", cart)
post("same key, other body", "a1b2-order-1", {"productId": 42, "qty": 5})
post("no key", None, cart)
# Double click: two requests with the same key at the same moment
with ThreadPoolExecutor(2) as pool:
    both = list(pool.map(lambda label: post(label, "c3d4-order-2", cart, False), ["double click A", "double click B"]))
for line in sorted(both):  # print in a fixed order; which one wins is up to timing
    print(line)
print(f"orders in database: {sql('SELECT COUNT(*) FROM orders')[1][0]}, charges: {charges}")
server.should_exit = True`,
  input: `$ python keys.py     # pip install fastapi uvicorn httpx`,
  output: `first try                  201 {"orderId":1,"charged":2499}
retry after timeout        201 (replayed) {"orderId":1,"charged":2499}
same key, other body       422 {"title":"this key was used with a different request"}
no key                     400 {"title":"Idempotency-Key header is required"}
double click A             201 {"orderId":2,"charged":2499}
double click B             409 {"title":"a request with this key is still running"}
orders in database: 2, charges: 2`,
  note: `Double click-এর দুই request-এর মধ্যে কে জিতবে, সেটা timing-এর ওপর নির্ভর করে। তাই output-এ দুই লাইন sort করে ছাপানো হয়েছে। জয়ী একটাই, charge একবারই।`,
};

export const raceCode = `// A fake key store where every call takes 5 ms, like a real database round trip.
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

class KeyStore {
  rows = new Map<string, string>();
  async get(key: string) {
    await wait(5);
    return this.rows.get(key);
  }
  async set(key: string, value: string) {
    await wait(5);
    this.rows.set(key, value);
  }
  // One step: insert only if the key is absent. A real database does this with a unique key.
  async insertIfAbsent(key: string, value: string) {
    await wait(5);
    if (this.rows.has(key)) return false;
    this.rows.set(key, value);
    return true;
  }
}

async function run(label: string, handle: (store: KeyStore, key: string, charge: () => void) => Promise<string>) {
  const store = new KeyStore();
  let charges = 0;
  const charge = () => { charges += 1; };
  // Double click: two requests with the same key arrive together
  const results = await Promise.all([handle(store, 'k-1', charge), handle(store, 'k-1', charge)]);
  console.log(\`\${label.padEnd(18)} responses: \${results.join(', ').padEnd(22)} charges: \${charges}\`);
}

// Wrong: read first, then write. Both requests read "no key" before either writes.
async function checkThenInsert(store: KeyStore, key: string, charge: () => void) {
  const seen = await store.get(key);
  if (seen) return 'replay';
  await store.set(key, 'processing');
  charge();
  return 'charged';
}

// Right: claim and check in one step. Only one request can win.
async function atomicClaim(store: KeyStore, key: string, charge: () => void) {
  const won = await store.insertIfAbsent(key, 'processing');
  if (!won) return 'conflict';
  charge();
  return 'charged';
}

await run('check-then-insert', checkThenInsert);
await run('atomic claim', atomicClaim);`;

export const raceInput = `$ npx tsx race.ts`;

export const raceOutput = `check-then-insert  responses: charged, charged       charges: 2
atomic claim       responses: charged, conflict      charges: 1`;

export const racePython = {
  code: `import asyncio


class KeyStore:
    """A fake key store where every call takes 5 ms, like a real database round trip."""

    def __init__(self):
        self.rows = {}

    async def get(self, key):
        await asyncio.sleep(0.005)
        return self.rows.get(key)

    async def set(self, key, value):
        await asyncio.sleep(0.005)
        self.rows[key] = value

    async def insert_if_absent(self, key, value):
        # One step: insert only if the key is absent. A real database does this with a unique key.
        await asyncio.sleep(0.005)
        if key in self.rows:
            return False
        self.rows[key] = value
        return True


async def run(label, handle):
    store = KeyStore()
    charges = 0

    def charge():
        nonlocal charges
        charges += 1

    # Double click: two requests with the same key arrive together
    results = await asyncio.gather(handle(store, "k-1", charge), handle(store, "k-1", charge))
    print(f"{label:<18} responses: {', '.join(results):<22} charges: {charges}")


async def check_then_insert(store, key, charge):
    # Wrong: read first, then write. Both requests read "no key" before either writes.
    seen = await store.get(key)
    if seen:
        return "replay"
    await store.set(key, "processing")
    charge()
    return "charged"


async def atomic_claim(store, key, charge):
    # Right: claim and check in one step. Only one request can win.
    won = await store.insert_if_absent(key, "processing")
    if not won:
        return "conflict"
    charge()
    return "charged"


async def main():
    await run("check-then-insert", check_then_insert)
    await run("atomic claim", atomic_claim)


asyncio.run(main())`,
  input: `$ python race.py`,
  output: `check-then-insert  responses: charged, charged       charges: 2
atomic claim       responses: charged, conflict      charges: 1`,
  note: `Fake store-এর প্রতিটা call-এ 5 ms অপেক্ষা আছে, যাতে race চোখে পড়ে। আসল database-এ এই ফাঁক আরও ছোট, কিন্তু load বাড়লে ঠিকই ঘটে।`,
};

export const naturalCode = `import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE cart_items (cart_id INTEGER, product_id INTEGER, qty INTEGER, PRIMARY KEY (cart_id, product_id));
  CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT, stock_reserved INTEGER DEFAULT 0);
  INSERT INTO orders (id, status) VALUES (9001, 'pending');
\`);

// POST /cart/items: "add one more". Each retry adds again.
const addOne = db.prepare(\`INSERT INTO cart_items VALUES (?, ?, 1)
  ON CONFLICT (cart_id, product_id) DO UPDATE SET qty = qty + 1\`);
// PUT /cart/items/42: "the quantity is 1". A retry writes the same value.
const setQty = db.prepare(\`INSERT INTO cart_items VALUES (?, ?, ?)
  ON CONFLICT (cart_id, product_id) DO UPDATE SET qty = excluded.qty\`);
const qtyOf = db.prepare('SELECT qty FROM cart_items WHERE cart_id = ? AND product_id = ?');

for (let i = 0; i < 3; i++) addOne.run(1, 42);
for (let i = 0; i < 3; i++) setQty.run(2, 42, 1);
console.log('POST add, sent 3 times   qty =', (qtyOf.get(1, 42) as { qty: number }).qty);
console.log('PUT set=1, sent 3 times  qty =', (qtyOf.get(2, 42) as { qty: number }).qty);

// "payment succeeded" event arrives twice. Only a pending order may move to paid.
const markPaid = db.prepare(\`UPDATE orders SET status = 'paid', stock_reserved = stock_reserved + 1
  WHERE id = ? AND status = 'pending'\`);
for (const attempt of ['first event', 'duplicate event']) {
  const { changes } = markPaid.run(9001);
  console.log(\`\${attempt.padEnd(24)} rows changed = \${changes}\`);
}
const { status, stock_reserved } = db.prepare('SELECT status, stock_reserved FROM orders WHERE id = 9001').get() as { status: string; stock_reserved: number };
console.log('final order', { status, stock_reserved });`;

export const naturalInput = `$ npx tsx natural.ts   (Node 22.5+)`;

export const naturalOutput = `POST add, sent 3 times   qty = 3
PUT set=1, sent 3 times  qty = 1
first event              rows changed = 1
duplicate event          rows changed = 0
final order { status: 'paid', stock_reserved: 1 }`;

export const naturalPython = {
  code: `import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.executescript("""
CREATE TABLE cart_items (cart_id INTEGER, product_id INTEGER, qty INTEGER, PRIMARY KEY (cart_id, product_id));
CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT, stock_reserved INTEGER DEFAULT 0);
INSERT INTO orders (id, status) VALUES (9001, 'pending');
""")

# POST /cart/items: "add one more". Each retry adds again.
ADD_ONE = """INSERT INTO cart_items VALUES (?, ?, 1)
  ON CONFLICT (cart_id, product_id) DO UPDATE SET qty = qty + 1"""
# PUT /cart/items/42: "the quantity is 1". A retry writes the same value.
SET_QTY = """INSERT INTO cart_items VALUES (?, ?, ?)
  ON CONFLICT (cart_id, product_id) DO UPDATE SET qty = excluded.qty"""


def qty_of(cart_id, product_id):
    return db.execute("SELECT qty FROM cart_items WHERE cart_id = ? AND product_id = ?", (cart_id, product_id)).fetchone()[0]


for _ in range(3):
    db.execute(ADD_ONE, (1, 42))
for _ in range(3):
    db.execute(SET_QTY, (2, 42, 1))
print("POST add, sent 3 times   qty =", qty_of(1, 42))
print("PUT set=1, sent 3 times  qty =", qty_of(2, 42))

# "payment succeeded" event arrives twice. Only a pending order may move to paid.
MARK_PAID = """UPDATE orders SET status = 'paid', stock_reserved = stock_reserved + 1
  WHERE id = ? AND status = 'pending'"""
for attempt in ["first event", "duplicate event"]:
    changes = db.execute(MARK_PAID, (9001,)).rowcount
    print(f"{attempt:<24} rows changed = {changes}")
status, reserved = db.execute("SELECT status, stock_reserved FROM orders WHERE id = 9001").fetchone()
print("final order", {"status": status, "stock_reserved": reserved})`,
  input: `$ python natural.py`,
  output: `POST add, sent 3 times   qty = 3
PUT set=1, sent 3 times  qty = 1
first event              rows changed = 1
duplicate event          rows changed = 0
final order {'status': 'paid', 'stock_reserved': 1}`,
  note: `Node-এ এখানে আলাদা package লাগে না; node:sqlite built-in। Python-এ sqlite3 standard library-তে আছে।`,
};
