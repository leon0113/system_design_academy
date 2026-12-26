/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const simplestCode = `// The simplest database: set appends a line to a file, get scans the whole file for the last match.
import { appendFileSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'simplest-db-'));
const file = join(dir, 'database');

function dbSet(key: string, value: string): void {
  appendFileSync(file, \`\${key},\${value}\\n\`); // never overwrite, always append
}

function dbGet(key: string): { value: string | null; linesRead: number } {
  let value: string | null = null;
  let linesRead = 0;
  for (const line of readFileSync(file, 'utf8').split('\\n')) {
    if (!line) continue;
    linesRead++;
    const comma = line.indexOf(',');
    if (line.slice(0, comma) === key) value = line.slice(comma + 1); // keep the LAST match
  }
  return { value, linesRead };
}

dbSet('product:7', '{"title":"Cricket bat","price":2500}');
dbSet('product:9', '{"title":"Helmet","price":3200}');
dbSet('product:7', '{"title":"Cricket bat","price":2300}'); // price update = one more line
console.log('get product:7 ->', dbGet('product:7').value);
console.log('file:');
console.log(readFileSync(file, 'utf8').trimEnd());

// Writes stay cheap as the file grows; reads get slower in direct proportion.
for (const n of [1_000, 10_000, 100_000]) {
  rmSync(file, { force: true });
  let lines = '';
  for (let i = 1; i <= n; i++) lines += \`product:\${i},{"views":\${i % 97}}\\n\`;
  appendFileSync(file, lines);
  dbSet('product:7', '{"views":999}');
  const r = dbGet('product:7');
  console.log(\`\${n.toLocaleString('en-US').padStart(7)} records: file \${statSync(file).size.toLocaleString('en-US').padStart(9)} bytes | get read \${r.linesRead.toLocaleString('en-US')} lines -> \${r.value}\`);
}
rmSync(dir, { recursive: true, force: true });`;

export const simplestInput = `$ npx tsx simplest.ts`;

export const simplestOutput = `get product:7 -> {"title":"Cricket bat","price":2300}
file:
product:7,{"title":"Cricket bat","price":2500}
product:9,{"title":"Helmet","price":3200}
product:7,{"title":"Cricket bat","price":2300}
  1,000 records: file    24,808 bytes | get read 1,001 lines -> {"views":999}
 10,000 records: file   257,879 bytes | get read 10,001 lines -> {"views":999}
100,000 records: file 2,678,610 bytes | get read 100,001 lines -> {"views":999}`;

export const simplestPython = {
  code: `# The simplest database: set appends a line to a file, get scans the whole file for the last match.
import os
import shutil
import tempfile

d = tempfile.mkdtemp(prefix="simplest-db-")
path = os.path.join(d, "database")


def db_set(key, value):
    with open(path, "a", encoding="utf-8", newline="\\n") as f:  # never overwrite, always append
        f.write(f"{key},{value}\\n")


def db_get(key):
    value = None
    lines_read = 0
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\\n")
            if not line:
                continue
            lines_read += 1
            k, _, v = line.partition(",")
            if k == key:
                value = v  # keep the LAST match
    return value, lines_read


db_set("product:7", '{"title":"Cricket bat","price":2500}')
db_set("product:9", '{"title":"Helmet","price":3200}')
db_set("product:7", '{"title":"Cricket bat","price":2300}')  # price update = one more line
print("get product:7 ->", db_get("product:7")[0])
print("file:")
with open(path, encoding="utf-8") as f:
    print(f.read().rstrip("\\n"))

# Writes stay cheap as the file grows; reads get slower in direct proportion.
for n in (1_000, 10_000, 100_000):
    os.remove(path)
    with open(path, "w", encoding="utf-8", newline="\\n") as f:
        f.write("".join(f'product:{i},{{"views":{i % 97}}}\\n' for i in range(1, n + 1)))
    db_set("product:7", '{"views":999}')
    value, lines_read = db_get("product:7")
    size = os.path.getsize(path)
    print(f"{n:>7,} records: file {size:>9,} bytes | get read {lines_read:,} lines -> {value}")
shutil.rmtree(d)`,
  input: `$ python simplest.py`,
  output: `get product:7 -> {"title":"Cricket bat","price":2300}
file:
product:7,{"title":"Cricket bat","price":2500}
product:9,{"title":"Helmet","price":3200}
product:7,{"title":"Cricket bat","price":2300}
  1,000 records: file    24,808 bytes | get read 1,001 lines -> {"views":999}
 10,000 records: file   257,879 bytes | get read 10,001 lines -> {"views":999}
100,000 records: file 2,678,610 bytes | get read 100,001 lines -> {"views":999}`,
  note: `শুধু built-in fs। File বানানো হয় OS-এর temp folder-এ, শেষে মুছে ফেলা হয়।`,
};

