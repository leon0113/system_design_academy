/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const atomicityCode = `import { DatabaseSync } from 'node:sqlite';

function freshDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(\`CREATE TABLE products (id INTEGER PRIMARY KEY, stock INTEGER NOT NULL CHECK (stock >= 0));
           CREATE TABLE orders (id INTEGER PRIMARY KEY, product_id INTEGER, user_id INTEGER);
           CREATE TABLE payments (order_id INTEGER, amount INTEGER);
           CREATE TABLE users (id INTEGER PRIMARY KEY, order_count INTEGER);
           INSERT INTO products VALUES (7, 10);
           INSERT INTO users VALUES (42, 0);\`);
  return db;
}

// The four writes of one checkout. crashAfter = how many writes happen before the app dies.
function checkout(db: DatabaseSync, crashAfter: number) {
  const steps = [
    () => db.prepare('UPDATE products SET stock = stock - 1 WHERE id = 7').run(),
    () => db.prepare('INSERT INTO orders (id, product_id, user_id) VALUES (1, 7, 42)').run(),
    () => db.prepare('INSERT INTO payments VALUES (1, 990)').run(),
    () => db.prepare('UPDATE users SET order_count = order_count + 1 WHERE id = 42').run(),
  ];
  steps.forEach((step, i) => {
    if (i === crashAfter) throw new Error(\`crash after \${crashAfter} writes\`);
    step();
  });
}

function state(db: DatabaseSync) {
  const one = (sql: string) => Object.values(db.prepare(sql).get() as Record<string, number>)[0];
  return \`stock=\${one('SELECT stock FROM products')} orders=\${one('SELECT COUNT(*) FROM orders')} payments=\${one('SELECT COUNT(*) FROM payments')} order_count=\${one('SELECT order_count FROM users')}\`;
}

// 1) No transaction: every statement is committed on its own
{
  const db = freshDb();
  try { checkout(db, 2); } catch (e) { console.log(\`No transaction: \${(e as Error).message}\`); }
  console.log(\`  \${state(db)}\`);
}

// 2) Transaction: BEGIN ... COMMIT, ROLLBACK on any error
{
  const db = freshDb();
  db.exec('BEGIN');
  try { checkout(db, 2); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); console.log(\`Transaction: \${(e as Error).message}, rolled back\`); }
  console.log(\`  \${state(db)}\`);
  db.exec('BEGIN');
  try { checkout(db, 4); db.exec('COMMIT'); console.log('Retry in a new transaction: committed'); } catch { db.exec('ROLLBACK'); }
  console.log(\`  \${state(db)}\`);
}

// 3) A constraint violation aborts the whole transaction too
{
  const db = freshDb();
  db.exec('UPDATE products SET stock = 0 WHERE id = 7');
  db.exec('BEGIN');
  try {
    db.prepare('INSERT INTO orders (id, product_id, user_id) VALUES (1, 7, 42)').run();
    db.prepare('UPDATE products SET stock = stock - 1 WHERE id = 7').run(); // would make stock -1
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    console.log(\`Stock 0, buy again: \${(e as Error).message.split(':')[0]} -> rolled back\`);
  }
  console.log(\`  \${state(db)}\`);
}`;

export const atomicityInput = `$ npx tsx atomicity.ts`;

export const atomicityOutput = `No transaction: crash after 2 writes
  stock=9 orders=1 payments=0 order_count=0
Transaction: crash after 2 writes, rolled back
  stock=10 orders=0 payments=0 order_count=0
Retry in a new transaction: committed
  stock=9 orders=1 payments=1 order_count=1
Stock 0, buy again: CHECK constraint failed -> rolled back
  stock=0 orders=0 payments=0 order_count=0`;

