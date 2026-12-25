/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const queryCode = `import dgram from 'node:dgram';

// Build a DNS question by hand: "what is the A record (IPv4 address) of this name?"
function buildQuery(id: number, name: string): Buffer {
  const header = Buffer.alloc(12);
  header.writeUInt16BE(id, 0);     // request id; the answer carries the same id back
  header.writeUInt16BE(0x0100, 2); // flag "recursion desired": resolver, please do the whole search
  header.writeUInt16BE(1, 4);      // one question
  const labels = name.split('.').map((part) => Buffer.concat([Buffer.from([part.length]), Buffer.from(part)]));
  const tail = Buffer.from([0, 0, 1, 0, 1]); // end of name, type A (1), class IN (1)
  return Buffer.concat([header, ...labels, tail]);
}

// Names inside answers may point back to earlier bytes (compression), so follow pointers.
function readName(msg: Buffer, offset: number): [string, number] {
  const parts: string[] = [];
  let next = -1;
  while (msg[offset] !== 0) {
    if ((msg[offset] & 0xc0) === 0xc0) {
      if (next < 0) next = offset + 2;
      offset = msg.readUInt16BE(offset) & 0x3fff;
      continue;
    }
    const len = msg[offset];
    parts.push(msg.toString('ascii', offset + 1, offset + 1 + len));
    offset += len + 1;
  }
  return [parts.join('.'), next < 0 ? offset + 1 : next];
}

function parseAnswer(msg: Buffer) {
  const rcode = msg.readUInt16BE(2) & 0x0f; // 0 = found, 3 = NXDOMAIN (no such name)
  const count = msg.readUInt16BE(6);
  let offset = readName(msg, 12)[1] + 4;    // skip the echoed question
  const records: string[] = [];
  for (let i = 0; i < count; i++) {
    const [name, afterName] = readName(msg, offset);
    const type = msg.readUInt16BE(afterName);
    const ttl = msg.readUInt32BE(afterName + 4);
    const length = msg.readUInt16BE(afterName + 8);
    const data = afterName + 10;
    if (type === 1) records.push(\`\${name}  A      \${[...msg.subarray(data, data + 4)].join('.')}  ttl=\${ttl}s\`);
    if (type === 5) records.push(\`\${name}  CNAME  \${readName(msg, data)[0]}  ttl=\${ttl}s\`);
    offset = data + length;
  }
  return { rcode: rcode === 0 ? 'OK' : rcode === 3 ? 'NXDOMAIN' : \`error \${rcode}\`, records };
}

async function ask(name: string, resolver = '1.1.1.1') {
  const socket = dgram.createSocket('udp4');
  const id = Math.floor(Math.random() * 65536);
  const started = performance.now();
  const reply = await new Promise<Buffer>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), 2000);
    socket.on('message', (msg) => { clearTimeout(timer); resolve(msg); });
    socket.send(buildQuery(id, name), 53, resolver); // UDP, port 53
  });
  socket.close();
  const ms = Math.round(performance.now() - started);
  const { rcode, records } = parseAnswer(reply);
  console.log(\`\${name}: \${rcode}, \${reply.length} bytes back in \${ms} ms\`);
  for (const r of records) console.log('  ' + r);
}

await ask('example.com');
await ask('www.wikipedia.org');
await ask('no-such-shop-7f3a.com');`;

export const queryInput = `$ npx tsx query.ts     # IPs and TTLs will differ when you run it`;

export const queryOutput = `example.com: OK, 61 bytes back in 7 ms
  example.com  A      172.66.147.243  ttl=172s
  example.com  A      104.20.23.154  ttl=172s
www.wikipedia.org: OK, 80 bytes back in 3 ms
  www.wikipedia.org  CNAME  dyna.wikimedia.org  ttl=3861s
  dyna.wikimedia.org  A      103.102.166.224  ttl=251s
no-such-shop-7f3a.com: NXDOMAIN, 112 bytes back in 51 ms`;

