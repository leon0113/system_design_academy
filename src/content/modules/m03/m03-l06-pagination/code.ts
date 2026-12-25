/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const deepCode = `import { DatabaseSync } from 'node:sqlite';

// 200,000 products. Every 3 products share a created_at second, so created_at alone is not unique.
const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, created_at INTEGER)');
const insert = db.prepare('INSERT INTO products (id, name, created_at) VALUES (?, ?, ?)');
db.exec('BEGIN');
for (let i = 1; i <= 200_000; i++) insert.run(i, \`product \${i}\`, 1_700_000_000 + Math.floor(i / 3));
db.exec('COMMIT');
// The index both queries walk: newest first, id breaks ties
db.exec('CREATE INDEX products_newest ON products (created_at DESC, id DESC)');

const LIMIT = 20;
const byOffset = db.prepare('SELECT id, name, created_at FROM products ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?');
const byCursor = db.prepare(
  'SELECT id, name, created_at FROM products WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT ?',
);

function time(fn: () => unknown, runs = 20) {
  fn(); // warm up
  const t = performance.now();
  for (let i = 0; i < runs; i++) fn();
  return (performance.now() - t) / runs;
}

for (const page of [1, 100, 9000]) {
  const offset = (page - 1) * LIMIT;
  const offsetMs = time(() => byOffset.all(LIMIT, offset));
  // The cursor is the last row of the previous page (fetched once, not timed)
  const prev = page === 1 ? { created_at: Number.MAX_SAFE_INTEGER, id: Number.MAX_SAFE_INTEGER } : (byOffset.get(1, offset - 1) as { created_at: number; id: number });
  const cursorMs = time(() => byCursor.all(prev.created_at, prev.id, LIMIT));
  const same = JSON.stringify(byOffset.all(LIMIT, offset)) === JSON.stringify(byCursor.all(prev.created_at, prev.id, LIMIT));
  console.log(\`page \${String(page).padStart(4)}: OFFSET \${String(offset).padStart(6)} -> \${offsetMs.toFixed(3)} ms | cursor -> \${cursorMs.toFixed(3)} ms | same rows: \${same}\`);
}`;

export const deepInput = `$ npx tsx deep.ts     # Node.js 22.13 বা নতুন: node:sqlite built-in`;

export const deepOutput = `page    1: OFFSET      0 -> 0.024 ms | cursor -> 0.026 ms | same rows: true
page  100: OFFSET   1980 -> 0.069 ms | cursor -> 0.024 ms | same rows: true
page 9000: OFFSET 179980 -> 4.085 ms | cursor -> 0.025 ms | same rows: true`;

export const deepPython = {
  code: `import sqlite3
import time

# 200,000 products. Every 3 products share a created_at second, so created_at alone is not unique.
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, created_at INTEGER)")
db.executemany(
    "INSERT INTO products (id, name, created_at) VALUES (?, ?, ?)",
    ((i, f"product {i}", 1_700_000_000 + i // 3) for i in range(1, 200_001)),
)
# The index both queries walk: newest first, id breaks ties
db.execute("CREATE INDEX products_newest ON products (created_at DESC, id DESC)")

LIMIT = 20
BY_OFFSET = "SELECT id, name, created_at FROM products ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?"
BY_CURSOR = "SELECT id, name, created_at FROM products WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT ?"


def timed(fn, runs=20):
    fn()  # warm up
    t = time.perf_counter()
    for _ in range(runs):
        fn()
    return (time.perf_counter() - t) / runs * 1000


for page in (1, 100, 9000):
    offset = (page - 1) * LIMIT
    offset_ms = timed(lambda: db.execute(BY_OFFSET, (LIMIT, offset)).fetchall())
    # The cursor is the last row of the previous page (fetched once, not timed)
    if page == 1:
        prev = (2**62, 2**62)
    else:
        row_id, _, created_at = db.execute(BY_OFFSET, (1, offset - 1)).fetchone()
        prev = (created_at, row_id)
    cursor_ms = timed(lambda: db.execute(BY_CURSOR, (prev[0], prev[1], LIMIT)).fetchall())
    same = db.execute(BY_OFFSET, (LIMIT, offset)).fetchall() == db.execute(BY_CURSOR, (prev[0], prev[1], LIMIT)).fetchall()
    print(f"page {page:>4}: OFFSET {offset:>6} -> {offset_ms:.3f} ms | cursor -> {cursor_ms:.3f} ms | same rows: {same}")`,
  input: `$ python deep.py     # sqlite3 Python-এর সাথেই আসে`,
  output: `page    1: OFFSET      0 -> 0.018 ms | cursor -> 0.018 ms | same rows: True
page  100: OFFSET   1980 -> 0.069 ms | cursor -> 0.018 ms | same rows: True
page 9000: OFFSET 179980 -> 4.853 ms | cursor -> 0.018 ms | same rows: True`,
  note: `সময় machine অনুযায়ী বদলাবে; এটা benchmark না, তুলনা। Database memory-তে, তাই absolute সংখ্যা ছোট; disk-এ আর বড় row-এ পার্থক্য আরও বাড়ে। Node.js-এ node:sqlite এখনো experimental, তাই একটা warning ছাপায়।`,
};