export const hashindexCode = `// An append-only log with an in-memory hash index (key -> byte offset), checksums, and crash recovery.
import { appendFileSync, closeSync, mkdtempSync, openSync, readFileSync, readSync, rmSync, statSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32 } from 'node:zlib';

const dir = mkdtempSync(join(tmpdir(), 'hash-index-'));
const file = join(dir, 'data.log');
writeFileSync(file, '');

let index = new Map<string, number>(); // key -> byte offset of its latest record

const encode = (key: string, value: string) => {
  const body = \`\${key}\\t\${value}\`;
  return \`\${crc32(body).toString(16).padStart(8, '0')}\\t\${body}\\n\`;
};

function set(key: string, value: string): void {
  const offset = statSync(file).size; // the record will start where the file ends now
  appendFileSync(file, encode(key, value));
  index.set(key, offset);
}

function get(key: string): { value: string | null; offset?: number; bytesRead: number } {
  const offset = index.get(key);
  if (offset === undefined) return { value: null, bytesRead: 0 };
  const fd = openSync(file, 'r');
  const buf = Buffer.alloc(256);
  const n = readSync(fd, buf, 0, buf.length, offset); // one seek, one small read
  closeSync(fd);
  const line = buf.subarray(0, n).toString('utf8').split('\\n')[0]!;
  return { value: line.split('\\t')[2]!, offset, bytesRead: Buffer.byteLength(line) + 1 };
}

// 100,000 products, then a few views counters change.
let batch = '';
let size = 0;
for (let i = 1; i <= 100_000; i++) {
  const rec = encode(\`product:\${i}\`, \`{"views":\${i % 97}}\`);
  index.set(\`product:\${i}\`, size);
  size += Buffer.byteLength(rec);
  batch += rec;
}
appendFileSync(file, batch);
set('product:5', '{"views":120}');
set('product:5', '{"views":121}');

const r = get('product:5');
console.log(\`file \${statSync(file).size.toLocaleString('en-US')} bytes, index \${index.size.toLocaleString('en-US')} keys\`);
console.log(\`get product:5 -> \${r.value} (offset \${r.offset!.toLocaleString('en-US')}, read \${r.bytesRead} bytes)\`);

// Crash in the middle of writing a record: half a line reaches the disk, and the in-memory index is gone.
appendFileSync(file, encode('product:5', '{"views":122}').slice(0, 20));
index = new Map();
console.log(\`after crash: get product:5 -> \${get('product:5').value}\`);

// Recovery: read the whole log, check every record, rebuild the index, cut off the broken tail.
function recover(): { records: number; broken: number } {
  const data = readFileSync(file);
  let pos = 0;
  let records = 0;
  let broken = 0;
  while (pos < data.length) {
    const nl = data.indexOf(0x0a, pos);
    const line = data.subarray(pos, nl === -1 ? data.length : nl).toString('utf8');
    const [crc, key, value] = line.split('\\t');
    const ok = nl !== -1 && value !== undefined && crc === crc32(\`\${key}\\t\${value}\`).toString(16).padStart(8, '0');
    if (!ok) {
      broken++;
      truncateSync(file, pos); // drop the partial record and everything after it
      break;
    }
    index.set(key!, pos);
    records++;
    pos = nl + 1;
  }
  return { records, broken };
}
const rec = recover();
console.log(\`recovery read \${rec.records.toLocaleString('en-US')} records, dropped \${rec.broken} broken record\`);
console.log(\`after recovery: get product:5 -> \${get('product:5').value}\`);
rmSync(dir, { recursive: true, force: true });`;

export const hashindexInput = `$ npx tsx hashindex.ts`;

export const hashindexOutput = `file 3,578,652 bytes, index 100,000 keys
get product:5 -> {"views":121} (offset 3,578,619, read 33 bytes)
after crash: get product:5 -> null
recovery read 100,002 records, dropped 1 broken record
after recovery: get product:5 -> {"views":121}`;

