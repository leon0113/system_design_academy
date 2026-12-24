/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const auditCode = `// Walk the architecture: which parts have only one copy, and what does the whole chain give?
interface Part {
  name: string;
  copies: number;
  availability: number; // of one copy
  external?: boolean; // run by another company; its inner redundancy is not ours to change
}

const parallel = (a: number, n: number) => 1 - (1 - a) ** n;

function audit(title: string, parts: Part[]) {
  console.log(\`--- \${title}\`);
  let total = 1;
  for (const p of parts) {
    const a = parallel(p.availability, p.copies);
    total *= a;
    const note = p.copies > 1 ? '' : p.external ? '  <- one provider' : '  <- single point of failure';
    console.log(\`\${p.name.padEnd(17)} x\${p.copies}  \${(a * 100).toFixed(4)}%\${note}\`);
  }
  const downHours = ((1 - total) * 525_600) / 60;
  console.log(\`whole shop        \${(total * 100).toFixed(3)}%, about \${downHours.toFixed(1)} hours down a year\`);
}

audit('today', [
  { name: 'DNS provider', copies: 1, availability: 0.9999, external: true },
  { name: 'zone (building)', copies: 1, availability: 0.999 },
  { name: 'load balancer', copies: 1, availability: 0.999 },
  { name: 'app servers', copies: 7, availability: 0.995 },
  { name: 'Redis sessions', copies: 1, availability: 0.999 },
  { name: 'PostgreSQL', copies: 1, availability: 0.999 },
  { name: 'payment provider', copies: 1, availability: 0.999, external: true },
]);

audit('after removing the SPOFs', [
  { name: 'DNS provider', copies: 1, availability: 0.9999, external: true },
  { name: 'zone (building)', copies: 2, availability: 0.999 },
  { name: 'load balancer', copies: 2, availability: 0.999 },
  { name: 'app servers', copies: 7, availability: 0.995 },
  { name: 'Redis sessions', copies: 2, availability: 0.999 },
  { name: 'PostgreSQL', copies: 2, availability: 0.999 },
  { name: 'payment provider', copies: 2, availability: 0.999, external: true },
]);`;

export const auditInput = `$ npx tsx audit.ts`;

export const auditOutput = `--- today
DNS provider      x1  99.9900%  <- one provider
zone (building)   x1  99.9000%  <- single point of failure
load balancer     x1  99.9000%  <- single point of failure
app servers       x7  100.0000%
Redis sessions    x1  99.9000%  <- single point of failure
PostgreSQL        x1  99.9000%  <- single point of failure
payment provider  x1  99.9000%  <- one provider
whole shop        99.491%, about 44.6 hours down a year
--- after removing the SPOFs
DNS provider      x1  99.9900%  <- one provider
zone (building)   x2  99.9999%
load balancer     x2  99.9999%
app servers       x7  100.0000%
Redis sessions    x2  99.9999%
PostgreSQL        x2  99.9999%
payment provider  x2  99.9999%
whole shop        99.990%, about 0.9 hours down a year`;

export const auditPython = {
  code: `from dataclasses import dataclass

# Walk the architecture: which parts have only one copy, and what does the whole chain give?


@dataclass
class Part:
    name: str
    copies: int
    availability: float  # of one copy
    external: bool = False  # run by another company; its inner redundancy is not ours to change


def parallel(a: float, n: int) -> float:
    return 1 - (1 - a) ** n


def audit(title: str, parts: list[Part]) -> None:
    print(f"--- {title}")
    total = 1.0
    for p in parts:
        a = parallel(p.availability, p.copies)
        total *= a
        note = "" if p.copies > 1 else ("  <- one provider" if p.external else "  <- single point of failure")
        print(f"{p.name:<17} x{p.copies}  {a * 100:.4f}%{note}")
    down_hours = (1 - total) * 525_600 / 60
    print(f"whole shop        {total * 100:.3f}%, about {down_hours:.1f} hours down a year")


audit("today", [
    Part("DNS provider", 1, 0.9999, external=True),
    Part("zone (building)", 1, 0.999),
    Part("load balancer", 1, 0.999),
    Part("app servers", 7, 0.995),
    Part("Redis sessions", 1, 0.999),
    Part("PostgreSQL", 1, 0.999),
    Part("payment provider", 1, 0.999, external=True),
])

audit("after removing the SPOFs", [
    Part("DNS provider", 1, 0.9999, external=True),
    Part("zone (building)", 2, 0.999),
    Part("load balancer", 2, 0.999),
    Part("app servers", 7, 0.995),
    Part("Redis sessions", 2, 0.999),
    Part("PostgreSQL", 2, 0.999),
    Part("payment provider", 2, 0.999, external=True),
])`,
  input: `$ python audit.py`,
  output: `--- today
DNS provider      x1  99.9900%  <- one provider
zone (building)   x1  99.9000%  <- single point of failure
load balancer     x1  99.9000%  <- single point of failure
app servers       x7  100.0000%
Redis sessions    x1  99.9000%  <- single point of failure
PostgreSQL        x1  99.9000%  <- single point of failure
payment provider  x1  99.9000%  <- one provider
whole shop        99.491%, about 44.6 hours down a year
--- after removing the SPOFs
DNS provider      x1  99.9900%  <- one provider
zone (building)   x2  99.9999%
load balancer     x2  99.9999%
app servers       x7  100.0000%
Redis sessions    x2  99.9999%
PostgreSQL        x2  99.9999%
payment provider  x2  99.9999%
whole shop        99.990%, about 0.9 hours down a year`,
  note: `dataclass দিয়ে প্রতিটা অংশের নাম, copy আর availability এক জায়গায়। Architecture বদলালে শুধু তালিকা বদলাও।`,
};

