/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const assignCode = `// Range vs hash partitioning for new orders. 4 shards; ids 1..1,000,000 already stored.
import { createHash } from 'node:crypto';

const SHARDS = 4;
// Range: each shard owns 250,000 consecutive ids; anything above the last boundary goes to the last shard.
const byRange = (id: number) => Math.min(Math.floor((id - 1) / 250_000), SHARDS - 1);
// Hash: first 4 bytes of MD5 as a number, split into 4 equal ranges of the 32-bit space.
const hash32 = (key: string) => createHash('md5').update(key).digest().readUInt32BE(0);
const byHash = (id: number) => Math.floor((hash32(String(id)) / 2 ** 32) * SHARDS);

const count = (pick: (id: number) => number) => {
  const load = Array(SHARDS).fill(0);
  for (let id = 1_000_001; id <= 1_006_000; id++) load[pick(id)]++; // one minute of new orders
  return load;
};
console.log(\`range by order id: [\${count(byRange).join(', ')}]\`);
console.log(\`hash of order id:  [\${count(byHash).join(', ')}]\`);
console.log(\`neighbours 1000001..1000004 by hash -> shards \${[1000001, 1000002, 1000003, 1000004].map(byHash).join(', ')}\`);`;

export const assignInput = `$ npx tsx assign.ts`;

export const assignOutput = `range by order id: [0, 0, 0, 6000]
hash of order id:  [1481, 1493, 1507, 1519]
neighbours 1000001..1000004 by hash -> shards 1, 2, 3, 3`;

export const assignPython = {
  code: `# Range vs hash partitioning for new orders. 4 shards; ids 1..1,000,000 already stored.
import hashlib

SHARDS = 4


# Range: each shard owns 250,000 consecutive ids; anything above the last boundary goes to the last shard.
def by_range(order_id):
    return min((order_id - 1) // 250_000, SHARDS - 1)


# Hash: first 4 bytes of MD5 as a number, split into 4 equal ranges of the 32-bit space.
def hash32(key):
    return int.from_bytes(hashlib.md5(key.encode()).digest()[:4], 'big')


def by_hash(order_id):
    return hash32(str(order_id)) * SHARDS // 2 ** 32


def count(pick):
    load = [0] * SHARDS
    for order_id in range(1_000_001, 1_006_001):  # one minute of new orders
        load[pick(order_id)] += 1
    return load


print(f"range by order id: [{', '.join(map(str, count(by_range)))}]")
print(f"hash of order id:  [{', '.join(map(str, count(by_hash)))}]")
print(f"neighbours 1000001..1000004 by hash -> shards {', '.join(str(by_hash(i)) for i in [1000001, 1000002, 1000003, 1000004])}")`,
  input: `$ python assign.py`,
  output: `range by order id: [0, 0, 0, 6000]
hash of order id:  [1481, 1493, 1507, 1519]
neighbours 1000001..1000004 by hash -> shards 1, 2, 3, 3`,
  note: `MD5 এখানে শুধু key ছড়ানোর জন্য, নিরাপত্তার জন্য না; MongoDB-র hashed sharding-ও MD5-ভিত্তিক hash নেয়, আর Cassandra-র default Murmur3। JavaScript-এ কোনো built-in stable hash নেই, তাই crypto বা একটা নির্দিষ্ট algorithm (FNV, Murmur) লাগে; Java-র hashCode-এর মতো process-ভেদে বদলাতে পারে এমন hash partition-এর জন্য চলে না।`,
};

