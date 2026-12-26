/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const propertygraphCode = `// A property graph stored in two relational tables: vertices and edges, each with JSON properties.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE vertices (id TEXT PRIMARY KEY, label TEXT NOT NULL, properties TEXT NOT NULL);
  CREATE TABLE edges (
    id INTEGER PRIMARY KEY,
    tail TEXT NOT NULL REFERENCES vertices (id),
    head TEXT NOT NULL REFERENCES vertices (id),
    label TEXT NOT NULL,
    properties TEXT NOT NULL
  );
  CREATE INDEX edges_tails ON edges (tail);
  CREATE INDEX edges_heads ON edges (head);
\`);

const vertex = db.prepare('INSERT INTO vertices VALUES (?, ?, ?)');
const edge = db.prepare('INSERT INTO edges (tail, head, label, properties) VALUES (?, ?, ?, ?)');

// Different kinds of things live in the same two tables.
vertex.run('rahim', 'Customer', JSON.stringify({ name: 'Rahim', city: 'Dhaka' }));
vertex.run('karim', 'Customer', JSON.stringify({ name: 'Karim', city: 'Sylhet' }));
vertex.run('nadia', 'Customer', JSON.stringify({ name: 'Nadia', city: 'Dhaka' }));
vertex.run('p1', 'Product', JSON.stringify({ title: 'Cricket bat', price: 2500 }));
vertex.run('p2', 'Product', JSON.stringify({ title: 'Batting gloves', price: 900 }));
vertex.run('p3', 'Product', JSON.stringify({ title: 'Helmet', price: 3200 }));
vertex.run('s1', 'Seller', JSON.stringify({ shop: 'Sports Corner' }));

edge.run('rahim', 'karim', 'FRIEND_OF', '{}');
edge.run('rahim', 'nadia', 'FRIEND_OF', '{}');
edge.run('rahim', 'p1', 'BOUGHT', JSON.stringify({ day: 3, price: 2500 }));
edge.run('karim', 'p1', 'BOUGHT', JSON.stringify({ day: 5, price: 2400 }));
edge.run('karim', 'p2', 'BOUGHT', JSON.stringify({ day: 5, price: 900 }));
edge.run('nadia', 'p3', 'BOUGHT', JSON.stringify({ day: 8, price: 3200 }));
edge.run('p1', 's1', 'SOLD_BY', '{}');
edge.run('p2', 's1', 'SOLD_BY', '{}');

// 1. Outgoing edges of one vertex: uses the index on tail.
type E = { label: string; head: string; properties: string };
console.log('Rahim ->');
for (const e of db.prepare('SELECT label, head, properties FROM edges WHERE tail = ? ORDER BY id').all('rahim') as E[]) {
  console.log(\`  \${e.label} \${e.head} \${e.properties}\`);
}

// 2. Incoming edges: who bought the cricket bat? Uses the index on head.
const buyers = db.prepare("SELECT tail FROM edges WHERE head = ? AND label = 'BOUGHT' ORDER BY tail").all('p1') as { tail: string }[];
console.log('bought p1:', buyers.map((b) => b.tail).join(', '));

// 3. Two hops: what did Rahim's friends buy that Rahim has not bought?
const alsoBought = db.prepare(\`
  SELECT DISTINCT json_extract(p.properties, '$.title') AS title
  FROM edges f
  JOIN edges b ON b.tail = f.head AND b.label = 'BOUGHT'
  JOIN vertices p ON p.id = b.head
  WHERE f.tail = ? AND f.label = 'FRIEND_OF'
    AND b.head NOT IN (SELECT head FROM edges WHERE tail = ? AND label = 'BOUGHT')
  ORDER BY title
\`).all('rahim', 'rahim') as { title: string }[];
console.log('friends also bought:', alsoBought.map((r) => r.title).join(', '));

// 4. A new kind of relationship needs no schema change: just a new label.
edge.run('nadia', 'p1', 'REVIEWED', JSON.stringify({ stars: 5 }));
const labels = db.prepare('SELECT label, COUNT(*) AS n FROM edges GROUP BY label ORDER BY label').all() as { label: string; n: number }[];
console.log('edge labels:', labels.map((l) => \`\${l.label}=\${l.n}\`).join(' '));

// 5. The plan shows the index is used, not a full scan of edges.
const plan = db.prepare('EXPLAIN QUERY PLAN SELECT head FROM edges WHERE tail = ?').all('rahim') as { detail: string }[];
console.log('plan:', plan.map((p) => p.detail).join(' | '));`;

