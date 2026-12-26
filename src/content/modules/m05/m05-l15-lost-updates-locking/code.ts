/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const couponCode = `import { DatabaseSync } from 'node:sqlite';
import { rmSync } from 'node:fs';

// Coupon EID100 may be used 100 times; it has been used 99 times. Two checkouts apply it at once.
const file = 'coupon-node.db';
const clean = () => { for (const f of [file, \`\${file}-wal\`, \`\${file}-shm\`]) rmSync(f, { force: true }); };

function setup() {
  clean();
  const a = new DatabaseSync(file, { timeout: 0 });
  const b = new DatabaseSync(file, { timeout: 0 });
  a.exec(\`PRAGMA journal_mode = WAL;
          CREATE TABLE coupons (code TEXT PRIMARY KEY, max_uses INTEGER, used INTEGER);
          CREATE TABLE redemptions (code TEXT, order_id INTEGER);
          INSERT INTO coupons VALUES ('EID100', 100, 99);\`);
  return { a, b };
}
const used = (db: DatabaseSync) => (db.prepare("SELECT used FROM coupons WHERE code = 'EID100'").get() as { used: number }).used;
const redemptions = (db: DatabaseSync) => (db.prepare('SELECT COUNT(*) AS n FROM redemptions').get() as { n: number }).n;
const err = (e: unknown) => ((e as Error).message.includes('locked') ? 'database is locked' : (e as Error).message);
const redeem = (db: DatabaseSync, seen: number, orderId: number) => {
  db.prepare("UPDATE coupons SET used = ? WHERE code = 'EID100'").run(seen + 1);
  db.prepare("INSERT INTO redemptions VALUES ('EID100', ?)").run(orderId);
};

// 1) No transaction: read, check in the app, write
{
  const { a, b } = setup();
  const seenA = used(a); const seenB = used(b);
  if (seenA < 100) redeem(a, seenA, 1);
  if (seenB < 100) redeem(b, seenB, 2);
  console.log(\`1) No transaction:   used = \${used(a)}, redemptions = \${redemptions(a)}  <- coupon used 101 times, counter says 100\`);
  a.close(); b.close();
}

// 2) Transactions that read first: the database notices the stale read when the second one tries to write
{
  const { a, b } = setup();
  a.exec('BEGIN'); b.exec('BEGIN');
  const seenA = used(a); const seenB = used(b);
  if (seenA < 100) redeem(a, seenA, 1);
  a.exec('COMMIT');
  let msg = '';
  try { if (seenB < 100) redeem(b, seenB, 2); b.exec('COMMIT'); msg = 'committed'; } catch (e) { b.exec('ROLLBACK'); msg = \`aborted (\${err(e)})\`; }
  b.exec('BEGIN'); const retry = used(b); b.exec('COMMIT');
  console.log(\`2) Detect and retry: B \${msg}; retry reads used = \${retry} -> "coupon finished"; redemptions = \${redemptions(a)}\`);
  a.close(); b.close();
}

// 3) Lock first (pessimistic): B cannot even start its write transaction until A is done
{
  const { a, b } = setup();
  a.exec('BEGIN IMMEDIATE'); // take the write lock before reading
  const seenA = used(a);
  let msg = '';
  try { b.exec('BEGIN IMMEDIATE'); msg = 'got the lock'; } catch (e) { msg = \`must wait (\${err(e)})\`; }
  if (seenA < 100) redeem(a, seenA, 1);
  a.exec('COMMIT');
  b.exec('BEGIN IMMEDIATE');
  const seenB = used(b);
  b.exec('COMMIT');
  console.log(\`3) Lock first:       B \${msg}; after A commits B reads used = \${seenB} -> "coupon finished"; redemptions = \${redemptions(a)}\`);
  a.close(); b.close();
}
clean();`;

export const couponInput = `$ npx tsx coupon.ts`;

export const couponOutput = `1) No transaction:   used = 100, redemptions = 2  <- coupon used 101 times, counter says 100
2) Detect and retry: B aborted (database is locked); retry reads used = 100 -> "coupon finished"; redemptions = 1
3) Lock first:       B must wait (database is locked); after A commits B reads used = 100 -> "coupon finished"; redemptions = 1`;

