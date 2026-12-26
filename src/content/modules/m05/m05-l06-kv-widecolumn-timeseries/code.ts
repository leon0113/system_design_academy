/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const kvCode = `// A key-value store: get, set and TTL by key are instant; any question about the values means reading them all.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, expires_at INTEGER) WITHOUT ROWID');

let now = 1_000; // seconds, a fake clock so the output is the same every run
const set = (key: string, value: unknown, ttlSec?: number) =>
  db.prepare('INSERT OR REPLACE INTO kv VALUES (?, ?, ?)').run(key, JSON.stringify(value), ttlSec ? now + ttlSec : null);
const get = (key: string): unknown => {
  const row = db.prepare('SELECT value, expires_at FROM kv WHERE key = ?').get(key) as { value: string; expires_at: number | null } | undefined;
  if (!row) return null;
  if (row.expires_at !== null && row.expires_at <= now) {
    db.prepare('DELETE FROM kv WHERE key = ?').run(key); // lazy expiry on read
    return null;
  }
  return JSON.parse(row.value);
};

// 50,000 carts, each stored under one key. The store does not look inside the value.
let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);
db.exec('BEGIN');
for (let u = 1; u <= 50_000; u++) {
  const items = Array.from({ length: (rand() % 3) + 1 }, () => ({ productId: (rand() % 2_000) + 1, qty: (rand() % 2) + 1 }));
  set(\`cart:\${u}\`, items, 1_800);
}
db.exec('COMMIT');
set('session:abc123', { userId: 42, role: 'customer' }, 60);

console.log('get cart:42        ->', JSON.stringify(get('cart:42')));
console.log('get session:abc123 ->', JSON.stringify(get('session:abc123')));
const byKey = db.prepare('EXPLAIN QUERY PLAN SELECT value FROM kv WHERE key = ?').all('cart:42') as { detail: string }[];
console.log('plan by key        :', byKey.map((p) => p.detail).join(' | '));

// "Which carts contain product 7?" There is no index on the value, so every value is read and parsed.
let scanned = 0;
const withProduct7: string[] = [];
for (const row of db.prepare("SELECT key, value FROM kv WHERE key LIKE 'cart:%'").all() as { key: string; value: string }[]) {
  scanned++;
  if ((JSON.parse(row.value) as { productId: number }[]).some((i) => i.productId === 7)) withProduct7.push(row.key);
}
console.log(\`carts with product 7: \${withProduct7.length} (read \${scanned.toLocaleString('en-US')} values to find them)\`);

// TTL: 61 seconds later the session is gone, the carts (30 minutes) are not.
now += 61;
console.log('after 61 s, session ->', JSON.stringify(get('session:abc123')));
console.log('after 61 s, cart:42 ->', get('cart:42') ? 'still there' : 'gone');`;

export const kvInput = `$ npx tsx kv.ts`;

export const kvOutput = `get cart:42        -> [{"productId":380,"qty":2},{"productId":1227,"qty":2},{"productId":1711,"qty":2}]
get session:abc123 -> {"userId":42,"role":"customer"}
plan by key        : SEARCH kv USING PRIMARY KEY (key=?)
carts with product 7: 53 (read 50,000 values to find them)
after 61 s, session -> null
after 61 s, cart:42 -> still there`;