export const atomicityPython = {
  code: `import sqlite3


def fresh_db():
    # isolation_level=None: no hidden transactions, we control BEGIN/COMMIT ourselves
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.executescript('''CREATE TABLE products (id INTEGER PRIMARY KEY, stock INTEGER NOT NULL CHECK (stock >= 0));
                        CREATE TABLE orders (id INTEGER PRIMARY KEY, product_id INTEGER, user_id INTEGER);
                        CREATE TABLE payments (order_id INTEGER, amount INTEGER);
                        CREATE TABLE users (id INTEGER PRIMARY KEY, order_count INTEGER);
                        INSERT INTO products VALUES (7, 10);
                        INSERT INTO users VALUES (42, 0);''')
    return db


def checkout(db, crash_after):
    """The four writes of one checkout. crash_after = how many writes happen before the app dies."""
    steps = [
        lambda: db.execute('UPDATE products SET stock = stock - 1 WHERE id = 7'),
        lambda: db.execute('INSERT INTO orders (id, product_id, user_id) VALUES (1, 7, 42)'),
        lambda: db.execute('INSERT INTO payments VALUES (1, 990)'),
        lambda: db.execute('UPDATE users SET order_count = order_count + 1 WHERE id = 42'),
    ]
    for i, step in enumerate(steps):
        if i == crash_after:
            raise RuntimeError(f'crash after {crash_after} writes')
        step()


def state(db):
    one = lambda sql: db.execute(sql).fetchone()[0]
    return (f"stock={one('SELECT stock FROM products')} orders={one('SELECT COUNT(*) FROM orders')} "
            f"payments={one('SELECT COUNT(*) FROM payments')} order_count={one('SELECT order_count FROM users')}")


# 1) No transaction: every statement is committed on its own
db = fresh_db()
try:
    checkout(db, 2)
except RuntimeError as e:
    print(f'No transaction: {e}')
print(f'  {state(db)}')

# 2) Transaction: BEGIN ... COMMIT, ROLLBACK on any error
db = fresh_db()
db.execute('BEGIN')
try:
    checkout(db, 2)
    db.execute('COMMIT')
except RuntimeError as e:
    db.execute('ROLLBACK')
    print(f'Transaction: {e}, rolled back')
print(f'  {state(db)}')
db.execute('BEGIN')
try:
    checkout(db, 4)
    db.execute('COMMIT')
    print('Retry in a new transaction: committed')
except RuntimeError:
    db.execute('ROLLBACK')
print(f'  {state(db)}')

# 3) A constraint violation aborts the whole transaction too
db = fresh_db()
db.execute('UPDATE products SET stock = 0 WHERE id = 7')
db.execute('BEGIN')
try:
    db.execute('INSERT INTO orders (id, product_id, user_id) VALUES (1, 7, 42)')
    db.execute('UPDATE products SET stock = stock - 1 WHERE id = 7')  # would make stock -1
    db.execute('COMMIT')
except sqlite3.IntegrityError as e:
    db.execute('ROLLBACK')
    print(f"Stock 0, buy again: {str(e).split(':')[0]} -> rolled back")
print(f'  {state(db)}')`,
  input: `$ python atomicity.py`,
  output: `No transaction: crash after 2 writes
  stock=9 orders=1 payments=0 order_count=0
Transaction: crash after 2 writes, rolled back
  stock=10 orders=0 payments=0 order_count=0
Retry in a new transaction: committed
  stock=9 orders=1 payments=1 order_count=1
Stock 0, buy again: CHECK constraint failed -> rolled back
  stock=0 orders=0 payments=0 order_count=0`,
  note: `Crash-টা এখানে একটা throw দিয়ে বানানো। আসল crash-এ (process মরে গেল, connection কেটে গেল) database নিজেই অসমাপ্ত transaction ROLLBACK করে, কারণ COMMIT কখনো আসেনি। SQLite-এ এক connection-এ লেখা হয়েছে; PostgreSQL-এ নিয়ম একই।`,
};

