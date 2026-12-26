/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const modfixedCode = `// hash % N vs a fixed number of partitions: how many keys move when a 5th node joins.
import { createHash } from 'node:crypto';

const KEYS = 10_000;
const h32 = (s: string) => createHash('md5').update(s).digest().readUInt32BE(0);
const hashes = Array.from({ length: KEYS }, (_, i) => h32(\`order:\${i}\`));

// 1) hash % N: the node is computed straight from the key
const movedMod = hashes.filter((h) => h % 4 !== h % 5).length;
console.log(\`hash % N, 4 -> 5 nodes: \${((movedMod / KEYS) * 100).toFixed(1)}% of keys move\`);

// 2) 256 fixed partitions; key -> partition never changes, only partition -> node does
const P = 256;
const partitionOf = (h: number) => Math.floor((h * P) / 2 ** 32);
const owner = Array.from({ length: P }, (_, p) => p % 4); // 64 partitions on each of 4 nodes

const target = Math.floor(P / 5); // fair share for the new node: 51
const stolen: number[] = [];
while (stolen.length < target) {
  const counts = [0, 1, 2, 3].map((n) => owner.filter((o) => o === n).length);
  const richest = counts.indexOf(Math.max(...counts));
  const p = owner.lastIndexOf(richest); // take one whole partition from the busiest node
  owner[p] = 4;
  stolen.push(p);
}
const movedFixed = hashes.filter((h) => owner[partitionOf(h)] === 4).length;
const perNode = [0, 1, 2, 3, 4].map((n) => owner.filter((o) => o === n).length);
console.log(\`fixed \${P} partitions, 4 -> 5 nodes: new node took \${stolen.length} partitions, \${((movedFixed / KEYS) * 100).toFixed(1)}% of keys move\`);
console.log(\`partitions per node now: [\${perNode.join(', ')}]\`);`;

export const modfixedInput = `$ npx tsx modfixed.ts`;

export const modfixedOutput = `hash % N, 4 -> 5 nodes: 80.0% of keys move
fixed 256 partitions, 4 -> 5 nodes: new node took 51 partitions, 19.7% of keys move
partitions per node now: [51, 51, 51, 52, 51]`;

export const modfixedPython = {
  code: `# hash % N vs a fixed number of partitions: how many keys move when a 5th node joins.
import hashlib

KEYS = 10_000


def h32(s):
    return int.from_bytes(hashlib.md5(s.encode()).digest()[:4], 'big')


hashes = [h32(f'order:{i}') for i in range(KEYS)]

# 1) hash % N: the node is computed straight from the key
moved_mod = sum(1 for h in hashes if h % 4 != h % 5)
print(f'hash % N, 4 -> 5 nodes: {moved_mod / KEYS * 100:.1f}% of keys move')

# 2) 256 fixed partitions; key -> partition never changes, only partition -> node does
P = 256


def partition_of(h):
    return h * P // 2 ** 32


owner = [p % 4 for p in range(P)]  # 64 partitions on each of 4 nodes

target = P // 5  # fair share for the new node: 51
stolen = []
while len(stolen) < target:
    counts = [owner.count(n) for n in range(4)]
    richest = counts.index(max(counts))
    p = len(owner) - 1 - owner[::-1].index(richest)  # take one whole partition from the busiest node
    owner[p] = 4
    stolen.append(p)
moved_fixed = sum(1 for h in hashes if owner[partition_of(h)] == 4)
per_node = [owner.count(n) for n in range(5)]
print(f'fixed {P} partitions, 4 -> 5 nodes: new node took {len(stolen)} partitions, {moved_fixed / KEYS * 100:.1f}% of keys move')
print(f"partitions per node now: [{', '.join(map(str, per_node))}]")`,
  input: `$ python modfixed.py`,
  output: `hash % N, 4 -> 5 nodes: 80.0% of keys move
fixed 256 partitions, 4 -> 5 nodes: new node took 51 partitions, 19.7% of keys move
partitions per node now: [51, 51, 51, 52, 51]`,
  note: `দ্বিতীয় অংশে key থেকে partition-এর হিসাব কখনো বদলায় না; বদলায় শুধু partition → node-এর ছোট একটা তালিকা। বাস্তবে এই তালিকা থাকে coordination service বা cluster metadata-য়, আর partition সরানো মানে পুরো partition-এর file network দিয়ে copy করা।`,
};