export const propertygraphInput = `$ npx tsx propertygraph.ts`;

export const propertygraphOutput = `Rahim ->
  FRIEND_OF karim {}
  FRIEND_OF nadia {}
  BOUGHT p1 {"day":3,"price":2500}
bought p1: karim, rahim
friends also bought: Batting gloves, Helmet
edge labels: BOUGHT=4 FRIEND_OF=2 REVIEWED=1 SOLD_BY=2
plan: SEARCH edges USING INDEX edges_tails (tail=?)`;

export const propertygraphPython = {
  code: `# A property graph stored in two relational tables: vertices and edges, each with JSON properties.
import json
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
  CREATE TABLE vertices (id TEXT PRIMARY KEY, label TEXT NOT NULL, properties TEXT NOT NULL);
  CREATE TABLE edges (
    id INTEGER PRIMARY KEY,
    tail TEXT NOT NULL REFERENCES vertices (id),
    head TEXT NOT NULL REFERENCES vertices (id),
    label TEXT NOT NULL,
    properties TEXT NOT NULL
  );
  CREATE INDEX edges_tails ON edges (tail);
  CREATE INDEX edges_heads ON edges (head);
""")


def vertex(vid, label, props):
    db.execute("INSERT INTO vertices VALUES (?, ?, ?)", (vid, label, json.dumps(props, separators=(",", ":"))))


def edge(tail, head, label, props):
    db.execute("INSERT INTO edges (tail, head, label, properties) VALUES (?, ?, ?, ?)",
               (tail, head, label, json.dumps(props, separators=(",", ":"))))


# Different kinds of things live in the same two tables.
vertex("rahim", "Customer", {"name": "Rahim", "city": "Dhaka"})
vertex("karim", "Customer", {"name": "Karim", "city": "Sylhet"})
vertex("nadia", "Customer", {"name": "Nadia", "city": "Dhaka"})
vertex("p1", "Product", {"title": "Cricket bat", "price": 2500})
vertex("p2", "Product", {"title": "Batting gloves", "price": 900})
vertex("p3", "Product", {"title": "Helmet", "price": 3200})
vertex("s1", "Seller", {"shop": "Sports Corner"})

edge("rahim", "karim", "FRIEND_OF", {})
edge("rahim", "nadia", "FRIEND_OF", {})
edge("rahim", "p1", "BOUGHT", {"day": 3, "price": 2500})
edge("karim", "p1", "BOUGHT", {"day": 5, "price": 2400})
edge("karim", "p2", "BOUGHT", {"day": 5, "price": 900})
edge("nadia", "p3", "BOUGHT", {"day": 8, "price": 3200})
edge("p1", "s1", "SOLD_BY", {})
edge("p2", "s1", "SOLD_BY", {})

# 1. Outgoing edges of one vertex: uses the index on tail.
print("Rahim ->")
for label, head, props in db.execute("SELECT label, head, properties FROM edges WHERE tail = ? ORDER BY id", ("rahim",)):
    print(f"  {label} {head} {props}")

# 2. Incoming edges: who bought the cricket bat? Uses the index on head.
buyers = [r[0] for r in db.execute("SELECT tail FROM edges WHERE head = ? AND label = 'BOUGHT' ORDER BY tail", ("p1",))]
print("bought p1:", ", ".join(buyers))

# 3. Two hops: what did Rahim's friends buy that Rahim has not bought?
also_bought = db.execute("""
  SELECT DISTINCT json_extract(p.properties, '$.title') AS title
  FROM edges f
  JOIN edges b ON b.tail = f.head AND b.label = 'BOUGHT'
  JOIN vertices p ON p.id = b.head
  WHERE f.tail = ? AND f.label = 'FRIEND_OF'
    AND b.head NOT IN (SELECT head FROM edges WHERE tail = ? AND label = 'BOUGHT')
  ORDER BY title
""", ("rahim", "rahim")).fetchall()
print("friends also bought:", ", ".join(r[0] for r in also_bought))

# 4. A new kind of relationship needs no schema change: just a new label.
edge("nadia", "p1", "REVIEWED", {"stars": 5})
labels = db.execute("SELECT label, COUNT(*) FROM edges GROUP BY label ORDER BY label").fetchall()
print("edge labels:", " ".join(f"{label}={n}" for label, n in labels))

# 5. The plan shows the index is used, not a full scan of edges.
plan = db.execute("EXPLAIN QUERY PLAN SELECT head FROM edges WHERE tail = ?", ("rahim",)).fetchall()
print("plan:", " | ".join(p[3] for p in plan))`,
  input: `$ python propertygraph.py`,
  output: `Rahim ->
  FRIEND_OF karim {}
  FRIEND_OF nadia {}
  BOUGHT p1 {"day":3,"price":2500}
bought p1: karim, rahim
friends also bought: Batting gloves, Helmet
edge labels: BOUGHT=4 FRIEND_OF=2 REVIEWED=1 SOLD_BY=2
plan: SEARCH edges USING INDEX edges_tails (tail=?)`,
  note: `শুধু built-in SQLite; node:sqlite-এর জন্য Node 22.5 বা নতুন। PostgreSQL-এ properties column হবে JSONB, বাকি একই।`,
};