export const retryCode = `import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`CREATE TABLE orders (id INTEGER PRIMARY KEY, idem_key TEXT UNIQUE, user_id INTEGER, total INTEGER);\`);

class TransientError extends Error {} // deadlock, serialization failure, failover
class PermanentError extends Error {} // constraint violation, bad input

// The "network": the database commits, but the reply may be lost on the way back.
let loseNextReply = false;
let failNextTimes = 0;

function placeOrder(userId: number, total: number, key: string | null): number {
  if (failNextTimes > 0) { failNextTimes--; throw new TransientError('deadlock detected'); }
  if (total <= 0) throw new PermanentError('total must be positive');
  db.exec('BEGIN');
  try {
    if (key) {
      const existing = db.prepare('SELECT id FROM orders WHERE idem_key = ?').get(key) as { id: number } | undefined;
      if (existing) { db.exec('COMMIT'); return existing.id; } // same request again: return the old order
    }
    const r = db.prepare('INSERT INTO orders (idem_key, user_id, total) VALUES (?, ?, ?)').run(key, userId, total);
    db.exec('COMMIT');
    if (loseNextReply) { loseNextReply = false; throw new TransientError('connection reset before reply'); }
    return Number(r.lastInsertRowid);
  } catch (e) {
    if (db.isTransaction) db.exec('ROLLBACK');
    throw e;
  }
}

// Retry only transient errors, at most 3 tries, with exponential backoff (50 ms, 100 ms).
function withRetry(label: string, fn: () => number) {
  const waits: number[] = [];
  for (let attempt = 1; ; attempt++) {
    try {
      const id = fn();
      console.log(\`\${label}: order \${id} after \${attempt} attempt(s), waits \${waits.length ? waits.join(' + ') + ' ms' : 'none'}\`);
      return;
    } catch (e) {
      if (e instanceof PermanentError || attempt === 3) { console.log(\`\${label}: gave up after \${attempt} attempt(s): \${(e as Error).message}\`); return; }
      waits.push(50 * 2 ** (attempt - 1));
    }
  }
}

const count = () => (db.prepare('SELECT COUNT(*) AS n FROM orders').get() as { n: number }).n;

loseNextReply = true;
withRetry('Lost reply, no key', () => placeOrder(42, 990, null));
console.log(\`  orders in database: \${count()}\`);

loseNextReply = true;
withRetry('Lost reply, idempotency key', () => placeOrder(43, 990, 'cart-7f3a'));
console.log(\`  orders in database: \${count()}\`);

failNextTimes = 2;
withRetry('Two deadlocks, then success', () => placeOrder(44, 500, 'cart-91bc'));

withRetry('Bad input', () => placeOrder(45, 0, 'cart-0000'));
console.log(\`  orders in database: \${count()}\`);`;

export const retryInput = `$ npx tsx retry.ts`;

export const retryOutput = `Lost reply, no key: order 2 after 2 attempt(s), waits 50 ms
  orders in database: 2
Lost reply, idempotency key: order 3 after 2 attempt(s), waits 50 ms
  orders in database: 3
Two deadlocks, then success: order 4 after 3 attempt(s), waits 50 + 100 ms
Bad input: gave up after 1 attempt(s): total must be positive
  orders in database: 4`;