export const couponPython = {
  code: `import os
import sqlite3

# Coupon EID100 may be used 100 times; it has been used 99 times. Two checkouts apply it at once.
file = 'coupon-py.db'


def clean():
    for f in [file, f'{file}-wal', f'{file}-shm']:
        if os.path.exists(f):
            os.remove(f)


def setup():
    clean()
    a = sqlite3.connect(file, timeout=0, isolation_level=None)
    b = sqlite3.connect(file, timeout=0, isolation_level=None)
    a.executescript("""PRAGMA journal_mode = WAL;
        CREATE TABLE coupons (code TEXT PRIMARY KEY, max_uses INTEGER, used INTEGER);
        CREATE TABLE redemptions (code TEXT, order_id INTEGER);
        INSERT INTO coupons VALUES ('EID100', 100, 99);""")
    return a, b


def used(db):
    return db.execute("SELECT used FROM coupons WHERE code = 'EID100'").fetchone()[0]


def redemptions(db):
    return db.execute('SELECT COUNT(*) FROM redemptions').fetchone()[0]


def err(e):
    return 'database is locked' if 'locked' in str(e) else str(e)


def redeem(db, seen, order_id):
    db.execute("UPDATE coupons SET used = ? WHERE code = 'EID100'", (seen + 1,))
    db.execute("INSERT INTO redemptions VALUES ('EID100', ?)", (order_id,))


# 1) No transaction: read, check in the app, write
a, b = setup()
seen_a, seen_b = used(a), used(b)
if seen_a < 100:
    redeem(a, seen_a, 1)
if seen_b < 100:
    redeem(b, seen_b, 2)
print(f'1) No transaction:   used = {used(a)}, redemptions = {redemptions(a)}  <- coupon used 101 times, counter says 100')
a.close(); b.close()

# 2) Transactions that read first: the database notices the stale read when the second one tries to write
a, b = setup()
a.execute('BEGIN'); b.execute('BEGIN')
seen_a, seen_b = used(a), used(b)
if seen_a < 100:
    redeem(a, seen_a, 1)
a.execute('COMMIT')
try:
    if seen_b < 100:
        redeem(b, seen_b, 2)
    b.execute('COMMIT')
    msg = 'committed'
except sqlite3.OperationalError as e:
    b.execute('ROLLBACK')
    msg = f'aborted ({err(e)})'
b.execute('BEGIN'); retry = used(b); b.execute('COMMIT')
print(f'2) Detect and retry: B {msg}; retry reads used = {retry} -> "coupon finished"; redemptions = {redemptions(a)}')
a.close(); b.close()

# 3) Lock first (pessimistic): B cannot even start its write transaction until A is done
a, b = setup()
a.execute('BEGIN IMMEDIATE')  # take the write lock before reading
seen_a = used(a)
try:
    b.execute('BEGIN IMMEDIATE')
    msg = 'got the lock'
except sqlite3.OperationalError as e:
    msg = f'must wait ({err(e)})'
if seen_a < 100:
    redeem(a, seen_a, 1)
a.execute('COMMIT')
b.execute('BEGIN IMMEDIATE')
seen_b = used(b)
b.execute('COMMIT')
print(f'3) Lock first:       B {msg}; after A commits B reads used = {seen_b} -> "coupon finished"; redemptions = {redemptions(a)}')
a.close(); b.close()
clean()`,
  input: `$ python coupon.py`,
  output: `1) No transaction:   used = 100, redemptions = 2  <- coupon used 101 times, counter says 100
2) Detect and retry: B aborted (database is locked); retry reads used = 100 -> "coupon finished"; redemptions = 1
3) Lock first:       B must wait (database is locked); after A commits B reads used = 100 -> "coupon finished"; redemptions = 1`,
  note: `SQLite-এ lock পুরো database-এর, তাই ধাপ 3-এর BEGIN IMMEDIATE পুরো database lock করে; PostgreSQL-এ SELECT … FOR UPDATE শুধু ওই coupon row lock করে। ধাপ 2-এ SQLite WAL mode পুরোনো snapshot থেকে লিখতে দেয় না; PostgreSQL-এর repeatable read একই কাজে 40001 দেয়। timeout 0 দেওয়া যাতে অপেক্ষা না করে সাথে সাথে ফল দেখা যায়।`,
};

