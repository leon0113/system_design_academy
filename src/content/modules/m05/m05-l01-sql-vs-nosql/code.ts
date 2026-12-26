/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const relationalCode = `// One order in four tables, read back with one JOIN, then turned into the object the page needs.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE sellers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL,
                         seller_id INTEGER NOT NULL REFERENCES sellers(id));
  CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT NOT NULL, placed_at TEXT NOT NULL);
  CREATE TABLE order_items (order_id INTEGER NOT NULL REFERENCES orders(id),
                            product_id INTEGER NOT NULL REFERENCES products(id),
                            qty INTEGER NOT NULL, unit_price INTEGER NOT NULL);
  INSERT INTO sellers VALUES (1, 'Dhaka Gadgets'), (2, 'Rong Fashion');
  INSERT INTO products VALUES (101, 'Power Bank', 1500, 1), (102, 'USB-C Cable', 350, 1),
                              (103, 'Cotton Panjabi', 2200, 2);
  INSERT INTO orders VALUES (5001, 'Leon', '2026-12-20');
  INSERT INTO order_items VALUES (5001, 101, 1, 1500), (5001, 102, 2, 350), (5001, 103, 1, 2200);
\`);

type Row = { id: number; customer: string; placed_at: string; product: string; seller: string; qty: number; unit_price: number };
const rows = db.prepare(\`
  SELECT o.id, o.customer, o.placed_at, p.name AS product, s.name AS seller, i.qty, i.unit_price
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  JOIN products p ON p.id = i.product_id
  JOIN sellers s ON s.id = p.seller_id
  WHERE o.id = ?\`).all(5001) as Row[];

console.log(\`JOIN returned \${rows.length} flat rows:\`);
for (const r of rows) {
  console.log(\`  \${r.id} | \${r.customer} | \${r.placed_at} | \${r.product.padEnd(14)} | \${r.seller.padEnd(13)} | \${r.qty} | \${r.unit_price}\`);
}

// The ORM's job: fold the repeated order columns back into one nested object.
const first = rows[0]!;
const order = {
  id: first.id,
  customer: first.customer,
  placedAt: first.placed_at,
  items: rows.map((r) => ({ product: r.product, seller: r.seller, qty: r.qty, unitPrice: r.unit_price })),
  total: rows.reduce((sum, r) => sum + r.qty * r.unit_price, 0),
};
console.log('object for the page:');
console.log(JSON.stringify(order, null, 2));`;

export const relationalInput = `$ npx tsx relational.ts`;

export const relationalOutput = `JOIN returned 3 flat rows:
  5001 | Leon | 2026-12-20 | Power Bank     | Dhaka Gadgets | 1 | 1500
  5001 | Leon | 2026-12-20 | USB-C Cable    | Dhaka Gadgets | 2 | 350
  5001 | Leon | 2026-12-20 | Cotton Panjabi | Rong Fashion  | 1 | 2200
object for the page:
{
  "id": 5001,
  "customer": "Leon",
  "placedAt": "2026-12-20",
  "items": [
    {
      "product": "Power Bank",
      "seller": "Dhaka Gadgets",
      "qty": 1,
      "unitPrice": 1500
    },
    {
      "product": "USB-C Cable",
      "seller": "Dhaka Gadgets",
      "qty": 2,
      "unitPrice": 350
    },
    {
      "product": "Cotton Panjabi",
      "seller": "Rong Fashion",
      "qty": 1,
      "unitPrice": 2200
    }
  ],
  "total": 4400
}`;

