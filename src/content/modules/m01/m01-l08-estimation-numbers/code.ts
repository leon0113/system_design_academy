/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const sizesCode = `import { randomUUID } from 'node:crypto';

const product = {
  _id: '6761f0c2a9b3e41d2c8f0a17',
  name: 'Cotton Panjabi, Navy Blue',
  nameBn: 'সুতির পাঞ্জাবি, নেভি ব্লু',
  priceTaka: 1850,
  stock: 42,
  sellerId: '6761e8aa11f2c90b4e7d3c55',
  createdAt: '2026-12-20T14:03:11.000Z',
};

const bytes = (s: string) => Buffer.byteLength(s, 'utf8');

console.log('"Panjabi"            ', bytes('Panjabi'), 'bytes');
console.log('"পাঞ্জাবি"             ', bytes('পাঞ্জাবি'), 'bytes for', [...'পাঞ্জাবি'].length, 'code points');
console.log('UUID as text         ', bytes(randomUUID()), 'bytes (16 as raw binary)');
console.log('ObjectId as hex text ', bytes(product._id), 'bytes (12 as raw binary)');
console.log('product as JSON      ', bytes(JSON.stringify(product)), 'bytes');`;

export const sizesInput = `$ npx tsx sizes.ts`;

export const sizesOutput = `"Panjabi"             7 bytes
"পাঞ্জাবি"              24 bytes for 8 code points
UUID as text          36 bytes (16 as raw binary)
ObjectId as hex text  24 bytes (12 as raw binary)
product as JSON       253 bytes`;

export const sizesPython = {
  code: `import json
import uuid

product = {
    "_id": "6761f0c2a9b3e41d2c8f0a17",
    "name": "Cotton Panjabi, Navy Blue",
    "nameBn": "সুতির পাঞ্জাবি, নেভি ব্লু",
    "priceTaka": 1850,
    "stock": 42,
    "sellerId": "6761e8aa11f2c90b4e7d3c55",
    "createdAt": "2026-12-20T14:03:11.000Z",
}


def size(text: str) -> int:
    return len(text.encode("utf-8"))


print('"Panjabi"            ', size("Panjabi"), "bytes")
print('"পাঞ্জাবি"             ', size("পাঞ্জাবি"), "bytes for", len("পাঞ্জাবি"), "code points")
print("UUID as text         ", size(str(uuid.uuid4())), "bytes (16 as raw binary)")
print("ObjectId as hex text ", size(product["_id"]), "bytes (12 as raw binary)")
print("product as JSON      ", size(json.dumps(product, ensure_ascii=False, separators=(",", ":"))), "bytes")`,
  input: `$ python sizes.py`,
  output: `"Panjabi"             7 bytes
"পাঞ্জাবি"              24 bytes for 8 code points
UUID as text          36 bytes (16 as raw binary)
ObjectId as hex text  24 bytes (12 as raw binary)
product as JSON       253 bytes`,
  note: 'Windows terminal-এ বাংলা print করতে গিয়ে UnicodeEncodeError এলে আগে PYTHONIOENCODING=utf-8 set করো। json.dumps-এ ensure_ascii=False না দিলে বাংলা \\u09aa ধরনের escape হয়ে প্রায় দ্বিগুণ জায়গা নেয়।',
};

export const latencyCode = `import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';

function per(label: string, totalNs: bigint, times: number): void {
  const ns = Number(totalNs) / times;
  const shown = ns < 1_000 ? \`\${ns.toFixed(0)} ns\` : ns < 1_000_000 ? \`\${(ns / 1_000).toFixed(1)} µs\` : \`\${(ns / 1_000_000).toFixed(2)} ms\`;
  console.log(label.padEnd(30), shown);
}

// 1. Read from memory: a Map lookup.
const map = new Map<number, number>();
for (let i = 0; i < 1_000_000; i++) map.set(i, i);
let sum = 0;
let t = process.hrtime.bigint();
for (let i = 0; i < 1_000_000; i++) sum += map.get((i * 7919) % 1_000_000)!;
per('Map lookup', process.hrtime.bigint() - t, 1_000_000);

// 2. Parse 1 MB of JSON.
const big = JSON.stringify(Array.from({ length: 20_000 }, (_, i) => ({ id: i, name: \`product-\${i}\`, price: i % 5000 })));
t = process.hrtime.bigint();
for (let i = 0; i < 20; i++) JSON.parse(big);
per(\`JSON.parse \${(big.length / 1e6).toFixed(1)} MB\`, process.hrtime.bigint() - t, 20);

// 3. Read a 1 MB file (after the first read the OS keeps it in memory).
await writeFile('one-mb.bin', Buffer.alloc(1_000_000, 7));
t = process.hrtime.bigint();
for (let i = 0; i < 50; i++) await readFile('one-mb.bin');
per('read 1 MB file (OS cache)', process.hrtime.bigint() - t, 50);

// 4. HTTP round trip to a server on the same machine.
const port = 3001; // a fixed port: fetch refuses some ports that a random choice could pick
const server = createServer((_req, res) => res.end('ok'));
await new Promise<void>((resolve) => server.listen(port, resolve));
await fetch(\`http://127.0.0.1:\${port}/\`); // warm up the connection
t = process.hrtime.bigint();
for (let i = 0; i < 200; i++) await (await fetch(\`http://127.0.0.1:\${port}/\`)).text();
per('HTTP round trip, localhost', process.hrtime.bigint() - t, 200);
server.close();
console.log('(checksum', sum % 10, ')');`;

export const latencyInput = `$ npx tsx latency.ts     # one run on a Windows laptop; your numbers will differ`;