export const kvPython = {
  code: `# A key-value store: get, set and TTL by key are instant; any question about the values means reading them all.
import json
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, expires_at INTEGER) WITHOUT ROWID")

now = 1_000  # seconds, a fake clock so the output is the same every run


def dumps(v):
    return json.dumps(v, separators=(",", ":"))


def set_(key, value, ttl_sec=None):
    db.execute("INSERT OR REPLACE INTO kv VALUES (?, ?, ?)", (key, dumps(value), now + ttl_sec if ttl_sec else None))


def get(key):
    row = db.execute("SELECT value, expires_at FROM kv WHERE key = ?", (key,)).fetchone()
    if row is None:
        return None
    value, expires_at = row
    if expires_at is not None and expires_at <= now:
        db.execute("DELETE FROM kv WHERE key = ?", (key,))  # lazy expiry on read
        return None
    return json.loads(value)


# 50,000 carts, each stored under one key. The store does not look inside the value.
seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


for u in range(1, 50_001):
    items = [{"productId": rand() % 2_000 + 1, "qty": rand() % 2 + 1} for _ in range(rand() % 3 + 1)]
    set_(f"cart:{u}", items, 1_800)
db.commit()
set_("session:abc123", {"userId": 42, "role": "customer"}, 60)

print("get cart:42        ->", dumps(get("cart:42")))
print("get session:abc123 ->", dumps(get("session:abc123")))
by_key = db.execute("EXPLAIN QUERY PLAN SELECT value FROM kv WHERE key = ?", ("cart:42",)).fetchall()
print("plan by key        :", " | ".join(p[3] for p in by_key))

# "Which carts contain product 7?" There is no index on the value, so every value is read and parsed.
scanned = 0
with_product7 = []
for key, value in db.execute("SELECT key, value FROM kv WHERE key LIKE 'cart:%'"):
    scanned += 1
    if any(i["productId"] == 7 for i in json.loads(value)):
        with_product7.append(key)
print(f"carts with product 7: {len(with_product7)} (read {scanned:,} values to find them)")

# TTL: 61 seconds later the session is gone, the carts (30 minutes) are not.
now += 61
print("after 61 s, session ->", dumps(get("session:abc123")))
print("after 61 s, cart:42 ->", "still there" if get("cart:42") else "gone")`,
  input: `$ python kv.py`,
  output: `get cart:42        -> [{"productId":380,"qty":2},{"productId":1227,"qty":2},{"productId":1711,"qty":2}]
get session:abc123 -> {"userId":42,"role":"customer"}
plan by key        : SEARCH kv USING PRIMARY KEY (key=?)
carts with product 7: 53 (read 50,000 values to find them)
after 61 s, session -> null
after 61 s, cart:42 -> still there`,
  note: `Redis বা DynamoDB না, SQLite-এর একটা table দিয়ে key-value-র আচরণ দেখানো; node:sqlite-এর জন্য Node 22.5 বা নতুন। সময় এখানে একটা বানানো ঘড়ি, যাতে TTL প্রতিবার একই ফল দেয়।`,
};

export const widecolumnCode = `// The wide-column idea in SQLite: a WITHOUT ROWID table is stored in primary-key order, so
// (customer_id, day, order_id) keeps each customer's orders together and sorted by day.
import { DatabaseSync } from 'node:sqlite';

let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);

const db = new DatabaseSync(':memory:');
db.exec(\`
  -- Partition key: customer_id. Clustering key: day, order_id.
  CREATE TABLE orders_by_customer (
    customer_id INTEGER, day INTEGER, order_id INTEGER, product_id INTEGER, total INTEGER,
    PRIMARY KEY (customer_id, day, order_id)
  ) WITHOUT ROWID;
  -- The same orders again, laid out for a different question: "who bought this product?"
  CREATE TABLE orders_by_product (
    product_id INTEGER, day INTEGER, order_id INTEGER, customer_id INTEGER,
    PRIMARY KEY (product_id, day, order_id)
  ) WITHOUT ROWID;
\`);
const byCustomer = db.prepare('INSERT INTO orders_by_customer VALUES (?, ?, ?, ?, ?)');
const byProduct = db.prepare('INSERT INTO orders_by_product VALUES (?, ?, ?, ?)');
db.exec('BEGIN');
for (let id = 1; id <= 50_000; id++) {
  const customer = (rand() % 1_000) + 1;
  const day = (rand() % 365) + 1;
  const product = (rand() % 500) + 1;
  const total = ((rand() % 50) + 1) * 100;
  byCustomer.run(customer, day, id, product, total); // every order is written twice,
  byProduct.run(product, day, id, customer); //          once per query it must answer
}
db.exec('COMMIT');

const plan = (sql: string) => (db.prepare(\`EXPLAIN QUERY PLAN \${sql}\`).all() as { detail: string }[]).map((p) => p.detail).join(' | ');
const count = (sql: string) => (db.prepare(sql).all() as unknown[]).length;

const q1 = 'SELECT * FROM orders_by_customer WHERE customer_id = 42 AND day BETWEEN 100 AND 130';
console.log(\`1. customer 42, days 100-130 : \${count(q1)} rows | \${plan(q1)}\`);

const q2 = 'SELECT day, total FROM orders_by_customer WHERE customer_id = 42 ORDER BY day DESC LIMIT 3';
const latest = db.prepare(q2).all() as { day: number; total: number }[];
console.log(\`2. latest 3 of customer 42   : \${latest.map((r) => \`day \${r.day} (\${r.total})\`).join(', ')} | \${plan(q2)}\`);

const q3 = 'SELECT * FROM orders_by_customer WHERE total >= 5000';
console.log(\`3. every order >= 5000       : \${count(q3)} rows | \${plan(q3)}\`);

const q4 = 'SELECT customer_id FROM orders_by_product WHERE product_id = 7 AND day BETWEEN 335 AND 365';
console.log(\`4. product 7 in December     : \${count(q4)} rows | \${plan(q4)}\`);

const rows = (t: string) => (db.prepare(\`SELECT COUNT(*) AS n FROM \${t}\`).get() as { n: number }).n;
console.log(\`rows: orders_by_customer=\${rows('orders_by_customer').toLocaleString('en-US')} orders_by_product=\${rows('orders_by_product').toLocaleString('en-US')}\`);`;

