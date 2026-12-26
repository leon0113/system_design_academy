/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const scanvsindexCode = `import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE products (id INTEGER PRIMARY KEY, sku TEXT, price INTEGER)');

// 1,00,000 products with seeded random SKUs
let seed = 42;
const next = () => (seed = (seed * 48271) % 2147483647);
const insertRow = db.prepare('INSERT INTO products (sku, price) VALUES (?, ?)');
db.exec('BEGIN');
for (let i = 0; i < 100_000; i++) {
  insertRow.run('SKU-' + String(next() % 1_000_000).padStart(6, '0'), 100 + (next() % 5000));
}
db.exec('COMMIT');

// seen() counts how many rows the database had to look at
let looked = 0;
db.function('seen', (_id: unknown) => { looked++; return 1; });

const target = (db.prepare('SELECT sku FROM products WHERE id = 77777').get() as { sku: string }).sku;
const plan = (sql: string) =>
  (db.prepare('EXPLAIN QUERY PLAN ' + sql).all(target) as { detail: string }[]).map((r) => r.detail).join(' | ');
const lookup = 'SELECT id, price FROM products WHERE seen(id) AND sku = ?';

function run(label: string) {
  looked = 0;
  const rows = db.prepare(lookup).all(target);
  console.log(\`\${label}: plan = \${plan(lookup)}\`);
  console.log(\`  found \${rows.length} row, looked at \${looked.toLocaleString('en-US')} rows\`);
}

run('Without index');
db.exec('CREATE INDEX idx_products_sku ON products (sku)');
run('With index');

const rangeSql = "SELECT COUNT(*) AS n FROM products WHERE sku BETWEEN 'SKU-500000' AND 'SKU-500999' AND seen(id)";
looked = 0;
const n = (db.prepare(rangeSql).get() as { n: number }).n;
console.log(\`Range SKU-500000..SKU-500999: \${n} rows, looked at \${looked} rows\`);`;

export const scanvsindexInput = `$ npx tsx scanvsindex.ts`;

export const scanvsindexOutput = `Without index: plan = SCAN products
  found 1 row, looked at 100,000 rows
With index: plan = SEARCH products USING INDEX idx_products_sku (sku=?)
  found 1 row, looked at 1 rows
Range SKU-500000..SKU-500999: 95 rows, looked at 95 rows`;

export const scanvsindexPython = {
  code: `import sqlite3

db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, sku TEXT, price INTEGER)')

# 1,00,000 products with seeded random SKUs
seed = 42
def nxt():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed

rows = []
for i in range(100_000):
    sku = 'SKU-' + str(nxt() % 1_000_000).zfill(6)
    rows.append((sku, 100 + (nxt() % 5000)))
db.executemany('INSERT INTO products (sku, price) VALUES (?, ?)', rows)
db.commit()

# seen() counts how many rows the database had to look at
looked = 0
def seen(_id):
    global looked
    looked += 1
    return 1
db.create_function('seen', 1, seen)

target = db.execute('SELECT sku FROM products WHERE id = 77777').fetchone()[0]
lookup = 'SELECT id, price FROM products WHERE seen(id) AND sku = ?'

def plan(sql):
    return ' | '.join(r[3] for r in db.execute('EXPLAIN QUERY PLAN ' + sql, (target,)))

def run(label):
    global looked
    looked = 0
    found = db.execute(lookup, (target,)).fetchall()
    print(f'{label}: plan = {plan(lookup)}')
    print(f'  found {len(found)} row, looked at {looked:,} rows')

run('Without index')
db.execute('CREATE INDEX idx_products_sku ON products (sku)')
run('With index')

range_sql = "SELECT COUNT(*) AS n FROM products WHERE sku BETWEEN 'SKU-500000' AND 'SKU-500999' AND seen(id)"
looked = 0
n = db.execute(range_sql).fetchone()[0]
print(f'Range SKU-500000..SKU-500999: {n} rows, looked at {looked} rows')`,
  input: `$ python scanvsindex.py`,
  output: `Without index: plan = SCAN products
  found 1 row, looked at 100,000 rows
With index: plan = SEARCH products USING INDEX idx_products_sku (sku=?)
  found 1 row, looked at 1 rows
Range SKU-500000..SKU-500999: 95 rows, looked at 95 rows`,
  note: `seen() একটা ছোট function যেটা প্রতিবার ডাকা হলে গোনে, তাই database কয়টা row ছুঁয়েছে সেটা দেখা যায়। SQLite-এর table আর index দুটোই ভেতরে B-tree; PostgreSQL-এ একই query-তে EXPLAIN দেখায় Seq Scan বনাম Index Scan।`,
};

