/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const amplificationCode = `// Same 2,00,000 updates on 1,00,000 keys, stored two ways. Count bytes written to disk.
const ROW = 100; // bytes per record
const PAGE = 8192; // B-tree page size
const ROWS_PER_PAGE = 80;
const WRITES = 200_000;
const KEYS = 100_000;

let seed = 42;
const keys: number[] = [];
for (let i = 0; i < WRITES; i++) {
  seed = (seed * 48271) % 2147483647;
  keys.push(seed % KEYS);
}
const logical = WRITES * ROW;
const mb = (b: number) => (b / 1e6).toFixed(1) + ' MB';

// B-tree: every write goes to the WAL; dirty pages are written at each checkpoint
function btree(checkpointEvery: number) {
  let wal = 0, pages = 0;
  let dirty = new Set<number>();
  keys.forEach((k, i) => {
    wal += ROW;
    dirty.add(Math.floor(k / ROWS_PER_PAGE)); // the leaf page that holds this key
    if ((i + 1) % checkpointEvery === 0) { pages += dirty.size * PAGE; dirty = new Set(); }
  });
  pages += dirty.size * PAGE;
  return { wal, pages, total: wal + pages };
}

// LSM, size-tiered: WAL + memtable flush + merge 4 same-tier tables into the next tier
function lsm(memtableKeys: number) {
  let wal = 0, flushed = 0, merged = 0;
  const tiers: Set<number>[][] = [];
  let mem = new Set<number>();
  const addTable = (table: Set<number>, tier: number) => {
    (tiers[tier] ??= []).push(table);
    if (tiers[tier]!.length === 4) {
      const out = new Set<number>();
      for (const t of tiers[tier]!) for (const k of t) out.add(k); // newest value wins, one copy per key
      merged += out.size * ROW;
      tiers[tier] = [];
      addTable(out, tier + 1);
    }
  };
  for (const k of keys) {
    wal += ROW;
    mem.add(k);
    if (mem.size === memtableKeys) { flushed += mem.size * ROW; addTable(mem, 0); mem = new Set(); }
  }
  return { wal, flushed, merged, total: wal + flushed + merged };
}

console.log(\`Logical writes: \${WRITES.toLocaleString('en-US')} x \${ROW} B = \${mb(logical)}\`);
for (const every of [1, 1_000, 20_000]) {
  const b = btree(every);
  console.log(\`B-tree, checkpoint every \${every.toLocaleString('en-US')} writes: WAL \${mb(b.wal)} + pages \${mb(b.pages)} = \${mb(b.total)} -> amplification \${(b.total / logical).toFixed(1)}x\`);
}
const l = lsm(5_000);
console.log(\`LSM size-tiered, memtable 5,000 keys: WAL \${mb(l.wal)} + flush \${mb(l.flushed)} + compaction \${mb(l.merged)} = \${mb(l.total)} -> amplification \${(l.total / logical).toFixed(1)}x\`);`;

export const amplificationInput = `$ npx tsx amplification.ts`;

export const amplificationOutput = `Logical writes: 200,000 x 100 B = 20.0 MB
B-tree, checkpoint every 1 writes: WAL 20.0 MB + pages 1638.4 MB = 1658.4 MB -> amplification 82.9x
B-tree, checkpoint every 1,000 writes: WAL 20.0 MB + pages 1129.5 MB = 1149.5 MB -> amplification 57.5x
B-tree, checkpoint every 20,000 writes: WAL 20.0 MB + pages 102.4 MB = 122.4 MB -> amplification 6.1x
LSM size-tiered, memtable 5,000 keys: WAL 20.0 MB + flush 19.5 MB + compaction 27.9 MB = 67.4 MB -> amplification 3.4x`;