export const relationalPython = {
  code: `# One order in four tables, read back with one JOIN, then turned into the object the page needs.
import json
import sqlite3

db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row
db.executescript("""
  CREATE TABLE sellers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL,
                         seller_id INTEGER NOT NULL REFERENCES sellers(id));
  CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT NOT NULL, placed_at TEXT NOT NULL);
  CREATE TABLE order_items (order_id INTEGER NOT NULL REFERENCES orders(id),
                            product_id INTEGER NOT NULL REFERENCES products(id),
                            qty INTEGER NOT NULL, unit_price INTEGER NOT NULL);
  INSERT INTO sellers VALUES (1, 'Dhaka Gadgets'), (2, 'Rong Fashion');
  INSERT INTO products VALUES (101, 'Power Bank', 1500, 1), (102, 'USB-C Cable', 350, 1),
                              (103, 'Cotton Panjabi', 2200, 2);
  INSERT INTO orders VALUES (5001, 'Leon', '2026-12-20');
  INSERT INTO order_items VALUES (5001, 101, 1, 1500), (5001, 102, 2, 350), (5001, 103, 1, 2200);
""")

rows = db.execute("""
  SELECT o.id, o.customer, o.placed_at, p.name AS product, s.name AS seller, i.qty, i.unit_price
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  JOIN products p ON p.id = i.product_id
  JOIN sellers s ON s.id = p.seller_id
  WHERE o.id = ?""", (5001,)).fetchall()

print(f"JOIN returned {len(rows)} flat rows:")
for r in rows:
    print(f"  {r['id']} | {r['customer']} | {r['placed_at']} | {r['product']:<14} | {r['seller']:<13} | {r['qty']} | {r['unit_price']}")

# The ORM's job: fold the repeated order columns back into one nested object.
first = rows[0]
order = {
    "id": first["id"],
    "customer": first["customer"],
    "placedAt": first["placed_at"],
    "items": [{"product": r["product"], "seller": r["seller"], "qty": r["qty"], "unitPrice": r["unit_price"]} for r in rows],
    "total": sum(r["qty"] * r["unit_price"] for r in rows),
}
print("object for the page:")
print(json.dumps(order, indent=2, ensure_ascii=False))`,
  input: `$ python relational.py`,
  output: `JOIN returned 3 flat rows:
  5001 | Leon | 2026-12-20 | Power Bank     | Dhaka Gadgets | 1 | 1500
  5001 | Leon | 2026-12-20 | USB-C Cable    | Dhaka Gadgets | 2 | 350
  5001 | Leon | 2026-12-20 | Cotton Panjabi | Rong Fashion  | 1 | 2200
object for the page:
{
  "id": 5001,
  "customer": "Leon",
  "placedAt": "2026-12-20",
  "items": [
    {
      "product": "Power Bank",
      "seller": "Dhaka Gadgets",
      "qty": 1,
      "unitPrice": 1500
    },
    {
      "product": "USB-C Cable",
      "seller": "Dhaka Gadgets",
      "qty": 2,
      "unitPrice": 350
    },
    {
      "product": "Cotton Panjabi",
      "seller": "Rong Fashion",
      "qty": 1,
      "unitPrice": 2200
    }
  ],
  "total": 4400
}`,
  note: `শুধু built-in SQLite (Node-এ node:sqlite, Python-এ sqlite3), কোনো install লাগে না। PostgreSQL বা MySQL-এ একই SQL প্রায় হুবহু চলে। node:sqlite-এর জন্য Node 22.5 বা নতুন লাগে; এটা এখনো experimental, তাই একটা warning দেখাবে।`,
};