export const btreeCode = `// A B+ tree with up to MAX keys per page. Values live in leaves only.
const MAX = 100;

interface Page { leaf: boolean; keys: number[]; children: Page[]; next: Page | null }
const newPage = (leaf: boolean): Page => ({ leaf, keys: [], children: [], next: null });

class BTree {
  root: Page = newPage(true);
  splits = 0;
  pagesRead = 0;

  private childIndex(keys: number[], key: number): number {
    let lo = 0, hi = keys.length; // first boundary greater than key
    while (lo < hi) { const mid = (lo + hi) >> 1; if (keys[mid]! <= key) lo = mid + 1; else hi = mid; }
    return lo;
  }

  private findLeaf(key: number, path: Page[]): Page {
    let page = this.root;
    this.pagesRead++;
    path.push(page);
    while (!page.leaf) {
      page = page.children[this.childIndex(page.keys, key)]!;
      this.pagesRead++;
      path.push(page);
    }
    return page;
  }

  insert(key: number): boolean {
    const path: Page[] = [];
    const leaf = this.findLeaf(key, path);
    const at = this.childIndex(leaf.keys, key);
    if (at > 0 && leaf.keys[at - 1] === key) return false; // already there
    leaf.keys.splice(at, 0, key);
    let level = path.length - 1;
    let page = leaf;
    while (page.keys.length > MAX) {
      this.splits++;
      const right = newPage(page.leaf);
      let up: number;
      if (page.leaf) {
        const mid = Math.ceil(page.keys.length / 2);
        right.keys = page.keys.splice(mid);
        right.next = page.next;
        page.next = right;
        up = right.keys[0]!;
      } else {
        const mid = Math.floor(page.keys.length / 2);
        up = page.keys[mid]!;
        right.keys = page.keys.splice(mid + 1);
        page.keys.pop();
        right.children = page.children.splice(mid + 1);
      }
      if (level === 0) {
        const root = newPage(false);
        root.keys = [up];
        root.children = [page, right];
        this.root = root;
        break;
      }
      const parent = path[--level]!;
      const ci = parent.children.indexOf(page);
      parent.keys.splice(ci, 0, up);
      parent.children.splice(ci + 1, 0, right);
      page = parent;
    }
    return true;
  }

  get(key: number): boolean {
    this.pagesRead = 0;
    return this.findLeaf(key, []).keys.includes(key);
  }

  range(lo: number, hi: number): number[] {
    this.pagesRead = 0;
    const out: number[] = [];
    let page: Page | null = this.findLeaf(lo, []);
    while (page) {
      for (const k of page.keys) { if (k > hi) return out; if (k >= lo) out.push(k); }
      page = page.next;
      if (page) this.pagesRead++;
    }
    return out;
  }

  stats() {
    let height = 1, internal = 0, leaves = 0, leafKeys = 0;
    let row = [this.root];
    while (!row[0]!.leaf) { internal += row.length; row = row.flatMap((p) => p.children); height++; }
    leaves = row.length;
    for (const p of row) leafKeys += p.keys.length;
    return { height, internal, leaves, fill: (100 * leafKeys) / (leaves * MAX) };
  }
}

const fmt = (n: number) => n.toLocaleString('en-US');

let seed = 42;
const random = new BTree();
let unique = 0;
for (let i = 0; i < 100_000; i++) {
  seed = (seed * 48271) % 2147483647;
  if (random.insert(seed % 10_000_000)) unique++;
}
const s = random.stats();
console.log(\`Random order: \${fmt(unique)} keys, \${fmt(random.splits)} splits\`);
console.log(\`  height \${s.height}, internal pages \${s.internal}, leaf pages \${fmt(s.leaves)}, leaf fill \${s.fill.toFixed(1)}%\`);
const probe = 5_000_000;
console.log(\`  get(\${fmt(probe)}) -> \${random.get(probe)}, pages read \${random.pagesRead}\`);
const found = random.range(2_000_000, 2_100_000);
console.log(\`  range 2,000,000..2,100,000 -> \${fmt(found.length)} keys, pages read \${random.pagesRead}\`);

const sequential = new BTree();
for (let k = 1; k <= 100_000; k++) sequential.insert(k);
const q = sequential.stats();
console.log(\`Sequential order: \${fmt(sequential.splits)} splits\`);
console.log(\`  height \${q.height}, internal pages \${q.internal}, leaf pages \${fmt(q.leaves)}, leaf fill \${q.fill.toFixed(1)}%\`);`;

