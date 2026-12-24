/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const addressesCode = `import net from 'node:net';

// Which addresses are private, and which ones does a firewall rule like "allow 10.0.1.0/24" cover?
const privateRanges = new net.BlockList();
privateRanges.addSubnet('10.0.0.0', 8);
privateRanges.addSubnet('172.16.0.0', 12);
privateRanges.addSubnet('192.168.0.0', 16);

const appSubnet = new net.BlockList();
appSubnet.addSubnet('10.0.1.0', 24); // the app servers' subnet

function describe(ip: string): string {
  if (net.isIP(ip) === 0) return 'not a valid IP address';
  if (net.isIP(ip) === 6) return 'IPv6';
  if (ip.startsWith('127.')) return 'loopback (this machine only)';
  const kind = privateRanges.check(ip, 'ipv4') ? 'private' : 'public';
  const rule = appSubnet.check(ip, 'ipv4') ? ', allowed by 10.0.1.0/24' : '';
  return kind + rule;
}

for (const ip of ['203.0.113.10', '10.0.1.25', '10.0.2.7', '192.168.0.105', '127.0.0.1', '2001:db8::1', '300.1.2.3']) {
  console.log(ip.padEnd(15), describe(ip));
}`;

export const addressesInput = `$ npx tsx addresses.ts`;

export const addressesOutput = `203.0.113.10    public
10.0.1.25       private, allowed by 10.0.1.0/24
10.0.2.7        private
192.168.0.105   private
127.0.0.1       loopback (this machine only)
2001:db8::1     IPv6
300.1.2.3       not a valid IP address`;

export const addressesPython = {
  code: `import ipaddress

# Which addresses are private, and which ones does a firewall rule like "allow 10.0.1.0/24" cover?
APP_SUBNET = ipaddress.ip_network("10.0.1.0/24")  # the app servers' subnet
PRIVATE = [ipaddress.ip_network(n) for n in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")]


def describe(text: str) -> str:
    try:
        ip = ipaddress.ip_address(text)
    except ValueError:
        return "not a valid IP address"
    if ip.version == 6:
        return "IPv6"
    if ip.is_loopback:
        return "loopback (this machine only)"
    kind = "private" if any(ip in n for n in PRIVATE) else "public"
    rule = ", allowed by 10.0.1.0/24" if ip in APP_SUBNET else ""
    return kind + rule


for ip in ["203.0.113.10", "10.0.1.25", "10.0.2.7", "192.168.0.105", "127.0.0.1", "2001:db8::1", "300.1.2.3"]:
    print(f"{ip:<15} {describe(ip)}")`,
  input: `$ python addresses.py`,
  output: `203.0.113.10    public
10.0.1.25       private, allowed by 10.0.1.0/24
10.0.2.7        private
192.168.0.105   private
127.0.0.1       loopback (this machine only)
2001:db8::1     IPv6
300.1.2.3       not a valid IP address`,
  note: `Python-এর ipaddress module-এ ip.is_private-ও আছে, কিন্তু সেটা documentation-এর জন্য সংরক্ষিত ঠিকানাকেও (যেমন 203.0.113.x) private বলে; এখানে তিনটা পরিচিত private range নিজে লেখা হয়েছে যাতে Node-এর সাথে মেলে।`,
};

export const portsCode = `import net from 'node:net';

// One server port, many connections: each connection is told apart by its four numbers.
const server = net.createServer((socket) => {
  console.log(\`server sees \${socket.remoteAddress}:\${socket.remotePort} -> \${socket.localAddress}:\${socket.localPort}\`);
});
await new Promise<void>((r) => server.listen(3301, '127.0.0.1', r));

const clients: net.Socket[] = [];
for (let i = 0; i < 3; i++) {
  const c = net.connect(3301, '127.0.0.1');
  await new Promise((r) => c.once('connect', r));
  clients.push(c);
}
await new Promise((r) => setTimeout(r, 100));

// A second program trying to listen on the same port fails.
const second = net.createServer();
second.once('error', (err: NodeJS.ErrnoException) => console.log('second server on 3301:', err.code));
second.listen(3301, '127.0.0.1');
await new Promise((r) => setTimeout(r, 100));

clients.forEach((c) => c.destroy());
server.close();`;

export const portsInput = `$ npx tsx ports.ts     # port numbers will differ on your machine`;