export const queryPython = {
  code: `import random
import socket
import struct
import time


def build_query(qid: int, name: str) -> bytes:
    # Build a DNS question by hand: "what is the A record (IPv4 address) of this name?"
    header = struct.pack(">HHHHHH", qid, 0x0100, 1, 0, 0, 0)  # id, "recursion desired", one question
    labels = b"".join(bytes([len(p)]) + p.encode() for p in name.split("."))
    return header + labels + b"\\x00" + struct.pack(">HH", 1, 1)  # type A, class IN


def read_name(msg: bytes, offset: int) -> tuple[str, int]:
    # Names inside answers may point back to earlier bytes (compression), so follow pointers.
    parts, nxt = [], -1
    while msg[offset] != 0:
        if msg[offset] & 0xC0 == 0xC0:
            if nxt < 0:
                nxt = offset + 2
            offset = struct.unpack(">H", msg[offset:offset + 2])[0] & 0x3FFF
            continue
        length = msg[offset]
        parts.append(msg[offset + 1:offset + 1 + length].decode("ascii"))
        offset += length + 1
    return ".".join(parts), (offset + 1 if nxt < 0 else nxt)


def parse_answer(msg: bytes):
    rcode = struct.unpack(">H", msg[2:4])[0] & 0x0F  # 0 = found, 3 = NXDOMAIN (no such name)
    count = struct.unpack(">H", msg[6:8])[0]
    offset = read_name(msg, 12)[1] + 4  # skip the echoed question
    records = []
    for _ in range(count):
        name, after = read_name(msg, offset)
        rtype, _cls, ttl, length = struct.unpack(">HHIH", msg[after:after + 10])
        data = after + 10
        if rtype == 1:
            records.append(f"{name}  A      {'.'.join(str(b) for b in msg[data:data + 4])}  ttl={ttl}s")
        if rtype == 5:
            records.append(f"{name}  CNAME  {read_name(msg, data)[0]}  ttl={ttl}s")
        offset = data + length
    status = "OK" if rcode == 0 else "NXDOMAIN" if rcode == 3 else f"error {rcode}"
    return status, records


def ask(name: str, resolver: str = "1.1.1.1") -> None:
    qid = random.randrange(65536)
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:  # UDP
        sock.settimeout(2)
        started = time.perf_counter()
        sock.sendto(build_query(qid, name), (resolver, 53))  # port 53
        reply, _ = sock.recvfrom(4096)
    ms = round((time.perf_counter() - started) * 1000)
    status, records = parse_answer(reply)
    print(f"{name}: {status}, {len(reply)} bytes back in {ms} ms")
    for r in records:
        print("  " + r)


ask("example.com")
ask("www.wikipedia.org")
ask("no-such-shop-7f3a.com")`,
  input: `$ python query.py`,
  output: `example.com: OK, 61 bytes back in 3 ms
  example.com  A      172.66.147.243  ttl=172s
  example.com  A      104.20.23.154  ttl=172s
www.wikipedia.org: OK, 80 bytes back in 2 ms
  www.wikipedia.org  CNAME  dyna.wikimedia.org  ttl=3861s
  dyna.wikimedia.org  A      103.102.166.224  ttl=251s
no-such-shop-7f3a.com: NXDOMAIN, 112 bytes back in 2 ms`,
};