export const btreeInput = `$ npx tsx btree.ts`;

export const btreeOutput = `Random order: 99,501 keys, 1,481 splits
  height 3, internal pages 19, leaf pages 1,465, leaf fill 67.9%
  get(5,000,000) -> false, pages read 3
  range 2,000,000..2,100,000 -> 1,029 keys, pages read 18
Sequential order: 1,996 splits
  height 3, internal pages 39, leaf pages 1,960, leaf fill 51.0%`;

export const btreePython = {
  code: `# A B+ tree with up to MAX keys per page. Values live in leaves only.
MAX = 100


class Page:
    def __init__(self, leaf):
        self.leaf = leaf
        self.keys = []
        self.children = []
        self.next = None


class BTree:
    def __init__(self):
        self.root = Page(True)
        self.splits = 0
        self.pages_read = 0

    @staticmethod
    def child_index(keys, key):
        lo, hi = 0, len(keys)  # first boundary greater than key
        while lo < hi:
            mid = (lo + hi) >> 1
            if keys[mid] <= key:
                lo = mid + 1
            else:
                hi = mid
        return lo

    def find_leaf(self, key, path):
        page = self.root
        self.pages_read += 1
        path.append(page)
        while not page.leaf:
            page = page.children[self.child_index(page.keys, key)]
            self.pages_read += 1
            path.append(page)
        return page

    def insert(self, key):
        path = []
        leaf = self.find_leaf(key, path)
        at = self.child_index(leaf.keys, key)
        if at > 0 and leaf.keys[at - 1] == key:
            return False  # already there
        leaf.keys.insert(at, key)
        level = len(path) - 1
        page = leaf
        while len(page.keys) > MAX:
            self.splits += 1
            right = Page(page.leaf)
            if page.leaf:
                mid = -(-len(page.keys) // 2)
                right.keys = page.keys[mid:]
                del page.keys[mid:]
                right.next = page.next
                page.next = right
                up = right.keys[0]
            else:
                mid = len(page.keys) // 2
                up = page.keys[mid]
                right.keys = page.keys[mid + 1:]
                del page.keys[mid:]
                right.children = page.children[mid + 1:]
                del page.children[mid + 1:]
            if level == 0:
                root = Page(False)
                root.keys = [up]
                root.children = [page, right]
                self.root = root
                break
            level -= 1
            parent = path[level]
            ci = parent.children.index(page)
            parent.keys.insert(ci, up)
            parent.children.insert(ci + 1, right)
            page = parent
        return True

    def get(self, key):
        self.pages_read = 0
        return key in self.find_leaf(key, []).keys

    def range(self, lo, hi):
        self.pages_read = 0
        out = []
        page = self.find_leaf(lo, [])
        while page:
            for k in page.keys:
                if k > hi:
                    return out
                if k >= lo:
                    out.append(k)
            page = page.next
            if page:
                self.pages_read += 1
        return out

    def stats(self):
        height, internal = 1, 0
        row = [self.root]
        while not row[0].leaf:
            internal += len(row)
            row = [c for p in row for c in p.children]
            height += 1
        leaf_keys = sum(len(p.keys) for p in row)
        return height, internal, len(row), 100 * leaf_keys / (len(row) * MAX)


seed = 42
rnd = BTree()
unique = 0
for i in range(100_000):
    seed = (seed * 48271) % 2147483647
    if rnd.insert(seed % 10_000_000):
        unique += 1
h, internal, leaves, fill = rnd.stats()
print(f'Random order: {unique:,} keys, {rnd.splits:,} splits')
print(f'  height {h}, internal pages {internal}, leaf pages {leaves:,}, leaf fill {fill:.1f}%')
probe = 5_000_000
ok = str(rnd.get(probe)).lower()
print(f'  get({probe:,}) -> {ok}, pages read {rnd.pages_read}')
found = rnd.range(2_000_000, 2_100_000)
print(f'  range 2,000,000..2,100,000 -> {len(found):,} keys, pages read {rnd.pages_read}')

seq = BTree()
for k in range(1, 100_001):
    seq.insert(k)
h, internal, leaves, fill = seq.stats()
print(f'Sequential order: {seq.splits:,} splits')
print(f'  height {h}, internal pages {internal}, leaf pages {leaves:,}, leaf fill {fill:.1f}%')`,
  input: `$ python btree.py`,
  output: `Random order: 99,501 keys, 1,481 splits
  height 3, internal pages 19, leaf pages 1,465, leaf fill 67.9%
  get(5,000,000) -> false, pages read 3
  range 2,000,000..2,100,000 -> 1,029 keys, pages read 18
Sequential order: 1,996 splits
  height 3, internal pages 39, leaf pages 1,960, leaf fill 51.0%`,
  note: `এখানে page মানে memory-র একটা object, আর প্রতি page-এ বড়জোর 100টা key। আসল database-এ page হলো disk-এর 4 থেকে 16 KB-র block, তাতে কয়েকশো key ধরে, আর একটা page পড়া মানে একটা disk read (যদি cache-এ না থাকে)।`,
};

