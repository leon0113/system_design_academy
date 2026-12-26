/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const explainCode = `import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT);
         CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, created_at INTEGER, total INTEGER);\`);

// 10,000 users, 1,00,000 orders
let seed = 42;
const next = () => (seed = (seed * 48271) % 2147483647);
db.exec('BEGIN');
const iu = db.prepare('INSERT INTO users (id, email) VALUES (?, ?)');
for (let i = 1; i <= 10_000; i++) iu.run(i, \`User\${i}@Example.com\`);
const io = db.prepare('INSERT INTO orders (user_id, created_at, total) VALUES (?, ?, ?)');
for (let i = 0; i < 100_000; i++) io.run(1 + (next() % 10_000), next() % 365, 100 + (next() % 5000));
db.exec('COMMIT');

// su() and so() count rows visited in users and orders
let users = 0, orders = 0;
db.function('su', (_x: unknown) => { users++; return 1; });
db.function('so', (_x: unknown) => { orders++; return 1; });

const sql = \`SELECT o.id, o.total, u.email FROM users u JOIN orders o ON o.user_id = u.id
             WHERE su(u.id) AND LOWER(u.email) = 'user4242@example.com' AND so(o.id)
             ORDER BY o.created_at DESC LIMIT 20\`;

function step(label: string) {
  const plan = (db.prepare('EXPLAIN QUERY PLAN ' + sql).all() as { detail: string }[]).map((r) => r.detail);
  users = 0; orders = 0;
  const rows = db.prepare(sql).all();
  console.log(\`\${label}\`);
  for (const p of plan) console.log(\`  \${p}\`);
  console.log(\`  -> \${rows.length} rows, visited users \${users.toLocaleString('en-US')}, orders \${orders.toLocaleString('en-US')}\`);
}

step('1) No indexes:');
db.exec('CREATE INDEX orders_user_created ON orders (user_id, created_at)');
step('2) + index on orders (user_id, created_at):');
db.exec('CREATE INDEX users_email ON users (email)');
step('3) + index on users (email), but the query uses LOWER(email):');
db.exec('CREATE INDEX users_email_lower ON users (LOWER(email))');
step('4) + expression index on LOWER(email):');`;

export const explainInput = `$ npx tsx explain.ts`;

export const explainOutput = `1) No indexes:
  SCAN o
  SEARCH u USING INTEGER PRIMARY KEY (rowid=?)
  USE TEMP B-TREE FOR ORDER BY
  -> 5 rows, visited users 100,000, orders 100,000
2) + index on orders (user_id, created_at):
  SCAN o USING INDEX orders_user_created
  SEARCH u USING INTEGER PRIMARY KEY (rowid=?)
  USE TEMP B-TREE FOR ORDER BY
  -> 5 rows, visited users 100,000, orders 100,000
3) + index on users (email), but the query uses LOWER(email):
  SCAN o USING INDEX orders_user_created
  SEARCH u USING INTEGER PRIMARY KEY (rowid=?)
  USE TEMP B-TREE FOR ORDER BY
  -> 5 rows, visited users 100,000, orders 100,000
4) + expression index on LOWER(email):
  SEARCH u USING INDEX users_email_lower (<expr>=?)
  SEARCH o USING INDEX orders_user_created (user_id=?)
  USE TEMP B-TREE FOR ORDER BY
  -> 5 rows, visited users 1, orders 5`;