export const failoverCode = `import http from 'node:http';

// Two payment providers. Try the primary with a short timeout; if it fails, use the secondary.
const hanging = http.createServer(() => {}).listen(3201); // accepts, never answers
const healthy = http.createServer((_, res) => res.end(JSON.stringify({ paid: true, via: 'provider-b' }))).listen(3202);

async function payWithFailover(urls: string[], timeoutMs: number) {
  for (const url of urls) {
    const started = performance.now();
    try {
      const res = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(timeoutMs) });
      if (!res.ok) throw new Error(\`status \${res.status}\`);
      const body = await res.json();
      console.log(\`\${url} -> ok in \${Math.round(performance.now() - started)} ms\`);
      return body;
    } catch (err) {
      const ms = Math.round((performance.now() - started) / 100) * 100;
      console.log(\`\${url} -> failed after about \${ms} ms (\${(err as Error).name})\`);
    }
  }
  throw new Error('all providers failed');
}

const result = await payWithFailover(['http://localhost:3201/pay', 'http://localhost:3202/pay'], 800);
console.log('result:', result);
hanging.closeAllConnections();
hanging.close();
healthy.close();`;

export const failoverInput = `$ npx tsx failover.ts     # uses ports 3201-3202; one run, times will differ`;

export const failoverOutput = `http://localhost:3201/pay -> failed after about 800 ms (TimeoutError)
http://localhost:3202/pay -> ok in 17 ms
result: { paid: true, via: 'provider-b' }`;

export const failoverPython = {
  code: `import asyncio
import time

import httpx

# Two payment providers. Try the primary with a short timeout; if it fails, use the secondary.


async def hanging(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    await asyncio.sleep(3600)  # accepts, never answers


async def healthy(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    await reader.readuntil(b"\\r\\n\\r\\n")
    body = b'{"paid": true, "via": "provider-b"}'
    writer.write(b"HTTP/1.1 200 OK\\r\\ncontent-type: application/json\\r\\ncontent-length: %d\\r\\n\\r\\n%s" % (len(body), body))
    await writer.drain()
    writer.close()


async def pay_with_failover(urls: list[str], timeout_s: float) -> dict:
    async with httpx.AsyncClient(timeout=timeout_s) as client:
        for url in urls:
            started = time.perf_counter()
            try:
                res = await client.post(url)
                res.raise_for_status()
                print(f"{url} -> ok in {round((time.perf_counter() - started) * 1000)} ms")
                return res.json()
            except httpx.HTTPError as err:
                ms = round((time.perf_counter() - started) * 10) * 100
                print(f"{url} -> failed after about {ms} ms ({type(err).__name__})")
    raise RuntimeError("all providers failed")


async def main() -> None:
    a = await asyncio.start_server(hanging, "127.0.0.1", 3201)
    b = await asyncio.start_server(healthy, "127.0.0.1", 3202)
    result = await pay_with_failover(["http://127.0.0.1:3201/pay", "http://127.0.0.1:3202/pay"], 0.8)
    print("result:", result)
    a.close()
    b.close()


asyncio.run(main())`,
  input: `$ pip install httpx
$ python failover.py     # same ports`,
  output: `http://127.0.0.1:3201/pay -> failed after about 900 ms (ReadTimeout)
http://127.0.0.1:3202/pay -> ok in 3 ms
result: {'paid': True, 'via': 'provider-b'}`,
  note: `httpx-এর timeout পুরো request-এর না, প্রতিটা ধাপের (connect, read)। তাই উত্তর না আসা server-এ ReadTimeout আসে, আর সময় একটু বেশি দেখাতে পারে।`,
};