export const optimisticCode = `import { DatabaseSync } from 'node:sqlite';

// Two admins open the same product form. A changes the price, B changes the description.
function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec(\`CREATE TABLE products (id INTEGER PRIMARY KEY, price INTEGER, description TEXT, version INTEGER NOT NULL DEFAULT 1);
           INSERT INTO products (id, price, description) VALUES (7, 1000, 'old text');\`);
  return db;
}
type Row = { price: number; description: string; version: number };
const load = (db: DatabaseSync) => ({ ...(db.prepare('SELECT price, description, version FROM products WHERE id = 7').get() as Row) });
const show = (r: Row) => \`price \${r.price}, description "\${r.description}", version \${r.version}\`;

// 1) ORM-style save: write every field of the form back
{
  const db = setup();
  const a = load(db); const b = load(db);
  a.price = 900; b.description = 'new text';
  const save = (f: Row) => db.prepare('UPDATE products SET price = ?, description = ?, version = version + 1 WHERE id = 7').run(f.price, f.description);
  save(a); save(b);
  console.log(\`Whole-row save:  \${show(load(db))}  <- A's price change is gone, nobody was told\`);
}

// 2) Optimistic locking: write only if the version is still the one we loaded
{
  const db = setup();
  const a = load(db); const b = load(db);
  a.price = 900; b.description = 'new text';
  const save = (f: Row) =>
    db.prepare('UPDATE products SET price = ?, description = ?, version = version + 1 WHERE id = 7 AND version = ?').run(f.price, f.description, f.version).changes;
  console.log(\`A saves with version \${a.version}: \${save(a)} row changed\`);
  const changed = save(b);
  console.log(\`B saves with version \${b.version}: \${changed} row changed -> 409 Conflict, "someone else edited this product"\`);
  if (changed === 0) {
    const fresh = load(db); // B reloads, sees A's price, applies its own change again
    fresh.description = b.description;
    console.log(\`B retries with version \${fresh.version}: \${save(fresh)} row changed\`);
  }
  console.log(\`Version check:   \${show(load(db))}  <- both changes kept\`);
}`;

export const optimisticInput = `$ npx tsx optimistic.ts`;

export const optimisticOutput = `Whole-row save:  price 1000, description "new text", version 3  <- A's price change is gone, nobody was told
A saves with version 1: 1 row changed
B saves with version 1: 0 row changed -> 409 Conflict, "someone else edited this product"
B retries with version 2: 1 row changed
Version check:   price 900, description "new text", version 3  <- both changes kept`;

export const optimisticPython = {
  code: `import sqlite3


# Two admins open the same product form. A changes the price, B changes the description.
def setup():
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.executescript("""CREATE TABLE products (id INTEGER PRIMARY KEY, price INTEGER, description TEXT, version INTEGER NOT NULL DEFAULT 1);
        INSERT INTO products (id, price, description) VALUES (7, 1000, 'old text');""")
    return db


def load(db):
    price, description, version = db.execute('SELECT price, description, version FROM products WHERE id = 7').fetchone()
    return {'price': price, 'description': description, 'version': version}


def show(r):
    return f"price {r['price']}, description \\"{r['description']}\\", version {r['version']}"


# 1) ORM-style save: write every field of the form back
db = setup()
a, b = load(db), load(db)
a['price'] = 900
b['description'] = 'new text'


def save_all(f):
    db.execute('UPDATE products SET price = ?, description = ?, version = version + 1 WHERE id = 7', (f['price'], f['description']))


save_all(a)
save_all(b)
print(f"Whole-row save:  {show(load(db))}  <- A's price change is gone, nobody was told")

# 2) Optimistic locking: write only if the version is still the one we loaded
db = setup()
a, b = load(db), load(db)
a['price'] = 900
b['description'] = 'new text'


def save(f):
    cur = db.execute('UPDATE products SET price = ?, description = ?, version = version + 1 WHERE id = 7 AND version = ?',
                     (f['price'], f['description'], f['version']))
    return cur.rowcount


print(f"A saves with version {a['version']}: {save(a)} row changed")
changed = save(b)
print(f"B saves with version {b['version']}: {changed} row changed -> 409 Conflict, \\"someone else edited this product\\"")
if changed == 0:
    fresh = load(db)  # B reloads, sees A's price, applies its own change again
    fresh['description'] = b['description']
    print(f"B retries with version {fresh['version']}: {save(fresh)} row changed")
print(f'Version check:   {show(load(db))}  <- both changes kept')`,
  input: `$ python optimistic.py`,
  output: `Whole-row save:  price 1000, description "new text", version 3  <- A's price change is gone, nobody was told
A saves with version 1: 1 row changed
B saves with version 1: 0 row changed -> 409 Conflict, "someone else edited this product"
B retries with version 2: 1 row changed
Version check:   price 900, description "new text", version 3  <- both changes kept`,
  note: `এখানে দুই admin-এর ধাপ একটা connection থেকে পরপর চালানো, কারণ সমস্যাটা database-এর ভেতরের concurrency না: দুজনের form খোলা থাকে মিনিটের পর মিনিট, আর save আসে আলাদা request-এ। এত লম্বা সময় database lock ধরে রাখা যায় না, তাই version check।`,
};