export const documentCode = `// The same order as one document, plus what a seller rename costs when the name is copied inside.
const orders = new Map<number, string>(); // _id -> encoded document, the way a document store keeps it

function makeOrder(id: number) {
  return {
    _id: id,
    customer: 'Leon',
    placedAt: '2026-12-20',
    items: [
      { productId: 101, product: 'Power Bank', seller: 'Dhaka Gadgets', qty: 1, unitPrice: 1500 },
      { productId: 103, product: 'Cotton Panjabi', seller: 'Rong Fashion', qty: 1, unitPrice: 2200 },
    ],
  };
}
// 3,000 orders hold at least one item from Dhaka Gadgets.
for (let id = 5001; id <= 8000; id++) orders.set(id, JSON.stringify(makeOrder(id)));

// Order page: one lookup by _id, and everything is already in it.
const text = orders.get(5001)!;
const page = JSON.parse(text);
console.log(\`order page: 1 lookup, \${Buffer.byteLength(text)} bytes, \${page.items.length} items\`);
for (const it of page.items) console.log(\`  \${it.product} from \${it.seller}: \${it.qty} x \${it.unitPrice}\`);

// Seller rename: every document with a copy must be rewritten. Suppose the job dies after 1,200.
let rewritten = 0;
for (const [id, doc] of orders) {
  if (rewritten === 1200) break; // the process crashed here
  const o = JSON.parse(doc);
  for (const it of o.items) if (it.seller === 'Dhaka Gadgets') it.seller = 'Dhaka Gadget House';
  orders.set(id, JSON.stringify(o));
  rewritten++;
}
let oldName = 0;
let newName = 0;
for (const doc of orders.values()) {
  if (doc.includes('"Dhaka Gadgets"')) oldName++;
  else newName++;
}
console.log(\`rename: \${orders.size} documents to rewrite, crash after \${rewritten}\`);
console.log(\`  now \${newName} show the new name, \${oldName} still show the old one\`);
console.log('relational: UPDATE sellers SET name = ... WHERE id = 1 -> 1 row');`;

export const documentInput = `$ npx tsx document.ts`;

export const documentOutput = `order page: 1 lookup, 249 bytes, 2 items
  Power Bank from Dhaka Gadgets: 1 x 1500
  Cotton Panjabi from Rong Fashion: 1 x 2200
rename: 3000 documents to rewrite, crash after 1200
  now 1200 show the new name, 1800 still show the old one
relational: UPDATE sellers SET name = ... WHERE id = 1 -> 1 row`;

export const documentPython = {
  code: `# The same order as one document, plus what a seller rename costs when the name is copied inside.
import json

orders = {}  # _id -> encoded document, the way a document store keeps it


def make_order(id):
    return {
        "_id": id,
        "customer": "Leon",
        "placedAt": "2026-12-20",
        "items": [
            {"productId": 101, "product": "Power Bank", "seller": "Dhaka Gadgets", "qty": 1, "unitPrice": 1500},
            {"productId": 103, "product": "Cotton Panjabi", "seller": "Rong Fashion", "qty": 1, "unitPrice": 2200},
        ],
    }


def encode(doc):
    return json.dumps(doc, separators=(",", ":"), ensure_ascii=False)


# 3,000 orders hold at least one item from Dhaka Gadgets.
for id in range(5001, 8001):
    orders[id] = encode(make_order(id))

# Order page: one lookup by _id, and everything is already in it.
text = orders[5001]
page = json.loads(text)
print(f"order page: 1 lookup, {len(text.encode())} bytes, {len(page['items'])} items")
for it in page["items"]:
    print(f"  {it['product']} from {it['seller']}: {it['qty']} x {it['unitPrice']}")

# Seller rename: every document with a copy must be rewritten. Suppose the job dies after 1,200.
rewritten = 0
for id, doc in orders.items():
    if rewritten == 1200:
        break  # the process crashed here
    o = json.loads(doc)
    for it in o["items"]:
        if it["seller"] == "Dhaka Gadgets":
            it["seller"] = "Dhaka Gadget House"
    orders[id] = encode(o)
    rewritten += 1

old_name = sum(1 for doc in orders.values() if '"Dhaka Gadgets"' in doc)
new_name = len(orders) - old_name
print(f"rename: {len(orders)} documents to rewrite, crash after {rewritten}")
print(f"  now {new_name} show the new name, {old_name} still show the old one")
print("relational: UPDATE sellers SET name = ... WHERE id = 1 -> 1 row")`,
  input: `$ python document.py`,
  output: `order page: 1 lookup, 249 bytes, 2 items
  Power Bank from Dhaka Gadgets: 1 x 1500
  Cotton Panjabi from Rong Fashion: 1 x 2200
rename: 3000 documents to rewrite, crash after 1200
  now 1200 show the new name, 1800 still show the old one
relational: UPDATE sellers SET name = ... WHERE id = 1 -> 1 row`,
  note: `Map বা dict এখানে document store-এর জায়গায়, প্রতিটা document একটা encoded লেখা হিসেবে রাখা। আসল MongoDB-তে Node-এ mongodb বা mongoose package, Python-এ pymongo দিয়ে findOne আর updateMany।`,
};