export const recursiveCode = `// Variable-depth questions in SQL: fixed JOINs miss deep rows, WITH RECURSIVE follows edges until they end.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE edges (tail TEXT NOT NULL, head TEXT NOT NULL, label TEXT NOT NULL);
  CREATE INDEX edges_tails ON edges (tail);
  CREATE INDEX edges_heads ON edges (head);
\`);
const add = db.prepare('INSERT INTO edges VALUES (?, ?, ?)');

// Part 1: a category tree of uneven depth. (child)-[:WITHIN]->(parent), (product)-[:IN]->(category)
for (const [child, parent] of [
  ['Mobile', 'Electronics'], ['Laptop', 'Electronics'], ['Android', 'Mobile'],
  ['Gaming phone', 'Android'], ['Men', 'Fashion'], ['Shirt', 'Men'],
]) add.run(child, parent, 'WITHIN');
for (const [product, category] of [
  ['Smart TV', 'Electronics'], ['Ultrabook', 'Laptop'], ['Feature phone', 'Mobile'],
  ['Budget Android', 'Android'], ['Gamer X', 'Gaming phone'], ['Cotton shirt', 'Shirt'],
]) add.run(product, category, 'IN');

// Fixed JOINs: one query per depth you thought of in advance. Here, up to two levels below Electronics.
const fixed = db.prepare(\`
  SELECT p.tail AS product FROM edges p
  WHERE p.label = 'IN' AND (
    p.head = 'Electronics'
    OR p.head IN (SELECT tail FROM edges WHERE label = 'WITHIN' AND head = 'Electronics')
    OR p.head IN (SELECT c2.tail FROM edges c2 JOIN edges c1 ON c2.head = c1.tail
                  WHERE c2.label = 'WITHIN' AND c1.label = 'WITHIN' AND c1.head = 'Electronics'))
  ORDER BY product
\`).all() as { product: string }[];
console.log(\`fixed 2-level JOIN : \${fixed.length} products -> \${fixed.map((r) => r.product).join(', ')}\`);

// WITH RECURSIVE: start at Electronics, keep walking WITHIN edges backwards until none are left.
const recursive = db.prepare(\`
  WITH RECURSIVE under(category, depth) AS (
    SELECT 'Electronics', 0
    UNION ALL
    SELECT e.tail, under.depth + 1 FROM edges e JOIN under ON e.head = under.category
    WHERE e.label = 'WITHIN'
  )
  SELECT p.tail AS product, under.depth AS depth
  FROM edges p JOIN under ON p.head = under.category
  WHERE p.label = 'IN'
  ORDER BY depth, product
\`).all() as { product: string; depth: number }[];
console.log(\`WITH RECURSIVE     : \${recursive.length} products -> \${recursive.map((r) => \`\${r.product}(\${r.depth})\`).join(', ')}\`);

// Part 2: a fraud ring. Accounts share phones, devices, cards. The graph has cycles, so cap the depth.
for (const [account, thing] of [
  ['A17', 'P1'], ['A3', 'P1'], ['A17', 'D1'], ['A8', 'D1'], ['A3', 'C1'], ['A21', 'C1'],
  ['A8', 'H1'], ['A30', 'H1'], ['A21', 'D2'], ['A42', 'D2'], ['A42', 'P2'], ['A55', 'P2'],
]) add.run(account, thing, 'USES');

const ring = db.prepare(\`
  WITH RECURSIVE
    both_ways(a, b) AS (
      SELECT tail, head FROM edges WHERE label = 'USES'
      UNION ALL
      SELECT head, tail FROM edges WHERE label = 'USES'
    ),
    walk(node, hops, path) AS (
      SELECT 'A17', 0, '>A17>'
      UNION ALL
      SELECT both_ways.b, walk.hops + 1, walk.path || both_ways.b || '>'
      FROM walk JOIN both_ways ON both_ways.a = walk.node
      WHERE walk.hops < ? AND instr(walk.path, '>' || both_ways.b || '>') = 0
    )
  SELECT node, MIN(hops) / 2 AS links, substr(MIN(path), 2, length(MIN(path)) - 2) AS path FROM walk
  WHERE node GLOB 'A[0-9]*' AND node <> 'A17'
  GROUP BY node ORDER BY links, node
\`);
for (const maxLinks of [2, 4]) {
  const rows = ring.all(maxLinks * 2) as { node: string; links: number; path: string }[];
  console.log(\`within \${maxLinks} links of A17: \${rows.length} accounts\`);
  for (const r of rows) console.log(\`  \${r.node} links=\${r.links} via \${r.path}\`);
}`;