export const apiCode = `import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, created_at INTEGER)');
db.exec('CREATE INDEX products_newest ON products (created_at DESC, id DESC)');
const insert = db.prepare('INSERT INTO products (id, name, created_at) VALUES (?, ?, ?)');
for (let i = 1; i <= 130; i++) insert.run(i, \`product \${i}\`, 1_700_000_000 + Math.floor(i / 3));

// The cursor is opaque to clients: base64url of the sort key of the last row they saw
type Key = { c: number; i: number };
const encodeCursor = (k: Key) => Buffer.from(JSON.stringify(k)).toString('base64url');
function decodeCursor(s: string): Key | null {
  try {
    const k = JSON.parse(Buffer.from(s, 'base64url').toString());
    return Number.isInteger(k.c) && Number.isInteger(k.i) ? k : null;
  } catch {
    return null;
  }
}

const firstPage = db.prepare('SELECT id, name, created_at FROM products ORDER BY created_at DESC, id DESC LIMIT ?');
const nextPage = db.prepare(
  'SELECT id, name, created_at FROM products WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT ?',
);

const app = express();
app.get('/products', (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100); // never more than 100
  const cursor = typeof req.query.cursor === 'string' ? decodeCursor(req.query.cursor) : undefined;
  if (cursor === null) return res.status(400).type('application/problem+json').json({ status: 400, title: 'invalid cursor' });

  // Ask for one extra row: if it exists, there is a next page
  const rows = (cursor ? nextPage.all(cursor.c, cursor.i, limit + 1) : firstPage.all(limit + 1)) as { id: number; name: string; created_at: number }[];
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  res.json({
    data: page,
    hasMore: rows.length > limit,
    nextCursor: rows.length > limit && last ? encodeCursor({ c: last.created_at, i: last.id }) : null,
  });
});

const server = app.listen(4990);
await new Promise((ok) => server.once('listening', ok));

async function get(path: string) {
  const res = await fetch(\`http://127.0.0.1:4990\${path}\`);
  return { status: res.status, body: await res.json() };
}

// A client walking every page, like infinite scroll
let path = '/products?limit=50';
let firstCursor = '';
for (let n = 1; ; n++) {
  const { body } = await get(path);
  const ids = body.data.map((p: { id: number }) => p.id);
  console.log(\`page \${n}: \${ids.length} items, ids \${ids[0]}..\${ids.at(-1)}, hasMore \${body.hasMore}, nextCursor \${body.nextCursor}\`);
  if (!body.nextCursor) break;
  firstCursor ||= body.nextCursor;
  path = \`/products?limit=50&cursor=\${body.nextCursor}\`;
}
console.log('first cursor is just:', Buffer.from(firstCursor, 'base64url').toString());
const big = await get('/products?limit=5000');
console.log(\`limit=5000 -> \${big.body.data.length} items (capped)\`);
const bad = await get('/products?cursor=hello');
console.log(\`bad cursor -> \${bad.status}\`, JSON.stringify(bad.body));
server.close();`;

export const apiInput = `$ npx tsx api.ts     # npm i express`;

export const apiOutput = `page 1: 50 items, ids 130..81, hasMore true, nextCursor eyJjIjoxNzAwMDAwMDI3LCJpIjo4MX0
page 2: 50 items, ids 80..31, hasMore true, nextCursor eyJjIjoxNzAwMDAwMDEwLCJpIjozMX0
page 3: 30 items, ids 30..1, hasMore false, nextCursor null
first cursor is just: {"c":1700000027,"i":81}
limit=5000 -> 100 items (capped)
bad cursor -> 400 {"status":400,"title":"invalid cursor"}`;

