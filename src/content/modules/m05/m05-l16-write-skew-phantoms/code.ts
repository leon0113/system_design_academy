/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const sicheckCode = `// What snapshot isolation checks at commit: only write-write conflicts ("first committer wins").
// Each transaction records what it read and what it wrote.
type Tx = { name: string; reads: Set<string>; writes: Map<string, number> };
const committed: { name: string; writes: Set<string> }[] = [];

function commitSI(tx: Tx, concurrentWith: string[]) {
  for (const other of committed.filter((c) => concurrentWith.includes(c.name)))
    for (const key of tx.writes.keys()) if (other.writes.has(key)) return \`abort: \${other.name} already wrote \${key}\`;
  committed.push({ name: tx.name, writes: new Set(tx.writes.keys()) });
  return 'commit';
}
// Serializable-style check: also abort if something we READ was written by a concurrent committed tx.
function commitSSI(tx: Tx, concurrentWith: string[]) {
  for (const other of committed.filter((c) => concurrentWith.includes(c.name)))
    for (const key of [...tx.writes.keys(), ...tx.reads]) if (other.writes.has(key)) return \`abort: \${other.name} changed \${key}, which we read or wrote\`;
  committed.push({ name: tx.name, writes: new Set(tx.writes.keys()) });
  return 'commit';
}

function run(title: string, a: Tx, b: Tx, commit: typeof commitSI) {
  committed.length = 0;
  console.log(\`\${title}: A \${commit(a, [])}, B \${commit(b, [a.name])}\`);
}

// Lost update: both read and write the same stock row
const lostA = (): Tx => ({ name: 'A', reads: new Set(['stock:7']), writes: new Map([['stock:7', 4]]) });
const lostB = (): Tx => ({ name: 'B', reads: new Set(['stock:7']), writes: new Map([['stock:7', 4]]) });
// Write skew: both read both owner rows, each writes only its own row
const skewA = (): Tx => ({ name: 'A', reads: new Set(['owner:alice', 'owner:bob']), writes: new Map([['owner:alice', 0]]) });
const skewB = (): Tx => ({ name: 'B', reads: new Set(['owner:alice', 'owner:bob']), writes: new Map([['owner:bob', 0]]) });

run('Snapshot,     lost update', lostA(), lostB(), commitSI);
run('Snapshot,     write skew ', skewA(), skewB(), commitSI);
run('Serializable, write skew ', skewA(), skewB(), commitSSI);`;

export const sicheckInput = `$ npx tsx sicheck.ts`;

export const sicheckOutput = `Snapshot,     lost update: A commit, B abort: A already wrote stock:7
Snapshot,     write skew : A commit, B commit
Serializable, write skew : A commit, B abort: A changed owner:alice, which we read or wrote`;

export const sicheckPython = {
  code: `# What snapshot isolation checks at commit: only write-write conflicts ("first committer wins").
# Each transaction records what it read and what it wrote.
committed = []


def commit_si(tx, concurrent_with):
    for other in [c for c in committed if c['name'] in concurrent_with]:
        for key in tx['writes']:
            if key in other['writes']:
                return f"abort: {other['name']} already wrote {key}"
    committed.append({'name': tx['name'], 'writes': set(tx['writes'])})
    return 'commit'


# Serializable-style check: also abort if something we READ was written by a concurrent committed tx.
def commit_ssi(tx, concurrent_with):
    for other in [c for c in committed if c['name'] in concurrent_with]:
        for key in list(tx['writes']) + list(tx['reads']):
            if key in other['writes']:
                return f"abort: {other['name']} changed {key}, which we read or wrote"
    committed.append({'name': tx['name'], 'writes': set(tx['writes'])})
    return 'commit'


def run(title, a, b, commit):
    committed.clear()
    print(f'{title}: A {commit(a, [])}, B {commit(b, [a["name"]])}')


def tx(name, reads, writes):
    return {'name': name, 'reads': reads, 'writes': writes}


# Lost update: both read and write the same stock row
lost_a = lambda: tx('A', ['stock:7'], {'stock:7': 4})
lost_b = lambda: tx('B', ['stock:7'], {'stock:7': 4})
# Write skew: both read both owner rows, each writes only its own row
skew_a = lambda: tx('A', ['owner:alice', 'owner:bob'], {'owner:alice': 0})
skew_b = lambda: tx('B', ['owner:alice', 'owner:bob'], {'owner:bob': 0})

run('Snapshot,     lost update', lost_a(), lost_b(), commit_si)
run('Snapshot,     write skew ', skew_a(), skew_b(), commit_si)
run('Serializable, write skew ', skew_a(), skew_b(), commit_ssi)`,
  input: `$ python sicheck.py`,
  output: `Snapshot,     lost update: A commit, B abort: A already wrote stock:7
Snapshot,     write skew : A commit, B commit
Serializable, write skew : A commit, B abort: A changed owner:alice, which we read or wrote`,
  note: `এটা database-এর ভেতরের যাচাইয়ের খুব সরল রূপ। PostgreSQL-এর আসল serializable (SSI) read আর write-এর মধ্যের নির্ভরতা আরও সূক্ষ্মভাবে দেখে, আর কখনো কখনো দরকার না হলেও abort করে; পরের lesson-এ বিস্তারিত।`,
};

