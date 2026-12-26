/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const sstableCode = `// An SSTable: records sorted by key in 4 KB blocks, plus a sparse index with the first key of each block.
let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);

const N = 100_000;
const BLOCK = 4_096;
const pad = (n: number) => String(n).padStart(6, '0');

// Writes arrive in random order; the memtable keeps them sorted (here: a Map sorted once at flush time).
const memtable = new Map<string, string>();
const order = Array.from({ length: N }, (_, i) => i + 1);
for (let i = N - 1; i > 0; i--) {
  const j = rand() % (i + 1);
  [order[i], order[j]] = [order[j]!, order[i]!];
}
for (const n of order) memtable.set(\`product:\${pad(n)}\`, \`{"views":\${n % 97}}\`);
console.log(\`first 3 writes arrived as: \${order.slice(0, 3).map((n) => \`product:\${pad(n)}\`).join(', ')}\`);

// Flush: write the records in key order, start a new block every 4 KB, remember each block's first key.
const keys = [...memtable.keys()].sort();
const chunks: string[] = [];
const sparse: { key: string; offset: number }[] = [];
let offset = 0;
let blockStart = -BLOCK;
for (const key of keys) {
  const line = \`\${key}\\t\${memtable.get(key)}\\n\`;
  if (offset - blockStart >= BLOCK) {
    sparse.push({ key, offset });
    blockStart = offset;
  }
  chunks.push(line);
  offset += line.length;
}
const file = chunks.join('');
console.log(\`SSTable: \${keys.length.toLocaleString('en-US')} records, \${file.length.toLocaleString('en-US')} bytes, sparse index \${sparse.length} entries (a hash index would need \${keys.length.toLocaleString('en-US')})\`);

// Lookup: binary search the sparse index for the last block starting at or before the key, scan that block only.
function get(key: string): { value: string | null; bytesScanned: number } {
  let lo = 0;
  let hi = sparse.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (sparse[mid]!.key <= key) lo = mid;
    else hi = mid - 1;
  }
  const start = sparse[lo]!.offset;
  const end = lo + 1 < sparse.length ? sparse[lo + 1]!.offset : file.length;
  const block = file.slice(start, end);
  for (const line of block.split('\\n')) {
    const [k, v] = line.split('\\t');
    if (k === key) return { value: v!, bytesScanned: block.length };
  }
  return { value: null, bytesScanned: block.length };
}
for (const key of ['product:042137', 'product:042137x']) {
  const r = get(key);
  console.log(\`get \${key} -> \${r.value} (scanned one block: \${r.bytesScanned.toLocaleString('en-US')} bytes)\`);
}

// Range: keys are neighbours on disk, so a range is one seek and one sequential read.
const lo = 'product:010000';
const hi = 'product:010009';
const startPos = file.indexOf(\`\${lo}\\t\`);
const endPos = file.indexOf('\\n', file.indexOf(\`\${hi}\\t\`)) + 1;
const slice = file.slice(startPos, endPos).trimEnd().split('\\n');
console.log(\`range \${lo}..\${hi}: \${slice.length} records in one \${(endPos - startPos).toLocaleString('en-US')}-byte read, first \${slice[0]!.replace('\\t', ' = ')}\`);`;

export const sstableInput = `$ npx tsx sstable.ts`;

export const sstableOutput = `first 3 writes arrived as: product:064732, product:071657, product:052180
SSTable: 100,000 records, 2,789,691 bytes, sparse index 681 entries (a hash index would need 100,000)
get product:042137 -> {"views":39} (scanned one block: 4,106 bytes)
get product:042137x -> null (scanned one block: 4,106 bytes)
range product:010000..product:010009: 10 records in one 279-byte read, first product:010000 = {"views":9}`;

