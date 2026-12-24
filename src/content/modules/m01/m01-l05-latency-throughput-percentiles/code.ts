/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const timingCode = `import express from 'express';

const app = express();
const WINDOW_MS = 10 * 60 * 1000; // keep the last 10 minutes
const samples = new Map<string, { at: number; ms: number }[]>();

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const rank = Math.max(1, Math.ceil((p / 100) * sorted.length));
  return sorted[rank - 1]!;
}

// Measure every request: from when Express got it to when the last byte was sent.
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const route = \`\${req.method} \${req.route?.path ?? req.path}\`;
    const list = samples.get(route) ?? [];
    list.push({ at: Date.now(), ms });
    samples.set(route, list);
  });
  next();
});

app.get('/internal/latency', (_req, res) => {
  const cutoff = Date.now() - WINDOW_MS;
  const report: Record<string, object> = {};
  for (const [route, list] of samples) {
    const recent = list.filter((s) => s.at >= cutoff);
    samples.set(route, recent); // drop old samples
    const sorted = recent.map((s) => s.ms).sort((a, b) => a - b);
    report[route] = {
      count: sorted.length,
      p50: Math.round(percentile(sorted, 50)),
      p95: Math.round(percentile(sorted, 95)),
      p99: Math.round(percentile(sorted, 99)),
    };
  }
  res.json(report);
});`;

export const timingInput = `$ curl http://localhost:3000/internal/latency     # after 10 minutes of evening traffic`;

export const timingOutput = `{
  "GET /api/products/:id": { "count": 21480, "p50": 18, "p95": 61, "p99": 240 },
  "POST /api/cart":        { "count": 3112,  "p50": 35, "p95": 120, "p99": 910 },
  "POST /api/checkout":    { "count": 402,   "p50": 410, "p95": 1300, "p99": 2900 }
}`;

export const timingPython = {
  code: `import math
import time
from collections import defaultdict

from fastapi import FastAPI, Request

app = FastAPI()
WINDOW_S = 10 * 60  # keep the last 10 minutes
samples: dict[str, list[tuple[float, float]]] = defaultdict(list)


def percentile(sorted_values: list[float], p: float) -> float:
    if not sorted_values:
        return 0
    rank = max(1, math.ceil(p / 100 * len(sorted_values)))
    return sorted_values[rank - 1]


# Measure every request: from when the app got it to when the response was ready.
@app.middleware("http")
async def measure(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - start) * 1000
    route = request.scope.get("route")
    path = route.path if route else request.url.path
    samples[f"{request.method} {path}"].append((time.time(), elapsed_ms))
    return response


@app.get("/internal/latency")
async def latency_report():
    cutoff = time.time() - WINDOW_S
    report = {}
    for route, items in samples.items():
        recent = [s for s in items if s[0] >= cutoff]
        samples[route] = recent  # drop old samples
        values = sorted(ms for _, ms in recent)
        report[route] = {
            "count": len(values),
            "p50": round(percentile(values, 50)),
            "p95": round(percentile(values, 95)),
            "p99": round(percentile(values, 99)),
        }
    return report`,
  input: `$ curl http://localhost:8000/internal/latency     # after 10 minutes of evening traffic`,
  output: `{
  "GET /api/products/{product_id}": {"count": 21480, "p50": 18, "p95": 61, "p99": 240},
  "POST /api/cart":                 {"count": 3112,  "p50": 35, "p95": 120, "p99": 910},
  "POST /api/checkout":             {"count": 402,   "p50": 410, "p95": 1300, "p99": 2900}
}`,
  note: 'FastAPI-র middleware response তৈরি হওয়া পর্যন্ত মাপে। Streaming response হলে শেষ byte পাঠানো পর্যন্ত সময় এতে ধরা পড়ে না।',
};

export const histogramCode = `// Bucket upper bounds in ms. A request of 37 ms is counted in the "50" bucket.
const BOUNDS = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, Infinity];

type Histogram = number[]; // counts, one per bucket

function record(h: Histogram, ms: number): void {
  const i = BOUNDS.findIndex((b) => ms <= b);
  h[i] = (h[i] ?? 0) + 1;
}

// Combining two servers: add the counts bucket by bucket.
function merge(a: Histogram, b: Histogram): Histogram {
  return BOUNDS.map((_, i) => (a[i] ?? 0) + (b[i] ?? 0));
}

// Percentile from a histogram: walk the buckets until we pass p% of all requests.
function percentileOf(h: Histogram, p: number): number {
  const total = h.reduce((s, c) => s + c, 0);
  const target = Math.ceil((p / 100) * total);
  let seen = 0;
  for (let i = 0; i < BOUNDS.length; i++) {
    seen += h[i] ?? 0;
    if (seen >= target) return BOUNDS[i]!;
  }
  return Infinity;
}

// Server A: 970 fast requests and 30 slow ones. Server B: 1,000 fast requests.
const a: Histogram = BOUNDS.map(() => 0);
const b: Histogram = BOUNDS.map(() => 0);
for (let i = 0; i < 970; i++) record(a, 40);
for (let i = 0; i < 30; i++) record(a, 2000);
for (let i = 0; i < 1000; i++) record(b, 40);

console.log('p99 A          :', percentileOf(a, 99));
console.log('p99 B          :', percentileOf(b, 99));
console.log('average of both:', (percentileOf(a, 99) + percentileOf(b, 99)) / 2);
console.log('true combined  :', percentileOf(merge(a, b), 99));`;

export const histogramInput = `$ node histogram.js`;

export const histogramOutput = `p99 A          : 2500
p99 B          : 50
average of both: 1275
true combined  : 2500`;

