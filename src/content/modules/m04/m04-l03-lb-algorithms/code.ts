/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const pickersCode = `// Five ways a load balancer can pick a server, without any network code.
type Server = { name: string; weight: number; active: number };

const pool: Server[] = [
  { name: 'app-1', weight: 5, active: 3 },
  { name: 'app-2', weight: 1, active: 1 },
  { name: 'app-3', weight: 1, active: 2 },
];

// 1. Round robin: a counter that wraps around.
function roundRobin(servers: Server[]) {
  let i = 0;
  return () => servers[i++ % servers.length];
}

// 2a. Naive weighted round robin: repeat each server weight times.
function naiveWeighted(servers: Server[]) {
  const list = servers.flatMap((s) => Array<Server>(s.weight).fill(s));
  let i = 0;
  return () => list[i++ % list.length];
}

// 2b. Smooth weighted round robin (the variant Nginx uses).
function smoothWeighted(servers: Server[]) {
  const current = servers.map(() => 0);
  const total = servers.reduce((sum, s) => sum + s.weight, 0);
  return () => {
    let best = 0;
    servers.forEach((s, i) => {
      current[i] += s.weight;
      if (current[i] > current[best]) best = i;
    });
    current[best] -= total;
    return servers[best];
  };
}

// 3. Least connections: the server with the fewest requests in flight.
function leastConnections(servers: Server[]) {
  return servers.reduce((best, s) => (s.active < best.active ? s : best));
}

// 4. Power of two choices: two random servers, keep the less busy one.
function lcg(seed: number) {
  let x = seed;
  return () => (x = (x * 48271) % 2147483647) / 2147483647;
}
const rnd = lcg(42);
function powerOfTwo(servers: Server[]) {
  const a = Math.floor(rnd() * servers.length);
  let b = Math.floor(rnd() * (servers.length - 1));
  if (b >= a) b++;
  const pick = servers[b].active < servers[a].active ? servers[b] : servers[a];
  return \`\${servers[a].name} vs \${servers[b].name} -> \${pick.name}\`;
}

// 5. IP hash: the same client IP always lands on the same server.
function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function ipHash(ip: string, servers: Server[]) {
  return servers[hash32(ip) % servers.length];
}

const take = (next: () => Server, n: number) => Array.from({ length: n }, () => next().name).join(' ');
console.log('round robin     :', take(roundRobin(pool), 7));
console.log('naive weighted  :', take(naiveWeighted(pool), 7));
console.log('smooth weighted :', take(smoothWeighted(pool), 7));
console.log('active now      :', pool.map((s) => \`\${s.name}=\${s.active}\`).join(' '));
console.log('least conn      :', leastConnections(pool).name);
for (let i = 0; i < 3; i++) console.log('power of two    :', powerOfTwo(pool));
for (const ip of ['198.51.100.7', '198.51.100.8', '198.51.100.7']) console.log('ip hash         :', ip, '->', ipHash(ip, pool).name);`;

export const pickersInput = `$ npx tsx pickers.ts`;

export const pickersOutput = `round robin     : app-1 app-2 app-3 app-1 app-2 app-3 app-1
naive weighted  : app-1 app-1 app-1 app-1 app-1 app-2 app-3
smooth weighted : app-1 app-1 app-2 app-1 app-3 app-1 app-1
active now      : app-1=3 app-2=1 app-3=2
least conn      : app-2
power of two    : app-1 vs app-3 -> app-3
power of two    : app-1 vs app-2 -> app-2
power of two    : app-2 vs app-3 -> app-2
ip hash         : 198.51.100.7 -> app-2
ip hash         : 198.51.100.8 -> app-3
ip hash         : 198.51.100.7 -> app-2`;