export const portsOutput = `server sees 127.0.0.1:5536 -> 127.0.0.1:3301
server sees 127.0.0.1:5537 -> 127.0.0.1:3301
server sees 127.0.0.1:5538 -> 127.0.0.1:3301
second server on 3301: EADDRINUSE`;

export const portsPython = {
  code: `import asyncio

# One server port, many connections: each connection is told apart by its four numbers.


async def handle(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    remote = writer.get_extra_info("peername")
    local = writer.get_extra_info("sockname")
    print(f"server sees {remote[0]}:{remote[1]} -> {local[0]}:{local[1]}")


async def main() -> None:
    server = await asyncio.start_server(handle, "127.0.0.1", 3301)
    clients = [await asyncio.open_connection("127.0.0.1", 3301) for _ in range(3)]
    await asyncio.sleep(0.1)

    # A second program trying to listen on the same port fails.
    try:
        await asyncio.start_server(handle, "127.0.0.1", 3301)
    except OSError as err:
        print("second server on 3301:", type(err).__name__, f"(errno {err.errno})")

    for _, writer in clients:
        writer.close()
    server.close()


asyncio.run(main())`,
  input: `$ python ports.py`,
  output: `server sees 127.0.0.1:5543 -> 127.0.0.1:3301
server sees 127.0.0.1:5544 -> 127.0.0.1:3301
server sees 127.0.0.1:5545 -> 127.0.0.1:3301
second server on 3301: OSError (errno 10048)`,
  note: `Windows-এ 'address already in use'-এর error number 10048; Linux-এ 98। নাম একই: EADDRINUSE।`,
};

export const packetsCode = `// How many packets does a response need? Typical Ethernet MTU is 1,500 bytes;
// IPv4 and TCP headers take at least 20 + 20 bytes, so about 1,460 bytes of data fit in one packet.
const MTU = 1500;
const HEADERS = 40;
const PAYLOAD = MTU - HEADERS;

function packetsFor(bytes: number) {
  const packets = Math.ceil(bytes / PAYLOAD);
  const onWire = bytes + packets * HEADERS;
  return { packets, overhead: ((onWire - bytes) / onWire) * 100 };
}

const examples: [string, number][] = [
  ['tiny API reply (300 B)', 300],
  ['product list JSON (20 KB)', 20_000],
  ['product photo (200 KB)', 200_000],
  ['1 MB file', 1_000_000],
];

for (const [name, bytes] of examples) {
  const { packets, overhead } = packetsFor(bytes);
  console.log(\`\${name.padEnd(27)} \${String(packets).padStart(4)} packets, header overhead \${overhead.toFixed(1)}%\`);
}`;

export const packetsInput = `$ npx tsx packets.ts`;

export const packetsOutput = `tiny API reply (300 B)         1 packets, header overhead 11.8%
product list JSON (20 KB)     14 packets, header overhead 2.7%
product photo (200 KB)       137 packets, header overhead 2.7%
1 MB file                    685 packets, header overhead 2.7%`;

export const packetsPython = {
  code: `import math

# How many packets does a response need? Typical Ethernet MTU is 1,500 bytes;
# IPv4 and TCP headers take at least 20 + 20 bytes, so about 1,460 bytes of data fit in one packet.
MTU = 1500
HEADERS = 40
PAYLOAD = MTU - HEADERS


def packets_for(n_bytes: int) -> tuple[int, float]:
    packets = math.ceil(n_bytes / PAYLOAD)
    on_wire = n_bytes + packets * HEADERS
    return packets, (on_wire - n_bytes) / on_wire * 100


examples = [
    ("tiny API reply (300 B)", 300),
    ("product list JSON (20 KB)", 20_000),
    ("product photo (200 KB)", 200_000),
    ("1 MB file", 1_000_000),
]

for name, n in examples:
    packets, overhead = packets_for(n)
    print(f"{name:<27} {packets:>4} packets, header overhead {overhead:.1f}%")`,
  input: `$ python packets.py`,
  output: `tiny API reply (300 B)         1 packets, header overhead 11.8%
product list JSON (20 KB)     14 packets, header overhead 2.7%
product photo (200 KB)       137 packets, header overhead 2.7%
1 MB file                    685 packets, header overhead 2.7%`,
};