export const ringCode = `// A token ring: each node places T random tokens; a key belongs to the first token at or after its hash.
import { createHash } from 'node:crypto';

const KEYS = 10_000;
const h32 = (s: string) => createHash('md5').update(s).digest().readUInt32BE(0);
const hashes = Array.from({ length: KEYS }, (_, i) => h32(\`order:\${i}\`));

function owners(nodes: number, T: number): number[] {
  const ring: [number, number][] = [];
  for (let n = 0; n < nodes; n++) for (let t = 0; t < T; t++) ring.push([h32(\`node\${n}-t\${t}\`), n]);
  ring.sort((a, b) => a[0] - b[0]);
  return hashes.map((h) => (ring.find(([tok]) => tok >= h) ?? ring[0]!)[1]);
}

for (const T of [1, 16, 256]) {
  const before = owners(4, T);
  const after = owners(5, T);
  const counts = [0, 0, 0, 0, 0];
  after.forEach((o) => counts[o]!++);
  const skew = (Math.max(...counts) / (KEYS / 5)).toFixed(2);
  const moved = after.filter((o, i) => o !== before[i]).length;
  const onlyToNew = after.every((o, i) => o === before[i] || o === 4);
  console.log(\`T=\${String(T).padStart(3)}: busiest/fair \${skew}, moved \${((moved / KEYS) * 100).toFixed(1)}%, only to new node: \${onlyToNew}\`);
}`;

export const ringInput = `$ npx tsx ring.ts`;

export const ringOutput = `T=  1: busiest/fair 2.42, moved 38.0%, only to new node: true
T= 16: busiest/fair 1.24, moved 24.7%, only to new node: true
T=256: busiest/fair 1.02, moved 19.5%, only to new node: true`;

export const ringPython = {
  code: `# A token ring: each node places T random tokens; a key belongs to the first token at or after its hash.
import bisect
import hashlib

KEYS = 10_000


def h32(s):
    return int.from_bytes(hashlib.md5(s.encode()).digest()[:4], 'big')


hashes = [h32(f'order:{i}') for i in range(KEYS)]


def owners(nodes, T):
    ring = sorted((h32(f'node{n}-t{t}'), n) for n in range(nodes) for t in range(T))
    tokens = [tok for tok, _ in ring]
    out = []
    for h in hashes:
        i = bisect.bisect_left(tokens, h)
        out.append(ring[i % len(ring)][1])
    return out


for T in (1, 16, 256):
    before = owners(4, T)
    after = owners(5, T)
    counts = [after.count(n) for n in range(5)]
    skew = f'{max(counts) / (KEYS / 5):.2f}'
    moved = sum(1 for o, b in zip(after, before) if o != b)
    only_to_new = all(o == b or o == 4 for o, b in zip(after, before))
    print(f"T={T:>3}: busiest/fair {skew}, moved {moved / KEYS * 100:.1f}%, only to new node: {'true' if only_to_new else 'false'}")`,
  input: `$ python ring.py`,
  output: `T=  1: busiest/fair 2.42, moved 38.0%, only to new node: true
T= 16: busiest/fair 1.24, moved 24.7%, only to new node: true
T=256: busiest/fair 1.02, moved 19.5%, only to new node: true`,
  note: `Token এখানে MD5 দিয়ে বানানো 'এলোমেলো' সংখ্যা। T=1-এ নতুন node ভাগ্যক্রমে বড় একটা পরিসর পেয়েছে, তাই 38% সরেছে আর ভাগ অসমান। Token বাড়লে দুটোই ন্যায্য ভাগের (20%) কাছে আসে। সব ক্ষেত্রেই key শুধু নতুন node-এ গেছে, পুরোনো node-দের মধ্যে কোনো অদলবদল নেই।`,
};