export const pickersPython = {
  code: `# Five ways a load balancer can pick a server, without any network code.
from dataclasses import dataclass


@dataclass
class Server:
    name: str
    weight: int
    active: int


pool = [Server("app-1", 5, 3), Server("app-2", 1, 1), Server("app-3", 1, 2)]


# 1. Round robin: a counter that wraps around.
def round_robin(servers):
    i = 0
    def pick():
        nonlocal i
        s = servers[i % len(servers)]
        i += 1
        return s
    return pick


# 2a. Naive weighted round robin: repeat each server weight times.
def naive_weighted(servers):
    order = [s for s in servers for _ in range(s.weight)]
    return round_robin(order)


# 2b. Smooth weighted round robin (the variant Nginx uses).
def smooth_weighted(servers):
    current = [0] * len(servers)
    total = sum(s.weight for s in servers)
    def pick():
        best = 0
        for i, s in enumerate(servers):
            current[i] += s.weight
            if current[i] > current[best]:
                best = i
        current[best] -= total
        return servers[best]
    return pick


# 3. Least connections: the server with the fewest requests in flight.
def least_connections(servers):
    best = servers[0]
    for s in servers[1:]:
        if s.active < best.active:
            best = s
    return best


# 4. Power of two choices: two random servers, keep the less busy one.
def lcg(seed):
    x = seed
    def nxt():
        nonlocal x
        x = (x * 48271) % 2147483647
        return x / 2147483647
    return nxt


rnd = lcg(42)


def power_of_two(servers):
    a = int(rnd() * len(servers))
    b = int(rnd() * (len(servers) - 1))
    if b >= a:
        b += 1
    pick = servers[b] if servers[b].active < servers[a].active else servers[a]
    return f"{servers[a].name} vs {servers[b].name} -> {pick.name}"


# 5. IP hash: the same client IP always lands on the same server.
def hash32(s):
    h = 2166136261
    for ch in s.encode():
        h = ((h ^ ch) * 16777619) & 0xFFFFFFFF
    h ^= h >> 16
    h = (h * 0x85EBCA6B) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * 0xC2B2AE35) & 0xFFFFFFFF
    return h ^ (h >> 16)


def ip_hash(ip, servers):
    return servers[hash32(ip) % len(servers)]


def take(nxt, n):
    return " ".join(nxt().name for _ in range(n))


print("round robin     :", take(round_robin(pool), 7))
print("naive weighted  :", take(naive_weighted(pool), 7))
print("smooth weighted :", take(smooth_weighted(pool), 7))
print("active now      :", " ".join(f"{s.name}={s.active}" for s in pool))
print("least conn      :", least_connections(pool).name)
for _ in range(3):
    print("power of two    :", power_of_two(pool))
for ip in ["198.51.100.7", "198.51.100.8", "198.51.100.7"]:
    print("ip hash         :", ip, "->", ip_hash(ip, pool).name)`,
  input: `$ python pickers.py`,
  output: `round robin     : app-1 app-2 app-3 app-1 app-2 app-3 app-1
naive weighted  : app-1 app-1 app-1 app-1 app-1 app-2 app-3
smooth weighted : app-1 app-1 app-2 app-1 app-3 app-1 app-1
active now      : app-1=3 app-2=1 app-3=2
least conn      : app-2
power of two    : app-1 vs app-3 -> app-3
power of two    : app-1 vs app-2 -> app-2
power of two    : app-2 vs app-3 -> app-2
ip hash         : 198.51.100.7 -> app-2
ip hash         : 198.51.100.8 -> app-3
ip hash         : 198.51.100.7 -> app-2`,
  note: `কোনো package বা network লাগে না। Weight, active সংখ্যা বা IP বদলে আবার চালাও।`,
};

