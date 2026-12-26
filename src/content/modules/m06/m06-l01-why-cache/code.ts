/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const memoCode = `// A product service with and without an in-process cache.
// The "database" is simulated: each call costs 6 ms on a virtual clock.
const DB_MS = 6;
const CACHE_MS = 0.01;

let clock = 0; // virtual milliseconds spent
let dbCalls = 0;

function dbGetProduct(id: number) {
  dbCalls++;
  clock += DB_MS;
  return { id, name: \`Product \${id}\`, price: 500 + (id % 7) * 100 };
}

const cache = new Map<number, ReturnType<typeof dbGetProduct>>();
let hits = 0;
let misses = 0;

function getProduct(id: number) {
  clock += CACHE_MS;
  const found = cache.get(id);
  if (found) {
    hits++;
    return found; // cache hit: no database call
  }
  misses++;
  const product = dbGetProduct(id); // cache miss: ask the database once
  cache.set(id, product);
  return product;
}

// 1,000 products; popularity is skewed: product i is chosen with weight 1/i.
const N = 1000;
const cumulative: number[] = [];
let total = 0;
for (let i = 1; i <= N; i++) {
  total += 1 / i;
  cumulative.push(total);
}
let seed = 42;
function nextProductId() {
  seed = (seed * 48271) % 2147483647; // small deterministic random generator
  const target = (seed / 2147483647) * total;
  let lo = 0;
  let hi = N - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (cumulative[mid]! < target) lo = mid + 1;
    else hi = mid;
  }
  return lo + 1;
}

const requests: number[] = [];
for (let r = 0; r < 10000; r++) requests.push(nextProductId());

// Run 1: no cache, every request goes to the database
for (const id of requests) dbGetProduct(id);
console.log(\`without cache: db calls \${dbCalls}, time \${clock.toFixed(0)} ms\`);

// Run 2: with the cache
clock = 0;
dbCalls = 0;
for (const id of requests) getProduct(id);
console.log(\`with cache:    db calls \${dbCalls}, time \${clock.toFixed(0)} ms\`);
console.log(\`hits \${hits}, misses \${misses}, hit ratio \${((hits / requests.length) * 100).toFixed(1)}%\`);
console.log(\`products in cache \${cache.size} of \${N}\`);
console.log(\`most asked: product 1 asked \${requests.filter((id) => id === 1).length} times\`);`;

export const memoInput = `$ npx tsx memo.ts`;

export const memoOutput = `without cache: db calls 10000, time 60000 ms
with cache:    db calls 902, time 5512 ms
hits 9098, misses 902, hit ratio 91.0%
products in cache 902 of 1000
most asked: product 1 asked 1325 times`;

export const memoPython = {
  code: `# A product service with and without an in-process cache.
# The "database" is simulated: each call costs 6 ms on a virtual clock.
DB_MS = 6
CACHE_MS = 0.01

clock = 0.0  # virtual milliseconds spent
db_calls = 0

def db_get_product(pid: int) -> dict:
    global clock, db_calls
    db_calls += 1
    clock += DB_MS
    return {"id": pid, "name": f"Product {pid}", "price": 500 + (pid % 7) * 100}

cache: dict[int, dict] = {}
hits = 0
misses = 0

def get_product(pid: int) -> dict:
    global clock, hits, misses
    clock += CACHE_MS
    found = cache.get(pid)
    if found is not None:
        hits += 1
        return found  # cache hit: no database call
    misses += 1
    product = db_get_product(pid)  # cache miss: ask the database once
    cache[pid] = product
    return product

# 1,000 products; popularity is skewed: product i is chosen with weight 1/i.
N = 1000
cumulative: list[float] = []
total = 0.0
for i in range(1, N + 1):
    total += 1 / i
    cumulative.append(total)
seed = 42

def next_product_id() -> int:
    global seed
    seed = (seed * 48271) % 2147483647  # small deterministic random generator
    target = (seed / 2147483647) * total
    lo, hi = 0, N - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if cumulative[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo + 1

requests = [next_product_id() for _ in range(10000)]

# Run 1: no cache, every request goes to the database
for pid in requests:
    db_get_product(pid)
print(f"without cache: db calls {db_calls}, time {clock:.0f} ms")

# Run 2: with the cache
clock = 0.0
db_calls = 0
for pid in requests:
    get_product(pid)
print(f"with cache:    db calls {db_calls}, time {clock:.0f} ms")
print(f"hits {hits}, misses {misses}, hit ratio {hits / len(requests) * 100:.1f}%")
print(f"products in cache {len(cache)} of {N}")
print(f"most asked: product 1 asked {requests.count(1)} times")`,
  input: `$ python memo.py`,
  output: `without cache: db calls 10000, time 60000 ms
with cache:    db calls 902, time 5512 ms
hits 9098, misses 902, hit ratio 91.0%
products in cache 902 of 1000
most asked: product 1 asked 1325 times`,
  note: `Database এখানে নকল: প্রতিটা call একটা কাল্পনিক ঘড়িতে 6 ms যোগ করে, তাই সময়ের সংখ্যা benchmark না, হিসাব। Random generator দুই ভাষায় একই, তাই 10,000 request-এর সারিও হুবহু এক।`,
};

