/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const anomaliesCode = `// One flat table that copies seller details into every product row, versus two tables.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE products_flat (id INTEGER PRIMARY KEY, name TEXT, price INTEGER,
                              seller_name TEXT, seller_phone TEXT);
  INSERT INTO products_flat VALUES
    (101, 'Power Bank', 1500, 'Dhaka Gadgets', '01700-000001'),
    (102, 'USB-C Cable', 350, 'Dhaka Gadgets', '01700-000001'),
    (103, 'Cotton Panjabi', 2200, 'Rong Fashion', '01800-000002');
\`);
type Phone = { seller_name: string; phones: number };
const phones = () => db.prepare(\`SELECT seller_name, COUNT(DISTINCT seller_phone) AS phones
                                 FROM products_flat GROUP BY seller_name ORDER BY seller_name\`).all() as Phone[];

// Update anomaly: the edit form for product 101 changes "its" seller phone.
db.exec("UPDATE products_flat SET seller_phone = '01700-999999' WHERE id = 101");
console.log('flat, after editing one row:');
for (const p of phones()) console.log(\`  \${p.seller_name}: \${p.phones} different phone number(s)\`);

// Delete anomaly: Rong Fashion's only product is removed, and the seller vanishes with it.
db.exec('DELETE FROM products_flat WHERE id = 103');
console.log(\`  sellers left after deleting product 103: \${phones().map((p) => p.seller_name).join(', ')}\`);
// Insert anomaly: a new seller with no product yet has no row to live in.
console.log('  a new seller with no products: nowhere to store them');

// Normalized: seller facts live once, in their own table.
db.exec(\`
  CREATE TABLE sellers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL);
  CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER,
                         seller_id INTEGER NOT NULL REFERENCES sellers(id));
  INSERT INTO sellers VALUES (1, 'Dhaka Gadgets', '01700-000001'), (2, 'Rong Fashion', '01800-000002'),
                             (3, 'Nakshi Craft', '01900-000003');
  INSERT INTO products VALUES (101, 'Power Bank', 1500, 1), (102, 'USB-C Cable', 350, 1), (103, 'Cotton Panjabi', 2200, 2);
  UPDATE sellers SET phone = '01700-999999' WHERE id = 1;
  DELETE FROM products WHERE id = 103;
\`);
const rows = db.prepare(\`SELECT s.name, s.phone, COUNT(p.id) AS products FROM sellers s
                         LEFT JOIN products p ON p.seller_id = s.id GROUP BY s.id ORDER BY s.id\`).all() as { name: string; phone: string; products: number }[];
console.log('normalized, after the same changes:');
for (const r of rows) console.log(\`  \${r.name}: \${r.phone}, \${r.products} product(s)\`);`;

export const anomaliesInput = `$ npx tsx anomalies.ts`;

export const anomaliesOutput = `flat, after editing one row:
  Dhaka Gadgets: 2 different phone number(s)
  Rong Fashion: 1 different phone number(s)
  sellers left after deleting product 103: Dhaka Gadgets
  a new seller with no products: nowhere to store them
normalized, after the same changes:
  Dhaka Gadgets: 01700-999999, 2 product(s)
  Rong Fashion: 01800-000002, 0 product(s)
  Nakshi Craft: 01900-000003, 0 product(s)`;