export const explainPython = {
  code: `import sqlite3

db = sqlite3.connect(':memory:')
db.executescript('''CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT);
                    CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, created_at INTEGER, total INTEGER);''')

# 10,000 users, 1,00,000 orders
seed = 42
def nxt():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed

db.executemany('INSERT INTO users (id, email) VALUES (?, ?)', [(i, f'User{i}@Example.com') for i in range(1, 10_001)])
rows = []
for i in range(100_000):
    u = 1 + (nxt() % 10_000)
    d = nxt() % 365
    rows.append((u, d, 100 + (nxt() % 5000)))
db.executemany('INSERT INTO orders (user_id, created_at, total) VALUES (?, ?, ?)', rows)
db.commit()

# su() and so() count rows visited in users and orders
counts = {'users': 0, 'orders': 0}
def su(_x):
    counts['users'] += 1
    return 1
def so(_x):
    counts['orders'] += 1
    return 1
db.create_function('su', 1, su)
db.create_function('so', 1, so)

sql = '''SELECT o.id, o.total, u.email FROM users u JOIN orders o ON o.user_id = u.id
             WHERE su(u.id) AND LOWER(u.email) = 'user4242@example.com' AND so(o.id)
             ORDER BY o.created_at DESC LIMIT 20'''

def step(label):
    plan = [r[3] for r in db.execute('EXPLAIN QUERY PLAN ' + sql)]
    counts['users'] = counts['orders'] = 0
    result = db.execute(sql).fetchall()
    print(label)
    for p in plan:
        print(f'  {p}')
    print(f"  -> {len(result)} rows, visited users {counts['users']:,}, orders {counts['orders']:,}")

step('1) No indexes:')
db.execute('CREATE INDEX orders_user_created ON orders (user_id, created_at)')
step('2) + index on orders (user_id, created_at):')
db.execute('CREATE INDEX users_email ON users (email)')
step('3) + index on users (email), but the query uses LOWER(email):')
db.execute('CREATE INDEX users_email_lower ON users (LOWER(email))')
step('4) + expression index on LOWER(email):')`,
  input: `$ python explain.py`,
  output: `1) No indexes:
  SCAN o
  SEARCH u USING INTEGER PRIMARY KEY (rowid=?)
  USE TEMP B-TREE FOR ORDER BY
  -> 5 rows, visited users 100,000, orders 100,000
2) + index on orders (user_id, created_at):
  SCAN o USING INDEX orders_user_created
  SEARCH u USING INTEGER PRIMARY KEY (rowid=?)
  USE TEMP B-TREE FOR ORDER BY
  -> 5 rows, visited users 100,000, orders 100,000
3) + index on users (email), but the query uses LOWER(email):
  SCAN o USING INDEX orders_user_created
  SEARCH u USING INTEGER PRIMARY KEY (rowid=?)
  USE TEMP B-TREE FOR ORDER BY
  -> 5 rows, visited users 100,000, orders 100,000
4) + expression index on LOWER(email):
  SEARCH u USING INDEX users_email_lower (<expr>=?)
  SEARCH o USING INDEX orders_user_created (user_id=?)
  USE TEMP B-TREE FOR ORDER BY
  -> 5 rows, visited users 1, orders 5`,
  note: `su() আর so() প্রতিবার ডাকা হলে গোনে, তাই কোন table-এর কয়টা row ছোঁয়া হলো দেখা যায়। SQLite-এর planner PostgreSQL-এর চেয়ে অনেক সরল আর table-এর statistics কম ব্যবহার করে; ধাপ 4-এ মাত্র 5টা row-এর জন্যও আলাদা sort রেখেছে, PostgreSQL এমন জায়গায় প্রায়ই index-এর ক্রম ব্যবহার করে।`,
};

export const nplusoneCode = `import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT);
         CREATE TABLE orders (id INTEGER PRIMARY KEY, product_id INTEGER, qty INTEGER);\`);
const ip = db.prepare('INSERT INTO products (id, name) VALUES (?, ?)');
for (let i = 1; i <= 1000; i++) ip.run(i, \`Product \${i}\`);
let seed = 42;
const next = () => (seed = (seed * 48271) % 2147483647);
const io = db.prepare('INSERT INTO orders (product_id, qty) VALUES (?, ?)');
for (let i = 0; i < 50; i++) io.run(1 + (next() % 1000), 1 + (next() % 5));

// Every call to query() is one round trip to the database server.
const ROUND_TRIP_MS = 1;
let calls = 0;
function query(sql: string, ...params: (number | string)[]) {
  calls++;
  return db.prepare(sql).all(...params) as Record<string, unknown>[];
}

function report(label: string, lines: string[]) {
  console.log(\`\${label}: \${calls} queries, network wait ≈ \${calls * ROUND_TRIP_MS} ms, first line: \${lines[0]}, lines \${lines.length}\`);
  calls = 0;
  return lines.join('|');
}

// 1) N+1: one query for orders, then one per order for its product
const orders = query('SELECT id, product_id, qty FROM orders ORDER BY id');
const a = orders.map((o) => {
  const p = query('SELECT name FROM products WHERE id = ?', o.product_id as number)[0]!;
  return \`\${o.id}:\${p.name}x\${o.qty}\`;
});
const r1 = report('N+1', a);

// 2) Batch: one query for orders, one IN (...) query for all their products
const orders2 = query('SELECT id, product_id, qty FROM orders ORDER BY id');
const ids = [...new Set(orders2.map((o) => o.product_id as number))];
const names = new Map(query(\`SELECT id, name FROM products WHERE id IN (\${ids.map(() => '?').join(',')})\`, ...ids).map((p) => [p.id, p.name]));
const r2 = report('IN batch', orders2.map((o) => \`\${o.id}:\${names.get(o.product_id)}x\${o.qty}\`));

// 3) JOIN: one query
const joined = query('SELECT o.id, p.name, o.qty FROM orders o JOIN products p ON p.id = o.product_id ORDER BY o.id');
const r3 = report('JOIN', joined.map((o) => \`\${o.id}:\${o.name}x\${o.qty}\`));

console.log(\`Same result in all three: \${r1 === r2 && r2 === r3}\`);`;

