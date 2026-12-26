/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const junctionCode = `// Many-to-many: customers and the products on their wishlists, through a junction table.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  CREATE TABLE products  (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL);
  CREATE TABLE wishlist (
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    product_id  INTEGER NOT NULL REFERENCES products(id),
    added_at    TEXT NOT NULL,
    PRIMARY KEY (customer_id, product_id)          -- one row per pair, no duplicates
  );
  CREATE INDEX wishlist_by_product ON wishlist (product_id);  -- for the other direction
  INSERT INTO customers VALUES (1, 'Leon'), (2, 'Mitu'), (3, 'Rafi');
  INSERT INTO products VALUES (101, 'Power Bank', 1500), (102, 'USB-C Cable', 350), (103, 'Cotton Panjabi', 2200);
  INSERT INTO wishlist VALUES (1, 101, '2026-12-01'), (1, 103, '2026-12-03'),
                              (2, 101, '2026-12-02'), (3, 101, '2026-12-05'), (3, 102, '2026-12-05');
\`);

// Direction 1: what is on Leon's wishlist?
const mine = db.prepare(\`
  SELECT p.name, p.price FROM wishlist w JOIN products p ON p.id = w.product_id
  WHERE w.customer_id = ? ORDER BY w.added_at\`).all(1) as { name: string; price: number }[];
console.log("Leon's wishlist:", mine.map((p) => \`\${p.name} (\${p.price})\`).join(', '));

// Direction 2: who wants the Power Bank? Same table, other column.
const fans = db.prepare(\`
  SELECT c.name FROM wishlist w JOIN customers c ON c.id = w.customer_id
  WHERE w.product_id = ? ORDER BY c.name\`).all(101) as { name: string }[];
console.log('Power Bank is wished by:', fans.map((c) => c.name).join(', '));

// A price change shows up everywhere at once: the wishlist holds only ids.
db.exec('UPDATE products SET price = 1350 WHERE id = 101');
const after = db.prepare('SELECT p.price FROM wishlist w JOIN products p ON p.id = w.product_id WHERE w.customer_id = 1 AND w.product_id = 101').get() as { price: number };
console.log('after a price cut, Leon sees:', after.price);

// The composite primary key refuses the same pair twice.
try {
  db.exec("INSERT INTO wishlist VALUES (1, 101, '2026-12-09')");
} catch (e) {
  console.log('add Power Bank again:', (e as Error).message);
}`;

export const junctionInput = `$ npx tsx junction.ts`;

export const junctionOutput = `Leon's wishlist: Power Bank (1500), Cotton Panjabi (2200)
Power Bank is wished by: Leon, Mitu, Rafi
after a price cut, Leon sees: 1350
add Power Bank again: UNIQUE constraint failed: wishlist.customer_id, wishlist.product_id`;