export const sstablePython = {
  code: `# An SSTable: records sorted by key in 4 KB blocks, plus a sparse index with the first key of each block.
seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


N = 100_000
BLOCK = 4_096


def pad(n):
    return str(n).zfill(6)


# Writes arrive in random order; the memtable keeps them sorted (here: a dict sorted once at flush time).
memtable = {}
order = list(range(1, N + 1))
for i in range(N - 1, 0, -1):
    j = rand() % (i + 1)
    order[i], order[j] = order[j], order[i]
for n in order:
    memtable[f"product:{pad(n)}"] = f'{{"views":{n % 97}}}'
first3 = ", ".join(f"product:{pad(n)}" for n in order[:3])
print(f"first 3 writes arrived as: {first3}")

# Flush: write the records in key order, start a new block every 4 KB, remember each block's first key.
keys = sorted(memtable)
chunks = []
sparse = []  # (first key of block, byte offset)
offset = 0
block_start = -BLOCK
for key in keys:
    line = f"{key}\\t{memtable[key]}\\n"
    if offset - block_start >= BLOCK:
        sparse.append((key, offset))
        block_start = offset
    chunks.append(line)
    offset += len(line)
file = "".join(chunks)
print(f"SSTable: {len(keys):,} records, {len(file):,} bytes, sparse index {len(sparse)} entries (a hash index would need {len(keys):,})")


# Lookup: binary search the sparse index for the last block starting at or before the key, scan that block only.
def get(key):
    lo, hi = 0, len(sparse) - 1
    while lo < hi:
        mid = (lo + hi + 1) >> 1
        if sparse[mid][0] <= key:
            lo = mid
        else:
            hi = mid - 1
    start = sparse[lo][1]
    end = sparse[lo + 1][1] if lo + 1 < len(sparse) else len(file)
    block = file[start:end]
    for line in block.split("\\n"):
        k, _, v = line.partition("\\t")
        if k == key:
            return v, len(block)
    return None, len(block)


for key in ["product:042137", "product:042137x"]:
    value, scanned = get(key)
    print(f"get {key} -> {'null' if value is None else value} (scanned one block: {scanned:,} bytes)")

# Range: keys are neighbours on disk, so a range is one seek and one sequential read.
lo, hi = "product:010000", "product:010009"
start_pos = file.index(f"{lo}\\t")
end_pos = file.index("\\n", file.index(f"{hi}\\t")) + 1
part = file[start_pos:end_pos].rstrip("\\n").split("\\n")
first = part[0].replace("\\t", " = ", 1)
print(f"range {lo}..{hi}: {len(part)} records in one {end_pos - start_pos:,}-byte read, first {first}")`,
  input: `$ python sstable.py`,
  output: `first 3 writes arrived as: product:064732, product:071657, product:052180
SSTable: 100,000 records, 2,789,691 bytes, sparse index 681 entries (a hash index would need 100,000)
get product:042137 -> {"views":39} (scanned one block: 4,106 bytes)
get product:042137x -> null (scanned one block: 4,106 bytes)
range product:010000..product:010009: 10 records in one 279-byte read, first product:010000 = {"views":9}`,
  note: `File এখানে memory-র একটা string, যাতে byte-এর হিসাব পরিষ্কার দেখা যায়; আসল engine-এ এটা disk-এর file আর block-গুলো সাধারণত compress করা থাকে।`,
};

