/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const walrcCode = `import { DatabaseSync } from 'node:sqlite';
import { rmSync } from 'node:fs';

// Two connections to the same SQLite file, like two app servers.
const file = 'shop-node.db';
for (const f of [file, \`\${file}-wal\`, \`\${file}-shm\`]) rmSync(f, { force: true });
const a = new DatabaseSync(file, { timeout: 0 }); // admin
const b = new DatabaseSync(file, { timeout: 0 }); // customer
a.exec("PRAGMA journal_mode = WAL; CREATE TABLE products (id INTEGER PRIMARY KEY, price INTEGER); INSERT INTO products VALUES (7, 1000);");

const price = (db: DatabaseSync) => (db.prepare('SELECT price FROM products WHERE id = 7').get() as { price: number }).price;
const tryWrite = (db: DatabaseSync, sql: string) => {
  try { db.exec(sql); return 'ok'; } catch (e) { return \`error: \${(e as Error).message.includes('locked') ? 'database is locked' : (e as Error).message}\`; }
};

// 1) A writes but has not committed: does B see it?
a.exec('BEGIN');
a.exec('UPDATE products SET price = 900 WHERE id = 7');
console.log(\`A (inside its transaction) sees: \${price(a)}\`);
console.log(\`B sees:                          \${price(b)}   <- no dirty read\`);

// 2) B tries to write the same row while A holds the write lock
console.log(\`B writes price = 950:            \${tryWrite(b, 'UPDATE products SET price = 950 WHERE id = 7')}   <- no dirty write\`);

// 3) A rolls back: the 900 never existed
a.exec('ROLLBACK');
console.log(\`After A's ROLLBACK, B sees:      \${price(b)}\`);

// 4) A commits this time: B sees the new value on its next statement
a.exec('BEGIN');
a.exec('UPDATE products SET price = 900 WHERE id = 7');
a.exec('COMMIT');
console.log(\`After A's COMMIT, B sees:        \${price(b)}\`);
console.log(\`Now B can write:                 \${tryWrite(b, 'UPDATE products SET price = 950 WHERE id = 7')}, price \${price(a)}\`);
a.close(); b.close();
for (const f of [file, \`\${file}-wal\`, \`\${file}-shm\`]) rmSync(f, { force: true });`;

export const walrcInput = `$ npx tsx walrc.ts`;

export const walrcOutput = `A (inside its transaction) sees: 900
B sees:                          1000   <- no dirty read
B writes price = 950:            error: database is locked   <- no dirty write
After A's ROLLBACK, B sees:      1000
After A's COMMIT, B sees:        900
Now B can write:                 ok, price 950`;

export const walrcPython = {
  code: `import os
import sqlite3

# Two connections to the same SQLite file, like two app servers.
file = 'shop-py.db'
for f in [file, f'{file}-wal', f'{file}-shm']:
    if os.path.exists(f):
        os.remove(f)
a = sqlite3.connect(file, timeout=0, isolation_level=None)  # admin
b = sqlite3.connect(file, timeout=0, isolation_level=None)  # customer
a.executescript("PRAGMA journal_mode = WAL; CREATE TABLE products (id INTEGER PRIMARY KEY, price INTEGER); INSERT INTO products VALUES (7, 1000);")


def price(db):
    return db.execute('SELECT price FROM products WHERE id = 7').fetchone()[0]


def try_write(db, sql):
    try:
        db.execute(sql)
        return 'ok'
    except sqlite3.OperationalError as e:
        return 'error: database is locked' if 'locked' in str(e) else f'error: {e}'


# 1) A writes but has not committed: does B see it?
a.execute('BEGIN')
a.execute('UPDATE products SET price = 900 WHERE id = 7')
print(f'A (inside its transaction) sees: {price(a)}')
print(f'B sees:                          {price(b)}   <- no dirty read')

# 2) B tries to write the same row while A holds the write lock
print(f"B writes price = 950:            {try_write(b, 'UPDATE products SET price = 950 WHERE id = 7')}   <- no dirty write")

# 3) A rolls back: the 900 never existed
a.execute('ROLLBACK')
print(f"After A's ROLLBACK, B sees:      {price(b)}")

# 4) A commits this time: B sees the new value on its next statement
a.execute('BEGIN')
a.execute('UPDATE products SET price = 900 WHERE id = 7')
a.execute('COMMIT')
print(f"After A's COMMIT, B sees:        {price(b)}")
print(f"Now B can write:                 {try_write(b, 'UPDATE products SET price = 950 WHERE id = 7')}, price {price(a)}")
a.close()
b.close()
for f in [file, f'{file}-wal', f'{file}-shm']:
    if os.path.exists(f):
        os.remove(f)`,
  input: `$ python walrc.py`,
  output: `A (inside its transaction) sees: 900
B sees:                          1000   <- no dirty read
B writes price = 950:            error: database is locked   <- no dirty write
After A's ROLLBACK, B sees:      1000
After A's COMMIT, B sees:        900
Now B can write:                 ok, price 950`,
  note: `SQLite WAL mode-এ একসাথে একটাই লেখক, আর lock পুরো database-এর, একটা row-এর না; PostgreSQL শুধু সেই row lock করে, অন্য row-এ অন্যরা লিখতে পারে। timeout 0 দেওয়া যাতে অপেক্ষা না করে সাথে সাথে error দেখা যায়; বাস্তবে busy timeout দিয়ে কিছুক্ষণ অপেক্ষা করানো হয়।`,
};