export const movedCode = `// A cluster-aware client with a cached slot map, as in Redis Cluster (which uses 16,384 slots; 16 here).
import { createHash } from 'node:crypto';

const SLOTS = 16;
const slotOf = (key: string) => createHash('md5').update(key).digest().readUInt32BE(0) % SLOTS;

// The cluster's real map: slot -> node. The client starts with a copy.
const cluster = new Map<number, string>(Array.from({ length: SLOTS }, (_, s) => [s, ['A', 'B', 'C'][s % 3]!] as [number, string]));
const clientMap = new Map(cluster);
const data: Record<string, Map<string, string>> = { A: new Map(), B: new Map(), C: new Map() };

function serverGet(node: string, key: string): { moved?: string; value?: string } {
  const owner = cluster.get(slotOf(key))!;
  if (owner !== node) return { moved: owner }; // "MOVED <slot> <node>": not mine, ask the owner
  return { value: data[node]!.get(key) ?? '(nil)' };
}

function clientGet(key: string): string {
  const node = clientMap.get(slotOf(key))!;
  const r = serverGet(node, key);
  if (r.moved) {
    console.log(\`  \${node} replied MOVED \${slotOf(key)} \${r.moved}; client updates its map and retries\`);
    clientMap.set(slotOf(key), r.moved);
    return clientGet(key);
  }
  console.log(\`  \${node} answered\`);
  return r.value!;
}

const key = 'cart:42';
const slot = slotOf(key);
data[cluster.get(slot)!]!.set(key, '3 items');
console.log(\`\${key} is in slot \${slot}, on node \${cluster.get(slot)}\`);
console.log(\`GET \${key} -> \${clientGet(key)}\`);

// Rebalancing: the slot moves to another node (data copied first, then ownership switched)
const from = cluster.get(slot)!;
const to = from === 'C' ? 'A' : 'C';
data[to]!.set(key, data[from]!.get(key)!);
cluster.set(slot, to);
console.log(\`slot \${slot} moved \${from} -> \${to}; the client does not know yet\`);
console.log(\`GET \${key} -> \${clientGet(key)}\`);
console.log(\`GET \${key} -> \${clientGet(key)}\`);`;

export const movedInput = `$ npx tsx moved.ts`;

export const movedOutput = `cart:42 is in slot 8, on node C
  C answered
GET cart:42 -> 3 items
slot 8 moved C -> A; the client does not know yet
  C replied MOVED 8 A; client updates its map and retries
  A answered
GET cart:42 -> 3 items
  A answered
GET cart:42 -> 3 items`;

export const movedPython = {
  code: `# A cluster-aware client with a cached slot map, as in Redis Cluster (which uses 16,384 slots; 16 here).
import hashlib

SLOTS = 16


def slot_of(key):
    return int.from_bytes(hashlib.md5(key.encode()).digest()[:4], 'big') % SLOTS


# The cluster's real map: slot -> node. The client starts with a copy.
cluster = {s: ['A', 'B', 'C'][s % 3] for s in range(SLOTS)}
client_map = dict(cluster)
data = {'A': {}, 'B': {}, 'C': {}}


def server_get(node, key):
    owner = cluster[slot_of(key)]
    if owner != node:
        return {'moved': owner}  # "MOVED <slot> <node>": not mine, ask the owner
    return {'value': data[node].get(key, '(nil)')}


def client_get(key):
    node = client_map[slot_of(key)]
    r = server_get(node, key)
    if 'moved' in r:
        print(f"  {node} replied MOVED {slot_of(key)} {r['moved']}; client updates its map and retries")
        client_map[slot_of(key)] = r['moved']
        return client_get(key)
    print(f'  {node} answered')
    return r['value']


key = 'cart:42'
slot = slot_of(key)
data[cluster[slot]][key] = '3 items'
print(f'{key} is in slot {slot}, on node {cluster[slot]}')
print(f'GET {key} -> {client_get(key)}')

# Rebalancing: the slot moves to another node (data copied first, then ownership switched)
src = cluster[slot]
dst = 'A' if src == 'C' else 'C'
data[dst][key] = data[src][key]
cluster[slot] = dst
print(f'slot {slot} moved {src} -> {dst}; the client does not know yet')
print(f'GET {key} -> {client_get(key)}')
print(f'GET {key} -> {client_get(key)}')`,
  input: `$ python moved.py`,
  output: `cart:42 is in slot 8, on node C
  C answered
GET cart:42 -> 3 items
slot 8 moved C -> A; the client does not know yet
  C replied MOVED 8 A; client updates its map and retries
  A answered
GET cart:42 -> 3 items
  A answered
GET cart:42 -> 3 items`,
  note: `Redis Cluster-এ slot = CRC16(key) mod 16384; এখানে বোঝার জন্য MD5 আর 16টা slot। Slot সরার মাঝপথে Redis 'ASK' নামে আরেকটা সাময়িক redirect দেয়, যাতে client map না বদলে শুধু ওই একটা request নতুন node-এ পাঠায়। ioredis-এর মতো cluster client এসব নিজেই সামলায়।`,
};