export const walsplitCode = `// Pages on "disk" are a Map: page id -> page. A split must write 3 pages.
interface Page { leaf: boolean; keys: number[]; children: number[] }
type Disk = Map<number, Page>;
const copy = (d: Disk): Disk => new Map([...d].map(([id, p]) => [id, structuredClone(p)]));

// root (page 1) -> leaves 2 and 3; each page holds at most 4 keys
function freshDisk(): Disk {
  return new Map<number, Page>([
    [1, { leaf: false, keys: [50], children: [2, 3] }],
    [2, { leaf: true, keys: [10, 20, 30, 40], children: [] }],
    [3, { leaf: true, keys: [50, 60, 70], children: [] }],
  ]);
}

// The page writes needed to insert 25 into the full leaf 2
function splitWrites(): [number, Page][] {
  return [
    [2, { leaf: true, keys: [10, 20], children: [] }],
    [4, { leaf: true, keys: [25, 30, 40], children: [] }],
    [1, { leaf: false, keys: [25, 50], children: [2, 4, 3] }],
  ];
}

function reachableKeys(disk: Disk): { keys: number[]; orphans: number[] } {
  const seen = new Set<number>();
  const keys: number[] = [];
  const walk = (id: number) => {
    seen.add(id);
    const p = disk.get(id)!;
    if (p.leaf) keys.push(...p.keys);
    else p.children.forEach(walk);
  };
  walk(1);
  return { keys, orphans: [...disk.keys()].filter((id) => !seen.has(id)) };
}

function report(label: string, disk: Disk) {
  const { keys, orphans } = reachableKeys(disk);
  const lost = [10, 20, 30, 40, 50, 60, 70].filter((k) => !keys.includes(k));
  console.log(\`\${label}\`);
  console.log(\`  reachable keys: \${keys.join(', ')}\`);
  console.log(\`  orphan pages: \${orphans.length ? orphans.join(', ') : 'none'} | lost old keys: \${lost.length ? lost.join(', ') : 'none'}\`);
}

// 1) No WAL: the crash comes after 2 of the 3 page writes
{
  const disk = freshDisk();
  for (const [id, page] of splitWrites().slice(0, 2)) disk.set(id, page);
  report('No WAL, crash after 2 of 3 page writes:', disk);
}

// 2) WAL: write all page images + a commit mark to the log first, then the pages
interface LogRecord { tx: number; pages?: [number, Page][]; commit?: boolean }

function recover(disk: Disk, log: LogRecord[]): Disk {
  const out = copy(disk);
  const committed = new Set(log.filter((r) => r.commit).map((r) => r.tx));
  for (const r of log) if (r.pages && committed.has(r.tx)) for (const [id, p] of r.pages) out.set(id, structuredClone(p));
  return out;
}

{
  const disk = freshDisk();
  const log: LogRecord[] = [{ tx: 1, pages: splitWrites() }, { tx: 1, commit: true }];
  for (const [id, page] of splitWrites().slice(0, 2)) disk.set(id, page); // crash again after 2 writes
  report('WAL, crash after 2 of 3 page writes, then replay:', recover(disk, log));
}

{
  const disk = freshDisk();
  const log: LogRecord[] = [{ tx: 1, pages: splitWrites() }]; // crash before the commit mark
  report('WAL, crash before the commit mark, then replay:', recover(disk, log));
}`;