export const amplificationPython = {
  code: `# Same 2,00,000 updates on 1,00,000 keys, stored two ways. Count bytes written to disk.
ROW = 100  # bytes per record
PAGE = 8192  # B-tree page size
ROWS_PER_PAGE = 80
WRITES = 200_000
KEYS = 100_000

seed = 42
keys = []
for i in range(WRITES):
    seed = (seed * 48271) % 2147483647
    keys.append(seed % KEYS)
logical = WRITES * ROW


def mb(b):
    return f'{b / 1e6:.1f} MB'


def btree(checkpoint_every):
    """Every write goes to the WAL; dirty pages are written at each checkpoint."""
    wal = pages = 0
    dirty = set()
    for i, k in enumerate(keys):
        wal += ROW
        dirty.add(k // ROWS_PER_PAGE)  # the leaf page that holds this key
        if (i + 1) % checkpoint_every == 0:
            pages += len(dirty) * PAGE
            dirty = set()
    pages += len(dirty) * PAGE
    return wal, pages, wal + pages


def lsm(memtable_keys):
    """Size-tiered: WAL + memtable flush + merge 4 same-tier tables into the next tier."""
    wal = flushed = merged = 0
    tiers = []

    def add_table(table, tier):
        nonlocal merged
        while len(tiers) <= tier:
            tiers.append([])
        tiers[tier].append(table)
        if len(tiers[tier]) == 4:
            out = set()
            for t in tiers[tier]:
                out |= t  # newest value wins, one copy per key
            merged += len(out) * ROW
            tiers[tier] = []
            add_table(out, tier + 1)

    mem = set()
    for k in keys:
        wal += ROW
        mem.add(k)
        if len(mem) == memtable_keys:
            flushed += len(mem) * ROW
            add_table(mem, 0)
            mem = set()
    return wal, flushed, merged, wal + flushed + merged


print(f'Logical writes: {WRITES:,} x {ROW} B = {mb(logical)}')
for every in [1, 1_000, 20_000]:
    wal, pages, total = btree(every)
    print(f'B-tree, checkpoint every {every:,} writes: WAL {mb(wal)} + pages {mb(pages)} = {mb(total)} -> amplification {total / logical:.1f}x')
wal, flushed, merged, total = lsm(5_000)
print(f'LSM size-tiered, memtable 5,000 keys: WAL {mb(wal)} + flush {mb(flushed)} + compaction {mb(merged)} = {mb(total)} -> amplification {total / logical:.1f}x')`,
  input: `$ python amplification.py`,
  output: `Logical writes: 200,000 x 100 B = 20.0 MB
B-tree, checkpoint every 1 writes: WAL 20.0 MB + pages 1638.4 MB = 1658.4 MB -> amplification 82.9x
B-tree, checkpoint every 1,000 writes: WAL 20.0 MB + pages 1129.5 MB = 1149.5 MB -> amplification 57.5x
B-tree, checkpoint every 20,000 writes: WAL 20.0 MB + pages 102.4 MB = 122.4 MB -> amplification 6.1x
LSM size-tiered, memtable 5,000 keys: WAL 20.0 MB + flush 19.5 MB + compaction 27.9 MB = 67.4 MB -> amplification 3.4x`,
  note: `এটা একটা হিসাবের model, benchmark না: B-tree-তে page split আর page cache-এর আকার বাদ, LSM-এ Bloom filter আর compression বাদ। আসল database-এ সংখ্যা workload আর setting-এর ওপর অনেক নির্ভর করে; শুধু দিকটা দেখো।`,
};