export const readlockCode = `// Two ways to prevent dirty reads, on a simulated clock.
// A writer transaction updates prices from t = 0 ms and commits at t = 3,000 ms.
// Readers (product pages) arrive every 100 ms during that time.

type Row = { committed: number; pending: { tx: string; value: number } | null; lockedBy: string | null };
const rows = new Map<string, Row>([['price:7', { committed: 1000, pending: null, lockedBy: null }]]);

function write(tx: string, key: string, value: number) {
  const r = rows.get(key)!;
  if (r.lockedBy && r.lockedBy !== tx) throw new Error('must wait');
  r.lockedBy = tx;
  r.pending = { tx, value }; // keep the old committed value next to the new one
}
function commit(tx: string) {
  for (const r of rows.values()) if (r.lockedBy === tx) { if (r.pending) r.committed = r.pending.value; r.pending = null; r.lockedBy = null; }
}

// Way B: remember the old committed value; readers never wait.
function readCommitted(tx: string, key: string) {
  const r = rows.get(key)!;
  return r.pending && r.pending.tx === tx ? r.pending.value : r.committed;
}

const COMMIT_AT = 3000;
const arrivals = Array.from({ length: 30 }, (_, i) => i * 100);

write('admin', 'price:7', 900);
// Way A: a reader must take the same lock briefly, so it waits for the writer's commit.
const waitsA = arrivals.map((t) => COMMIT_AT - t);
const seenB = arrivals.map(() => readCommitted('page', 'price:7'));
commit('admin');
const seenAfter = readCommitted('page', 'price:7');

const avg = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
console.log(\`Readers during the write: \${arrivals.length}\`);
console.log(\`A) read locks:        average wait \${avg(waitsA).toFixed(0)} ms, worst \${Math.max(...waitsA)} ms, all see 900 after the commit\`);
console.log(\`B) old value kept:    wait 0 ms, all see \${[...new Set(seenB)].join(', ')} (the committed price)\`);
console.log(\`After the commit, a new reader sees: \${seenAfter}\`);`;

export const readlockInput = `$ npx tsx readlock.ts`;

export const readlockOutput = `Readers during the write: 30
A) read locks:        average wait 1550 ms, worst 3000 ms, all see 900 after the commit
B) old value kept:    wait 0 ms, all see 1000 (the committed price)
After the commit, a new reader sees: 900`;

export const readlockPython = {
  code: `# Two ways to prevent dirty reads, on a simulated clock.
# A writer transaction updates prices from t = 0 ms and commits at t = 3,000 ms.
# Readers (product pages) arrive every 100 ms during that time.

rows = {'price:7': {'committed': 1000, 'pending': None, 'locked_by': None}}


def write(tx, key, value):
    r = rows[key]
    if r['locked_by'] and r['locked_by'] != tx:
        raise RuntimeError('must wait')
    r['locked_by'] = tx
    r['pending'] = {'tx': tx, 'value': value}  # keep the old committed value next to the new one


def commit(tx):
    for r in rows.values():
        if r['locked_by'] == tx:
            if r['pending']:
                r['committed'] = r['pending']['value']
            r['pending'] = None
            r['locked_by'] = None


# Way B: remember the old committed value; readers never wait.
def read_committed(tx, key):
    r = rows[key]
    return r['pending']['value'] if r['pending'] and r['pending']['tx'] == tx else r['committed']


COMMIT_AT = 3000
arrivals = [i * 100 for i in range(30)]

write('admin', 'price:7', 900)
# Way A: a reader must take the same lock briefly, so it waits for the writer's commit.
waits_a = [COMMIT_AT - t for t in arrivals]
seen_b = [read_committed('page', 'price:7') for _ in arrivals]
commit('admin')
seen_after = read_committed('page', 'price:7')

avg = sum(waits_a) / len(waits_a)
print(f'Readers during the write: {len(arrivals)}')
print(f'A) read locks:        average wait {avg:.0f} ms, worst {max(waits_a)} ms, all see 900 after the commit')
print(f"B) old value kept:    wait 0 ms, all see {', '.join(str(v) for v in dict.fromkeys(seen_b))} (the committed price)")
print(f'After the commit, a new reader sees: {seen_after}')`,
  input: `$ python readlock.py`,
  output: `Readers during the write: 30
A) read locks:        average wait 1550 ms, worst 3000 ms, all see 900 after the commit
B) old value kept:    wait 0 ms, all see 1000 (the committed price)
After the commit, a new reader sees: 900`,
  note: `সময়গুলো হিসাব করা, সত্যি অপেক্ষা না: writer 3,000 ms পর commit করে, reader আসে 0, 100, …, 2,900 ms-এ। Read lock-এ প্রতিটা reader-এর অপেক্ষা = 3,000 − আসার সময়।`,
};