export const cacheCode = `import { promises as dns } from 'node:dns';

const resolver = new dns.Resolver();
resolver.setServers(['1.1.1.1']); // a public resolver, so the TTL we see is the real one

// A tiny in-app DNS cache: keep each answer for its TTL, but never longer than MAX_TTL_SECONDS.
const MAX_TTL_SECONDS = 2; // tiny on purpose, so the demo can watch an entry expire
const cache = new Map<string, { ips: string[]; expiresAt: number }>();
let upstreamQueries = 0;

async function lookup(host: string) {
  const hit = cache.get(host);
  if (hit && hit.expiresAt > Date.now()) return { ips: hit.ips, from: 'cache' };

  upstreamQueries++;
  const records = await resolver.resolve4(host, { ttl: true }); // ask the resolver, TTL included
  const ttl = Math.min(MAX_TTL_SECONDS, ...records.map((r) => r.ttl));
  const ips = records.map((r) => r.address);
  cache.set(host, { ips, expiresAt: Date.now() + ttl * 1000 });
  return { ips, from: \`network (record TTL \${records[0].ttl}s, kept \${ttl}s)\` };
}

async function timed(label: string) {
  const started = performance.now();
  const result = await lookup('example.com');
  const ms = (performance.now() - started).toFixed(2);
  console.log(\`\${label}: \${result.ips.join(', ')}  from \${result.from}  \${ms} ms\`);
}

for (let i = 1; i <= 4; i++) await timed(\`lookup \${i}\`);
await new Promise((r) => setTimeout(r, 2100)); // let the entry expire
await timed('after 2.1 s');
console.log('upstream queries:', upstreamQueries, 'for 5 lookups');`;

export const cacheInput = `$ npx tsx cache.ts`;

export const cacheOutput = `lookup 1: 172.66.147.243, 104.20.23.154  from network (record TTL 172s, kept 2s)  3.45 ms
lookup 2: 172.66.147.243, 104.20.23.154  from cache  0.01 ms
lookup 3: 172.66.147.243, 104.20.23.154  from cache  0.00 ms
lookup 4: 172.66.147.243, 104.20.23.154  from cache  0.00 ms
after 2.1 s: 172.66.147.243, 104.20.23.154  from network (record TTL 170s, kept 2s)  6.32 ms
upstream queries: 2 for 5 lookups`;

export const cachePython = {
  code: `import time

import dns.resolver  # pip install dnspython

# A tiny in-app DNS cache: keep each answer for its TTL, but never longer than MAX_TTL_SECONDS.
MAX_TTL_SECONDS = 2  # tiny on purpose, so the demo can watch an entry expire
cache: dict[str, tuple[list[str], float]] = {}
upstream_queries = 0
resolver = dns.resolver.Resolver(configure=False)
resolver.nameservers = ["1.1.1.1"]  # a public resolver, so the TTL we see is the real one


def lookup(host: str):
    global upstream_queries
    hit = cache.get(host)
    if hit and hit[1] > time.monotonic():
        return hit[0], "cache"

    upstream_queries += 1
    answer = resolver.resolve(host, "A")  # ask the resolver, TTL included
    record_ttl = answer.rrset.ttl
    ttl = min(MAX_TTL_SECONDS, record_ttl)
    ips = [r.address for r in answer]
    cache[host] = (ips, time.monotonic() + ttl)
    return ips, f"network (record TTL {record_ttl}s, kept {ttl}s)"


def timed(label: str) -> None:
    started = time.perf_counter()
    ips, source = lookup("example.com")
    ms = (time.perf_counter() - started) * 1000
    print(f"{label}: {', '.join(ips)}  from {source}  {ms:.2f} ms")


for i in range(1, 5):
    timed(f"lookup {i}")
time.sleep(2.1)  # let the entry expire
timed("after 2.1 s")
print("upstream queries:", upstream_queries, "for 5 lookups")`,
  input: `$ pip install dnspython
$ python cache.py`,
  output: `lookup 1: 172.66.147.243, 104.20.23.154  from network (record TTL 169s, kept 2s)  7.47 ms
lookup 2: 172.66.147.243, 104.20.23.154  from cache  0.00 ms
lookup 3: 172.66.147.243, 104.20.23.154  from cache  0.00 ms
lookup 4: 172.66.147.243, 104.20.23.154  from cache  0.00 ms
after 2.1 s: 172.66.147.243, 104.20.23.154  from network (record TTL 167s, kept 2s)  4.41 ms
upstream queries: 2 for 5 lookups`,
  note: `Python-এর standard library-তে socket.getaddrinfo() IP দেয়, কিন্তু TTL দেয় না। তাই এখানে dnspython package ব্যবহার করা হয়েছে, যেটা record আর TTL দুটোই দেয়।`,
};