export const hashindexPython = {
  code: `# An append-only log with an in-memory hash index (key -> byte offset), checksums, and crash recovery.
import os
import shutil
import tempfile
import zlib

d = tempfile.mkdtemp(prefix="hash-index-")
path = os.path.join(d, "data.log")
open(path, "wb").close()

index = {}  # key -> byte offset of its latest record


def encode(key, value):
    body = f"{key}\\t{value}"
    return f"{zlib.crc32(body.encode()):08x}\\t{body}\\n".encode()


def set_(key, value):
    offset = os.path.getsize(path)  # the record will start where the file ends now
    with open(path, "ab") as f:
        f.write(encode(key, value))
    index[key] = offset


def get(key):
    offset = index.get(key)
    if offset is None:
        return None, None, 0
    with open(path, "rb") as f:
        f.seek(offset)  # one seek, one small read
        line = f.readline()
    return line.decode().rstrip("\\n").split("\\t")[2], offset, len(line)


# 100,000 products, then a few views counters change.
parts = []
size = 0
for i in range(1, 100_001):
    rec = encode(f"product:{i}", f'{{"views":{i % 97}}}')
    index[f"product:{i}"] = size
    size += len(rec)
    parts.append(rec)
with open(path, "ab") as f:
    f.write(b"".join(parts))
set_("product:5", '{"views":120}')
set_("product:5", '{"views":121}')

value, offset, nbytes = get("product:5")
print(f"file {os.path.getsize(path):,} bytes, index {len(index):,} keys")
print(f"get product:5 -> {value} (offset {offset:,}, read {nbytes} bytes)")

# Crash in the middle of writing a record: half a line reaches the disk, and the in-memory index is gone.
with open(path, "ab") as f:
    f.write(encode("product:5", '{"views":122}')[:20])
index = {}
print(f"after crash: get product:5 -> {'null' if get('product:5')[0] is None else 'found'}")


# Recovery: read the whole log, check every record, rebuild the index, cut off the broken tail.
def recover():
    with open(path, "rb") as f:
        data = f.read()
    pos = records = broken = 0
    while pos < len(data):
        nl = data.find(b"\\n", pos)
        line = data[pos: len(data) if nl == -1 else nl].decode(errors="replace")
        fields = line.split("\\t")
        ok = False
        if nl != -1 and len(fields) == 3:
            body = fields[1] + "\\t" + fields[2]
            ok = fields[0] == f"{zlib.crc32(body.encode()):08x}"
        if not ok:
            broken += 1
            with open(path, "r+b") as f:
                f.truncate(pos)  # drop the partial record and everything after it
            break
        index[fields[1]] = pos
        records += 1
        pos = nl + 1
    return records, broken


records, broken = recover()
print(f"recovery read {records:,} records, dropped {broken} broken record")
print(f"after recovery: get product:5 -> {get('product:5')[0]}")
shutil.rmtree(d)`,
  input: `$ python hashindex.py`,
  output: `file 3,578,652 bytes, index 100,000 keys
get product:5 -> {"views":121} (offset 3,578,619, read 33 bytes)
after crash: get product:5 -> null
recovery read 100,002 records, dropped 1 broken record
after recovery: get product:5 -> {"views":121}`,
  note: `node:zlib-এর crc32-এর জন্য Node 22.2 বা নতুন; Python-এ zlib.crc32। Crash এখানে বানানো: অর্ধেক record লিখে index-এর Map মুছে ফেলা।`,
};

export const compactionCode = `// Segments, tombstones, compaction and merging for a log of product view counters.
let seed = 42;
const rand = () => (seed = (seed * 48271) % 2147483647);

type Rec = { key: string; value: number | null }; // value null = tombstone
type Segment = { records: Rec[]; index: Map<string, number> };
const SEGMENT_SIZE = 5_000;
let segments: Segment[] = [{ records: [], index: new Map() }];
const bytes = (r: Rec) => \`\${r.key},\${r.value ?? 'TOMBSTONE'}\\n\`.length;

function write(key: string, value: number | null): void {
  let active = segments.at(-1)!;
  if (active.records.length === SEGMENT_SIZE) {
    active = { records: [], index: new Map() }; // the full segment is frozen, never changed again
    segments.push(active);
  }
  active.records.push({ key, value });
  active.index.set(key, active.records.length - 1);
}

function get(key: string): { value: number | null; mapsChecked: number } {
  for (let i = segments.length - 1; i >= 0; i--) {
    const off = segments[i]!.index.get(key);
    if (off !== undefined) return { value: segments[i]!.records[off]!.value, mapsChecked: segments.length - i };
  }
  return { value: null, mapsChecked: segments.length };
}

// 27,000 view events spread over 50 products. Each view appends the new count; nothing is overwritten.
const views = new Map<string, number>();
let removed = false;
for (let i = 0; i < 27_000; i++) {
  const key = \`product:\${(rand() % 50) + 1}\`;
  if (removed && key === 'product:13') continue; // a removed product gets no more views
  const count = (views.get(key) ?? 0) + 1;
  views.set(key, count);
  write(key, count);
  if (i === 20_000) {
    write('product:13', null); // product removed from the shop: a tombstone
    removed = true;
  }
}
const summary = () => {
  const recs = segments.flatMap((s) => s.records);
  return \`\${segments.length} segments, \${recs.length.toLocaleString('en-US')} records, \${recs.reduce((n, r) => n + bytes(r), 0).toLocaleString('en-US')} bytes\`;
};
const keys = Array.from({ length: 50 }, (_, i) => \`product:\${i + 1}\`);
const before = keys.map((k) => get(k).value);
console.log(\`before: \${summary()}\`);
console.log(\`get product:7 -> \${get('product:7').value} (checked \${get('product:7').mapsChecked} hash map)\`);
console.log(\`get product:13 -> \${get('product:13').value} (tombstone)\`);

// Compaction + merge: all frozen segments become one new segment with only the latest record per key.
const frozen = segments.slice(0, -1);
const latest = new Map<string, number | null>();
for (const s of frozen) for (const r of s.records) latest.set(r.key, r.value);
const merged: Segment = { records: [], index: new Map() };
for (const [key, value] of latest) {
  if (value === null) continue; // tombstones and the values they hide disappear here
  merged.records.push({ key, value });
  merged.index.set(key, merged.records.length - 1);
}
segments = [merged, segments.at(-1)!]; // swap in the new segment, then the old files can be deleted

console.log(\`after:  \${summary()}\`);
const after = keys.map((k) => get(k).value);
console.log(\`every value unchanged: \${before.every((v, i) => v === after[i])}\`);
console.log(\`get product:13 -> \${get('product:13').value}\`);`;