export const histogramPython = {
  code: `import math

# Bucket upper bounds in ms. A request of 37 ms is counted in the "50" bucket.
BOUNDS = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, math.inf]


def empty() -> list[int]:
    return [0] * len(BOUNDS)


def record(h: list[int], ms: float) -> None:
    i = next(i for i, b in enumerate(BOUNDS) if ms <= b)
    h[i] += 1


# Combining two servers: add the counts bucket by bucket.
def merge(a: list[int], b: list[int]) -> list[int]:
    return [x + y for x, y in zip(a, b)]


# Percentile from a histogram: walk the buckets until we pass p% of all requests.
def percentile_of(h: list[int], p: float) -> float:
    target = math.ceil(p / 100 * sum(h))
    seen = 0
    for bound, count in zip(BOUNDS, h):
        seen += count
        if seen >= target:
            return bound
    return math.inf


# Server A: 970 fast requests and 30 slow ones. Server B: 1,000 fast requests.
a, b = empty(), empty()
for _ in range(970):
    record(a, 40)
for _ in range(30):
    record(a, 2000)
for _ in range(1000):
    record(b, 40)

print("p99 A          :", percentile_of(a, 99))
print("p99 B          :", percentile_of(b, 99))
print("average of both:", (percentile_of(a, 99) + percentile_of(b, 99)) / 2)
print("true combined  :", percentile_of(merge(a, b), 99))`,
  input: `$ python histogram.py`,
  output: `p99 A          : 2500
p99 B          : 50
average of both: 1275.0
true combined  : 2500`,
};

export const loadTestCode = `const URL = 'http://localhost:3000/api/products/42';
const RATE = 200; // requests per second we want to send
const SECONDS = 30;

async function timed(): Promise<number> {
  const start = performance.now();
  await fetch(URL).then((r) => r.arrayBuffer());
  return performance.now() - start;
}

// Wrong: waits for each answer before sending the next. If the server slows down,
// this client also slows down, so the queue never forms and the numbers look too good.
async function closedLoop(): Promise<number[]> {
  const times: number[] = [];
  const end = Date.now() + SECONDS * 1000;
  while (Date.now() < end) times.push(await timed());
  return times;
}

// Right: send on a fixed schedule, whether or not earlier requests have finished.
async function openLoop(): Promise<number[]> {
  const pending: Promise<number>[] = [];
  const gap = 1000 / RATE;
  const start = performance.now();
  for (let i = 0; i < RATE * SECONDS; i++) {
    const due = start + i * gap;
    const wait = due - performance.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    pending.push(timed());
  }
  return Promise.all(pending);
}

function report(name: string, times: number[]): void {
  const sorted = [...times].sort((a, b) => a - b);
  const at = (p: number) => Math.round(sorted[Math.ceil((p / 100) * sorted.length) - 1] ?? 0);
  const rate = Math.round(times.length / SECONDS);
  console.log(\`\${name}   sent \${times.length.toLocaleString('en-US')} (\${rate}/s)   p50 \${at(50)} ms   p99 \${at(99)} ms\`);
}`;

export const loadTestInput = `// The same server (capacity about 150 req/s) tested both ways for 30 seconds.
report('closed loop', await closedLoop());
report('open loop  ', await openLoop());`;

export const loadTestOutput = `closed loop   sent 4,350 (145/s)   p50 6 ms   p99 15 ms
open loop     sent 6,000 (200/s)   p50 4800 ms   p99 9700 ms`;

export const loadTestPython = {
  code: `import asyncio
import math
import time

import httpx

URL = "http://localhost:8000/api/products/42"
RATE = 200  # requests per second we want to send
SECONDS = 30


async def timed(client: httpx.AsyncClient) -> float:
    start = time.perf_counter()
    await client.get(URL)
    return (time.perf_counter() - start) * 1000


# Wrong: waits for each answer before sending the next. If the server slows down,
# this client also slows down, so the queue never forms and the numbers look too good.
async def closed_loop(client: httpx.AsyncClient) -> list[float]:
    times, end = [], time.monotonic() + SECONDS
    while time.monotonic() < end:
        times.append(await timed(client))
    return times


# Right: send on a fixed schedule, whether or not earlier requests have finished.
async def open_loop(client: httpx.AsyncClient) -> list[float]:
    tasks, gap, start = [], 1 / RATE, time.monotonic()
    for i in range(RATE * SECONDS):
        wait = start + i * gap - time.monotonic()
        if wait > 0:
            await asyncio.sleep(wait)
        tasks.append(asyncio.create_task(timed(client)))
    return await asyncio.gather(*tasks)


def report(name: str, times: list[float]) -> None:
    ordered = sorted(times)
    at = lambda p: round(ordered[math.ceil(p / 100 * len(ordered)) - 1])
    print(f"{name}   sent {len(times):,} ({len(times) // SECONDS}/s)   p50 {at(50)} ms   p99 {at(99)} ms")`,
  input: `# The same server (capacity about 150 req/s) tested both ways for 30 seconds.
async with httpx.AsyncClient(timeout=30, limits=httpx.Limits(max_connections=None)) as client:
    report("closed loop", await closed_loop(client))
    report("open loop  ", await open_loop(client))`,
  output: `closed loop   sent 4,350 (145/s)   p50 6 ms   p99 15 ms
open loop     sent 6,000 (200/s)   p50 4800 ms   p99 9700 ms`,
  note: 'httpx-এর default connection limit 100। Open loop-এ সেটা তুলে না দিলে client নিজেই লাইন বানাবে, আর তুমি server-এর বদলে client-এর সীমা মাপবে।',
};