export const routerCode = `// A tiny shard router: orders are sharded by seller id. One seller's orders live on one shard;
// a query over all sellers must ask every shard and merge the answers (scatter-gather).
import { createHash } from 'node:crypto';

type Order = { id: number; sellerId: number; minute: number };
const SHARDS = 4;
const shards: Order[][] = Array.from({ length: SHARDS }, () => []);
const shardFor = (sellerId: number) =>
  Math.floor((createHash('md5').update(String(sellerId)).digest().readUInt32BE(0) / 2 ** 32) * SHARDS);

for (let i = 0; i < 12; i++) {
  const order = { id: 501 + i, sellerId: [42, 6, 9, 42, 13, 6][i % 6]!, minute: i * 5 };
  shards[shardFor(order.sellerId)]!.push(order);
}
console.log(\`orders per shard: [\${shards.map((s) => s.length).join(', ')}]\`);

// Query 1: one seller -> exactly one shard
const s42 = shardFor(42);
const mine = shards[s42]!.filter((o) => o.sellerId === 42).map((o) => o.id);
console.log(\`seller 42 -> shard \${s42} only: orders \${mine.join(', ')}\`);

// Query 2: newest 3 orders of the whole shop -> ask every shard for its newest 3, then merge
const partial = shards.map((s) => [...s].sort((a, b) => b.minute - a.minute).slice(0, 3));
const top = partial.flat().sort((a, b) => b.minute - a.minute).slice(0, 3);
console.log(\`newest 3 shop-wide: asked \${partial.length} shards, got \${partial.flat().length} rows, kept \${top.map((o) => o.id).join(', ')}\`);`;

export const routerInput = `$ npx tsx router.ts`;

export const routerOutput = `orders per shard: [4, 2, 4, 2]
seller 42 -> shard 2 only: orders 501, 504, 507, 510
newest 3 shop-wide: asked 4 shards, got 10 rows, kept 512, 511, 510`;

export const routerPython = {
  code: `# A tiny shard router: orders are sharded by seller id. One seller's orders live on one shard;
# a query over all sellers must ask every shard and merge the answers (scatter-gather).
import hashlib

SHARDS = 4
shards = [[] for _ in range(SHARDS)]


def shard_for(seller_id):
    return int.from_bytes(hashlib.md5(str(seller_id).encode()).digest()[:4], 'big') * SHARDS // 2 ** 32


for i in range(12):
    order = {'id': 501 + i, 'sellerId': [42, 6, 9, 42, 13, 6][i % 6], 'minute': i * 5}
    shards[shard_for(order['sellerId'])].append(order)
print(f"orders per shard: [{', '.join(str(len(s)) for s in shards)}]")

# Query 1: one seller -> exactly one shard
s42 = shard_for(42)
mine = [o['id'] for o in shards[s42] if o['sellerId'] == 42]
print(f"seller 42 -> shard {s42} only: orders {', '.join(map(str, mine))}")

# Query 2: newest 3 orders of the whole shop -> ask every shard for its newest 3, then merge
partial = [sorted(s, key=lambda o: -o['minute'])[:3] for s in shards]
rows = [o for p in partial for o in p]
top = sorted(rows, key=lambda o: -o['minute'])[:3]
print(f"newest 3 shop-wide: asked {len(partial)} shards, got {len(rows)} rows, kept {', '.join(str(o['id']) for o in top)}")`,
  input: `$ python router.py`,
  output: `orders per shard: [4, 2, 4, 2]
seller 42 -> shard 2 only: orders 501, 504, 507, 510
newest 3 shop-wide: asked 4 shards, got 10 rows, kept 512, 511, 510`,
  note: `Shard এখানে memory-র array; বাস্তবে প্রতিটা আলাদা database server, আর scatter-gather-এ সব shard-এ query একসাথে (parallel) পাঠানো হয়। প্রতিটা shard থেকে শুধু তার নিজের top 3 আনলেই যথেষ্ট, কারণ সারা shop-এর top 3 অবশ্যই কোনো না কোনো shard-এর top 3-এর মধ্যে।`,
};