export const lsmCode = `// A mini LSM tree: WAL + memtable, flush to sorted SSTables with Bloom filters, reads newest-first, crash recovery, compaction.
let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);

type Value = number | null; // null = tombstone
const fnv1a = (s: string, basis = 2166136261) => {
  let h = basis >>> 0;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
};
class Bloom {
  bits: Uint8Array;
  m: number;
  k: number;
  constructor(m: number, k: number) {
    this.m = m;
    this.k = k;
    this.bits = new Uint8Array(m);
  }
  private pos(key: string) {
    const h1 = fnv1a(key);
    const h2 = (fnv1a(key, 0x811c9dc5 ^ 0x5bd1e995) | 1) >>> 0; // odd, and kept unsigned
    return Array.from({ length: this.k }, (_, i) => (h1 + i * h2) % this.m);
  }
  add(key: string) { for (const p of this.pos(key)) this.bits[p] = 1; }
  mightContain(key: string) { return this.pos(key).every((p) => this.bits[p] === 1); }
}
type SSTable = { keys: string[]; values: Value[]; bloom: Bloom };

const MEM_LIMIT = 5_000;
let wal: [string, Value][] = []; // on disk in a real engine; appended before the memtable changes
let memtable = new Map<string, Value>();
let tables: SSTable[] = []; // newest first

function flush(): void {
  const keys = [...memtable.keys()].sort();
  const bloom = new Bloom(keys.length * 10, 7); // 10 bits per key
  keys.forEach((k) => bloom.add(k));
  tables.unshift({ keys, values: keys.map((k) => memtable.get(k)!), bloom });
  memtable = new Map();
  wal = []; // the memtable is safe on disk now, so its log can go
}
function put(key: string, value: Value): void {
  wal.push([key, value]);
  memtable.set(key, value);
  if (memtable.size >= MEM_LIMIT) flush();
}
function search(t: SSTable, key: string): Value | undefined {
  let lo = 0;
  let hi = t.keys.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (t.keys[mid] === key) return t.values[mid];
    if (t.keys[mid]! < key) lo = mid + 1;
    else hi = mid - 1;
  }
  return undefined;
}
const stats = { searched: 0, skipped: 0 };
function get(key: string, useBloom = true): Value | undefined {
  if (memtable.has(key)) return memtable.get(key);
  for (const t of tables) {
    if (useBloom && !t.bloom.mightContain(key)) { stats.skipped++; continue; }
    stats.searched++;
    const v = search(t, key);
    if (v !== undefined) return v;
  }
  return undefined;
}
const key = (n: number) => \`product:\${String(n).padStart(6, '0')}\`;

// 40,000 writes over 20,000 products, about 1 in 20 is a delete.
for (let i = 1; i <= 40_000; i++) put(key((rand() % 20_000) + 1), rand() % 20 === 0 ? null : i);
const recordCount = () => tables.reduce((n, t) => n + t.keys.length, 0);
console.log(\`SSTables: \${tables.length} (\${tables.map((t) => t.keys.length).join(', ')} records), memtable \${memtable.size}, WAL \${wal.length}\`);

// Reads for keys that exist and keys that never existed, with and without Bloom filters.
const present = Array.from({ length: 2_000 }, (_, i) => key(i * 10 + 1));
const absent = Array.from({ length: 2_000 }, (_, i) => key(900_000 + i));
for (const useBloom of [false, true]) {
  stats.searched = 0;
  stats.skipped = 0;
  present.forEach((k) => get(k, useBloom));
  const p = stats.searched;
  stats.searched = 0;
  absent.forEach((k) => get(k, useBloom));
  console.log(\`\${useBloom ? 'with Bloom   ' : 'without Bloom'}: tables searched for 2,000 present keys \${p.toLocaleString('en-US')}, for 2,000 absent keys \${stats.searched.toLocaleString('en-US')}\`);
}

// Crash: the memtable is gone, the WAL on disk is not. Replay it.
const before = new Map(memtable);
memtable = new Map();
for (const [k, v] of wal) memtable.set(k, v);
console.log(\`after crash + WAL replay: memtable \${memtable.size} entries, identical: \${[...before].every(([k, v]) => memtable.get(k) === v)}\`);

// Compaction: merge every SSTable, newest value wins, tombstones disappear.
const found = (k: string) => get(k) ?? null; // a tombstone and a missing key both mean "not found"
const answers = present.map(found);
const merged = new Map<string, Value>();
for (const t of [...tables].reverse()) t.keys.forEach((k, i) => merged.set(k, t.values[i]!));
const liveKeys = [...merged.keys()].filter((k) => merged.get(k) !== null).sort();
const bloom = new Bloom(liveKeys.length * 10, 7);
liveKeys.forEach((k) => bloom.add(k));
const oldCount = recordCount();
tables = [{ keys: liveKeys, values: liveKeys.map((k) => merged.get(k)!), bloom }];
console.log(\`compaction: \${oldCount.toLocaleString('en-US')} records before -> \${recordCount().toLocaleString('en-US')} in 1 table\`);
console.log(\`same answers after compaction: \${present.every((k, i) => found(k) === answers[i])}\`);`;

export const lsmInput = `$ npx tsx lsm.ts`;

export const lsmOutput = `SSTables: 6 (5000, 5000, 5000, 5000, 5000, 5000 records), memtable 4934, WAL 5675
without Bloom: tables searched for 2,000 present keys 5,075, for 2,000 absent keys 12,000
with Bloom   : tables searched for 2,000 present keys 1,308, for 2,000 absent keys 66
after crash + WAL replay: memtable 4934 entries, identical: true
compaction: 30,000 records before -> 15,585 in 1 table
same answers after compaction: true`;