export const deadlockCode = `// A tiny lock manager with deadlock detection (wait-for graph), like a database's.
class LockManager {
  owner = new Map<string, string>(); // row -> tx holding the write lock
  waitsFor = new Map<string, string>(); // tx -> tx it is waiting for

  lock(tx: string, row: string): 'granted' | 'wait' | 'deadlock' {
    const holder = this.owner.get(row);
    if (!holder || holder === tx) { this.owner.set(row, tx); this.waitsFor.delete(tx); return 'granted'; }
    // Follow the chain holder -> ... ; if it comes back to tx, waiting would never end.
    for (let t: string | undefined = holder; t; t = this.waitsFor.get(t)) if (t === tx) return 'deadlock';
    this.waitsFor.set(tx, holder);
    return 'wait';
  }
  release(tx: string) {
    for (const [row, t] of this.owner) if (t === tx) this.owner.delete(row);
    this.waitsFor.delete(tx);
  }
}

function play(title: string, plan: [string, string][]) {
  const lm = new LockManager();
  const log: string[] = [];
  for (const [tx, row] of plan) {
    const r = lm.lock(tx, row);
    log.push(\`\${tx} lock \${row}: \${r}\`);
    if (r === 'deadlock') { lm.release(tx); log.push(\`\${tx} aborted (40P01), its locks released; \${tx} should retry\`); }
  }
  console.log(\`\${title}\\n  \${log.join('\\n  ')}\`);
}

// Two carts with the same two products in opposite order
play('Opposite order:', [['T1', 'p7'], ['T2', 'p9'], ['T1', 'p9'], ['T2', 'p7']]);
// Fix: sort product ids before updating, so everyone locks in the same order
const cartT2 = ['p9', 'p7'].sort();
play('Sorted order:', [['T1', 'p7'], ['T2', cartT2[0]!], ['T1', 'p9']]);`;

export const deadlockInput = `$ npx tsx deadlock.ts`;

export const deadlockOutput = `Opposite order:
  T1 lock p7: granted
  T2 lock p9: granted
  T1 lock p9: wait
  T2 lock p7: deadlock
  T2 aborted (40P01), its locks released; T2 should retry
Sorted order:
  T1 lock p7: granted
  T2 lock p7: wait
  T1 lock p9: granted`;

export const deadlockPython = {
  code: `# A tiny lock manager with deadlock detection (wait-for graph), like a database's.
class LockManager:
    def __init__(self):
        self.owner = {}  # row -> tx holding the write lock
        self.waits_for = {}  # tx -> tx it is waiting for

    def lock(self, tx, row):
        holder = self.owner.get(row)
        if holder is None or holder == tx:
            self.owner[row] = tx
            self.waits_for.pop(tx, None)
            return 'granted'
        # Follow the chain holder -> ... ; if it comes back to tx, waiting would never end.
        t = holder
        while t:
            if t == tx:
                return 'deadlock'
            t = self.waits_for.get(t)
        self.waits_for[tx] = holder
        return 'wait'

    def release(self, tx):
        for row in [r for r, t in self.owner.items() if t == tx]:
            del self.owner[row]
        self.waits_for.pop(tx, None)


def play(title, plan):
    lm = LockManager()
    log = []
    for tx, row in plan:
        r = lm.lock(tx, row)
        log.append(f'{tx} lock {row}: {r}')
        if r == 'deadlock':
            lm.release(tx)
            log.append(f'{tx} aborted (40P01), its locks released; {tx} should retry')
    print(title + '\\n  ' + '\\n  '.join(log))


# Two carts with the same two products in opposite order
play('Opposite order:', [('T1', 'p7'), ('T2', 'p9'), ('T1', 'p9'), ('T2', 'p7')])
# Fix: sort product ids before updating, so everyone locks in the same order
cart_t2 = sorted(['p9', 'p7'])
play('Sorted order:', [('T1', 'p7'), ('T2', cart_t2[0]), ('T1', 'p9')])`,
  input: `$ python deadlock.py`,
  output: `Opposite order:
  T1 lock p7: granted
  T2 lock p9: granted
  T1 lock p9: wait
  T2 lock p7: deadlock
  T2 aborted (40P01), its locks released; T2 should retry
Sorted order:
  T1 lock p7: granted
  T2 lock p7: wait
  T1 lock p9: granted`,
  note: `PostgreSQL-এ একটা transaction lock-এর জন্য deadlock_timeout (default 1 সেকেন্ড) অপেক্ষা করার পর তবেই এই চক্র খোঁজা হয়। এখানে প্রতিটা অপেক্ষায় সাথে সাথে খোঁজা হয়েছে। কাকে abort করবে সেটাও database-ভেদে আলাদা।`,
};