export const compositeCode = `import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, status TEXT, created_at INTEGER, total INTEGER)');

// 1,00,000 orders: 1,000 users, 4 statuses, created_at = day 0..364
let seed = 42;
const next = () => (seed = (seed * 48271) % 2147483647);
const statuses = ['pending', 'paid', 'shipped', 'delivered'];
const ins = db.prepare('INSERT INTO orders (user_id, status, created_at, total) VALUES (?, ?, ?, ?)');
db.exec('BEGIN');
for (let i = 0; i < 100_000; i++) ins.run(next() % 1000, statuses[next() % 4]!, next() % 365, 100 + (next() % 5000));
db.exec('COMMIT');
db.exec('CREATE INDEX idx_user_date ON orders (user_id, created_at)');

// seen(id) counts rows the query had to visit
let visited = 0;
db.function('seen', (_id: unknown) => { visited++; return 1; });

const queries: [string, string][] = [
  ['user only', 'SELECT * FROM orders WHERE seen(id) AND user_id = 42'],
  ['user + latest 20', 'SELECT * FROM orders WHERE seen(id) AND user_id = 42 ORDER BY created_at DESC LIMIT 20'],
  ['user + top 20 by total', 'SELECT * FROM orders WHERE seen(id) AND user_id = 42 ORDER BY total DESC LIMIT 20'],
  ['user + last 7 days', 'SELECT * FROM orders WHERE seen(id) AND user_id = 42 AND created_at >= 358'],
  ['date only', 'SELECT * FROM orders WHERE seen(id) AND created_at >= 358'],
  ['covering', 'SELECT created_at FROM orders WHERE user_id = 42 AND created_at >= 358'],
];

for (const [label, sql] of queries) {
  const plan = (db.prepare('EXPLAIN QUERY PLAN ' + sql).all() as { detail: string }[]).map((r) => r.detail).join(' | ');
  visited = 0;
  const rows = db.prepare(sql).all();
  const seenText = sql.includes('seen(') ? \`, visited \${visited.toLocaleString('en-US')}\` : '';
  console.log(\`\${label}: \${rows.length} rows\${seenText}\`);
  console.log(\`  \${plan}\`);
}`;

export const compositeInput = `$ npx tsx composite.ts`;

export const compositeOutput = `user only: 95 rows, visited 95
  SEARCH orders USING INDEX idx_user_date (user_id=?)
user + latest 20: 20 rows, visited 20
  SEARCH orders USING INDEX idx_user_date (user_id=?)
user + top 20 by total: 20 rows, visited 95
  SEARCH orders USING INDEX idx_user_date (user_id=?) | USE TEMP B-TREE FOR ORDER BY
user + last 7 days: 1 rows, visited 1
  SEARCH orders USING INDEX idx_user_date (user_id=? AND created_at>?)
date only: 1876 rows, visited 100,000
  SCAN orders
covering: 1 rows
  SEARCH orders USING COVERING INDEX idx_user_date (user_id=? AND created_at>?)`;