export const retryPython = {
  code: `import sqlite3

db = sqlite3.connect(':memory:', isolation_level=None)
db.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, idem_key TEXT UNIQUE, user_id INTEGER, total INTEGER)')


class TransientError(Exception):  # deadlock, serialization failure, failover
    pass


class PermanentError(Exception):  # constraint violation, bad input
    pass


# The "network": the database commits, but the reply may be lost on the way back.
net = {'lose_next_reply': False, 'fail_next_times': 0}


def place_order(user_id, total, key):
    if net['fail_next_times'] > 0:
        net['fail_next_times'] -= 1
        raise TransientError('deadlock detected')
    if total <= 0:
        raise PermanentError('total must be positive')
    db.execute('BEGIN')
    try:
        if key:
            existing = db.execute('SELECT id FROM orders WHERE idem_key = ?', (key,)).fetchone()
            if existing:
                db.execute('COMMIT')
                return existing[0]  # same request again: return the old order
        cur = db.execute('INSERT INTO orders (idem_key, user_id, total) VALUES (?, ?, ?)', (key, user_id, total))
        db.execute('COMMIT')
        if net['lose_next_reply']:
            net['lose_next_reply'] = False
            raise TransientError('connection reset before reply')
        return cur.lastrowid
    except Exception:
        if db.in_transaction:
            db.execute('ROLLBACK')
        raise


def with_retry(label, fn):
    """Retry only transient errors, at most 3 tries, with exponential backoff (50 ms, 100 ms)."""
    waits = []
    attempt = 1
    while True:
        try:
            order_id = fn()
            w = ' + '.join(map(str, waits)) + ' ms' if waits else 'none'
            print(f'{label}: order {order_id} after {attempt} attempt(s), waits {w}')
            return
        except (TransientError, PermanentError) as e:
            if isinstance(e, PermanentError) or attempt == 3:
                print(f'{label}: gave up after {attempt} attempt(s): {e}')
                return
            waits.append(50 * 2 ** (attempt - 1))
            attempt += 1


count = lambda: db.execute('SELECT COUNT(*) FROM orders').fetchone()[0]

net['lose_next_reply'] = True
with_retry('Lost reply, no key', lambda: place_order(42, 990, None))
print(f'  orders in database: {count()}')

net['lose_next_reply'] = True
with_retry('Lost reply, idempotency key', lambda: place_order(43, 990, 'cart-7f3a'))
print(f'  orders in database: {count()}')

net['fail_next_times'] = 2
with_retry('Two deadlocks, then success', lambda: place_order(44, 500, 'cart-91bc'))

with_retry('Bad input', lambda: place_order(45, 0, 'cart-0000'))
print(f'  orders in database: {count()}')`,
  input: `$ python retry.py`,
  output: `Lost reply, no key: order 2 after 2 attempt(s), waits 50 ms
  orders in database: 2
Lost reply, idempotency key: order 3 after 2 attempt(s), waits 50 ms
  orders in database: 3
Two deadlocks, then success: order 4 after 3 attempt(s), waits 50 + 100 ms
Bad input: gave up after 1 attempt(s): total must be positive
  orders in database: 4`,
  note: `Deadlock আর হারানো উত্তর এখানে নকল করা, আর backoff-এর অপেক্ষা সত্যি সত্যি sleep করা হয়নি, শুধু হিসাব রাখা হয়েছে। দ্বিতীয় ধাপে order id 3 কারণ আগের ধাপে দুইটা order (1, 2) বানানো হয়ে গেছে; নতুন key দিয়ে এটা নতুন একটা order, আর retry-তে আর একটাও বাড়েনি।`,
};

export const raceCode = `import { DatabaseSync } from 'node:sqlite';

// Two buyers (A and B) hit "Buy" at the same moment. We run their statements
// in the unlucky interleaving: both read before either writes.
function freshDb(stock: number) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE products (id INTEGER PRIMARY KEY, stock INTEGER NOT NULL)');
  db.prepare('INSERT INTO products VALUES (7, ?)').run(stock);
  return db;
}
const readStock = (db: DatabaseSync) => (db.prepare('SELECT stock FROM products WHERE id = 7').get() as { stock: number }).stock;

// 1) Read-modify-write in the app
for (const start of [5, 1]) {
  const db = freshDb(start);
  let orders = 0;
  const a = readStock(db); // A reads
  const b = readStock(db); // B reads the same value
  if (a > 0) { db.prepare('UPDATE products SET stock = ? WHERE id = 7').run(a - 1); orders++; }
  if (b > 0) { db.prepare('UPDATE products SET stock = ? WHERE id = 7').run(b - 1); orders++; }
  console.log(\`Read-modify-write, start \${start}: orders \${orders}, final stock \${readStock(db)} (should be \${start - orders})\`);
}

// 2) One atomic statement: the database reads and writes in one step, with a condition
for (const start of [5, 1]) {
  const db = freshDb(start);
  let orders = 0;
  for (const buyer of ['A', 'B']) {
    const r = db.prepare('UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0').run();
    if (r.changes === 1) orders++;
    else console.log(\`  \${buyer}: 0 rows changed -> "out of stock"\`);
  }
  console.log(\`Atomic UPDATE, start \${start}: orders \${orders}, final stock \${readStock(db)}\`);
}

// 3) Compare-and-set: write only if the value is still what we read
{
  const db = freshDb(5);
  const a = readStock(db);
  const b = readStock(db);
  const cas = (seen: number) => db.prepare('UPDATE products SET stock = ? WHERE id = 7 AND stock = ?').run(seen - 1, seen).changes;
  console.log(\`Compare-and-set: A changed \${cas(a)} row, B changed \${cas(b)} row -> B must read again and retry\`);
  const b2 = readStock(db);
  console.log(\`  B retries with \${b2}: changed \${cas(b2)} row, final stock \${readStock(db)}\`);
}`;