export const junctionPython = {
  code: `# Many-to-many: customers and the products on their wishlists, through a junction table.
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
  CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  CREATE TABLE products  (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL);
  CREATE TABLE wishlist (
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    product_id  INTEGER NOT NULL REFERENCES products(id),
    added_at    TEXT NOT NULL,
    PRIMARY KEY (customer_id, product_id)          -- one row per pair, no duplicates
  );
  CREATE INDEX wishlist_by_product ON wishlist (product_id);  -- for the other direction
  INSERT INTO customers VALUES (1, 'Leon'), (2, 'Mitu'), (3, 'Rafi');
  INSERT INTO products VALUES (101, 'Power Bank', 1500), (102, 'USB-C Cable', 350), (103, 'Cotton Panjabi', 2200);
  INSERT INTO wishlist VALUES (1, 101, '2026-12-01'), (1, 103, '2026-12-03'),
                              (2, 101, '2026-12-02'), (3, 101, '2026-12-05'), (3, 102, '2026-12-05');
""")

# Direction 1: what is on Leon's wishlist?
mine = db.execute("""
  SELECT p.name, p.price FROM wishlist w JOIN products p ON p.id = w.product_id
  WHERE w.customer_id = ? ORDER BY w.added_at""", (1,)).fetchall()
print("Leon's wishlist:", ", ".join(f"{n} ({p})" for n, p in mine))

# Direction 2: who wants the Power Bank? Same table, other column.
fans = db.execute("""
  SELECT c.name FROM wishlist w JOIN customers c ON c.id = w.customer_id
  WHERE w.product_id = ? ORDER BY c.name""", (101,)).fetchall()
print("Power Bank is wished by:", ", ".join(n for (n,) in fans))

# A price change shows up everywhere at once: the wishlist holds only ids.
db.execute("UPDATE products SET price = 1350 WHERE id = 101")
(price,) = db.execute("SELECT p.price FROM wishlist w JOIN products p ON p.id = w.product_id WHERE w.customer_id = 1 AND w.product_id = 101").fetchone()
print("after a price cut, Leon sees:", price)

# The composite primary key refuses the same pair twice.
try:
    db.execute("INSERT INTO wishlist VALUES (1, 101, '2026-12-09')")
except sqlite3.IntegrityError as e:
    print("add Power Bank again:", e)`,
  input: `$ python junction.py`,
  output: `Leon's wishlist: Power Bank (1500), Cotton Panjabi (2200)
Power Bank is wished by: Leon, Mitu, Rafi
after a price cut, Leon sees: 1350
add Power Bank again: UNIQUE constraint failed: wishlist.customer_id, wishlist.product_id`,
  note: `শুধু built-in SQLite; node:sqlite-এর জন্য Node 22.5 বা নতুন। PostgreSQL-এ একই table আর query হুবহু চলে।`,
};

export const districtCode = `// Many-to-one: the customer's district as free text versus as an id into one list.
const typed = ['Dhaka', 'dhaka', 'Dhaka ', 'ঢাকা', 'Dhaka City', 'Chattogram', 'Chittagong', 'Mirpur', 'Mirpur'];
const fee: Record<string, number> = { Dhaka: 60, Chattogram: 120 }; // delivery charge by district

// Free text: every spelling becomes its own "district".
const groups = new Map<string, number>();
for (const t of typed) groups.set(t, (groups.get(t) ?? 0) + 1);
console.log(\`free text: \${typed.length} customers, \${groups.size} different "districts"\`);
const missing = typed.filter((t) => fee[t] === undefined);
console.log(\`  delivery fee not found for \${missing.length}: \${[...new Set(missing)].map((m) => JSON.stringify(m)).join(', ')}\`);

// One list, one place for every fact about a district. Customers store only the id.
const districts = new Map([
  [26, { en: 'Dhaka', bn: 'ঢাকা', division: 'Dhaka', fee: 60 }],
  [15, { en: 'Chattogram', bn: 'চট্টগ্রাম', division: 'Chattogram', fee: 120 }],
  [50, { en: 'Kushtia', bn: 'কুষ্টিয়া', division: 'Khulna', fee: 130 }],
]);
// "Mirpur" was two places: an area of Dhaka and an upazila of Kushtia. A drop-down forces one choice.
const chosen = [26, 26, 26, 26, 26, 15, 15, 26, 50];
const counts = new Map<number, number>();
for (const id of chosen) counts.set(id, (counts.get(id) ?? 0) + 1);
console.log(\`with ids: \${chosen.length} customers, \${counts.size} districts\`);
for (const [id, n] of counts) {
  const d = districts.get(id)!;
  console.log(\`  \${id} \${d.en} / \${d.bn}: \${n} customer(s), fee \${d.fee}, division \${d.division}\`);
}`;

export const districtInput = `$ npx tsx district.ts`;