export const anomaliesPython = {
  code: `# One flat table that copies seller details into every product row, versus two tables.
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
  CREATE TABLE products_flat (id INTEGER PRIMARY KEY, name TEXT, price INTEGER,
                              seller_name TEXT, seller_phone TEXT);
  INSERT INTO products_flat VALUES
    (101, 'Power Bank', 1500, 'Dhaka Gadgets', '01700-000001'),
    (102, 'USB-C Cable', 350, 'Dhaka Gadgets', '01700-000001'),
    (103, 'Cotton Panjabi', 2200, 'Rong Fashion', '01800-000002');
""")


def phones():
    return db.execute("""SELECT seller_name, COUNT(DISTINCT seller_phone) AS phones
                         FROM products_flat GROUP BY seller_name ORDER BY seller_name""").fetchall()


# Update anomaly: the edit form for product 101 changes "its" seller phone.
db.execute("UPDATE products_flat SET seller_phone = '01700-999999' WHERE id = 101")
print("flat, after editing one row:")
for name, n in phones():
    print(f"  {name}: {n} different phone number(s)")

# Delete anomaly: Rong Fashion's only product is removed, and the seller vanishes with it.
db.execute("DELETE FROM products_flat WHERE id = 103")
print(f"  sellers left after deleting product 103: {', '.join(name for name, _ in phones())}")
# Insert anomaly: a new seller with no product yet has no row to live in.
print("  a new seller with no products: nowhere to store them")

# Normalized: seller facts live once, in their own table.
db.executescript("""
  CREATE TABLE sellers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL);
  CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER,
                         seller_id INTEGER NOT NULL REFERENCES sellers(id));
  INSERT INTO sellers VALUES (1, 'Dhaka Gadgets', '01700-000001'), (2, 'Rong Fashion', '01800-000002'),
                             (3, 'Nakshi Craft', '01900-000003');
  INSERT INTO products VALUES (101, 'Power Bank', 1500, 1), (102, 'USB-C Cable', 350, 1), (103, 'Cotton Panjabi', 2200, 2);
  UPDATE sellers SET phone = '01700-999999' WHERE id = 1;
  DELETE FROM products WHERE id = 103;
""")
rows = db.execute("""SELECT s.name, s.phone, COUNT(p.id) AS products FROM sellers s
                     LEFT JOIN products p ON p.seller_id = s.id GROUP BY s.id ORDER BY s.id""").fetchall()
print("normalized, after the same changes:")
for name, phone, n in rows:
    print(f"  {name}: {phone}, {n} product(s)")`,
  input: `$ python anomalies.py`,
  output: `flat, after editing one row:
  Dhaka Gadgets: 2 different phone number(s)
  Rong Fashion: 1 different phone number(s)
  sellers left after deleting product 103: Dhaka Gadgets
  a new seller with no products: nowhere to store them
normalized, after the same changes:
  Dhaka Gadgets: 01700-999999, 2 product(s)
  Rong Fashion: 01800-000002, 0 product(s)
  Nakshi Craft: 01900-000003, 0 product(s)`,
  note: `শুধু built-in SQLite; node:sqlite-এর জন্য Node 22.5 বা নতুন। Phone নম্বরগুলো বানানো।`,
};

export const counterCode = `// A denormalized review counter: how it drifts, and how to keep it right.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE products (id INTEGER PRIMARY KEY, review_count INTEGER NOT NULL, rating_sum INTEGER NOT NULL);
  CREATE TABLE reviews (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, rating INTEGER NOT NULL);
  CREATE INDEX reviews_by_product ON reviews (product_id);
  INSERT INTO products VALUES (101, 0, 0);
\`);
const show = (label: string) => {
  const p = db.prepare('SELECT review_count AS n, rating_sum AS s FROM products WHERE id = 101').get() as { n: number; s: number };
  const t = db.prepare('SELECT COUNT(*) AS n FROM reviews WHERE product_id = 101').get() as { n: number };
  console.log(\`\${label.padEnd(34)} counter \${p.n}, real \${t.n}, average \${(p.s / p.n).toFixed(2)}\`);
};

// 1. Two separate statements. A crash between them leaves the counter behind.
function addReviewNoTx(rating: number, crashBetween = false) {
  db.prepare('INSERT INTO reviews (product_id, rating) VALUES (101, ?)').run(rating);
  if (crashBetween) return; // the process died here
  db.prepare('UPDATE products SET review_count = review_count + 1, rating_sum = rating_sum + ? WHERE id = 101').run(rating);
}
addReviewNoTx(5);
addReviewNoTx(4);
addReviewNoTx(1, true);
show('separate writes, one crash:');

// 2. Both writes in one transaction: all or nothing.
function addReviewTx(rating: number, crashBetween = false) {
  db.exec('BEGIN');
  try {
    db.prepare('INSERT INTO reviews (product_id, rating) VALUES (101, ?)').run(rating);
    if (crashBetween) throw new Error('crash');
    db.prepare('UPDATE products SET review_count = review_count + 1, rating_sum = rating_sum + ? WHERE id = 101').run(rating);
    db.exec('COMMIT');
  } catch {
    db.exec('ROLLBACK');
  }
}
addReviewTx(3, true);
addReviewTx(4);
show('one transaction, one crash:');

// 3. Read-modify-write from two app servers at once loses an update.
const a = (db.prepare('SELECT review_count AS n FROM products WHERE id = 101').get() as { n: number }).n;
const b = (db.prepare('SELECT review_count AS n FROM products WHERE id = 101').get() as { n: number }).n;
db.prepare('UPDATE products SET review_count = ? WHERE id = 101').run(a + 1);
db.prepare('UPDATE products SET review_count = ? WHERE id = 101').run(b + 1);
console.log(\`two servers each add 1 to \${a}: counter is now \${b + 1}, not \${a + 2}\`);

// 4. Repair: recompute the derived numbers from the source of truth.
db.exec(\`UPDATE products SET
           review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = 101),
           rating_sum   = (SELECT SUM(rating) FROM reviews WHERE product_id = 101)
         WHERE id = 101\`);
show('after recount from reviews:');`;