export const lsmPython = {
  code: `# A mini LSM tree: WAL + memtable, flush to sorted SSTables with Bloom filters, reads newest-first, crash recovery, compaction.
import bisect

seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


def fnv1a(s, basis=2166136261):
    h = basis
    for ch in s:
        h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    return h


class Bloom:
    def __init__(self, m, k):
        self.m, self.k, self.bits = m, k, bytearray(m)

    def _pos(self, key):
        h1 = fnv1a(key)
        h2 = fnv1a(key, 0x811C9DC5 ^ 0x5BD1E995) | 1
        return [(h1 + i * h2) % self.m for i in range(self.k)]

    def add(self, key):
        for p in self._pos(key):
            self.bits[p] = 1

    def might_contain(self, key):
        return all(self.bits[p] for p in self._pos(key))


MEM_LIMIT = 5_000
MISSING = object()  # "not in this table", different from a tombstone (None)
wal = []  # on disk in a real engine; appended before the memtable changes
memtable = {}
tables = []  # newest first: dicts with keys, values, bloom


def flush():
    global memtable, wal
    keys = sorted(memtable)
    bloom = Bloom(len(keys) * 10, 7)  # 10 bits per key
    for k in keys:
        bloom.add(k)
    tables.insert(0, {"keys": keys, "values": [memtable[k] for k in keys], "bloom": bloom})
    memtable = {}
    wal = []  # the memtable is safe on disk now, so its log can go


def put(key, value):
    wal.append((key, value))
    memtable[key] = value
    if len(memtable) >= MEM_LIMIT:
        flush()


def search(t, key):
    i = bisect.bisect_left(t["keys"], key)
    if i < len(t["keys"]) and t["keys"][i] == key:
        return t["values"][i]
    return MISSING


stats = {"searched": 0, "skipped": 0}


def get(key, use_bloom=True):
    if key in memtable:
        return memtable[key]
    for t in tables:
        if use_bloom and not t["bloom"].might_contain(key):
            stats["skipped"] += 1
            continue
        stats["searched"] += 1
        v = search(t, key)
        if v is not MISSING:
            return v
    return MISSING


def key(n):
    return f"product:{n:06d}"


# 40,000 writes over 20,000 products, about 1 in 20 is a delete.
for i in range(1, 40_001):
    k = key(rand() % 20_000 + 1)
    put(k, None if rand() % 20 == 0 else i)


def record_count():
    return sum(len(t["keys"]) for t in tables)


sizes = ", ".join(str(len(t["keys"])) for t in tables)
print(f"SSTables: {len(tables)} ({sizes} records), memtable {len(memtable)}, WAL {len(wal)}")

# Reads for keys that exist and keys that never existed, with and without Bloom filters.
present = [key(i * 10 + 1) for i in range(2_000)]
absent = [key(900_000 + i) for i in range(2_000)]
for use_bloom in (False, True):
    stats["searched"] = stats["skipped"] = 0
    for k in present:
        get(k, use_bloom)
    p = stats["searched"]
    stats["searched"] = 0
    for k in absent:
        get(k, use_bloom)
    label = "with Bloom   " if use_bloom else "without Bloom"
    print(f"{label}: tables searched for 2,000 present keys {p:,}, for 2,000 absent keys {stats['searched']:,}")

# Crash: the memtable is gone, the WAL on disk is not. Replay it.
before = dict(memtable)
memtable = {}
for k, v in wal:
    memtable[k] = v
same = all(memtable.get(k, MISSING) == v for k, v in before.items())
print(f"after crash + WAL replay: memtable {len(memtable)} entries, identical: {'true' if same else 'false'}")

# Compaction: merge every SSTable, newest value wins, tombstones disappear.
def found(k):
    v = get(k)
    return None if v is MISSING else v  # a tombstone and a missing key both mean "not found"


answers = [found(k) for k in present]
merged = {}
for t in reversed(tables):
    for k, v in zip(t["keys"], t["values"]):
        merged[k] = v
live_keys = sorted(k for k, v in merged.items() if v is not None)
bloom = Bloom(len(live_keys) * 10, 7)
for k in live_keys:
    bloom.add(k)
old_count = record_count()
tables = [{"keys": live_keys, "values": [merged[k] for k in live_keys], "bloom": bloom}]
print(f"compaction: {old_count:,} records before -> {record_count():,} in 1 table")
same_answers = all(found(k) == a for k, a in zip(present, answers))
print(f"same answers after compaction: {'true' if same_answers else 'false'}")`,
  input: `$ python lsm.py`,
  output: `SSTables: 6 (5000, 5000, 5000, 5000, 5000, 5000 records), memtable 4934, WAL 5675
without Bloom: tables searched for 2,000 present keys 5,075, for 2,000 absent keys 12,000
with Bloom   : tables searched for 2,000 present keys 1,308, for 2,000 absent keys 66
after crash + WAL replay: memtable 4934 entries, identical: true
compaction: 30,000 records before -> 15,585 in 1 table
same answers after compaction: true`,
  note: `Memtable এখানে একটা Map বা dict, flush-এর সময় একবার sort করা; আসল engine-এ সবসময় সাজানো থাকে এমন গঠন (skip list বা balanced tree)। WAL আর SSTable এখানে memory-তে, আসলে disk-এ।`,
};