export const compoundCode = `// Compound key (seller_id, created_at): the first part picks the partition by hash,
// the second keeps rows sorted inside it, so "seller 42 between 10:00 and 10:30" is one range scan.
import { createHash } from 'node:crypto';

type Row = { sellerId: number; createdAt: string; orderId: number };
const PARTITIONS = 8;
const partitionOf = (sellerId: number) =>
  Math.floor((createHash('md5').update(String(sellerId)).digest().readUInt32BE(0) / 2 ** 32) * PARTITIONS);
const parts: Row[][] = Array.from({ length: PARTITIONS }, () => []);

function insert(row: Row) {
  const p = parts[partitionOf(row.sellerId)]!;
  // keep (sellerId, createdAt) order inside the partition, like rows in an SSTable
  let i = 0;
  while (i < p.length && (p[i]!.sellerId < row.sellerId || (p[i]!.sellerId === row.sellerId && p[i]!.createdAt < row.createdAt))) i++;
  p.splice(i, 0, row);
}
const times = ['09:55', '10:05', '10:20', '10:40', '10:10', '10:25'];
times.forEach((t, k) => insert({ sellerId: 42, createdAt: t, orderId: 700 + k }));
insert({ sellerId: 7, createdAt: '10:15', orderId: 801 });

const p = partitionOf(42);
const hits = parts[p]!.filter((r) => r.sellerId === 42 && r.createdAt >= '10:00' && r.createdAt < '10:30');
console.log(\`seller 42 lives in partition \${p}; seller 7 in partition \${partitionOf(7)}\`);
console.log(\`stored order inside partition \${p}: \${parts[p]!.filter((r) => r.sellerId === 42).map((r) => r.createdAt).join(' ')}\`);
console.log(\`10:00-10:30 scan: \${hits.map((r) => \`\${r.orderId}@\${r.createdAt}\`).join(', ')}\`);`;

export const compoundInput = `$ npx tsx compound.ts`;

export const compoundOutput = `seller 42 lives in partition 5; seller 7 in partition 4
stored order inside partition 5: 09:55 10:05 10:10 10:20 10:25 10:40
10:00-10:30 scan: 701@10:05, 704@10:10, 702@10:20, 705@10:25`;

export const compoundPython = {
  code: `# Compound key (seller_id, created_at): the first part picks the partition by hash,
# the second keeps rows sorted inside it, so "seller 42 between 10:00 and 10:30" is one range scan.
import bisect
import hashlib

PARTITIONS = 8


def partition_of(seller_id):
    return int.from_bytes(hashlib.md5(str(seller_id).encode()).digest()[:4], 'big') * PARTITIONS // 2 ** 32


parts = [[] for _ in range(PARTITIONS)]


def insert(row):
    # keep (seller_id, created_at) order inside the partition, like rows in an SSTable
    bisect.insort(parts[partition_of(row[0])], row)


times = ['09:55', '10:05', '10:20', '10:40', '10:10', '10:25']
for k, t in enumerate(times):
    insert((42, t, 700 + k))
insert((7, '10:15', 801))

p = partition_of(42)
hits = [r for r in parts[p] if r[0] == 42 and '10:00' <= r[1] < '10:30']
print(f'seller 42 lives in partition {p}; seller 7 in partition {partition_of(7)}')
print(f"stored order inside partition {p}: {' '.join(r[1] for r in parts[p] if r[0] == 42)}")
print(f"10:00-10:30 scan: {', '.join(f'{r[2]}@{r[1]}' for r in hits)}")`,
  input: `$ python compound.py`,
  output: `seller 42 lives in partition 5; seller 7 in partition 4
stored order inside partition 5: 09:55 10:05 10:10 10:20 10:25 10:40
10:00-10:30 scan: 701@10:05, 704@10:10, 702@10:20, 705@10:25`,
  note: `Cassandra-য় এটা PRIMARY KEY ((seller_id), created_at): ভেতরের বন্ধনীর অংশ partition key, বাকিটা clustering column। Partition-এর ভেতরে row-গুলো disk-এ এই ক্রমেই থাকে, তাই এক seller-এর সময়-পরিসরের query একটা partition-এ একটা পরপর পড়া।`,
};