export const districtOutput = `free text: 9 customers, 8 different "districts"
  delivery fee not found for 7: "dhaka", "Dhaka ", "ঢাকা", "Dhaka City", "Chittagong", "Mirpur"
with ids: 9 customers, 3 districts
  26 Dhaka / ঢাকা: 6 customer(s), fee 60, division Dhaka
  15 Chattogram / চট্টগ্রাম: 2 customer(s), fee 120, division Chattogram
  50 Kushtia / কুষ্টিয়া: 1 customer(s), fee 130, division Khulna`;

export const districtPython = {
  code: `# Many-to-one: the customer's district as free text versus as an id into one list.
import json

typed = ["Dhaka", "dhaka", "Dhaka ", "ঢাকা", "Dhaka City", "Chattogram", "Chittagong", "Mirpur", "Mirpur"]
fee = {"Dhaka": 60, "Chattogram": 120}  # delivery charge by district

# Free text: every spelling becomes its own "district".
groups = {}
for t in typed:
    groups[t] = groups.get(t, 0) + 1
print(f'free text: {len(typed)} customers, {len(groups)} different "districts"')
missing = [t for t in typed if t not in fee]
unique = list(dict.fromkeys(missing))
print(f"  delivery fee not found for {len(missing)}: {', '.join(json.dumps(m, ensure_ascii=False) for m in unique)}")

# One list, one place for every fact about a district. Customers store only the id.
districts = {
    26: {"en": "Dhaka", "bn": "ঢাকা", "division": "Dhaka", "fee": 60},
    15: {"en": "Chattogram", "bn": "চট্টগ্রাম", "division": "Chattogram", "fee": 120},
    50: {"en": "Kushtia", "bn": "কুষ্টিয়া", "division": "Khulna", "fee": 130},
}
# "Mirpur" was two places: an area of Dhaka and an upazila of Kushtia. A drop-down forces one choice.
chosen = [26, 26, 26, 26, 26, 15, 15, 26, 50]
counts = {}
for id in chosen:
    counts[id] = counts.get(id, 0) + 1
print(f"with ids: {len(chosen)} customers, {len(counts)} districts")
for id, n in counts.items():
    d = districts[id]
    print(f"  {id} {d['en']} / {d['bn']}: {n} customer(s), fee {d['fee']}, division {d['division']}")`,
  input: `$ python district.py`,
  output: `free text: 9 customers, 8 different "districts"
  delivery fee not found for 7: "dhaka", "Dhaka ", "ঢাকা", "Dhaka City", "Chittagong", "Mirpur"
with ids: 9 customers, 3 districts
  26 Dhaka / ঢাকা: 6 customer(s), fee 60, division Dhaka
  15 Chattogram / চট্টগ্রাম: 2 customer(s), fee 120, division Chattogram
  50 Kushtia / কুষ্টিয়া: 1 customer(s), fee 130, division Khulna`,
  note: `কোনো database নেই, শুধু দুটো তালিকা। জেলার id আর delivery charge উদাহরণ।`,
};

export const schemaCode = `import { DatabaseSync } from 'node:sqlite';

// Schema-on-read: old and new documents live side by side, and the reading code copes.
const users = [
  { _id: 1, name: 'Leon Ahmed' },                       // written before the change
  { _id: 2, firstName: 'Mitu', lastName: 'Rahman' },    // written after
];
function readUser(doc: { _id: number; name?: string; firstName?: string; lastName?: string }) {
  if (doc.firstName === undefined && doc.name !== undefined) {
    const [first, ...rest] = doc.name.split(' ');      // documents from before the change
    return { id: doc._id, firstName: first, lastName: rest.join(' ') };
  }
  return { id: doc._id, firstName: doc.firstName, lastName: doc.lastName };
}
console.log('schema-on-read:');
for (const u of users) console.log(' ', JSON.stringify(readUser(u)));

// Schema-on-write: the database knows the shape and refuses data that does not fit.
const db = new DatabaseSync(':memory:');
db.exec(\`CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT;
         INSERT INTO users VALUES (1, 'Leon Ahmed'), (2, 'Mitu Rahman');\`);
// The migration: add columns, then fill them for every existing row.
db.exec(\`ALTER TABLE users ADD COLUMN first_name TEXT;
         ALTER TABLE users ADD COLUMN last_name TEXT;\`);
const filled = db.prepare(\`UPDATE users SET first_name = substr(name, 1, instr(name, ' ') - 1),
                                            last_name  = substr(name, instr(name, ' ') + 1)\`).run();
console.log(\`schema-on-write: migration rewrote \${filled.changes} rows\`);
for (const r of db.prepare('SELECT id, first_name, last_name FROM users').all() as { id: number; first_name: string; last_name: string }[]) {
  console.log(\`  \${r.id} \${r.first_name} | \${r.last_name}\`);
}
for (const bad of ["INSERT INTO users (id, name) VALUES ('three', 'Rafi')", 'INSERT INTO users (id) VALUES (4)']) {
  try {
    db.exec(bad);
  } catch (e) {
    console.log(\`  refused: \${(e as Error).message}\`);
  }
}`;