export const topkCode = `// If the cache can hold only the k most popular products, what share of requests hits it?
// Popularity: product ranked i gets weight 1 / i^s. s = 0 means everyone is equally popular.
function topShare(n: number, s: number, k: number): number {
  let top = 0;
  let all = 0;
  for (let i = 1; i <= n; i++) {
    const w = 1 / Math.pow(i, s);
    all += w;
    if (i <= k) top += w;
  }
  return top / all;
}

const products = 10000;
const sizes = [100, 200, 1000, 2000, 5000, 10000];
console.log('cached   flat(s=0)   mid(s=0.8)   high(s=1)');
for (const k of sizes) {
  const row = [0, 0.8, 1].map((s) => \`\${(topShare(products, s, k) * 100).toFixed(1)}%\`.padStart(10));
  console.log(\`\${String(k).padStart(6)} \${row.join('   ')}\`);
}

const memoryMb = (items: number, kb: number) => (items * kb) / 1000;
console.log(\`all \${products} products at 2 KB each: \${memoryMb(products, 2)} MB\`);`;

export const topkInput = `$ npx tsx topk.ts`;

export const topkOutput = `cached   flat(s=0)   mid(s=0.8)   high(s=1)
   100       1.0%        30.0%        53.0%
   200       2.0%        36.9%        60.1%
  1000      10.0%        57.1%        76.5%
  2000      20.0%        68.0%        83.6%
  5000      50.0%        84.9%        92.9%
 10000     100.0%       100.0%       100.0%
all 10000 products at 2 KB each: 20 MB`;

export const topkPython = {
  code: `# If the cache can hold only the k most popular products, what share of requests hits it?
# Popularity: product ranked i gets weight 1 / i^s. s = 0 means everyone is equally popular.
def top_share(n: int, s: float, k: int) -> float:
    top = 0.0
    total = 0.0
    for i in range(1, n + 1):
        w = 1 / i**s
        total += w
        if i <= k:
            top += w
    return top / total

products = 10000
sizes = [100, 200, 1000, 2000, 5000, 10000]
print("cached   flat(s=0)   mid(s=0.8)   high(s=1)")
for k in sizes:
    row = [f"{top_share(products, s, k) * 100:.1f}%".rjust(10) for s in (0, 0.8, 1)]
    print(f"{k:>6} {'   '.join(row)}")

def memory_mb(items: int, kb: int) -> float:
    return items * kb / 1000

print(f"all {products} products at 2 KB each: {memory_mb(products, 2):g} MB")`,
  input: `$ python topk.py`,
  output: `cached   flat(s=0)   mid(s=0.8)   high(s=1)
   100       1.0%        30.0%        53.0%
   200       2.0%        36.9%        60.1%
  1000      10.0%        57.1%        76.5%
  2000      20.0%        68.0%        83.6%
  5000      50.0%        84.9%        92.9%
 10000     100.0%       100.0%       100.0%
all 10000 products at 2 KB each: 20 MB`,
  note: `এখানে cache সবসময় ঠিক সবচেয়ে জনপ্রিয় k-টা product ধরে রাখে, আর কিছু মেয়াদ শেষ হয় না। বাস্তবের cache এর কাছাকাছি যায়, পুরো পৌঁছায় না; কোনটা রাখবে তা ঠিক করার নিয়ম lesson 6-এ।`,
};