export const compareCode = `// Same 20 seconds of traffic, two algorithms: round robin vs least connections.
// 3 servers with 6 worker slots each; app-3 is an old machine (twice as slow).
// Times are in whole milliseconds, so the result is exact and repeatable.
const SLOTS = 6;
const SPEED = [1, 1, 2]; // service time multiplier per server

function lcg(seed: number) {
  let x = seed;
  return () => (x = (x * 48271) % 2147483647);
}

// One request every 10 ms (100 rps); about 1 in 10 is slow (export, report).
function makeTraffic() {
  const rnd = lcg(7);
  return Array.from({ length: 2000 }, (_, i) => ({ at: i * 10, work: rnd() % 10 === 0 ? 800 : 40 }));
}

function run(algo: 'round-robin' | 'least-conn') {
  const slots = SPEED.map(() => Array<number>(SLOTS).fill(0)); // when each slot is free
  const ends: number[][] = SPEED.map(() => []); // end times of requests in flight
  const sent = SPEED.map(() => 0);
  const latency: number[] = [];
  let turn = 0;
  for (const req of makeTraffic()) {
    ends.forEach((e, s) => (ends[s] = e.filter((t) => t > req.at)));
    let s: number;
    if (algo === 'round-robin') s = turn++ % SPEED.length;
    else s = ends.reduce((best, e, i) => (e.length < ends[best].length ? i : best), 0);
    const free = slots[s];
    const k = free.indexOf(Math.min(...free));
    const start = Math.max(req.at, free[k]);
    const end = start + req.work * SPEED[s];
    free[k] = end;
    ends[s].push(end);
    sent[s]++;
    latency.push(end - req.at);
  }
  latency.sort((a, b) => a - b);
  const p = (q: number) => latency[Math.ceil(q * latency.length) - 1];
  console.log(\`\${algo.padEnd(11)} sent=\${sent.join('/')}  p50=\${p(0.5)}ms  p95=\${p(0.95)}ms  p99=\${p(0.99)}ms\`);
}

run('round-robin');
run('least-conn');`;

export const compareInput = `$ npx tsx compare.ts`;

export const compareOutput = `round-robin sent=667/667/666  p50=40ms  p95=7140ms  p99=7900ms
least-conn  sent=878/772/350  p50=40ms  p95=800ms  p99=1600ms`;

export const comparePython = {
  code: `# Same 20 seconds of traffic, two algorithms: round robin vs least connections.
# 3 servers with 6 worker slots each; app-3 is an old machine (twice as slow).
# Times are in whole milliseconds, so the result is exact and repeatable.
import math

SLOTS = 6
SPEED = [1, 1, 2]  # service time multiplier per server


def lcg(seed):
    x = seed
    def nxt():
        nonlocal x
        x = (x * 48271) % 2147483647
        return x
    return nxt


# One request every 10 ms (100 rps); about 1 in 10 is slow (export, report).
def make_traffic():
    rnd = lcg(7)
    return [{"at": i * 10, "work": 800 if rnd() % 10 == 0 else 40} for i in range(2000)]


def run(algo):
    slots = [[0] * SLOTS for _ in SPEED]  # when each slot is free
    ends = [[] for _ in SPEED]  # end times of requests in flight
    sent = [0] * len(SPEED)
    latency = []
    turn = 0
    for req in make_traffic():
        ends = [[t for t in e if t > req["at"]] for e in ends]
        if algo == "round-robin":
            s = turn % len(SPEED)
            turn += 1
        else:
            s = min(range(len(SPEED)), key=lambda i: len(ends[i]))
        free = slots[s]
        k = free.index(min(free))
        start = max(req["at"], free[k])
        end = start + req["work"] * SPEED[s]
        free[k] = end
        ends[s].append(end)
        sent[s] += 1
        latency.append(end - req["at"])
    latency.sort()
    p = lambda q: latency[math.ceil(q * len(latency)) - 1]
    print(f"{algo:<11} sent={'/'.join(map(str, sent))}  p50={p(0.5)}ms  p95={p(0.95)}ms  p99={p(0.99)}ms")


run("round-robin")
run("least-conn")`,
  input: `$ python compare.py`,
  output: `round-robin sent=667/667/666  p50=40ms  p95=7140ms  p99=7900ms
least-conn  sent=878/772/350  p50=40ms  p95=800ms  p99=1600ms`,
  note: `বানানো traffic, পুরো সময় millisecond-এর পূর্ণ সংখ্যায়, তাই প্রতিবার একই ফল। এটা benchmark না; SPEED বা slow request-এর হার বদলে দেখো।`,
};