export const compactionInput = `$ npx tsx compaction.ts`;

export const compactionOutput = `before: 6 segments, 26,868 records, 392,783 bytes
get product:7 -> 547 (checked 1 hash map)
get product:13 -> null (tombstone)
after:  2 segments, 1,917 records, 28,391 bytes
every value unchanged: true
get product:13 -> null`;

export const compactionPython = {
  code: `# Segments, tombstones, compaction and merging for a log of product view counters.
seed = 42


def rand():
    global seed
    seed = (seed * 48271) % 2147483647
    return seed


SEGMENT_SIZE = 5_000
segments = [{"records": [], "index": {}}]  # a record is (key, value); value None = tombstone


def nbytes(rec):
    key, value = rec
    return len(f"{key},{'TOMBSTONE' if value is None else value}\\n")


def write(key, value):
    global segments
    active = segments[-1]
    if len(active["records"]) == SEGMENT_SIZE:
        active = {"records": [], "index": {}}  # the full segment is frozen, never changed again
        segments.append(active)
    active["records"].append((key, value))
    active["index"][key] = len(active["records"]) - 1


def get(key):
    for i in range(len(segments) - 1, -1, -1):
        off = segments[i]["index"].get(key)
        if off is not None:
            return segments[i]["records"][off][1], len(segments) - i
    return None, len(segments)


# 27,000 view events spread over 50 products. Each view appends the new count; nothing is overwritten.
views = {}
removed = False
for i in range(27_000):
    key = f"product:{rand() % 50 + 1}"
    if removed and key == "product:13":
        continue  # a removed product gets no more views
    count = views.get(key, 0) + 1
    views[key] = count
    write(key, count)
    if i == 20_000:
        write("product:13", None)  # product removed from the shop: a tombstone
        removed = True


def summary():
    recs = [r for s in segments for r in s["records"]]
    return f"{len(segments)} segments, {len(recs):,} records, {sum(nbytes(r) for r in recs):,} bytes"


def show(v):
    return "null" if v is None else str(v)


keys = [f"product:{i + 1}" for i in range(50)]
before = [get(k)[0] for k in keys]
print(f"before: {summary()}")
print(f"get product:7 -> {get('product:7')[0]} (checked {get('product:7')[1]} hash map)")
print(f"get product:13 -> {show(get('product:13')[0])} (tombstone)")

# Compaction + merge: all frozen segments become one new segment with only the latest record per key.
frozen = segments[:-1]
latest = {}
for s in frozen:
    for key, value in s["records"]:
        latest[key] = value
merged = {"records": [], "index": {}}
for key, value in latest.items():
    if value is None:
        continue  # tombstones and the values they hide disappear here
    merged["records"].append((key, value))
    merged["index"][key] = len(merged["records"]) - 1
segments = [merged, segments[-1]]  # swap in the new segment, then the old files can be deleted

print(f"after:  {summary()}")
after = [get(k)[0] for k in keys]
print(f"every value unchanged: {'true' if before == after else 'false'}")
print(f"get product:13 -> {show(get('product:13')[0])}")`,
  input: `$ python compaction.py`,
  output: `before: 6 segments, 26,868 records, 392,783 bytes
get product:7 -> 547 (checked 1 hash map)
get product:13 -> null (tombstone)
after:  2 segments, 1,917 records, 28,391 bytes
every value unchanged: true
get product:13 -> null`,
  note: `Segment এখানে memory-র array, যাতে হিসাব পরিষ্কার দেখা যায়; আসল engine-এ প্রতিটা segment একটা আলাদা file। View-গুলো একটা নির্দিষ্ট seed থেকে, তাই প্রতিবার একই সংখ্যা।`,
};