export const bloomCode = `// A Bloom filter: a bit array and k hash positions per key. "No" is always right, "maybe" is sometimes wrong.
const fnv1a = (s: string, basis = 2166136261) => {
  let h = basis >>> 0;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
};
function positions(key: string, m: number, k: number): number[] {
  const h1 = fnv1a(key);
  const h2 = (fnv1a(key, 0x811c9dc5 ^ 0x5bd1e995) | 1) >>> 0; // two hashes give k positions
  return Array.from({ length: k }, (_, i) => (h1 + i * h2) % m);
}

const N = 10_000;
const stored = Array.from({ length: N }, (_, i) => \`product:\${String(i * 7 + 3).padStart(6, '0')}\`);
const absent = Array.from({ length: 100_000 }, (_, i) => \`user:\${i}\`);

console.log('bits/key  k  memory     false "maybe"  formula');
for (const bitsPerKey of [4, 8, 10, 16]) {
  const m = N * bitsPerKey;
  const k = Math.max(1, Math.round(bitsPerKey * Math.LN2)); // the k that gives the fewest false positives
  const bits = new Uint8Array(m);
  for (const key of stored) for (const p of positions(key, m, k)) bits[p] = 1;

  const missed = stored.filter((key) => !positions(key, m, k).every((p) => bits[p])).length;
  if (missed) throw new Error('a stored key was reported missing');
  const fp = absent.filter((key) => positions(key, m, k).every((p) => bits[p])).length;
  const formula = (1 - Math.exp((-k * N) / m)) ** k;
  console.log(
    \`\${String(bitsPerKey).padStart(8)}  \${k}  \${\`\${(m / 8 / 1024).toFixed(1)} KB\`.padEnd(9)}  \${\`\${((fp / absent.length) * 100).toFixed(2)}%\`.padStart(13)}  \${(formula * 100).toFixed(2)}%\`,
  );
}
console.log('stored keys reported missing: 0 in every row');`;

export const bloomInput = `$ npx tsx bloom.ts`;

export const bloomOutput = `bits/key  k  memory     false "maybe"  formula
       4  3  4.9 KB            10.37%  14.69%
       8  6  9.8 KB             1.53%  2.16%
      10  7  12.2 KB            0.55%  0.82%
      16  11  19.5 KB            0.03%  0.05%
stored keys reported missing: 0 in every row`;

export const bloomPython = {
  code: `# A Bloom filter: a bit array and k hash positions per key. "No" is always right, "maybe" is sometimes wrong.
import math


def fnv1a(s, basis=2166136261):
    h = basis
    for ch in s:
        h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    return h


def positions(key, m, k):
    h1 = fnv1a(key)
    h2 = fnv1a(key, 0x811C9DC5 ^ 0x5BD1E995) | 1  # two hashes give k positions
    return [(h1 + i * h2) % m for i in range(k)]


N = 10_000
stored = [f"product:{i * 7 + 3:06d}" for i in range(N)]
absent = [f"user:{i}" for i in range(100_000)]

print('bits/key  k  memory     false "maybe"  formula')
for bits_per_key in (4, 8, 10, 16):
    m = N * bits_per_key
    k = max(1, round(bits_per_key * math.log(2)))  # the k that gives the fewest false positives
    bits = bytearray(m)
    for key in stored:
        for p in positions(key, m, k):
            bits[p] = 1

    missed = sum(1 for key in stored if not all(bits[p] for p in positions(key, m, k)))
    if missed:
        raise RuntimeError("a stored key was reported missing")
    fp = sum(1 for key in absent if all(bits[p] for p in positions(key, m, k)))
    formula = (1 - math.exp(-k * N / m)) ** k
    memory = f"{m / 8 / 1024:.1f} KB"
    rate = f"{fp / len(absent) * 100:.2f}%"
    print(f"{bits_per_key:>8}  {k}  {memory:<9}  {rate:>13}  {formula * 100:.2f}%")
print("stored keys reported missing: 0 in every row")`,
  input: `$ python bloom.py`,
  output: `bits/key  k  memory     false "maybe"  formula
       4  3  4.9 KB            10.37%  14.69%
       8  6  9.8 KB             1.53%  2.16%
      10  7  12.2 KB            0.55%  0.82%
      16  11  19.5 KB            0.03%  0.05%
stored keys reported missing: 0 in every row`,
  note: `দুটো FNV-1a hash থেকে k-টা জায়গা বানানো (double hashing)। মাপা হার formula-র চেয়ে একটু কম এসেছে, কারণ formula একটা গড় অনুমান আর এখানকার key-গুলো নিয়মিত ধাঁচের; আসল database-এ খুব কাছাকাছি আসে।`,
};