export const raceInput = `$ npx tsx race.ts`;

export const raceOutput = `Read-modify-write, start 5: orders 2, final stock 4 (should be 3)
Read-modify-write, start 1: orders 2, final stock 0 (should be -1)
Atomic UPDATE, start 5: orders 2, final stock 3
  B: 0 rows changed -> "out of stock"
Atomic UPDATE, start 1: orders 1, final stock 0
Compare-and-set: A changed 1 row, B changed 0 row -> B must read again and retry
  B retries with 4: changed 1 row, final stock 3`;

export const racePython = {
  code: `import sqlite3

# Two buyers (A and B) hit "Buy" at the same moment. We run their statements
# in the unlucky interleaving: both read before either writes.


def fresh_db(stock):
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, stock INTEGER NOT NULL)')
    db.execute('INSERT INTO products VALUES (7, ?)', (stock,))
    return db


def read_stock(db):
    return db.execute('SELECT stock FROM products WHERE id = 7').fetchone()[0]


# 1) Read-modify-write in the app
for start in [5, 1]:
    db = fresh_db(start)
    orders = 0
    a = read_stock(db)  # A reads
    b = read_stock(db)  # B reads the same value
    if a > 0:
        db.execute('UPDATE products SET stock = ? WHERE id = 7', (a - 1,))
        orders += 1
    if b > 0:
        db.execute('UPDATE products SET stock = ? WHERE id = 7', (b - 1,))
        orders += 1
    print(f'Read-modify-write, start {start}: orders {orders}, final stock {read_stock(db)} (should be {start - orders})')

# 2) One atomic statement: the database reads and writes in one step, with a condition
for start in [5, 1]:
    db = fresh_db(start)
    orders = 0
    for buyer in ['A', 'B']:
        cur = db.execute('UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0')
        if cur.rowcount == 1:
            orders += 1
        else:
            print(f'  {buyer}: 0 rows changed -> "out of stock"')
    print(f'Atomic UPDATE, start {start}: orders {orders}, final stock {read_stock(db)}')

# 3) Compare-and-set: write only if the value is still what we read
db = fresh_db(5)
a = read_stock(db)
b = read_stock(db)
cas = lambda seen: db.execute('UPDATE products SET stock = ? WHERE id = 7 AND stock = ?', (seen - 1, seen)).rowcount
print(f'Compare-and-set: A changed {cas(a)} row, B changed {cas(b)} row -> B must read again and retry')
b2 = read_stock(db)
print(f'  B retries with {b2}: changed {cas(b2)} row, final stock {read_stock(db)}')`,
  input: `$ python race.py`,
  output: `Read-modify-write, start 5: orders 2, final stock 4 (should be 3)
Read-modify-write, start 1: orders 2, final stock 0 (should be -1)
Atomic UPDATE, start 5: orders 2, final stock 3
  B: 0 rows changed -> "out of stock"
Atomic UPDATE, start 1: orders 1, final stock 0
Compare-and-set: A changed 1 row, B changed 0 row -> B must read again and retry
  B retries with 4: changed 1 row, final stock 3`,
  note: `দুই buyer-এর statement এখানে একটা connection থেকে হাতে সাজিয়ে চালানো হয়েছে, যাতে খারাপ ক্রমটা প্রতিবার ঘটে। বাস্তবে দুইটা আলাদা connection একসাথে চলে, আর এই ক্রম মাঝে মাঝে ঘটে: ঠিক সেজন্যই bug-টা testing-এ ধরা পড়ে না।`,
};