export const nplusoneInput = `$ npx tsx nplusone.ts`;

export const nplusoneOutput = `N+1: 51 queries, network wait ≈ 51 ms, first line: 1:Product 383x3, lines 50
IN batch: 2 queries, network wait ≈ 2 ms, first line: 1:Product 383x3, lines 50
JOIN: 1 queries, network wait ≈ 1 ms, first line: 1:Product 383x3, lines 50
Same result in all three: true`;

export const nplusonePython = {
  code: `import sqlite3

db = sqlite3.connect(':memory:')
db.executescript('''CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT);
                    CREATE TABLE orders (id INTEGER PRIMARY KEY, product_id INTEGER, qty INTEGER);''')
db.executemany('INSERT INTO products (id, name) VALUES (?, ?)', [(i, f'Product {i}') for i in range(1, 1001)])
seed = 42
def nxt():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed

for i in range(50):
    pid = 1 + (nxt() % 1000)
    db.execute('INSERT INTO orders (product_id, qty) VALUES (?, ?)', (pid, 1 + (nxt() % 5)))

# Every call to query() is one round trip to the database server.
ROUND_TRIP_MS = 1
calls = 0
def query(sql, *params):
    global calls
    calls += 1
    return db.execute(sql, params).fetchall()

def report(label, lines):
    global calls
    print(f'{label}: {calls} queries, network wait ≈ {calls * ROUND_TRIP_MS} ms, first line: {lines[0]}, lines {len(lines)}')
    calls = 0
    return '|'.join(lines)

# 1) N+1: one query for orders, then one per order for its product
orders = query('SELECT id, product_id, qty FROM orders ORDER BY id')
a = []
for oid, pid, qty in orders:
    name = query('SELECT name FROM products WHERE id = ?', pid)[0][0]
    a.append(f'{oid}:{name}x{qty}')
r1 = report('N+1', a)

# 2) Batch: one query for orders, one IN (...) query for all their products
orders2 = query('SELECT id, product_id, qty FROM orders ORDER BY id')
ids = list(dict.fromkeys(pid for _, pid, _ in orders2))
names = dict(query(f"SELECT id, name FROM products WHERE id IN ({','.join('?' * len(ids))})", *ids))
r2 = report('IN batch', [f'{oid}:{names[pid]}x{qty}' for oid, pid, qty in orders2])

# 3) JOIN: one query
joined = query('SELECT o.id, p.name, o.qty FROM orders o JOIN products p ON p.id = o.product_id ORDER BY o.id')
r3 = report('JOIN', [f'{oid}:{name}x{qty}' for oid, name, qty in joined])

print(f'Same result in all three: {str(r1 == r2 == r3).lower()}')`,
  input: `$ python nplusone.py`,
  output: `N+1: 51 queries, network wait ≈ 51 ms, first line: 1:Product 383x3, lines 50
IN batch: 2 queries, network wait ≈ 2 ms, first line: 1:Product 383x3, lines 50
JOIN: 1 queries, network wait ≈ 1 ms, first line: 1:Product 383x3, lines 50
Same result in all three: true`,
  note: `এখানে database একই process-এ, তাই আসল network নেই; প্রতিটা query-কে 1 ms round trip ধরে হিসাব করা হয়েছে। আলাদা server-এ database থাকলে (বাস্তবে প্রায় সবসময়) এই অপেক্ষা সত্যিই হয়।`,
};