export const compositePython = {
  code: `import sqlite3

db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, status TEXT, created_at INTEGER, total INTEGER)')

# 1,00,000 orders: 1,000 users, 4 statuses, created_at = day 0..364
seed = 42
def nxt():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed

statuses = ['pending', 'paid', 'shipped', 'delivered']
rows = []
for i in range(100_000):
    u = nxt() % 1000
    s = statuses[nxt() % 4]
    d = nxt() % 365
    rows.append((u, s, d, 100 + (nxt() % 5000)))
db.executemany('INSERT INTO orders (user_id, status, created_at, total) VALUES (?, ?, ?, ?)', rows)
db.commit()
db.execute('CREATE INDEX idx_user_date ON orders (user_id, created_at)')

# seen(id) counts rows the query had to visit
visited = 0
def seen(_id):
    global visited
    visited += 1
    return 1
db.create_function('seen', 1, seen)

queries = [
    ('user only', 'SELECT * FROM orders WHERE seen(id) AND user_id = 42'),
    ('user + latest 20', 'SELECT * FROM orders WHERE seen(id) AND user_id = 42 ORDER BY created_at DESC LIMIT 20'),
    ('user + top 20 by total', 'SELECT * FROM orders WHERE seen(id) AND user_id = 42 ORDER BY total DESC LIMIT 20'),
    ('user + last 7 days', 'SELECT * FROM orders WHERE seen(id) AND user_id = 42 AND created_at >= 358'),
    ('date only', 'SELECT * FROM orders WHERE seen(id) AND created_at >= 358'),
    ('covering', 'SELECT created_at FROM orders WHERE user_id = 42 AND created_at >= 358'),
]

for label, sql in queries:
    plan = ' | '.join(r[3] for r in db.execute('EXPLAIN QUERY PLAN ' + sql))
    visited = 0
    result = db.execute(sql).fetchall()
    seen_text = f', visited {visited:,}' if 'seen(' in sql else ''
    print(f'{label}: {len(result)} rows{seen_text}')
    print(f'  {plan}')`,
  input: `$ python composite.py`,
  output: `user only: 95 rows, visited 95
  SEARCH orders USING INDEX idx_user_date (user_id=?)
user + latest 20: 20 rows, visited 20
  SEARCH orders USING INDEX idx_user_date (user_id=?)
user + top 20 by total: 20 rows, visited 95
  SEARCH orders USING INDEX idx_user_date (user_id=?) | USE TEMP B-TREE FOR ORDER BY
user + last 7 days: 1 rows, visited 1
  SEARCH orders USING INDEX idx_user_date (user_id=? AND created_at>?)
date only: 1876 rows, visited 100,000
  SCAN orders
covering: 1 rows
  SEARCH orders USING COVERING INDEX idx_user_date (user_id=? AND created_at>?)`,
  note: `seen(id) প্রতিবার ডাকা হলে গোনে, তাই query কয়টা row ছুঁয়েছে দেখা যায়। SQLite-এর plan-এর ভাষা PostgreSQL-এর EXPLAIN থেকে আলাদা, কিন্তু ধারণা একই: Index Scan, Index Only Scan, আর আলাদা Sort node।`,
};

export const heapclusteredCode = `// 10,000 rows, 3 secondary indexes. 1,000 rows grow and must move.
// Compare: heap + update every index, heap + forwarding pointer, clustered (index stores the primary key).
const N = 10_000, PER_PAGE = 50, MOVED = 1_000, INDEXES = 3;

type Ptr = { page: number; slot: number };
type Slot = { id: number } | { forward: Ptr };

function buildHeap() {
  const pages: Slot[][] = [];
  const index = new Map<number, Ptr>(); // one secondary index: email hash -> heap pointer
  for (let id = 0; id < N; id++) {
    const page = Math.floor(id / PER_PAGE);
    (pages[page] ??= []).push({ id });
    index.set(id, { page, slot: id % PER_PAGE });
  }
  return { pages, index };
}

// the rows that grow: every 10th id
const moved = Array.from({ length: MOVED }, (_, i) => i * 10);

function moveRows(useForwarding: boolean) {
  const { pages, index } = buildHeap();
  let indexWrites = 0;
  for (const id of moved) {
    const old = index.get(id)!;
    pages.push([{ id }]); // the bigger row goes to a fresh page at the end
    const ptr = { page: pages.length - 1, slot: 0 };
    if (useForwarding) pages[old.page]![old.slot] = { forward: ptr };
    else { index.set(id, ptr); indexWrites += INDEXES; } // every index must learn the new place
  }
  return { pages, index, indexWrites };
}

function heapReads(h: ReturnType<typeof moveRows>) {
  let reads = 0;
  for (let id = 0; id < N; id++) {
    let ptr: Ptr = h.index.get(id)!;
    for (;;) {
      reads++;
      const slot = h.pages[ptr.page]![ptr.slot]!;
      if ('forward' in slot) ptr = slot.forward; else break;
    }
  }
  return reads;
}

// clustered: rows live inside the primary-key B-tree; secondary indexes store the primary key
function clusteredHeight(rows: number, leafRows = 50, fanout = 100) {
  let pages = Math.ceil(rows / leafRows), h = 1;
  while (pages > 1) { pages = Math.ceil(pages / fanout); h++; }
  return h;
}

const fmt = (n: number) => n.toLocaleString('en-US');
const a = moveRows(false);
const b = moveRows(true);
const h = clusteredHeight(N);
console.log(\`Heap, update every index: \${fmt(a.indexWrites)} index writes, \${fmt(heapReads(a))} page reads for \${fmt(N)} lookups\`);
console.log(\`Heap, forwarding pointer: \${fmt(b.indexWrites)} index writes, \${fmt(heapReads(b))} page reads for \${fmt(N)} lookups\`);
console.log(\`Clustered (height \${h}): 0 index writes, \${fmt(N * h)} page reads for \${fmt(N)} lookups (\${fmt(N)} if the top \${h - 1} levels are cached)\`);`;