export const walsplitInput = `$ npx tsx walsplit.ts`;

export const walsplitOutput = `No WAL, crash after 2 of 3 page writes:
  reachable keys: 10, 20, 50, 60, 70
  orphan pages: 4 | lost old keys: 30, 40
WAL, crash after 2 of 3 page writes, then replay:
  reachable keys: 10, 20, 25, 30, 40, 50, 60, 70
  orphan pages: none | lost old keys: none
WAL, crash before the commit mark, then replay:
  reachable keys: 10, 20, 30, 40, 50, 60, 70
  orphan pages: none | lost old keys: none`;

export const walsplitPython = {
  code: `# Pages on "disk" are a dict: page id -> page. A split must write 3 pages.
import copy


def fresh_disk():
    # root (page 1) -> leaves 2 and 3; each page holds at most 4 keys
    return {
        1: {'leaf': False, 'keys': [50], 'children': [2, 3]},
        2: {'leaf': True, 'keys': [10, 20, 30, 40], 'children': []},
        3: {'leaf': True, 'keys': [50, 60, 70], 'children': []},
    }


def split_writes():
    # The page writes needed to insert 25 into the full leaf 2
    return [
        (2, {'leaf': True, 'keys': [10, 20], 'children': []}),
        (4, {'leaf': True, 'keys': [25, 30, 40], 'children': []}),
        (1, {'leaf': False, 'keys': [25, 50], 'children': [2, 4, 3]}),
    ]


def reachable_keys(disk):
    seen, keys = set(), []

    def walk(pid):
        seen.add(pid)
        p = disk[pid]
        if p['leaf']:
            keys.extend(p['keys'])
        else:
            for c in p['children']:
                walk(c)

    walk(1)
    return keys, [pid for pid in disk if pid not in seen]


def report(label, disk):
    keys, orphans = reachable_keys(disk)
    lost = [k for k in [10, 20, 30, 40, 50, 60, 70] if k not in keys]
    print(label)
    print('  reachable keys: ' + ', '.join(map(str, keys)))
    o = ', '.join(map(str, orphans)) if orphans else 'none'
    l = ', '.join(map(str, lost)) if lost else 'none'
    print(f'  orphan pages: {o} | lost old keys: {l}')


# 1) No WAL: the crash comes after 2 of the 3 page writes
disk = fresh_disk()
for pid, page in split_writes()[:2]:
    disk[pid] = page
report('No WAL, crash after 2 of 3 page writes:', disk)


# 2) WAL: write all page images + a commit mark to the log first, then the pages
def recover(disk, log):
    out = copy.deepcopy(disk)
    committed = {r['tx'] for r in log if r.get('commit')}
    for r in log:
        if 'pages' in r and r['tx'] in committed:
            for pid, p in r['pages']:
                out[pid] = copy.deepcopy(p)
    return out


disk = fresh_disk()
log = [{'tx': 1, 'pages': split_writes()}, {'tx': 1, 'commit': True}]
for pid, page in split_writes()[:2]:  # crash again after 2 writes
    disk[pid] = page
report('WAL, crash after 2 of 3 page writes, then replay:', recover(disk, log))

disk = fresh_disk()
log = [{'tx': 1, 'pages': split_writes()}]  # crash before the commit mark
report('WAL, crash before the commit mark, then replay:', recover(disk, log))`,
  input: `$ python walsplit.py`,
  output: `No WAL, crash after 2 of 3 page writes:
  reachable keys: 10, 20, 50, 60, 70
  orphan pages: 4 | lost old keys: 30, 40
WAL, crash after 2 of 3 page writes, then replay:
  reachable keys: 10, 20, 25, 30, 40, 50, 60, 70
  orphan pages: none | lost old keys: none
WAL, crash before the commit mark, then replay:
  reachable keys: 10, 20, 30, 40, 50, 60, 70
  orphan pages: none | lost old keys: none`,
  note: `Disk এখানে একটা Map বা dict। আসল database-এ WAL-এ সাধারণত পুরো page না, শুধু বদলটুকু লেখা হয়, আর commit-এর আগে log-টা fsync করা হয় যাতে সত্যিই disk-এ পৌঁছায়।`,
};