export const jsoncolCode = `// Relational and document ideas together: fixed columns for what every product has,
// a JSON column for what differs by category.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
                                price INTEGER NOT NULL, attributes TEXT NOT NULL)\`);
const insert = db.prepare('INSERT INTO products VALUES (?, ?, ?, ?, ?)');
insert.run(201, 'Phone A', 'phone', 18000, JSON.stringify({ ramGb: 8, storageGb: 128 }));
insert.run(202, 'Phone B', 'phone', 12000, JSON.stringify({ ramGb: 4, storageGb: 64 }));
insert.run(203, 'Phone C', 'phone', 24000, JSON.stringify({ ramGb: 12, storageGb: 256 }));
insert.run(204, 'Cotton Panjabi', 'clothing', 2200, JSON.stringify({ size: 'L', fabric: 'cotton' }));

type P = { name: string; price: number; ram: number };
const phones = db.prepare(\`
  SELECT name, price, json_extract(attributes, '$.ramGb') AS ram
  FROM products
  WHERE category = 'phone' AND json_extract(attributes, '$.ramGb') >= 8
  ORDER BY price\`).all() as P[];
console.log('phones with at least 8 GB RAM:');
for (const p of phones) console.log(\`  \${p.name}: \${p.ram} GB, \${p.price} taka\`);

const shirt = db.prepare('SELECT attributes FROM products WHERE id = 204').get() as { attributes: string };
console.log(\`panjabi attributes: \${shirt.attributes}\`);`;

export const jsoncolInput = `$ npx tsx jsoncol.ts`;

export const jsoncolOutput = `phones with at least 8 GB RAM:
  Phone A: 8 GB, 18000 taka
  Phone C: 12 GB, 24000 taka
panjabi attributes: {"size":"L","fabric":"cotton"}`;

export const jsoncolPython = {
  code: `# Relational and document ideas together: fixed columns for what every product has,
# a JSON column for what differs by category.
import json
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("""CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
                                     price INTEGER NOT NULL, attributes TEXT NOT NULL)""")


def enc(d):
    return json.dumps(d, separators=(",", ":"))


db.executemany("INSERT INTO products VALUES (?, ?, ?, ?, ?)", [
    (201, "Phone A", "phone", 18000, enc({"ramGb": 8, "storageGb": 128})),
    (202, "Phone B", "phone", 12000, enc({"ramGb": 4, "storageGb": 64})),
    (203, "Phone C", "phone", 24000, enc({"ramGb": 12, "storageGb": 256})),
    (204, "Cotton Panjabi", "clothing", 2200, enc({"size": "L", "fabric": "cotton"})),
])

phones = db.execute("""
  SELECT name, price, json_extract(attributes, '$.ramGb') AS ram
  FROM products
  WHERE category = 'phone' AND json_extract(attributes, '$.ramGb') >= 8
  ORDER BY price""").fetchall()
print("phones with at least 8 GB RAM:")
for name, price, ram in phones:
    print(f"  {name}: {ram} GB, {price} taka")

(attrs,) = db.execute("SELECT attributes FROM products WHERE id = 204").fetchone()
print(f"panjabi attributes: {attrs}")`,
  input: `$ python jsoncol.py`,
  output: `phones with at least 8 GB RAM:
  Phone A: 8 GB, 18000 taka
  Phone C: 12 GB, 24000 taka
panjabi attributes: {"size":"L","fabric":"cotton"}`,
  note: `SQLite-এ json_extract; PostgreSQL-এ একই কাজ JSONB column আর attributes->>'ramGb' দিয়ে, দ্রুত করতে GIN index।`,
};