export const slotsCode = `import { DatabaseSync } from 'node:sqlite';

// Delivery slot "Fri 18:00" takes at most 3 orders; 2 are booked. Two checkouts arrive together.
function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec(\`CREATE TABLE orders (id INTEGER PRIMARY KEY, slot TEXT);
           CREATE TABLE delivery_slots (slot TEXT PRIMARY KEY, capacity INTEGER, booked INTEGER);
           INSERT INTO orders (slot) VALUES ('fri-18'), ('fri-18');
           INSERT INTO delivery_slots VALUES ('fri-18', 3, 2);\`);
  return db;
}
const count = (db: DatabaseSync) => (db.prepare("SELECT COUNT(*) AS n FROM orders WHERE slot = 'fri-18'").get() as { n: number }).n;

// 1) Check by counting rows, then insert (both checks run before either insert)
{
  const db = setup();
  const seenA = count(db); const seenB = count(db);
  if (seenA < 3) db.exec("INSERT INTO orders (slot) VALUES ('fri-18')");
  if (seenB < 3) db.exec("INSERT INTO orders (slot) VALUES ('fri-18')");
  console.log(\`Count then insert:  A saw \${seenA}, B saw \${seenB}, orders in slot = \${count(db)} (limit 3)\`);
}

// 2) Materialized conflict: one row per slot holds the counter; take the place with one atomic UPDATE
{
  const db = setup();
  const take = (who: string) => {
    const r = db.prepare("UPDATE delivery_slots SET booked = booked + 1 WHERE slot = 'fri-18' AND booked < capacity").run();
    if (r.changes === 0) return \`\${who}: slot full\`;
    db.exec("INSERT INTO orders (slot) VALUES ('fri-18')");
    return \`\${who}: booked\`;
  };
  console.log(\`Slot row + UPDATE:  \${take('A')}, \${take('B')}, orders in slot = \${count(db)}\`);
}`;

export const slotsInput = `$ npx tsx slots.ts`;

export const slotsOutput = `Count then insert:  A saw 2, B saw 2, orders in slot = 4 (limit 3)
Slot row + UPDATE:  A: booked, B: slot full, orders in slot = 3`;

export const slotsPython = {
  code: `import sqlite3


# Delivery slot "Fri 18:00" takes at most 3 orders; 2 are booked. Two checkouts arrive together.
def setup():
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.executescript("""CREATE TABLE orders (id INTEGER PRIMARY KEY, slot TEXT);
        CREATE TABLE delivery_slots (slot TEXT PRIMARY KEY, capacity INTEGER, booked INTEGER);
        INSERT INTO orders (slot) VALUES ('fri-18'), ('fri-18');
        INSERT INTO delivery_slots VALUES ('fri-18', 3, 2);""")
    return db


def count(db):
    return db.execute("SELECT COUNT(*) FROM orders WHERE slot = 'fri-18'").fetchone()[0]


# 1) Check by counting rows, then insert (both checks run before either insert)
db = setup()
seen_a, seen_b = count(db), count(db)
if seen_a < 3:
    db.execute("INSERT INTO orders (slot) VALUES ('fri-18')")
if seen_b < 3:
    db.execute("INSERT INTO orders (slot) VALUES ('fri-18')")
print(f'Count then insert:  A saw {seen_a}, B saw {seen_b}, orders in slot = {count(db)} (limit 3)')

# 2) Materialized conflict: one row per slot holds the counter; take the place with one atomic UPDATE
db = setup()


def take(who):
    cur = db.execute("UPDATE delivery_slots SET booked = booked + 1 WHERE slot = 'fri-18' AND booked < capacity")
    if cur.rowcount == 0:
        return f'{who}: slot full'
    db.execute("INSERT INTO orders (slot) VALUES ('fri-18')")
    return f'{who}: booked'


a = take('A')
b = take('B')
print(f'Slot row + UPDATE:  {a}, {b}, orders in slot = {count(db)}')`,
  input: `$ python slots.py`,
  output: `Count then insert:  A saw 2, B saw 2, orders in slot = 4 (limit 3)
Slot row + UPDATE:  A: booked, B: slot full, orders in slot = 3`,
  note: `দুই checkout-এর ধাপ এক connection থেকে হাতে সাজানো, যাতে খারাপ ক্রমটা প্রতিবার ঘটে। ধাপ 2-এর delivery_slots row-টা নিজে কোনো তথ্য না, শুধু সংঘাতকে একটা নির্দিষ্ট row-এ নিয়ে আসার জন্য।`,
};