export const widecolumnInput = `$ npx tsx widecolumn.ts`;

export const widecolumnOutput = `1. customer 42, days 100-130 : 5 rows | SEARCH orders_by_customer USING PRIMARY KEY (customer_id=? AND day>? AND day<?)
2. latest 3 of customer 42   : day 358 (700), day 357 (700), day 353 (1900) | SEARCH orders_by_customer USING PRIMARY KEY (customer_id=?)
3. every order >= 5000       : 1000 rows | SCAN orders_by_customer
4. product 7 in December     : 11 rows | SEARCH orders_by_product USING PRIMARY KEY (product_id=? AND day>? AND day<?)
rows: orders_by_customer=50,000 orders_by_product=50,000`;

export const widecolumnPython = {
  code: `# The wide-column idea in SQLite: a WITHOUT ROWID table is stored in primary-key order, so
# (customer_id, day, order_id) keeps each customer's orders together and sorted by day.
import sqlite3

seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


db = sqlite3.connect(":memory:")
db.executescript("""
  -- Partition key: customer_id. Clustering key: day, order_id.
  CREATE TABLE orders_by_customer (
    customer_id INTEGER, day INTEGER, order_id INTEGER, product_id INTEGER, total INTEGER,
    PRIMARY KEY (customer_id, day, order_id)
  ) WITHOUT ROWID;
  -- The same orders again, laid out for a different question: "who bought this product?"
  CREATE TABLE orders_by_product (
    product_id INTEGER, day INTEGER, order_id INTEGER, customer_id INTEGER,
    PRIMARY KEY (product_id, day, order_id)
  ) WITHOUT ROWID;
""")
for oid in range(1, 50_001):
    customer = rand() % 1_000 + 1
    day = rand() % 365 + 1
    product = rand() % 500 + 1
    total = (rand() % 50 + 1) * 100
    db.execute("INSERT INTO orders_by_customer VALUES (?, ?, ?, ?, ?)", (customer, day, oid, product, total))  # every order is written twice,
    db.execute("INSERT INTO orders_by_product VALUES (?, ?, ?, ?)", (product, day, oid, customer))  # once per query it must answer
db.commit()


def plan(sql):
    return " | ".join(p[3] for p in db.execute(f"EXPLAIN QUERY PLAN {sql}"))


def count(sql):
    return len(db.execute(sql).fetchall())


q1 = "SELECT * FROM orders_by_customer WHERE customer_id = 42 AND day BETWEEN 100 AND 130"
print(f"1. customer 42, days 100-130 : {count(q1)} rows | {plan(q1)}")

q2 = "SELECT day, total FROM orders_by_customer WHERE customer_id = 42 ORDER BY day DESC LIMIT 3"
latest = ", ".join(f"day {d} ({t})" for d, t in db.execute(q2))
print(f"2. latest 3 of customer 42   : {latest} | {plan(q2)}")

q3 = "SELECT * FROM orders_by_customer WHERE total >= 5000"
print(f"3. every order >= 5000       : {count(q3)} rows | {plan(q3)}")

q4 = "SELECT customer_id FROM orders_by_product WHERE product_id = 7 AND day BETWEEN 335 AND 365"
print(f"4. product 7 in December     : {count(q4)} rows | {plan(q4)}")


def rows(t):
    return db.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]


print(f"rows: orders_by_customer={rows('orders_by_customer'):,} orders_by_product={rows('orders_by_product'):,}")`,
  input: `$ python widecolumn.py`,
  output: `1. customer 42, days 100-130 : 5 rows | SEARCH orders_by_customer USING PRIMARY KEY (customer_id=? AND day>? AND day<?)
2. latest 3 of customer 42   : day 358 (700), day 357 (700), day 353 (1900) | SEARCH orders_by_customer USING PRIMARY KEY (customer_id=?)
3. every order >= 5000       : 1000 rows | SCAN orders_by_customer
4. product 7 in December     : 11 rows | SEARCH orders_by_product USING PRIMARY KEY (product_id=? AND day>? AND day<?)
rows: orders_by_customer=50,000 orders_by_product=50,000`,
  note: `Cassandra-র জায়গায় SQLite-এর WITHOUT ROWID table: এটাও row-গুলো primary key-র ক্রমে রাখে, তাই একই customer-এর order পাশাপাশি আর দিন ধরে সাজানো। আসল Cassandra-য় customer_id ঠিক করে row কোন machine-এ যাবে, এখানে সব এক file-এ।`,
};