export const localCode = `// Four app servers. First each has its own in-process cache, then all share one cache.
const db = new Map<number, number>([[42, 1200]]); // product 42 costs 1,200 taka
let dbReads = 0;

function readPrice(cache: Map<number, number>, id: number): number {
  const hit = cache.get(id);
  if (hit !== undefined) return hit;
  dbReads++;
  const price = db.get(id)!;
  cache.set(id, price);
  return price;
}

console.log('--- in-process cache on each server ---');
const local = [new Map<number, number>(), new Map<number, number>(), new Map<number, number>(), new Map<number, number>()];
local.forEach((c, i) => console.log(\`app-\${i + 1} reads price: \${readPrice(c, 42)}\`));
console.log(\`db reads so far: \${dbReads} (each server missed once)\`);

// The seller drops the price. The request lands on app-1, which updates the db and its own cache.
db.set(42, 999);
local[0]!.delete(42);
console.log('price changed to 999 through app-1');
local.forEach((c, i) => console.log(\`app-\${i + 1} reads price: \${readPrice(c, 42)}\`));
const memoryCopies = local.filter((c) => c.has(42)).length;
console.log(\`copies of product 42 in memory: \${memoryCopies}\`);

console.log('--- one shared cache (like Redis) ---');
dbReads = 0;
db.set(42, 1200);
const shared = new Map<number, number>();
for (let i = 1; i <= 4; i++) console.log(\`app-\${i} reads price: \${readPrice(shared, 42)}\`);
console.log(\`db reads so far: \${dbReads}\`);
db.set(42, 999);
shared.delete(42); // one delete, seen by every server
console.log('price changed to 999 through app-1');
for (let i = 1; i <= 4; i++) console.log(\`app-\${i} reads price: \${readPrice(shared, 42)}\`);
console.log(\`copies of product 42 in memory: \${shared.has(42) ? 1 : 0}\`);`;

export const localInput = `$ npx tsx local.ts`;

export const localOutput = `--- in-process cache on each server ---
app-1 reads price: 1200
app-2 reads price: 1200
app-3 reads price: 1200
app-4 reads price: 1200
db reads so far: 4 (each server missed once)
price changed to 999 through app-1
app-1 reads price: 999
app-2 reads price: 1200
app-3 reads price: 1200
app-4 reads price: 1200
copies of product 42 in memory: 4
--- one shared cache (like Redis) ---
app-1 reads price: 1200
app-2 reads price: 1200
app-3 reads price: 1200
app-4 reads price: 1200
db reads so far: 1
price changed to 999 through app-1
app-1 reads price: 999
app-2 reads price: 999
app-3 reads price: 999
app-4 reads price: 999
copies of product 42 in memory: 1`;

export const localPython = {
  code: `# Four app servers. First each has its own in-process cache, then all share one cache.
db = {42: 1200}  # product 42 costs 1,200 taka
db_reads = 0

def read_price(cache: dict[int, int], pid: int) -> int:
    global db_reads
    hit = cache.get(pid)
    if hit is not None:
        return hit
    db_reads += 1
    price = db[pid]
    cache[pid] = price
    return price

print("--- in-process cache on each server ---")
local: list[dict[int, int]] = [{}, {}, {}, {}]
for i, c in enumerate(local):
    print(f"app-{i + 1} reads price: {read_price(c, 42)}")
print(f"db reads so far: {db_reads} (each server missed once)")

# The seller drops the price. The request lands on app-1, which updates the db and its own cache.
db[42] = 999
local[0].pop(42, None)
print("price changed to 999 through app-1")
for i, c in enumerate(local):
    print(f"app-{i + 1} reads price: {read_price(c, 42)}")
memory_copies = sum(1 for c in local if 42 in c)
print(f"copies of product 42 in memory: {memory_copies}")

print("--- one shared cache (like Redis) ---")
db_reads = 0
db[42] = 1200
shared: dict[int, int] = {}
for i in range(1, 5):
    print(f"app-{i} reads price: {read_price(shared, 42)}")
print(f"db reads so far: {db_reads}")
db[42] = 999
shared.pop(42, None)  # one delete, seen by every server
print("price changed to 999 through app-1")
for i in range(1, 5):
    print(f"app-{i} reads price: {read_price(shared, 42)}")
print(f"copies of product 42 in memory: {1 if 42 in shared else 0}")`,
  input: `$ python local.py`,
  output: `--- in-process cache on each server ---
app-1 reads price: 1200
app-2 reads price: 1200
app-3 reads price: 1200
app-4 reads price: 1200
db reads so far: 4 (each server missed once)
price changed to 999 through app-1
app-1 reads price: 999
app-2 reads price: 1200
app-3 reads price: 1200
app-4 reads price: 1200
copies of product 42 in memory: 4
--- one shared cache (like Redis) ---
app-1 reads price: 1200
app-2 reads price: 1200
app-3 reads price: 1200
app-4 reads price: 1200
db reads so far: 1
price changed to 999 through app-1
app-1 reads price: 999
app-2 reads price: 999
app-3 reads price: 999
app-4 reads price: 999
copies of product 42 in memory: 1`,
  note: `Shared cache-টা এখানে একটা Map, যাতে network ছাড়াই চলে। বাস্তবে সেটা Redis, আর প্রতিটা পড়ায় একটা network round trip লাগে।`,
};