export const remapCode = `// How many clients change server when the pool grows, with hash(ip) % N?
function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

const ips = Array.from({ length: 10000 }, (_, i) => \`10.0.\${i >> 8}.\${i & 255}\`);

for (const [from, to] of [[3, 4], [4, 3], [10, 11]]) {
  const moved = ips.filter((ip) => hash32(ip) % from !== hash32(ip) % to).length;
  const pct = ((moved / ips.length) * 100).toFixed(1);
  const theory = ((1 - 1 / Math.max(from, to)) * 100).toFixed(1);
  console.log(\`\${from} -> \${to} servers: \${moved} of \${ips.length} clients moved (\${pct}%, theory ~\${theory}%)\`);
}

for (const ip of ips.slice(0, 4)) console.log(\`\${ip.padEnd(9)} 3 servers: app-\${(hash32(ip) % 3) + 1}  4 servers: app-\${(hash32(ip) % 4) + 1}\`);`;

export const remapInput = `$ npx tsx remap.ts`;

export const remapOutput = `3 -> 4 servers: 7536 of 10000 clients moved (75.4%, theory ~75.0%)
4 -> 3 servers: 7536 of 10000 clients moved (75.4%, theory ~75.0%)
10 -> 11 servers: 9118 of 10000 clients moved (91.2%, theory ~90.9%)
10.0.0.0  3 servers: app-1  4 servers: app-2
10.0.0.1  3 servers: app-1  4 servers: app-3
10.0.0.2  3 servers: app-1  4 servers: app-2
10.0.0.3  3 servers: app-3  4 servers: app-4`;

export const remapPython = {
  code: `# How many clients change server when the pool grows, with hash(ip) % N?
def hash32(s):
    h = 2166136261
    for ch in s.encode():
        h = ((h ^ ch) * 16777619) & 0xFFFFFFFF
    h ^= h >> 16
    h = (h * 0x85EBCA6B) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * 0xC2B2AE35) & 0xFFFFFFFF
    return h ^ (h >> 16)


ips = [f"10.0.{i >> 8}.{i & 255}" for i in range(10000)]

for frm, to in [(3, 4), (4, 3), (10, 11)]:
    moved = sum(1 for ip in ips if hash32(ip) % frm != hash32(ip) % to)
    pct = f"{moved / len(ips) * 100:.1f}"
    theory = f"{(1 - 1 / max(frm, to)) * 100:.1f}"
    print(f"{frm} -> {to} servers: {moved} of {len(ips)} clients moved ({pct}%, theory ~{theory}%)")

for ip in ips[:4]:
    print(f"{ip:<9} 3 servers: app-{hash32(ip) % 3 + 1}  4 servers: app-{hash32(ip) % 4 + 1}")`,
  input: `$ python remap.py`,
  output: `3 -> 4 servers: 7536 of 10000 clients moved (75.4%, theory ~75.0%)
4 -> 3 servers: 7536 of 10000 clients moved (75.4%, theory ~75.0%)
10 -> 11 servers: 9118 of 10000 clients moved (91.2%, theory ~90.9%)
10.0.0.0  3 servers: app-1  4 servers: app-2
10.0.0.1  3 servers: app-1  4 servers: app-3
10.0.0.2  3 servers: app-1  4 servers: app-2
10.0.0.3  3 servers: app-3  4 servers: app-4`,
  note: `10,000টা বানানো client IP। Hash function-টা FNV-1a আর একটা mixing step; যেকোনো ভালো hash-এ ফল প্রায় একই।`,
};