export const heapclusteredInput = `$ npx tsx heapclustered.ts`;

export const heapclusteredOutput = `Heap, update every index: 3,000 index writes, 10,000 page reads for 10,000 lookups
Heap, forwarding pointer: 0 index writes, 11,000 page reads for 10,000 lookups
Clustered (height 3): 0 index writes, 30,000 page reads for 10,000 lookups (10,000 if the top 2 levels are cached)`;

export const heapclusteredPython = {
  code: `# 10,000 rows, 3 secondary indexes. 1,000 rows grow and must move.
# Compare: heap + update every index, heap + forwarding pointer, clustered (index stores the primary key).
import math

N, PER_PAGE, MOVED, INDEXES = 10_000, 50, 1_000, 3


def build_heap():
    pages = []
    index = {}  # one secondary index: email hash -> heap pointer
    for row_id in range(N):
        page = row_id // PER_PAGE
        if page == len(pages):
            pages.append([])
        pages[page].append({'id': row_id})
        index[row_id] = (page, row_id % PER_PAGE)
    return pages, index


moved = [i * 10 for i in range(MOVED)]  # the rows that grow: every 10th id


def move_rows(use_forwarding):
    pages, index = build_heap()
    index_writes = 0
    for row_id in moved:
        old_page, old_slot = index[row_id]
        pages.append([{'id': row_id}])  # the bigger row goes to a fresh page at the end
        ptr = (len(pages) - 1, 0)
        if use_forwarding:
            pages[old_page][old_slot] = {'forward': ptr}
        else:
            index[row_id] = ptr
            index_writes += INDEXES  # every index must learn the new place
    return pages, index, index_writes


def heap_reads(pages, index):
    reads = 0
    for row_id in range(N):
        page, slot = index[row_id]
        while True:
            reads += 1
            s = pages[page][slot]
            if 'forward' in s:
                page, slot = s['forward']
            else:
                break
    return reads


def clustered_height(rows, leaf_rows=50, fanout=100):
    """Rows live inside the primary-key B-tree; secondary indexes store the primary key."""
    pages, h = math.ceil(rows / leaf_rows), 1
    while pages > 1:
        pages = math.ceil(pages / fanout)
        h += 1
    return h


pa, ia, wa = move_rows(False)
pb, ib, wb = move_rows(True)
h = clustered_height(N)
print(f'Heap, update every index: {wa:,} index writes, {heap_reads(pa, ia):,} page reads for {N:,} lookups')
print(f'Heap, forwarding pointer: {wb:,} index writes, {heap_reads(pb, ib):,} page reads for {N:,} lookups')
print(f'Clustered (height {h}): 0 index writes, {N * h:,} page reads for {N:,} lookups ({N:,} if the top {h - 1} levels are cached)')`,
  input: `$ python heapclustered.py`,
  output: `Heap, update every index: 3,000 index writes, 10,000 page reads for 10,000 lookups
Heap, forwarding pointer: 0 index writes, 11,000 page reads for 10,000 lookups
Clustered (height 3): 0 index writes, 30,000 page reads for 10,000 lookups (10,000 if the top 2 levels are cached)`,
  note: `Page এখানে memory-র array, আর একটা page পড়া মানে গোনা একটা সংখ্যা। আসল database-এ cache-এ থাকা page পড়তে disk লাগে না; তাই clustered-এর উপরের level cache-এ থাকলে খরচ heap-এর কাছাকাছি নামে।`,
};