export const timeoutCode = `import dgram from 'node:dgram';
import { promises as dns } from 'node:dns';

// A "dead" resolver: it receives DNS questions on port 5399 and never answers.
const dead = dgram.createSocket('udp4');
await new Promise<void>((resolve) => dead.bind(5399, '127.0.0.1', resolve));

async function tryResolvers(label: string, servers: string[]) {
  const resolver = new dns.Resolver({ timeout: 1000, tries: 1 }); // 1 s per server, no repeats
  resolver.setServers(servers);
  const started = performance.now();
  try {
    const ips = await resolver.resolve4('example.com');
    console.log(\`\${label}: \${ips.join(', ')} after \${Math.round(performance.now() - started)} ms\`);
  } catch (err) {
    console.log(\`\${label}: \${(err as NodeJS.ErrnoException).code} after \${Math.round(performance.now() - started)} ms\`);
  }
}

await tryResolvers('dead resolver only ', ['127.0.0.1:5399']);
await tryResolvers('dead, then 1.1.1.1 ', ['127.0.0.1:5399', '1.1.1.1']);
await tryResolvers('1.1.1.1 first      ', ['1.1.1.1', '127.0.0.1:5399']);
dead.close();`;

export const timeoutInput = `$ npx tsx timeout.ts`;

export const timeoutOutput = `dead resolver only : ETIMEOUT after 1931 ms
dead, then 1.1.1.1 : 172.66.147.243, 104.20.23.154 after 1009 ms
1.1.1.1 first      : 172.66.147.243, 104.20.23.154 after 2 ms`;

export const timeoutPython = {
  code: `import socket
import time

import dns.resolver  # pip install dnspython

# A "dead" resolver: it receives DNS questions on port 5399 and never answers.
dead = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
dead.bind(("127.0.0.1", 5399))


def try_resolvers(label: str, servers: list[tuple[str, int]]) -> None:
    resolver = dns.resolver.Resolver(configure=False)
    resolver.nameservers = [ip for ip, _ in servers]
    resolver.nameserver_ports = {ip: port for ip, port in servers}
    resolver.timeout = 1.0   # 1 s per server
    resolver.lifetime = 2.5  # give up on the whole lookup after 2.5 s
    started = time.perf_counter()
    try:
        ips = [r.address for r in resolver.resolve("example.com", "A")]
        print(f"{label}: {', '.join(ips)} after {round((time.perf_counter() - started) * 1000)} ms")
    except dns.resolver.LifetimeTimeout:
        print(f"{label}: timeout after {round((time.perf_counter() - started) * 1000)} ms")


try_resolvers("dead resolver only ", [("127.0.0.1", 5399)])
try_resolvers("dead, then 1.1.1.1 ", [("127.0.0.1", 5399), ("1.1.1.1", 53)])
try_resolvers("1.1.1.1 first      ", [("1.1.1.1", 53), ("127.0.0.1", 5399)])
dead.close()`,
  input: `$ python timeout.py`,
  output: `dead resolver only : timeout after 2908 ms
dead, then 1.1.1.1 : 172.66.147.243, 104.20.23.154 after 1011 ms
1.1.1.1 first      : 172.66.147.243, 104.20.23.154 after 3 ms`,
  note: `dnspython একটা server সাড়া না দিলে একটু অপেক্ষা করে আবার চেষ্টা করে, তাই শুধু মৃত resolver-এর ক্ষেত্রে lifetime (2.5 s) শেষ হওয়া পর্যন্ত লাগে।`,
};