export const contentionCode = `// N buyers update the same row at the same moment. Each attempt: 20 ms of app logic + 1 ms write.
// Pessimistic (SELECT ... FOR UPDATE): one at a time, nobody retries.
// Optimistic (version check or automatic detection): all run, one wins per round, the rest retry.
const LOGIC = 20, WRITE = 1, ATTEMPT = LOGIC + WRITE;

function optimistic(n: number) {
  let remaining = n, attempts = 0, retries = 0, rounds = 0;
  while (remaining > 0) { rounds++; attempts += remaining; remaining--; retries += remaining; }
  return { attempts, retries, worst: rounds * ATTEMPT };
}
const pessimistic = (n: number) => ({ attempts: n, retries: 0, worst: n * ATTEMPT });
const atomic = (n: number) => ({ attempts: n, retries: 0, worst: LOGIC + n * WRITE });

console.log('buyers | atomic worst | FOR UPDATE worst | optimistic attempts (retries) worst');
for (const n of [2, 10, 50, 200]) {
  const a = atomic(n), p = pessimistic(n), o = optimistic(n);
  console.log(\`\${String(n).padStart(6)} | \${String(a.worst).padStart(9)} ms | \${String(p.worst).padStart(13)} ms | \${String(o.attempts).padStart(9)} (\${o.retries}) \${o.worst} ms\`);
}`;

export const contentionInput = `$ npx tsx contention.ts`;

export const contentionOutput = `buyers | atomic worst | FOR UPDATE worst | optimistic attempts (retries) worst
     2 |        22 ms |            42 ms |         3 (1) 42 ms
    10 |        30 ms |           210 ms |        55 (45) 210 ms
    50 |        70 ms |          1050 ms |      1275 (1225) 1050 ms
   200 |       220 ms |          4200 ms |     20100 (19900) 4200 ms`;

export const contentionPython = {
  code: `# N buyers update the same row at the same moment. Each attempt: 20 ms of app logic + 1 ms write.
# Pessimistic (SELECT ... FOR UPDATE): one at a time, nobody retries.
# Optimistic (version check or automatic detection): all run, one wins per round, the rest retry.
LOGIC, WRITE = 20, 1
ATTEMPT = LOGIC + WRITE


def optimistic(n):
    remaining, attempts, retries, rounds = n, 0, 0, 0
    while remaining > 0:
        rounds += 1
        attempts += remaining
        remaining -= 1
        retries += remaining
    return {'attempts': attempts, 'retries': retries, 'worst': rounds * ATTEMPT}


def pessimistic(n):
    return {'attempts': n, 'retries': 0, 'worst': n * ATTEMPT}


def atomic(n):
    return {'attempts': n, 'retries': 0, 'worst': LOGIC + n * WRITE}


print('buyers | atomic worst | FOR UPDATE worst | optimistic attempts (retries) worst')
for n in [2, 10, 50, 200]:
    a, p, o = atomic(n), pessimistic(n), optimistic(n)
    print(f"{n:>6} | {a['worst']:>9} ms | {p['worst']:>13} ms | {o['attempts']:>9} ({o['retries']}) {o['worst']} ms")`,
  input: `$ python contention.py`,
  output: `buyers | atomic worst | FOR UPDATE worst | optimistic attempts (retries) worst
     2 |        22 ms |            42 ms |         3 (1) 42 ms
    10 |        30 ms |           210 ms |        55 (45) 210 ms
    50 |        70 ms |          1050 ms |      1275 (1225) 1050 ms
   200 |       220 ms |          4200 ms |     20100 (19900) 4200 ms`,
  note: `সবাই একসাথে শুরু করে, এটা সবচেয়ে খারাপ অবস্থা। Atomic-এ app-এর 20 ms logic আগেই চলে আর শুধু 1 ms-এর লেখা লাইনে দাঁড়ায়। সংখ্যাগুলো একটা model-এর, benchmark না।`,
};