export const recursiveInput = `$ npx tsx recursive.ts`;

export const recursiveOutput = `fixed 2-level JOIN : 4 products -> Budget Android, Feature phone, Smart TV, Ultrabook
WITH RECURSIVE     : 5 products -> Smart TV(0), Feature phone(1), Ultrabook(1), Budget Android(2), Gamer X(3)
within 2 links of A17: 4 accounts
  A3 links=1 via A17>P1>A3
  A8 links=1 via A17>D1>A8
  A21 links=2 via A17>P1>A3>C1>A21
  A30 links=2 via A17>D1>A8>H1>A30
within 4 links of A17: 6 accounts
  A3 links=1 via A17>P1>A3
  A8 links=1 via A17>D1>A8
  A21 links=2 via A17>P1>A3>C1>A21
  A30 links=2 via A17>D1>A8>H1>A30
  A42 links=3 via A17>P1>A3>C1>A21>D2>A42
  A55 links=4 via A17>P1>A3>C1>A21>D2>A42>P2>A55`;

export const recursivePython = {
  code: `# Variable-depth questions in SQL: fixed JOINs miss deep rows, WITH RECURSIVE follows edges until they end.
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
  CREATE TABLE edges (tail TEXT NOT NULL, head TEXT NOT NULL, label TEXT NOT NULL);
  CREATE INDEX edges_tails ON edges (tail);
  CREATE INDEX edges_heads ON edges (head);
""")


def add(tail, head, label):
    db.execute("INSERT INTO edges VALUES (?, ?, ?)", (tail, head, label))


# Part 1: a category tree of uneven depth. (child)-[:WITHIN]->(parent), (product)-[:IN]->(category)
for child, parent in [
    ("Mobile", "Electronics"), ("Laptop", "Electronics"), ("Android", "Mobile"),
    ("Gaming phone", "Android"), ("Men", "Fashion"), ("Shirt", "Men"),
]:
    add(child, parent, "WITHIN")
for product, category in [
    ("Smart TV", "Electronics"), ("Ultrabook", "Laptop"), ("Feature phone", "Mobile"),
    ("Budget Android", "Android"), ("Gamer X", "Gaming phone"), ("Cotton shirt", "Shirt"),
]:
    add(product, category, "IN")

# Fixed JOINs: one query per depth you thought of in advance. Here, up to two levels below Electronics.
fixed = [r[0] for r in db.execute("""
  SELECT p.tail AS product FROM edges p
  WHERE p.label = 'IN' AND (
    p.head = 'Electronics'
    OR p.head IN (SELECT tail FROM edges WHERE label = 'WITHIN' AND head = 'Electronics')
    OR p.head IN (SELECT c2.tail FROM edges c2 JOIN edges c1 ON c2.head = c1.tail
                  WHERE c2.label = 'WITHIN' AND c1.label = 'WITHIN' AND c1.head = 'Electronics'))
  ORDER BY product
""")]
print(f"fixed 2-level JOIN : {len(fixed)} products -> {', '.join(fixed)}")

# WITH RECURSIVE: start at Electronics, keep walking WITHIN edges backwards until none are left.
recursive = db.execute("""
  WITH RECURSIVE under(category, depth) AS (
    SELECT 'Electronics', 0
    UNION ALL
    SELECT e.tail, under.depth + 1 FROM edges e JOIN under ON e.head = under.category
    WHERE e.label = 'WITHIN'
  )
  SELECT p.tail AS product, under.depth AS depth
  FROM edges p JOIN under ON p.head = under.category
  WHERE p.label = 'IN'
  ORDER BY depth, product
""").fetchall()
listed = ", ".join(f"{p}({d})" for p, d in recursive)
print(f"WITH RECURSIVE     : {len(recursive)} products -> {listed}")

# Part 2: a fraud ring. Accounts share phones, devices, cards. The graph has cycles, so cap the depth.
for account, thing in [
    ("A17", "P1"), ("A3", "P1"), ("A17", "D1"), ("A8", "D1"), ("A3", "C1"), ("A21", "C1"),
    ("A8", "H1"), ("A30", "H1"), ("A21", "D2"), ("A42", "D2"), ("A42", "P2"), ("A55", "P2"),
]:
    add(account, thing, "USES")

RING = """
  WITH RECURSIVE
    both_ways(a, b) AS (
      SELECT tail, head FROM edges WHERE label = 'USES'
      UNION ALL
      SELECT head, tail FROM edges WHERE label = 'USES'
    ),
    walk(node, hops, path) AS (
      SELECT 'A17', 0, '>A17>'
      UNION ALL
      SELECT both_ways.b, walk.hops + 1, walk.path || both_ways.b || '>'
      FROM walk JOIN both_ways ON both_ways.a = walk.node
      WHERE walk.hops < ? AND instr(walk.path, '>' || both_ways.b || '>') = 0
    )
  SELECT node, MIN(hops) / 2 AS links, substr(MIN(path), 2, length(MIN(path)) - 2) AS path FROM walk
  WHERE node GLOB 'A[0-9]*' AND node <> 'A17'
  GROUP BY node ORDER BY links, node
"""
for max_links in (2, 4):
    rows = db.execute(RING, (max_links * 2,)).fetchall()
    print(f"within {max_links} links of A17: {len(rows)} accounts")
    for node, links, path in rows:
        print(f"  {node} links={links} via {path}")`,
  input: `$ python recursive.py`,
  output: `fixed 2-level JOIN : 4 products -> Budget Android, Feature phone, Smart TV, Ultrabook
WITH RECURSIVE     : 5 products -> Smart TV(0), Feature phone(1), Ultrabook(1), Budget Android(2), Gamer X(3)
within 2 links of A17: 4 accounts
  A3 links=1 via A17>P1>A3
  A8 links=1 via A17>D1>A8
  A21 links=2 via A17>P1>A3>C1>A21
  A30 links=2 via A17>D1>A8>H1>A30
within 4 links of A17: 6 accounts
  A3 links=1 via A17>P1>A3
  A8 links=1 via A17>D1>A8
  A21 links=2 via A17>P1>A3>C1>A21
  A30 links=2 via A17>D1>A8>H1>A30
  A42 links=3 via A17>P1>A3>C1>A21>D2>A42
  A55 links=4 via A17>P1>A3>C1>A21>D2>A42>P2>A55`,
  note: `WITH RECURSIVE SQLite, PostgreSQL আর MySQL 8-এ একই রকম চলে। Fraud ring-এর graph-এ cycle আছে, তাই path-এ আগে দেখা node আবার নেওয়া হয় না আর depth-এর সীমা আছে।`,
};