export const counterInput = `$ npx tsx counter.ts`;

export const counterOutput = `separate writes, one crash:        counter 2, real 3, average 4.50
one transaction, one crash:        counter 3, real 4, average 4.33
two servers each add 1 to 3: counter is now 4, not 5
after recount from reviews:        counter 4, real 4, average 3.50`;

export const counterPython = {
  code: `# A denormalized review counter: how it drifts, and how to keep it right.
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)  # we issue BEGIN/COMMIT ourselves
db.executescript("""
  CREATE TABLE products (id INTEGER PRIMARY KEY, review_count INTEGER NOT NULL, rating_sum INTEGER NOT NULL);
  CREATE TABLE reviews (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, rating INTEGER NOT NULL);
  CREATE INDEX reviews_by_product ON reviews (product_id);
  INSERT INTO products VALUES (101, 0, 0);
""")


def show(label):
    n, s = db.execute("SELECT review_count, rating_sum FROM products WHERE id = 101").fetchone()
    (t,) = db.execute("SELECT COUNT(*) FROM reviews WHERE product_id = 101").fetchone()
    print(f"{label:<34} counter {n}, real {t}, average {s / n:.2f}")


# 1. Two separate statements. A crash between them leaves the counter behind.
def add_review_no_tx(rating, crash_between=False):
    db.execute("INSERT INTO reviews (product_id, rating) VALUES (101, ?)", (rating,))
    if crash_between:
        return  # the process died here
    db.execute("UPDATE products SET review_count = review_count + 1, rating_sum = rating_sum + ? WHERE id = 101", (rating,))


add_review_no_tx(5)
add_review_no_tx(4)
add_review_no_tx(1, True)
show("separate writes, one crash:")


# 2. Both writes in one transaction: all or nothing.
def add_review_tx(rating, crash_between=False):
    db.execute("BEGIN")
    try:
        db.execute("INSERT INTO reviews (product_id, rating) VALUES (101, ?)", (rating,))
        if crash_between:
            raise RuntimeError("crash")
        db.execute("UPDATE products SET review_count = review_count + 1, rating_sum = rating_sum + ? WHERE id = 101", (rating,))
        db.execute("COMMIT")
    except RuntimeError:
        db.execute("ROLLBACK")


add_review_tx(3, True)
add_review_tx(4)
show("one transaction, one crash:")

# 3. Read-modify-write from two app servers at once loses an update.
(a,) = db.execute("SELECT review_count FROM products WHERE id = 101").fetchone()
(b,) = db.execute("SELECT review_count FROM products WHERE id = 101").fetchone()
db.execute("UPDATE products SET review_count = ? WHERE id = 101", (a + 1,))
db.execute("UPDATE products SET review_count = ? WHERE id = 101", (b + 1,))
print(f"two servers each add 1 to {a}: counter is now {b + 1}, not {a + 2}")

# 4. Repair: recompute the derived numbers from the source of truth.
db.execute("""UPDATE products SET
                review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = 101),
                rating_sum   = (SELECT SUM(rating) FROM reviews WHERE product_id = 101)
              WHERE id = 101""")
show("after recount from reviews:")`,
  input: `$ python counter.py`,
  output: `separate writes, one crash:        counter 2, real 3, average 4.50
one transaction, one crash:        counter 3, real 4, average 4.33
two servers each add 1 to 3: counter is now 4, not 5
after recount from reviews:        counter 4, real 4, average 3.50`,
  note: `Crash আর দুটো server এখানে একই process-এ ক্রম ধরে সাজানো, যাতে ফলাফল প্রতিবার এক হয়। আসল system-এ এগুলো এলোমেলো সময়ে ঘটে।`,
};