export const timeseriesCode = `// Time-series basics: append points, roll them up per hour, drop old raw points, and see why timestamps compress.
import { DatabaseSync } from 'node:sqlite';

let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE cpu (server TEXT, ts INTEGER, value REAL, PRIMARY KEY (server, ts)) WITHOUT ROWID;
  CREATE TABLE cpu_1h (server TEXT, hour INTEGER, avg REAL, min REAL, max REAL, n INTEGER, PRIMARY KEY (server, hour)) WITHOUT ROWID;
\`);

// One day of CPU readings, every 10 seconds, for 3 servers. Points only ever arrive at the end.
const START = 1_767_225_600; // 2026-01-01 00:00:00 UTC
const insert = db.prepare('INSERT INTO cpu VALUES (?, ?, ?)');
db.exec('BEGIN');
for (const server of ['web-1', 'web-2', 'web-3']) {
  let cpu = 40;
  for (let ts = START; ts < START + 86_400; ts += 10) {
    cpu = Math.min(100, Math.max(0, cpu + ((rand() % 7) - 3))); // random walk between 0 and 100
    insert.run(server, ts, cpu);
  }
}
db.exec('COMMIT');
const n = (sql: string) => (db.prepare(sql).get() as { n: number }).n;
console.log(\`raw points: \${n('SELECT COUNT(*) AS n FROM cpu').toLocaleString('en-US')}\`);

// Roll-up (downsampling): one row per server per hour keeps avg, min, max and count.
db.exec(\`
  INSERT INTO cpu_1h
  SELECT server, (ts - \${START}) / 3600, ROUND(AVG(value), 1), MIN(value), MAX(value), COUNT(*)
  FROM cpu GROUP BY server, (ts - \${START}) / 3600
\`);
console.log(\`hourly rows: \${n('SELECT COUNT(*) AS n FROM cpu_1h')}\`);
for (const r of db.prepare("SELECT * FROM cpu_1h WHERE server = 'web-1' AND hour < 3").all() as { hour: number; avg: number; min: number; max: number; n: number }[]) {
  console.log(\`  web-1 hour \${r.hour}: avg \${r.avg} min \${r.min} max \${r.max} from \${r.n} points\`);
}

// Retention: keep only the last 6 hours of raw points. The hourly roll-up keeps the whole day.
const now = START + 86_400;
db.prepare('DELETE FROM cpu WHERE ts < ?').run(now - 6 * 3_600);
console.log(\`after retention: raw \${n('SELECT COUNT(*) AS n FROM cpu').toLocaleString('en-US')}, hourly \${n('SELECT COUNT(*) AS n FROM cpu_1h')}\`);

// Why timestamps compress so well: the gap between readings is almost always the same.
const ts = (db.prepare("SELECT ts FROM cpu WHERE server = 'web-1' ORDER BY ts").all() as { ts: number }[]).map((r) => r.ts);
const deltas = ts.slice(1).map((t, i) => t - ts[i]!);
const dod = deltas.slice(1).map((d, i) => d - deltas[i]!);
const zeros = dod.filter((d) => d === 0).length;
const rawBytes = ts.length * 8;
const packedBytes = 8 + 2 + Math.ceil(dod.length / 8); // first ts, first delta, then 1 bit per zero delta-of-delta
console.log(\`web-1 timestamps: \${ts.length.toLocaleString('en-US')} | deltas all \${deltas[0]} s: \${deltas.every((d) => d === 10)} | delta-of-delta zero: \${zeros}/\${dod.length}\`);
console.log(\`timestamp bytes: plain \${rawBytes.toLocaleString('en-US')} vs delta-of-delta \${packedBytes.toLocaleString('en-US')}\`);`;

export const timeseriesInput = `$ npx tsx timeseries.ts`;

export const timeseriesOutput = `raw points: 25,920
hourly rows: 72
  web-1 hour 0: avg 36.9 min 23 max 52 from 360 points
  web-1 hour 1: avg 27.9 min 0 max 64 from 360 points
  web-1 hour 2: avg 35.6 min 19 max 56 from 360 points
after retention: raw 6,480, hourly 72
web-1 timestamps: 2,160 | deltas all 10 s: true | delta-of-delta zero: 2158/2158
timestamp bytes: plain 17,280 vs delta-of-delta 280`;