export const schemaInput = `$ npx tsx schema.ts`;

export const schemaOutput = `schema-on-read:
  {"id":1,"firstName":"Leon","lastName":"Ahmed"}
  {"id":2,"firstName":"Mitu","lastName":"Rahman"}
schema-on-write: migration rewrote 2 rows
  1 Leon | Ahmed
  2 Mitu | Rahman
  refused: datatype mismatch
  refused: NOT NULL constraint failed: users.name`;

export const schemaPython = {
  code: `# Schema-on-read: old and new documents live side by side, and the reading code copes.
import json
import sqlite3

users = [
    {"_id": 1, "name": "Leon Ahmed"},                      # written before the change
    {"_id": 2, "firstName": "Mitu", "lastName": "Rahman"},  # written after
]


def read_user(doc):
    if "firstName" not in doc and "name" in doc:
        first, *rest = doc["name"].split(" ")  # documents from before the change
        return {"id": doc["_id"], "firstName": first, "lastName": " ".join(rest)}
    return {"id": doc["_id"], "firstName": doc["firstName"], "lastName": doc["lastName"]}


print("schema-on-read:")
for u in users:
    print(" ", json.dumps(read_user(u), separators=(",", ":")))

# Schema-on-write: the database knows the shape and refuses data that does not fit.
db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT;
                    INSERT INTO users VALUES (1, 'Leon Ahmed'), (2, 'Mitu Rahman');""")
# The migration: add columns, then fill them for every existing row.
db.executescript("""ALTER TABLE users ADD COLUMN first_name TEXT;
                    ALTER TABLE users ADD COLUMN last_name TEXT;""")
cur = db.execute("""UPDATE users SET first_name = substr(name, 1, instr(name, ' ') - 1),
                                     last_name  = substr(name, instr(name, ' ') + 1)""")
print(f"schema-on-write: migration rewrote {cur.rowcount} rows")
for id, first, last in db.execute("SELECT id, first_name, last_name FROM users"):
    print(f"  {id} {first} | {last}")
for bad in ["INSERT INTO users (id, name) VALUES ('three', 'Rafi')", "INSERT INTO users (id) VALUES (4)"]:
    try:
        db.execute(bad)
    except sqlite3.Error as e:
        print(f"  refused: {e}")`,
  input: `$ python schema.py`,
  output: `schema-on-read:
  {"id":1,"firstName":"Leon","lastName":"Ahmed"}
  {"id":2,"firstName":"Mitu","lastName":"Rahman"}
schema-on-write: migration rewrote 2 rows
  1 Leon | Ahmed
  2 Mitu | Rahman
  refused: datatype mismatch
  refused: NOT NULL constraint failed: users.name`,
  note: `প্রথম অংশে array-টা document store-এর জায়গায়। দ্বিতীয় অংশে SQLite-এর STRICT table, যাতে PostgreSQL-এর মতো type যাচাই হয়; সাধারণ SQLite table type নিয়ে ঢিলেঢালা।`,
};