export const latencyOutput = `Map lookup                     140 ns
JSON.parse 1.0 MB              4.45 ms
read 1 MB file (OS cache)      1.14 ms
HTTP round trip, localhost     670.9 µs
(checksum 0 )`;

export const latencyPython = {
  code: `import json
import os
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def per(label: str, total_ns: int, times: int) -> None:
    ns = total_ns / times
    shown = f"{ns:.0f} ns" if ns < 1_000 else f"{ns / 1_000:.1f} µs" if ns < 1_000_000 else f"{ns / 1_000_000:.2f} ms"
    print(f"{label:<30} {shown}")


# 1. Read from memory: a dict lookup.
table = {i: i for i in range(1_000_000)}
total = 0
t = time.perf_counter_ns()
for i in range(1_000_000):
    total += table[(i * 7919) % 1_000_000]
per("dict lookup", time.perf_counter_ns() - t, 1_000_000)

# 2. Parse 1 MB of JSON.
big = json.dumps([{"id": i, "name": f"product-{i}", "price": i % 5000} for i in range(20_000)])
t = time.perf_counter_ns()
for _ in range(20):
    json.loads(big)
per(f"json.loads {len(big) / 1e6:.1f} MB", time.perf_counter_ns() - t, 20)

# 3. Read a 1 MB file (after the first read the OS keeps it in memory).
with open("one-mb.bin", "wb") as f:
    f.write(os.urandom(1_000_000))
t = time.perf_counter_ns()
for _ in range(50):
    with open("one-mb.bin", "rb") as f:
        f.read()
per("read 1 MB file (OS cache)", time.perf_counter_ns() - t, 50)


# 4. HTTP round trip to a server on the same machine.
class Ok(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Length", "2")
        self.end_headers()
        self.wfile.write(b"ok")

    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 3001), Ok)
threading.Thread(target=server.serve_forever, daemon=True).start()
urllib.request.urlopen("http://127.0.0.1:3001/").read()  # warm up
t = time.perf_counter_ns()
for _ in range(200):
    urllib.request.urlopen("http://127.0.0.1:3001/").read()
per("HTTP round trip, localhost", time.perf_counter_ns() - t, 200)
server.shutdown()`,
  input: `$ python latency.py     # same laptop`,
  output: `dict lookup                    618 ns
json.loads 1.1 MB              9.98 ms
read 1 MB file (OS cache)      670.2 µs
HTTP round trip, localhost     1.34 ms`,
  note: 'Python-এর dict lookup-এর সময়ে interpreter-এর loop-এর খরচও ঢুকে আছে, তাই Node-এর চেয়ে বেশি দেখায়। urllib প্রতিবার নতুন connection খোলে, তাই HTTP round trip-ও একটু বেশি।',
};

export const estimateCode = `const UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];

// Powers of two: 1 KB = 2^10 = 1,024 bytes, 1 MB = 2^20, 1 GB = 2^30 ...
function formatBytes(bytes: number): string {
  let i = 0;
  let value = bytes;
  while (value >= 1024 && i < UNITS.length - 1) {
    value /= 1024;
    i++;
  }
  return \`\${value.toFixed(value < 10 ? 2 : 1)} \${UNITS[i]}\`;
}

interface Item { name: string; count: number; bytesEach: number }

// Assumptions for the shop after two years; change them and run again.
const items: Item[] = [
  { name: 'products (JSON)', count: 50_000, bytesEach: 253 },
  { name: 'orders', count: 2_000_000, bytesEach: 1_024 },
  { name: 'order items', count: 5_000_000, bytesEach: 200 },
  { name: 'product images', count: 50_000 * 5, bytesEach: 200 * 1024 },
];

let total = 0;
for (const it of items) {
  const bytes = it.count * it.bytesEach;
  total += bytes;
  console.log(it.name.padEnd(16), it.count.toLocaleString('en-US').padStart(10), 'x', formatBytes(it.bytesEach).padStart(9), '=', formatBytes(bytes));
}
console.log('total'.padEnd(16), formatBytes(total));`;

export const estimateInput = `$ npx tsx estimate.ts`;

export const estimateOutput = `products (JSON)      50,000 x   253.0 B = 12.1 MB
orders            2,000,000 x   1.00 KB = 1.91 GB
order items       5,000,000 x   200.0 B = 953.7 MB
product images      250,000 x  200.0 KB = 47.7 GB
total            50.5 GB`;

export const estimatePython = {
  code: `UNITS = ["B", "KB", "MB", "GB", "TB", "PB"]


# Powers of two: 1 KB = 2^10 = 1,024 bytes, 1 MB = 2^20, 1 GB = 2^30 ...
def format_bytes(num: float) -> str:
    i = 0
    while num >= 1024 and i < len(UNITS) - 1:
        num /= 1024
        i += 1
    return f"{num:.2f} {UNITS[i]}" if num < 10 else f"{num:.1f} {UNITS[i]}"


# Assumptions for the shop after two years; change them and run again.
items = [
    ("products (JSON)", 50_000, 253),
    ("orders", 2_000_000, 1_024),
    ("order items", 5_000_000, 200),
    ("product images", 50_000 * 5, 200 * 1024),
]

total = 0
for name, count, each in items:
    size = count * each
    total += size
    print(f"{name:<16} {count:>10,} x {format_bytes(each):>9} = {format_bytes(size)}")
print(f"{'total':<16} {format_bytes(total)}")`,
  input: `$ python estimate.py`,
  output: `products (JSON)      50,000 x   253.0 B = 12.1 MB
orders            2,000,000 x   1.00 KB = 1.91 GB
order items       5,000,000 x   200.0 B = 953.7 MB
product images      250,000 x  200.0 KB = 47.7 GB
total            50.5 GB`,
};