export const snapshotCode = `// The price on an order is a fact about the moment of purchase, not a copy to keep in sync.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL);
  CREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER,
                            product_name TEXT NOT NULL, unit_price INTEGER NOT NULL);
  INSERT INTO products VALUES (101, 'Power Bank', 1500), (103, 'Cotton Panjabi', 2200);
  -- Order 5001, placed on 2026-11-20: name and price are copied at the moment of purchase.
  INSERT INTO order_items VALUES (5001, 101, 1, 'Power Bank', 1500), (5001, 103, 2, 'Cotton Panjabi', 2200);
  -- A month later: a sale price on one, a new name on the other.
  UPDATE products SET price = 1200 WHERE id = 101;
  UPDATE products SET name = 'Cotton Panjabi (Eid edition)', price = 2500 WHERE id = 103;
\`);
const total = (sql: string) => (db.prepare(sql).get() as { t: number }).t;
const fromSnapshot = total('SELECT SUM(qty * unit_price) AS t FROM order_items WHERE order_id = 5001');
const fromCurrent = total(\`SELECT SUM(i.qty * p.price) AS t FROM order_items i
                           JOIN products p ON p.id = i.product_id WHERE i.order_id = 5001\`);
console.log(\`invoice total from the order's own prices : \${fromSnapshot} (what the customer paid)\`);
console.log(\`invoice total joined to today's prices    : \${fromCurrent} (wrong)\`);
const lines = db.prepare('SELECT product_name AS n, qty, unit_price AS p FROM order_items WHERE order_id = 5001').all() as { n: string; qty: number; p: number }[];
for (const l of lines) console.log(\`  \${l.qty} x \${l.n} @ \${l.p}\`);`;

export const snapshotInput = `$ npx tsx snapshot.ts`;

export const snapshotOutput = `invoice total from the order's own prices : 5900 (what the customer paid)
invoice total joined to today's prices    : 6200 (wrong)
  1 x Power Bank @ 1500
  2 x Cotton Panjabi @ 2200`;

export const snapshotPython = {
  code: `# The price on an order is a fact about the moment of purchase, not a copy to keep in sync.
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
  CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL);
  CREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER,
                            product_name TEXT NOT NULL, unit_price INTEGER NOT NULL);
  INSERT INTO products VALUES (101, 'Power Bank', 1500), (103, 'Cotton Panjabi', 2200);
  -- Order 5001, placed on 2026-11-20: name and price are copied at the moment of purchase.
  INSERT INTO order_items VALUES (5001, 101, 1, 'Power Bank', 1500), (5001, 103, 2, 'Cotton Panjabi', 2200);
  -- A month later: a sale price on one, a new name on the other.
  UPDATE products SET price = 1200 WHERE id = 101;
  UPDATE products SET name = 'Cotton Panjabi (Eid edition)', price = 2500 WHERE id = 103;
""")
(from_snapshot,) = db.execute("SELECT SUM(qty * unit_price) FROM order_items WHERE order_id = 5001").fetchone()
(from_current,) = db.execute("""SELECT SUM(i.qty * p.price) FROM order_items i
                                JOIN products p ON p.id = i.product_id WHERE i.order_id = 5001""").fetchone()
print(f"invoice total from the order's own prices : {from_snapshot} (what the customer paid)")
print(f"invoice total joined to today's prices    : {from_current} (wrong)")
for name, qty, price in db.execute("SELECT product_name, qty, unit_price FROM order_items WHERE order_id = 5001"):
    print(f"  {qty} x {name} @ {price}")`,
  input: `$ python snapshot.py`,
  output: `invoice total from the order's own prices : 5900 (what the customer paid)
invoice total joined to today's prices    : 6200 (wrong)
  1 x Power Bank @ 1500
  2 x Cotton Panjabi @ 2200`,
  note: `শুধু built-in SQLite। দাম টাকায়, পূর্ণ সংখ্যা হিসেবে।`,
};
