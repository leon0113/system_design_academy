/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const declarativeCode = `// Daily delivered sales of seller 7 in December: imperative loop in the app vs one declarative query.
import { DatabaseSync } from 'node:sqlite';

let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);

const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, seller_id INTEGER, day INTEGER, status TEXT, total INTEGER)');
const insert = db.prepare('INSERT INTO orders VALUES (?, ?, ?, ?, ?)');
db.exec('BEGIN');
for (let id = 1; id <= 200_000; id++) {
  insert.run(id, (rand() % 50) + 1, (rand() % 31) + 1, rand() % 10 === 0 ? 'cancelled' : 'delivered', ((rand() % 50) + 1) * 100);
}
db.exec('COMMIT');

// Imperative: say HOW. Fetch every row, then filter and group step by step in JavaScript.
type Row = { id: number; seller_id: number; day: number; status: string; total: number };
const all = db.prepare('SELECT * FROM orders').all() as Row[];
const byDay = new Map<number, number>();
for (const o of all) {
  if (o.seller_id === 7 && o.status === 'delivered') {
    byDay.set(o.day, (byDay.get(o.day) ?? 0) + o.total);
  }
}
console.log(\`imperative : \${all.length.toLocaleString('en-US')} rows sent to the app, \${byDay.size} days computed\`);

// Declarative: say WHAT. The database picks the plan and sends back only the answer.
db.exec('CREATE INDEX orders_seller_day ON orders (seller_id, day)');
const rows = db.prepare(\`
  SELECT day, SUM(total) AS sales, COUNT(*) AS orders
  FROM orders
  WHERE seller_id = 7 AND status = 'delivered'
  GROUP BY day
  ORDER BY day\`).all() as { day: number; sales: number; orders: number }[];
console.log(\`declarative: \${rows.length} rows sent to the app\`);

for (const r of rows.slice(0, 3)) console.log(\`  day \${r.day}: \${r.sales} taka from \${r.orders} orders\`);
const same = rows.every((r) => byDay.get(r.day) === r.sales);
console.log(\`same answer: \${same}, month total \${rows.reduce((s, r) => s + r.sales, 0).toLocaleString('en-US')} taka\`);`;

export const declarativeInput = `$ npx tsx declarative.ts`;

export const declarativeOutput = `imperative : 200,000 rows sent to the app, 31 days computed
declarative: 31 rows sent to the app
  day 1: 320600 taka from 124 orders
  day 2: 279000 taka from 111 orders
  day 3: 290200 taka from 105 orders
same answer: true, month total 9,473,400 taka`;

export const declarativePython = {
  code: `# Daily delivered sales of seller 7 in December: imperative loop in the app vs one declarative query.
import sqlite3

seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row
db.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, seller_id INTEGER, day INTEGER, status TEXT, total INTEGER)")
rows_in = []
for id in range(1, 200_001):
    seller, day = rand() % 50 + 1, rand() % 31 + 1
    status = "cancelled" if rand() % 10 == 0 else "delivered"
    rows_in.append((id, seller, day, status, (rand() % 50 + 1) * 100))
db.executemany("INSERT INTO orders VALUES (?, ?, ?, ?, ?)", rows_in)

# Imperative: say HOW. Fetch every row, then filter and group step by step in Python.
all_rows = db.execute("SELECT * FROM orders").fetchall()
by_day = {}
for o in all_rows:
    if o["seller_id"] == 7 and o["status"] == "delivered":
        by_day[o["day"]] = by_day.get(o["day"], 0) + o["total"]
print(f"imperative : {len(all_rows):,} rows sent to the app, {len(by_day)} days computed")

# Declarative: say WHAT. The database picks the plan and sends back only the answer.
db.execute("CREATE INDEX orders_seller_day ON orders (seller_id, day)")
rows = db.execute("""
  SELECT day, SUM(total) AS sales, COUNT(*) AS orders
  FROM orders
  WHERE seller_id = 7 AND status = 'delivered'
  GROUP BY day
  ORDER BY day""").fetchall()
print(f"declarative: {len(rows)} rows sent to the app")

for r in rows[:3]:
    print(f"  day {r['day']}: {r['sales']} taka from {r['orders']} orders")
same = all(by_day.get(r["day"]) == r["sales"] for r in rows)
print(f"same answer: {str(same).lower()}, month total {sum(r['sales'] for r in rows):,} taka")`,
  input: `$ python declarative.py`,
  output: `imperative : 200,000 rows sent to the app, 31 days computed
declarative: 31 rows sent to the app
  day 1: 320600 taka from 124 orders
  day 2: 279000 taka from 111 orders
  day 3: 290200 taka from 105 orders
same answer: true, month total 9,473,400 taka`,
  note: `শুধু built-in SQLite; node:sqlite-এর জন্য Node 22.5 বা নতুন। 2,00,000টা বানানো order, একটা নির্দিষ্ট seed থেকে, তাই প্রতিবার একই সংখ্যা।`,
};