export const detectCode = `// How long until a load balancer stops sending traffic to a dead server?
// Health check every 5 s, 2 s timeout, "down" after 3 failures in a row, "up" after 2 successes.
const INTERVAL = 5, TIMEOUT = 2, FAILS_TO_DOWN = 3, OKS_TO_UP = 2;
const crashedAt = 12, recoveredAt = 40; // seconds; the server is dead between these times

let healthy = true, fails = 0, oks = 0;
for (let t = 0; t <= 50; t += INTERVAL) {
  const alive = t < crashedAt || t >= recoveredAt;
  const resultAt = alive ? t : t + TIMEOUT; // a dead server is only noticed when the timeout runs out
  if (alive) { oks++; fails = 0; } else { fails++; oks = 0; }

  let event = '';
  if (healthy && fails >= FAILS_TO_DOWN) { healthy = false; event = \`  => marked DOWN at \${resultAt}s, \${resultAt - crashedAt}s after the crash\`; }
  if (!healthy && oks >= OKS_TO_UP) { healthy = true; event = \`  => marked UP at \${resultAt}s, \${resultAt - recoveredAt}s after recovery\`; }
  console.log(\`t=\${String(t).padStart(2)}s check \${alive ? 'ok  ' : 'fail'} (fails \${fails}, oks \${oks})\${event}\`);
}`;

export const detectInput = `$ npx tsx detect.ts`;

export const detectOutput = `t= 0s check ok   (fails 0, oks 1)
t= 5s check ok   (fails 0, oks 2)
t=10s check ok   (fails 0, oks 3)
t=15s check fail (fails 1, oks 0)
t=20s check fail (fails 2, oks 0)
t=25s check fail (fails 3, oks 0)  => marked DOWN at 27s, 15s after the crash
t=30s check fail (fails 4, oks 0)
t=35s check fail (fails 5, oks 0)
t=40s check ok   (fails 0, oks 1)
t=45s check ok   (fails 0, oks 2)  => marked UP at 45s, 5s after recovery
t=50s check ok   (fails 0, oks 3)`;

export const detectPython = {
  code: `# How long until a load balancer stops sending traffic to a dead server?
# Health check every 5 s, 2 s timeout, "down" after 3 failures in a row, "up" after 2 successes.
INTERVAL, TIMEOUT, FAILS_TO_DOWN, OKS_TO_UP = 5, 2, 3, 2
crashed_at, recovered_at = 12, 40  # seconds; the server is dead between these times

healthy, fails, oks = True, 0, 0
for t in range(0, 51, INTERVAL):
    alive = t < crashed_at or t >= recovered_at
    result_at = t if alive else t + TIMEOUT  # a dead server is only noticed when the timeout runs out
    if alive:
        oks, fails = oks + 1, 0
    else:
        fails, oks = fails + 1, 0

    event = ""
    if healthy and fails >= FAILS_TO_DOWN:
        healthy = False
        event = f"  => marked DOWN at {result_at}s, {result_at - crashed_at}s after the crash"
    if not healthy and oks >= OKS_TO_UP:
        healthy = True
        event = f"  => marked UP at {result_at}s, {result_at - recovered_at}s after recovery"
    print(f"t={t:>2}s check {'ok  ' if alive else 'fail'} (fails {fails}, oks {oks}){event}")`,
  input: `$ python detect.py`,
  output: `t= 0s check ok   (fails 0, oks 1)
t= 5s check ok   (fails 0, oks 2)
t=10s check ok   (fails 0, oks 3)
t=15s check fail (fails 1, oks 0)
t=20s check fail (fails 2, oks 0)
t=25s check fail (fails 3, oks 0)  => marked DOWN at 27s, 15s after the crash
t=30s check fail (fails 4, oks 0)
t=35s check fail (fails 5, oks 0)
t=40s check ok   (fails 0, oks 1)
t=45s check ok   (fails 0, oks 2)  => marked UP at 45s, 5s after recovery
t=50s check ok   (fails 0, oks 3)`,
  note: `এটা আসল network ছাড়া, ঘড়ির হিসাবে চালানো, তাই প্রতিবার একই output। আসল load balancer-এর interval, timeout আর threshold তার setting-এ থাকে।`,
};