export const apiPython = {
  code: `import base64
import json
import sqlite3
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI
from fastapi.responses import JSONResponse

db = sqlite3.connect(":memory:", check_same_thread=False)
db.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, created_at INTEGER)")
db.execute("CREATE INDEX products_newest ON products (created_at DESC, id DESC)")
db.executemany(
    "INSERT INTO products (id, name, created_at) VALUES (?, ?, ?)",
    ((i, f"product {i}", 1_700_000_000 + i // 3) for i in range(1, 131)),
)


# The cursor is opaque to clients: base64url of the sort key of the last row they saw
def encode_cursor(created_at: int, row_id: int) -> str:
    raw = json.dumps({"c": created_at, "i": row_id}, separators=(",", ":")).encode()
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


def decode_cursor(s: str):
    try:
        k = json.loads(base64.urlsafe_b64decode(s + "=" * (-len(s) % 4)))
        return (k["c"], k["i"]) if isinstance(k.get("c"), int) and isinstance(k.get("i"), int) else None
    except (ValueError, TypeError, AttributeError):
        return None


FIRST = "SELECT id, name, created_at FROM products ORDER BY created_at DESC, id DESC LIMIT ?"
NEXT = "SELECT id, name, created_at FROM products WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT ?"

app = FastAPI()


@app.get("/products")
def list_products(limit: int = 20, cursor: str | None = None):
    limit = min(max(limit, 1), 100)  # never more than 100
    key = None
    if cursor is not None:
        key = decode_cursor(cursor)
        if key is None:
            return JSONResponse({"status": 400, "title": "invalid cursor"}, status_code=400, media_type="application/problem+json")
    # Ask for one extra row: if it exists, there is a next page
    rows = db.execute(NEXT, (*key, limit + 1)).fetchall() if key else db.execute(FIRST, (limit + 1,)).fetchall()
    page = [{"id": r[0], "name": r[1], "created_at": r[2]} for r in rows[:limit]]
    has_more = len(rows) > limit
    return {
        "data": page,
        "hasMore": has_more,
        "nextCursor": encode_cursor(page[-1]["created_at"], page[-1]["id"]) if has_more else None,
    }


server = uvicorn.Server(uvicorn.Config(app, port=4991, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

client = httpx.Client(base_url="http://127.0.0.1:4991")

# A client walking every page, like infinite scroll
path, first_cursor, n = "/products?limit=50", "", 1
while True:
    body = client.get(path).json()
    ids = [p["id"] for p in body["data"]]
    hm = str(body["hasMore"]).lower()
    print(f"page {n}: {len(ids)} items, ids {ids[0]}..{ids[-1]}, hasMore {hm}, nextCursor {body['nextCursor'] or 'null'}")
    if not body["nextCursor"]:
        break
    first_cursor = first_cursor or body["nextCursor"]
    path, n = f"/products?limit=50&cursor={body['nextCursor']}", n + 1

print("first cursor is just:", base64.urlsafe_b64decode(first_cursor + "=" * (-len(first_cursor) % 4)).decode())
print(f"limit=5000 -> {len(client.get('/products?limit=5000').json()['data'])} items (capped)")
bad = client.get("/products?cursor=hello")
print(f"bad cursor -> {bad.status_code}", bad.text)
server.should_exit = True`,
  input: `$ python api.py     # pip install fastapi uvicorn httpx`,
  output: `page 1: 50 items, ids 130..81, hasMore true, nextCursor eyJjIjoxNzAwMDAwMDI3LCJpIjo4MX0
page 2: 50 items, ids 80..31, hasMore true, nextCursor eyJjIjoxNzAwMDAwMDEwLCJpIjozMX0
page 3: 30 items, ids 30..1, hasMore false, nextCursor null
first cursor is just: {"c":1700000027,"i":81}
limit=5000 -> 100 items (capped)
bad cursor -> 400 {"status":400,"title":"invalid cursor"}`,
  note: `Python-এর base64.urlsafe_b64encode শেষে = দেয়; Node-এর base64url দেয় না। তাই rstrip দিয়ে বাদ দেওয়া, আর decode-এর সময় আবার যোগ করা হয়েছে; দুই server-এর cursor হুবহু এক।`,
};

export const shiftCode = `import { DatabaseSync } from 'node:sqlite';

function freshShop() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE products (id INTEGER PRIMARY KEY, created_at INTEGER)');
  db.exec('CREATE INDEX products_newest ON products (created_at DESC, id DESC)');
  const insert = db.prepare('INSERT INTO products (id, created_at) VALUES (?, ?)');
  for (let i = 1; i <= 30; i++) insert.run(i, 1000 + i); // product 30 is the newest
  return db;
}
const ids = (rows: unknown[]) => (rows as { id: number }[]).map((r) => r.id);
const LIMIT = 10;

function browse(mode: 'offset' | 'cursor', between: (db: DatabaseSync) => void) {
  const db = freshShop();
  const page1 = ids(db.prepare('SELECT id FROM products ORDER BY created_at DESC, id DESC LIMIT ?').all(LIMIT));
  const last = db.prepare('SELECT id, created_at FROM products WHERE id = ?').get(page1.at(-1)!) as { id: number; created_at: number };

  between(db); // the shop changes while the user reads page 1

  const page2 =
    mode === 'offset'
      ? ids(db.prepare('SELECT id FROM products ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?').all(LIMIT, LIMIT))
      : ids(db.prepare('SELECT id FROM products WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT ?').all(last.created_at, last.id, LIMIT));
  const twice = page2.filter((id) => page1.includes(id));
  console.log(\`  \${mode.padEnd(6)} page 1: \${page1.join(',')}\`);
  console.log(\`  \${mode.padEnd(6)} page 2: \${page2.join(',')}\${twice.length ? \`  <- shown twice: \${twice.join(',')}\` : ''}\`);
  return [...page1, ...page2];
}

console.log('2 new products added between the two pages:');
for (const mode of ['offset', 'cursor'] as const) browse(mode, (db) => db.exec('INSERT INTO products (id, created_at) VALUES (31, 2000), (32, 2001)'));

console.log('product 25 (on page 1) deleted between the two pages:');
for (const mode of ['offset', 'cursor'] as const) {
  const seen = browse(mode, (db) => db.exec('DELETE FROM products WHERE id = 25'));
  // Every product still in the shop and newer than the last one shown should have been seen
  const oldestShown = Math.min(...seen);
  const missed = Array.from({ length: 30 }, (_, i) => 30 - i).filter((id) => id !== 25 && id > oldestShown && !seen.includes(id));
  console.log(\`  \${mode.padEnd(6)} skipped: \${missed.length ? missed.join(',') : 'none'}\`);
}`;