export const pipelineCode = `// The same question as an aggregation pipeline, built from three small stages.
// Stage order changes how many documents each stage has to touch.
type Doc = Record<string, string | number>;
let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);
const orders: Doc[] = [];
for (let id = 1; id <= 200_000; id++) {
  orders.push({ _id: id, sellerId: (rand() % 50) + 1, day: (rand() % 31) + 1, status: rand() % 10 === 0 ? 'cancelled' : 'delivered', total: ((rand() % 50) + 1) * 100 });
}

const $match = (cond: Doc) => (docs: Doc[]) => docs.filter((d) => Object.entries(cond).every(([k, v]) => d[k] === v));
const $group = (keys: string[], sumOf: string) => (docs: Doc[]) => {
  const m = new Map<string, Doc>();
  for (const d of docs) {
    const id = keys.map((k) => d[k]).join('|');
    const g = m.get(id) ?? Object.fromEntries([...keys.map((k) => [k, d[k]!]), ['sales', 0]]);
    g.sales = Number(g.sales) + Number(d[sumOf]);
    m.set(id, g);
  }
  return [...m.values()];
};
const $sort = (field: string) => (docs: Doc[]) => [...docs].sort((a, b) => Number(a[field]) - Number(b[field]));

function run(name: string, stages: [string, (d: Doc[]) => Doc[]][]) {
  let docs = orders;
  const trail = [\`\${docs.length}\`];
  for (const [label, stage] of stages) {
    docs = stage(docs);
    trail.push(\`\${label} \${docs.length}\`);
  }
  console.log(\`\${name}: \${trail.join(' -> ')}\`);
  return docs;
}

const a = run('match first', [['$match', $match({ sellerId: 7, status: 'delivered' })], ['$group', $group(['day'], 'total')], ['$sort', $sort('day')]]);
const b = run('group first', [['$group', $group(['sellerId', 'status', 'day'], 'total')], ['$match', $match({ sellerId: 7, status: 'delivered' })], ['$sort', $sort('day')]]);
console.log(\`first 3 days: \${a.slice(0, 3).map((d) => \`\${d.day}=\${d.sales}\`).join(', ')}\`);
console.log(\`same answer: \${a.every((d, i) => d.sales === b[i]!.sales)}\`);`;

export const pipelineInput = `$ npx tsx pipeline.ts`;

export const pipelineOutput = `match first: 200000 -> $match 3640 -> $group 31 -> $sort 31
group first: 200000 -> $group 3100 -> $match 31 -> $sort 31
first 3 days: 1=320600, 2=279000, 3=290200
same answer: true`;

export const pipelinePython = {
  code: `# The same question as an aggregation pipeline, built from three small stages.
# Stage order changes how many documents each stage has to touch.
seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


orders = []
for id in range(1, 200_001):
    seller, day = rand() % 50 + 1, rand() % 31 + 1
    status = "cancelled" if rand() % 10 == 0 else "delivered"
    orders.append({"_id": id, "sellerId": seller, "day": day, "status": status, "total": (rand() % 50 + 1) * 100})


def match(cond):
    return lambda docs: [d for d in docs if all(d[k] == v for k, v in cond.items())]


def group(keys, sum_of):
    def stage(docs):
        m = {}
        for d in docs:
            gid = tuple(d[k] for k in keys)
            g = m.setdefault(gid, {**{k: d[k] for k in keys}, "sales": 0})
            g["sales"] += d[sum_of]
        return list(m.values())
    return stage


def sort(field):
    return lambda docs: sorted(docs, key=lambda d: d[field])


def run(name, stages):
    docs = orders
    trail = [str(len(docs))]
    for label, stage in stages:
        docs = stage(docs)
        trail.append(f"{label} {len(docs)}")
    print(f"{name}: {' -> '.join(trail)}")
    return docs


a = run("match first", [("$match", match({"sellerId": 7, "status": "delivered"})), ("$group", group(["day"], "total")), ("$sort", sort("day"))])
b = run("group first", [("$group", group(["sellerId", "status", "day"], "total")), ("$match", match({"sellerId": 7, "status": "delivered"})), ("$sort", sort("day"))])
first3 = ", ".join(f"{d['day']}={d['sales']}" for d in a[:3])
print(f"first 3 days: {first3}")
print(f"same answer: {str(all(x['sales'] == y['sales'] for x, y in zip(a, b))).lower()}")`,
  input: `$ python pipeline.py`,
  output: `match first: 200000 -> $match 3640 -> $group 31 -> $sort 31
group first: 200000 -> $group 3100 -> $match 31 -> $sort 31
first 3 days: 1=320600, 2=279000, 3=290200
same answer: true`,
  note: `তিনটা stage এখানে ছোট function, MongoDB-র $match, $group, $sort-এর অর্থ মেনে। আসল MongoDB-তে collection.aggregate([...]) দিয়ে একই pipeline, আর $match-এর জন্য index ব্যবহার হয়, যা এই array-তে নেই।`,
};