export const reachCode = `// Friends-of-friends: how fast a traversal grows, done twice (BFS in the app, WITH RECURSIVE in SQL).
import { DatabaseSync } from 'node:sqlite';

let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);

const USERS = 10_000;
const FRIENDS = 20;
const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE friends (user_id INTEGER NOT NULL, friend_id INTEGER NOT NULL, PRIMARY KEY (user_id, friend_id)) WITHOUT ROWID');
const insert = db.prepare('INSERT OR IGNORE INTO friends VALUES (?, ?)');
db.exec('BEGIN');
for (let u = 1; u <= USERS; u++) {
  for (let k = 0; k < FRIENDS; k++) {
    const f = (rand() % USERS) + 1;
    if (f !== u) insert.run(u, f);
  }
}
db.exec('COMMIT');
const edgeCount = (db.prepare('SELECT COUNT(*) AS n FROM friends').get() as { n: number }).n;
console.log(\`users=\${USERS.toLocaleString('en-US')} friend edges=\${edgeCount.toLocaleString('en-US')}\`);

// 1. BFS in the application: one query per user we expand.
const friendsOf = db.prepare('SELECT friend_id FROM friends WHERE user_id = ?');
const seen = new Set([1]);
let frontier = [1];
let queries = 0;
const bfs: number[] = [];
for (let depth = 1; depth <= 3; depth++) {
  const next: number[] = [];
  for (const u of frontier) {
    queries++;
    for (const r of friendsOf.all(u) as { friend_id: number }[]) {
      if (!seen.has(r.friend_id)) {
        seen.add(r.friend_id);
        next.push(r.friend_id);
      }
    }
  }
  bfs.push(next.length);
  frontier = next;
}
console.log(\`BFS in app     : new users per depth \${bfs.join(', ')} | total \${seen.size - 1} | \${queries} queries sent\`);

// 2. The same walk inside the database: one query, but it revisits users it has already met.
const walk = db.prepare(\`
  WITH RECURSIVE walk(user_id, depth) AS (
    SELECT 1, 0
    UNION
    SELECT f.friend_id, walk.depth + 1 FROM friends f JOIN walk ON f.user_id = walk.user_id
    WHERE walk.depth < 3
  ),
  first_seen AS (SELECT user_id, MIN(depth) AS depth FROM walk GROUP BY user_id)
  SELECT depth, COUNT(*) AS n, (SELECT COUNT(*) FROM walk) AS rows_made
  FROM first_seen WHERE depth > 0 GROUP BY depth ORDER BY depth
\`).all() as { depth: number; n: number; rows_made: number }[];
const sqlTotal = walk.reduce((s, r) => s + r.n, 0);
console.log(\`WITH RECURSIVE : new users per depth \${walk.map((r) => r.n).join(', ')} | total \${sqlTotal} | 1 query, \${walk[0]!.rows_made.toLocaleString('en-US')} walk rows\`);
console.log(\`same answer: \${bfs.join() === walk.map((r) => r.n).join()}\`);
console.log(\`3 hops reach \${((sqlTotal / (USERS - 1)) * 100).toFixed(1)}% of all users\`);`;