export const shiftInput = `$ npx tsx shift.ts`;

export const shiftOutput = `2 new products added between the two pages:
  offset page 1: 30,29,28,27,26,25,24,23,22,21
  offset page 2: 22,21,20,19,18,17,16,15,14,13  <- shown twice: 22,21
  cursor page 1: 30,29,28,27,26,25,24,23,22,21
  cursor page 2: 20,19,18,17,16,15,14,13,12,11
product 25 (on page 1) deleted between the two pages:
  offset page 1: 30,29,28,27,26,25,24,23,22,21
  offset page 2: 19,18,17,16,15,14,13,12,11,10
  offset skipped: 20
  cursor page 1: 30,29,28,27,26,25,24,23,22,21
  cursor page 2: 20,19,18,17,16,15,14,13,12,11
  cursor skipped: none`;

export const shiftPython = {
  code: `import sqlite3

LIMIT = 10


def fresh_shop():
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, created_at INTEGER)")
    db.execute("CREATE INDEX products_newest ON products (created_at DESC, id DESC)")
    db.executemany("INSERT INTO products (id, created_at) VALUES (?, ?)", ((i, 1000 + i) for i in range(1, 31)))  # 30 is newest
    return db


def browse(mode, between):
    db = fresh_shop()
    page1 = [r[0] for r in db.execute("SELECT id FROM products ORDER BY created_at DESC, id DESC LIMIT ?", (LIMIT,))]
    last_id, last_created = db.execute("SELECT id, created_at FROM products WHERE id = ?", (page1[-1],)).fetchone()

    between(db)  # the shop changes while the user reads page 1

    if mode == "offset":
        rows = db.execute("SELECT id FROM products ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?", (LIMIT, LIMIT))
    else:
        rows = db.execute(
            "SELECT id FROM products WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT ?",
            (last_created, last_id, LIMIT),
        )
    page2 = [r[0] for r in rows]
    twice = [i for i in page2 if i in page1]
    print(f"  {mode:<6} page 1: {','.join(map(str, page1))}")
    print(f"  {mode:<6} page 2: {','.join(map(str, page2))}" + (f"  <- shown twice: {','.join(map(str, twice))}" if twice else ""))
    return page1 + page2


print("2 new products added between the two pages:")
for mode in ("offset", "cursor"):
    browse(mode, lambda db: db.execute("INSERT INTO products (id, created_at) VALUES (31, 2000), (32, 2001)"))

print("product 25 (on page 1) deleted between the two pages:")
for mode in ("offset", "cursor"):
    seen = browse(mode, lambda db: db.execute("DELETE FROM products WHERE id = 25"))
    # Every product still in the shop and newer than the last one shown should have been seen
    oldest_shown = min(seen)
    missed = [i for i in range(30, 0, -1) if i != 25 and i > oldest_shown and i not in seen]
    print(f"  {mode:<6} skipped: {','.join(map(str, missed)) if missed else 'none'}")`,
  input: `$ python shift.py`,
  output: `2 new products added between the two pages:
  offset page 1: 30,29,28,27,26,25,24,23,22,21
  offset page 2: 22,21,20,19,18,17,16,15,14,13  <- shown twice: 22,21
  cursor page 1: 30,29,28,27,26,25,24,23,22,21
  cursor page 2: 20,19,18,17,16,15,14,13,12,11
product 25 (on page 1) deleted between the two pages:
  offset page 1: 30,29,28,27,26,25,24,23,22,21
  offset page 2: 19,18,17,16,15,14,13,12,11,10
  offset skipped: 20
  cursor page 1: 30,29,28,27,26,25,24,23,22,21
  cursor page 2: 20,19,18,17,16,15,14,13,12,11
  cursor skipped: none`,
};