export const mapreduceCode = `// MapReduce: a map function emits (key, value) pairs, a reduce function combines the values of one key.
// Both are pure, so the work can be split across machines and the partial results merged.
type Order = { sellerId: number; day: number; status: string; total: number };
let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);
const orders: Order[] = [];
for (let id = 1; id <= 200_000; id++) {
  orders.push({ sellerId: (rand() % 50) + 1, day: (rand() % 31) + 1, status: rand() % 10 === 0 ? 'cancelled' : 'delivered', total: ((rand() % 50) + 1) * 100 });
}

function map(o: Order, emit: (key: number, value: number) => void) {
  if (o.sellerId === 7 && o.status === 'delivered') emit(o.day, o.total);
}
const reduce = (_key: number, values: number[]) => values.reduce((a, b) => a + b, 0);

function mapReduce(part: Order[]): Map<number, number> {
  const emitted = new Map<number, number[]>();
  for (const o of part) map(o, (k, v) => emitted.set(k, [...(emitted.get(k) ?? []), v]));
  return new Map([...emitted].map(([k, vs]) => [k, reduce(k, vs)]));
}

// One machine does everything.
const whole = mapReduce(orders);
// Two machines each take half, then the partial sums for each key are reduced once more.
const left = mapReduce(orders.slice(0, 100_000));
const right = mapReduce(orders.slice(100_000));
const merged = new Map<number, number>();
for (const k of new Set([...left.keys(), ...right.keys()])) merged.set(k, reduce(k, [left.get(k) ?? 0, right.get(k) ?? 0]));

console.log(\`one machine : day 1 = \${whole.get(1)}, day 2 = \${whole.get(2)}, \${whole.size} keys\`);
console.log(\`two machines: day 1 = \${left.get(1)} + \${right.get(1)} = \${merged.get(1)}\`);
console.log(\`same answer for every day: \${[...whole].every(([k, v]) => merged.get(k) === v)}\`);`;

export const mapreduceInput = `$ npx tsx mapreduce.ts`;

export const mapreduceOutput = `one machine : day 1 = 320600, day 2 = 279000, 31 keys
two machines: day 1 = 178800 + 141800 = 320600
same answer for every day: true`;

export const mapreducePython = {
  code: `# MapReduce: a map function emits (key, value) pairs, a reduce function combines the values of one key.
# Both are pure, so the work can be split across machines and the partial results merged.
seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


orders = []
for _ in range(200_000):
    seller, day = rand() % 50 + 1, rand() % 31 + 1
    status = "cancelled" if rand() % 10 == 0 else "delivered"
    orders.append({"sellerId": seller, "day": day, "status": status, "total": (rand() % 50 + 1) * 100})


def map_fn(o, emit):
    if o["sellerId"] == 7 and o["status"] == "delivered":
        emit(o["day"], o["total"])


def reduce_fn(key, values):
    return sum(values)


def map_reduce(part):
    emitted = {}
    for o in part:
        map_fn(o, lambda k, v: emitted.setdefault(k, []).append(v))
    return {k: reduce_fn(k, vs) for k, vs in emitted.items()}


# One machine does everything.
whole = map_reduce(orders)
# Two machines each take half, then the partial sums for each key are reduced once more.
left = map_reduce(orders[:100_000])
right = map_reduce(orders[100_000:])
merged = {k: reduce_fn(k, [left.get(k, 0), right.get(k, 0)]) for k in set(left) | set(right)}

print(f"one machine : day 1 = {whole[1]}, day 2 = {whole[2]}, {len(whole)} keys")
print(f"two machines: day 1 = {left[1]} + {right[1]} = {merged[1]}")
print(f"same answer for every day: {str(all(merged[k] == v for k, v in whole.items())).lower()}")`,
  input: `$ python mapreduce.py`,
  output: `one machine : day 1 = 320600, day 2 = 279000, 31 keys
two machines: day 1 = 178800 + 141800 = 320600
same answer for every day: true`,
  note: `"দুটো machine" এখানে array-র দুই অর্ধেক। MongoDB-র mapReduce command 5.0 থেকে deprecated; ধারণাটা বোঝার জন্য, নতুন code-এ aggregation pipeline।`,
};