export const reachInput = `$ npx tsx reach.ts`;

export const reachOutput = `users=10,000 friend edges=199,786
BFS in app     : new users per depth 20, 388, 5134 | total 5542 | 409 queries sent
WITH RECURSIVE : new users per depth 20, 388, 5134 | total 5542 | 1 query, 5,780 walk rows
same answer: true
3 hops reach 55.4% of all users`;

export const reachPython = {
  code: `# Friends-of-friends: how fast a traversal grows, done twice (BFS in the app, WITH RECURSIVE in SQL).
import sqlite3

seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


USERS = 10_000
FRIENDS = 20
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE friends (user_id INTEGER NOT NULL, friend_id INTEGER NOT NULL, PRIMARY KEY (user_id, friend_id)) WITHOUT ROWID")
for u in range(1, USERS + 1):
    for _ in range(FRIENDS):
        f = rand() % USERS + 1
        if f != u:
            db.execute("INSERT OR IGNORE INTO friends VALUES (?, ?)", (u, f))
db.commit()
edge_count = db.execute("SELECT COUNT(*) FROM friends").fetchone()[0]
print(f"users={USERS:,} friend edges={edge_count:,}")

# 1. BFS in the application: one query per user we expand.
seen = {1}
frontier = [1]
queries = 0
bfs = []
for depth in range(1, 4):
    nxt = []
    for u in frontier:
        queries += 1
        for (f,) in db.execute("SELECT friend_id FROM friends WHERE user_id = ?", (u,)):
            if f not in seen:
                seen.add(f)
                nxt.append(f)
    bfs.append(len(nxt))
    frontier = nxt
per_depth = ", ".join(map(str, bfs))
print(f"BFS in app     : new users per depth {per_depth} | total {len(seen) - 1} | {queries} queries sent")

# 2. The same walk inside the database: one query, but it revisits users it has already met.
walk = db.execute("""
  WITH RECURSIVE walk(user_id, depth) AS (
    SELECT 1, 0
    UNION
    SELECT f.friend_id, walk.depth + 1 FROM friends f JOIN walk ON f.user_id = walk.user_id
    WHERE walk.depth < 3
  ),
  first_seen AS (SELECT user_id, MIN(depth) AS depth FROM walk GROUP BY user_id)
  SELECT depth, COUNT(*) AS n, (SELECT COUNT(*) FROM walk) AS rows_made
  FROM first_seen WHERE depth > 0 GROUP BY depth ORDER BY depth
""").fetchall()
sql_total = sum(r[1] for r in walk)
sql_depth = ", ".join(str(r[1]) for r in walk)
print(f"WITH RECURSIVE : new users per depth {sql_depth} | total {sql_total} | 1 query, {walk[0][2]:,} walk rows")
print(f"same answer: {'true' if bfs == [r[1] for r in walk] else 'false'}")
print(f"3 hops reach {sql_total / (USERS - 1) * 100:.1f}% of all users")`,
  input: `$ python reach.py`,
  output: `users=10,000 friend edges=199,786
BFS in app     : new users per depth 20, 388, 5134 | total 5542 | 409 queries sent
WITH RECURSIVE : new users per depth 20, 388, 5134 | total 5542 | 1 query, 5,780 walk rows
same answer: true
3 hops reach 55.4% of all users`,
  note: `10,000 জন বানানো user, প্রত্যেকের প্রায় 20 জন বন্ধু, একটা নির্দিষ্ট seed থেকে। এখানে বন্ধুত্ব একমুখী (user_id থেকে friend_id), যাতে হিসাব ছোট থাকে।`,
};