export const topqueriesCode = `// A day's query log: [sql, milliseconds]. Group by query shape, like pg_stat_statements.
let seed = 42;
const next = () => (seed = (seed * 48271) % 2147483647);

const log: [string, number][] = [];
for (let i = 0; i < 20_000; i++) {
  const r = next() % 100;
  if (r < 90) log.push([\`SELECT * FROM products WHERE id = \${next() % 5000}\`, 2 + (next() % 3)]); // fast, very frequent
  else if (r < 99) log.push([\`SELECT * FROM orders WHERE user_id = \${next() % 900} ORDER BY created_at DESC LIMIT 20\`, 15 + (next() % 20)]);
  else log.push([\`SELECT category, SUM(total) FROM orders WHERE created_at > '2026-12-\${10 + (next() % 15)}' GROUP BY category\`, 800 + (next() % 400)]); // slow, rare
}

// Replace literal values with $n so that the same shape groups together
function normalize(sql: string): string {
  let n = 0;
  return sql.replace(/'[^']*'|\\b\\d+\\b/g, () => \`$\${++n}\`);
}

const stats = new Map<string, { calls: number; total: number; max: number }>();
for (const [sql, ms] of log) {
  const key = normalize(sql);
  const s = stats.get(key) ?? { calls: 0, total: 0, max: 0 };
  s.calls++; s.total += ms; s.max = Math.max(s.max, ms);
  stats.set(key, s);
}

const all = [...stats.values()].reduce((a, s) => a + s.total, 0);
const rows = [...stats.entries()].sort((a, b) => b[1].total - a[1].total);
console.log(\`\${log.length.toLocaleString('en-US')} queries, \${stats.size} shapes, total \${(all / 1000).toFixed(1)} s\`);
for (const [shape, s] of rows) {
  console.log(\`\${(s.total / 1000).toFixed(1)} s total (\${((100 * s.total) / all).toFixed(0)}%) | calls \${s.calls.toLocaleString('en-US')} | mean \${(s.total / s.calls).toFixed(1)} ms | max \${s.max} ms\`);
  console.log(\`  \${shape.slice(0, 70)}\`);
}`;

export const topqueriesInput = `$ npx tsx topqueries.ts`;

export const topqueriesOutput = `20,000 queries, 3 shapes, total 300.5 s
202.0 s total (67%) | calls 204 | mean 990.2 ms | max 1199 ms
  SELECT category, SUM(total) FROM orders WHERE created_at > $1 GROUP BY
53.9 s total (18%) | calls 17,968 | mean 3.0 ms | max 4 ms
  SELECT * FROM products WHERE id = $1
44.6 s total (15%) | calls 1,828 | mean 24.4 ms | max 34 ms
  SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT`;

export const topqueriesPython = {
  code: `# A day's query log: (sql, milliseconds). Group by query shape, like pg_stat_statements.
import re

seed = 42
def nxt():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed

log = []
for i in range(20_000):
    r = nxt() % 100
    if r < 90:
        sql = f'SELECT * FROM products WHERE id = {nxt() % 5000}'
        log.append((sql, 2 + (nxt() % 3)))  # fast, very frequent
    elif r < 99:
        sql = f'SELECT * FROM orders WHERE user_id = {nxt() % 900} ORDER BY created_at DESC LIMIT 20'
        log.append((sql, 15 + (nxt() % 20)))
    else:
        sql = f"SELECT category, SUM(total) FROM orders WHERE created_at > '2026-12-{10 + (nxt() % 15)}' GROUP BY category"
        log.append((sql, 800 + (nxt() % 400)))  # slow, rare


def normalize(sql):
    """Replace literal values with $n so that the same shape groups together."""
    n = 0
    def repl(_m):
        nonlocal n
        n += 1
        return f'\${n}'
    return re.sub(r"'[^']*'|\\b\\d+\\b", repl, sql)


stats = {}
for sql, ms in log:
    key = normalize(sql)
    s = stats.setdefault(key, {'calls': 0, 'total': 0, 'max': 0})
    s['calls'] += 1
    s['total'] += ms
    s['max'] = max(s['max'], ms)

total_all = sum(s['total'] for s in stats.values())
print(f'{len(log):,} queries, {len(stats)} shapes, total {total_all / 1000:.1f} s')
for shape, s in sorted(stats.items(), key=lambda kv: -kv[1]['total']):
    share = 100 * s['total'] / total_all
    print(f"{s['total'] / 1000:.1f} s total ({share:.0f}%) | calls {s['calls']:,} | mean {s['total'] / s['calls']:.1f} ms | max {s['max']} ms")
    print(f'  {shape[:70]}')`,
  input: `$ python topqueries.py`,
  output: `20,000 queries, 3 shapes, total 300.5 s
202.0 s total (67%) | calls 204 | mean 990.2 ms | max 1199 ms
  SELECT category, SUM(total) FROM orders WHERE created_at > $1 GROUP BY
53.9 s total (18%) | calls 17,968 | mean 3.0 ms | max 4 ms
  SELECT * FROM products WHERE id = $1
44.6 s total (15%) | calls 1,828 | mean 24.4 ms | max 34 ms
  SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT`,
  note: `Log-টা বানানো, সময়গুলো seeded random। PostgreSQL-এ pg_stat_statements extension নিজেই query-কে এভাবে shape-এ ভাগ করে calls, total_exec_time, mean_exec_time রাখে; MySQL-এ performance_schema-র digest table একই কাজ করে।`,
};