export const timeseriesPython = {
  code: `# Time-series basics: append points, roll them up per hour, drop old raw points, and see why timestamps compress.
import math
import sqlite3

seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


db = sqlite3.connect(":memory:")
db.executescript("""
  CREATE TABLE cpu (server TEXT, ts INTEGER, value REAL, PRIMARY KEY (server, ts)) WITHOUT ROWID;
  CREATE TABLE cpu_1h (server TEXT, hour INTEGER, avg REAL, min REAL, max REAL, n INTEGER, PRIMARY KEY (server, hour)) WITHOUT ROWID;
""")

# One day of CPU readings, every 10 seconds, for 3 servers. Points only ever arrive at the end.
START = 1_767_225_600  # 2026-01-01 00:00:00 UTC
for server in ["web-1", "web-2", "web-3"]:
    cpu = 40
    for ts in range(START, START + 86_400, 10):
        cpu = min(100, max(0, cpu + (rand() % 7 - 3)))  # random walk between 0 and 100
        db.execute("INSERT INTO cpu VALUES (?, ?, ?)", (server, ts, cpu))
db.commit()


def n(sql):
    return db.execute(sql).fetchone()[0]


def num(v):
    # Print 41.0 as 41, like JavaScript does.
    return str(int(v)) if float(v).is_integer() else str(v)


print(f"raw points: {n('SELECT COUNT(*) FROM cpu'):,}")

# Roll-up (downsampling): one row per server per hour keeps avg, min, max and count.
db.execute(f"""
  INSERT INTO cpu_1h
  SELECT server, (ts - {START}) / 3600, ROUND(AVG(value), 1), MIN(value), MAX(value), COUNT(*)
  FROM cpu GROUP BY server, (ts - {START}) / 3600
""")
print(f"hourly rows: {n('SELECT COUNT(*) FROM cpu_1h')}")
for _, hour, avg, mn, mx, cnt in db.execute("SELECT * FROM cpu_1h WHERE server = 'web-1' AND hour < 3"):
    print(f"  web-1 hour {hour}: avg {num(avg)} min {num(mn)} max {num(mx)} from {cnt} points")

# Retention: keep only the last 6 hours of raw points. The hourly roll-up keeps the whole day.
now = START + 86_400
db.execute("DELETE FROM cpu WHERE ts < ?", (now - 6 * 3_600,))
print(f"after retention: raw {n('SELECT COUNT(*) FROM cpu'):,}, hourly {n('SELECT COUNT(*) FROM cpu_1h')}")

# Why timestamps compress so well: the gap between readings is almost always the same.
ts = [r[0] for r in db.execute("SELECT ts FROM cpu WHERE server = 'web-1' ORDER BY ts")]
deltas = [t - ts[i] for i, t in enumerate(ts[1:])]
dod = [d - deltas[i] for i, d in enumerate(deltas[1:])]
zeros = sum(1 for d in dod if d == 0)
raw_bytes = len(ts) * 8
packed_bytes = 8 + 2 + math.ceil(len(dod) / 8)  # first ts, first delta, then 1 bit per zero delta-of-delta
all_ten = "true" if all(d == 10 for d in deltas) else "false"
print(f"web-1 timestamps: {len(ts):,} | deltas all {deltas[0]} s: {all_ten} | delta-of-delta zero: {zeros}/{len(dod)}")
print(f"timestamp bytes: plain {raw_bytes:,} vs delta-of-delta {packed_bytes:,}")`,
  input: `$ python timeseries.py`,
  output: `raw points: 25,920
hourly rows: 72
  web-1 hour 0: avg 36.9 min 23 max 52 from 360 points
  web-1 hour 1: avg 27.9 min 0 max 64 from 360 points
  web-1 hour 2: avg 35.6 min 19 max 56 from 360 points
after retention: raw 6,480, hourly 72
web-1 timestamps: 2,160 | deltas all 10 s: true | delta-of-delta zero: 2158/2158
timestamp bytes: plain 17,280 vs delta-of-delta 280`,
  note: `TimescaleDB বা InfluxDB এই কাজগুলো (roll-up, retention, compression) নিজে করে; এখানে সাধারণ SQL দিয়ে হাতে করা হয়েছে, যাতে ভেতরে কী হয় দেখা যায়। Compression-এর হিসাব একটা আনুমানিক মডেল।`,
};