export const constraintsCode = `import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE);
         CREATE TABLE carts (id INTEGER PRIMARY KEY, user_id INTEGER, status TEXT);
         -- at most one ACTIVE cart per user; old checked-out carts are fine
         CREATE UNIQUE INDEX one_active_cart ON carts (user_id) WHERE status = 'active';\`);

const taken = (name: string) => db.prepare('SELECT 1 FROM users WHERE username = ?').get(name) !== undefined;
const tryRun = (fn: () => void) => { try { fn(); return 'ok'; } catch (e) { return \`rejected (\${(e as Error).message.includes('UNIQUE') ? 'UNIQUE constraint failed' : (e as Error).message})\`; } };

// Two signups check the same name, both see "free", both insert
const checkA = taken('leon'); const checkB = taken('leon');
console.log(\`Both checks say taken = \${checkA}, \${checkB}\`);
console.log(\`A inserts "leon": \${tryRun(() => db.prepare('INSERT INTO users (username) VALUES (?)').run('leon'))}\`);
console.log(\`B inserts "leon": \${tryRun(() => db.prepare('INSERT INTO users (username) VALUES (?)').run('leon'))} -> show "username taken"\`);

// Two tabs both create an active cart for user 42
console.log(\`Tab 1 active cart: \${tryRun(() => db.prepare("INSERT INTO carts (user_id, status) VALUES (42, 'active')").run())}\`);
console.log(\`Tab 2 active cart: \${tryRun(() => db.prepare("INSERT INTO carts (user_id, status) VALUES (42, 'active')").run())}\`);
db.exec("UPDATE carts SET status = 'checked_out' WHERE user_id = 42");
console.log(\`After checkout, new active cart: \${tryRun(() => db.prepare("INSERT INTO carts (user_id, status) VALUES (42, 'active')").run())}\`);`;

export const constraintsInput = `$ npx tsx constraints.ts`;

export const constraintsOutput = `Both checks say taken = false, false
A inserts "leon": ok
B inserts "leon": rejected (UNIQUE constraint failed) -> show "username taken"
Tab 1 active cart: ok
Tab 2 active cart: rejected (UNIQUE constraint failed)
After checkout, new active cart: ok`;

export const constraintsPython = {
  code: `import sqlite3

db = sqlite3.connect(':memory:', isolation_level=None)
db.executescript("""CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE);
    CREATE TABLE carts (id INTEGER PRIMARY KEY, user_id INTEGER, status TEXT);
    -- at most one ACTIVE cart per user; old checked-out carts are fine
    CREATE UNIQUE INDEX one_active_cart ON carts (user_id) WHERE status = 'active';""")


def taken(name):
    return db.execute('SELECT 1 FROM users WHERE username = ?', (name,)).fetchone() is not None


def try_run(sql, params=()):
    try:
        db.execute(sql, params)
        return 'ok'
    except sqlite3.IntegrityError as e:
        return 'rejected (UNIQUE constraint failed)' if 'UNIQUE' in str(e) else f'rejected ({e})'


# Two signups check the same name, both see "free", both insert
check_a, check_b = taken('leon'), taken('leon')
print(f'Both checks say taken = {str(check_a).lower()}, {str(check_b).lower()}')
NEW_USER = 'INSERT INTO users (username) VALUES (?)'
print(f'A inserts "leon": {try_run(NEW_USER, ("leon",))}')
print(f'B inserts "leon": {try_run(NEW_USER, ("leon",))} -> show "username taken"')

# Two tabs both create an active cart for user 42
NEW_CART = "INSERT INTO carts (user_id, status) VALUES (42, 'active')"
print(f'Tab 1 active cart: {try_run(NEW_CART)}')
print(f'Tab 2 active cart: {try_run(NEW_CART)}')
db.execute("UPDATE carts SET status = 'checked_out' WHERE user_id = 42")
print(f'After checkout, new active cart: {try_run(NEW_CART)}')`,
  input: `$ python constraints.py`,
  output: `Both checks say taken = false, false
A inserts "leon": ok
B inserts "leon": rejected (UNIQUE constraint failed) -> show "username taken"
Tab 1 active cart: ok
Tab 2 active cart: rejected (UNIQUE constraint failed)
After checkout, new active cart: ok`,
  note: `Partial unique index (WHERE status = 'active') SQLite আর PostgreSQL দুটোতেই আছে; MySQL-এ নেই, সেখানে generated column দিয়ে একই কাজ করা হয়। দুটো একসাথে INSERT এলে PostgreSQL দ্বিতীয়টাকে প্রথমটার commit পর্যন্ত অপেক্ষা করিয়ে তারপর error দেয়।`,
};
