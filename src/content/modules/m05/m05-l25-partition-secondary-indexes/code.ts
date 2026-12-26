/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const localCode = `// Local (document-partitioned) secondary index: each partition indexes only its own products.
import { createHash } from 'node:crypto';

type Product = { id: number; category: string; color: string };
const P = 4;
const partitionOf = (key: string) =>
  Math.floor((createHash('md5').update(key).digest().readUInt32BE(0) * P) / 2 ** 32);

// Each partition: its documents plus its own index (term -> ids of its own documents)
const parts = Array.from({ length: P }, () => ({ docs: new Map<number, Product>(), index: new Map<string, number[]>() }));

function write(p: Product): number[] {
  const part = parts[partitionOf(\`product:\${p.id}\`)]!;
  part.docs.set(p.id, p);
  for (const term of [\`category:\${p.category}\`, \`color:\${p.color}\`]) {
    part.index.set(term, [...(part.index.get(term) ?? []), p.id]); // same partition, same local transaction
  }
  return [partitionOf(\`product:\${p.id}\`)];
}

const CATS = ['shoe', 'shirt', 'bag', 'watch'];
const COLORS = ['red', 'black', 'white', 'blue'];
for (let id = 1; id <= 12; id++) write({ id, category: CATS[(id * 7) % 4]!, color: COLORS[(id * 5 + Math.floor(id / 7) * 2) % 4]! });
console.log(\`products per partition: [\${parts.map((x) => x.docs.size).join(', ')}]\`);

console.log(\`write #13 (red shoe) touched partitions: [\${write({ id: 13, category: 'shoe', color: 'red' }).join(', ')}]\`);

// Search: nobody knows where red products are, so ask every partition and merge (scatter-gather)
const answers = parts.map((x) => x.index.get('color:red') ?? []);
const merged = answers.flat().sort((a, b) => a - b);
console.log(\`search color:red asked \${answers.length} partitions, answers \${JSON.stringify(answers)}\`);
console.log(\`merged: \${merged.join(', ')}\`);`;

export const localInput = `$ npx tsx local.ts`;

export const localOutput = `products per partition: [2, 3, 4, 3]
write #13 (red shoe) touched partitions: [3]
search color:red asked 4 partitions, answers [[10],[],[],[4,13]]
merged: 4, 10, 13`;

export const localPython = {
  code: `# Local (document-partitioned) secondary index: each partition indexes only its own products.
import hashlib
import json

P = 4


def partition_of(key):
    return int.from_bytes(hashlib.md5(key.encode()).digest()[:4], 'big') * P // 2 ** 32


# Each partition: its documents plus its own index (term -> ids of its own documents)
parts = [{'docs': {}, 'index': {}} for _ in range(P)]


def write(p):
    part = parts[partition_of(f"product:{p['id']}")]
    part['docs'][p['id']] = p
    for term in (f"category:{p['category']}", f"color:{p['color']}"):
        part['index'].setdefault(term, []).append(p['id'])  # same partition, same local transaction
    return [partition_of(f"product:{p['id']}")]


CATS = ['shoe', 'shirt', 'bag', 'watch']
COLORS = ['red', 'black', 'white', 'blue']
for i in range(1, 13):
    write({'id': i, 'category': CATS[(i * 7) % 4], 'color': COLORS[(i * 5 + i // 7 * 2) % 4]})
print(f"products per partition: [{', '.join(str(len(x['docs'])) for x in parts)}]")

touched = write({'id': 13, 'category': 'shoe', 'color': 'red'})
print(f"write #13 (red shoe) touched partitions: [{', '.join(map(str, touched))}]")

# Search: nobody knows where red products are, so ask every partition and merge (scatter-gather)
answers = [x['index'].get('color:red', []) for x in parts]
merged = sorted(i for a in answers for i in a)
print(f"search color:red asked {len(answers)} partitions, answers {json.dumps(answers, separators=(',', ':'))}")
print(f"merged: {', '.join(map(str, merged))}")`,
  input: `$ python local.py`,
  output: `products per partition: [2, 3, 4, 3]
write #13 (red shoe) touched partitions: [3]
search color:red asked 4 partitions, answers [[10],[],[],[4,13]]
merged: 4, 10, 13`,
  note: `Partition এখানে memory-র object; বাস্তবে প্রতিটা আলাদা server। Document আর তার index entry একই partition-এ, তাই একটা local transaction-এই দুটো একসাথে বদলায়; index কখনো পিছিয়ে থাকে না। দাম খোঁজায়: কোন partition-এ লাল product আছে কেউ জানে না, তাই সবাইকে জিজ্ঞেস।`,
};

export const globalCode = `// Global (term-partitioned) secondary index: the index entry for a term lives on the partition
// chosen by hashing the term, not on the partitions that hold the matching products.
import { createHash } from 'node:crypto';

type Product = { id: number; category: string; color: string; price: number };
const P = 4;
const partitionOf = (key: string) =>
  Math.floor((createHash('md5').update(key).digest().readUInt32BE(0) * P) / 2 ** 32);

const docs = Array.from({ length: P }, () => new Map<number, Product>());
const index = Array.from({ length: P }, () => new Map<string, { id: number; price: number }[]>());

function write(p: Product): number[] {
  const touched = new Set([partitionOf(\`product:\${p.id}\`)]);
  docs[partitionOf(\`product:\${p.id}\`)]!.set(p.id, p);
  for (const term of [\`category:\${p.category}\`, \`color:\${p.color}\`]) {
    const ip = partitionOf(term);
    touched.add(ip);
    // the entry stores the price too, so a listing page needs no second trip
    index[ip]!.set(term, [...(index[ip]!.get(term) ?? []), { id: p.id, price: p.price }]);
  }
  return [...touched].sort((a, b) => a - b);
}

const CATS = ['shoe', 'shirt', 'bag', 'watch'];
const COLORS = ['red', 'black', 'white', 'blue'];
for (let id = 1; id <= 12; id++)
  write({ id, category: CATS[(id * 7) % 4]!, color: COLORS[(id * 5 + Math.floor(id / 7) * 2) % 4]!, price: 1000 + id * 50 });

const touched = write({ id: 13, category: 'shoe', color: 'red', price: 2400 });
console.log(\`write #13 (red shoe) touched partitions: [\${touched.join(', ')}]\`);

const ip = partitionOf('color:red');
const entries = index[ip]!.get('color:red') ?? [];
console.log(\`search color:red asked 1 partition (\${ip}): \${entries.map((e) => \`#\${e.id} \${e.price}tk\`).join(', ')}\`);

// Full documents (category, everything else) live on their own partitions: a second round of requests
const fetchFrom = [...new Set(entries.map((e) => partitionOf(\`product:\${e.id}\`)))].sort((a, b) => a - b);
console.log(\`full documents need partitions [\${fetchFrom.join(', ')}]\`);`;

export const globalInput = `$ npx tsx global.ts`;

export const globalOutput = `write #13 (red shoe) touched partitions: [2, 3]
search color:red asked 1 partition (2): #4 1200tk, #10 1500tk, #13 2400tk
full documents need partitions [0, 3]`;

export const globalPython = {
  code: `# Global (term-partitioned) secondary index: the index entry for a term lives on the partition
# chosen by hashing the term, not on the partitions that hold the matching products.
import hashlib

P = 4


def partition_of(key):
    return int.from_bytes(hashlib.md5(key.encode()).digest()[:4], 'big') * P // 2 ** 32


docs = [{} for _ in range(P)]
index = [{} for _ in range(P)]


def write(p):
    touched = {partition_of(f"product:{p['id']}")}
    docs[partition_of(f"product:{p['id']}")][p['id']] = p
    for term in (f"category:{p['category']}", f"color:{p['color']}"):
        ip = partition_of(term)
        touched.add(ip)
        # the entry stores the price too, so a listing page needs no second trip
        index[ip].setdefault(term, []).append({'id': p['id'], 'price': p['price']})
    return sorted(touched)


CATS = ['shoe', 'shirt', 'bag', 'watch']
COLORS = ['red', 'black', 'white', 'blue']
for i in range(1, 13):
    write({'id': i, 'category': CATS[(i * 7) % 4], 'color': COLORS[(i * 5 + i // 7 * 2) % 4], 'price': 1000 + i * 50})

touched = write({'id': 13, 'category': 'shoe', 'color': 'red', 'price': 2400})
print(f"write #13 (red shoe) touched partitions: [{', '.join(map(str, touched))}]")

ip = partition_of('color:red')
entries = index[ip].get('color:red', [])
shown = ', '.join(f"#{e['id']} {e['price']}tk" for e in entries)
print(f"search color:red asked 1 partition ({ip}): {shown}")

# Full documents (category, everything else) live on their own partitions: a second round of requests
fetch_from = sorted({partition_of(f"product:{e['id']}") for e in entries})
print(f"full documents need partitions [{', '.join(map(str, fetch_from))}]")`,
  input: `$ python global.py`,
  output: `write #13 (red shoe) touched partitions: [2, 3]
search color:red asked 1 partition (2): #4 1200tk, #10 1500tk, #13 2400tk
full documents need partitions [0, 3]`,
  note: `#13-এর তিনটা লেখা (document, color:red, category:shoe) পড়েছে দুটো partition-এ, কারণ category:shoe-এর index আর #13-এর document ঘটনাক্রমে একই partition-এ (3)। Entry-তে দাম রাখায় listing page একটা request-এই চলে; পুরো document লাগলে দ্বিতীয় দফায় document-এর partition-গুলোয় যেতে হয়।`,
};

export const lagCode = `// A global index updated asynchronously: the write commits on its own partition at once,
// the index entry arrives later through a queue. Time is simulated in milliseconds.
type Change = { applyAt: number; term: string; id: number };
const LAG = 300; // assumed delay before the index partition applies a change

const indexEntries = new Map<string, number[]>([['color:red', [4, 10]]]);
const queue: Change[] = [];
const myRecentWrites: { id: number; terms: string[]; at: number }[] = [];

function writeProduct(now: number, id: number, terms: string[]) {
  for (const term of terms) queue.push({ applyAt: now + LAG, term, id });
  myRecentWrites.push({ id, terms, at: now }); // the seller's own client remembers what it wrote
}

function tick(now: number) {
  while (queue.length && queue[0]!.applyAt <= now) {
    const c = queue.shift()!;
    indexEntries.set(c.term, [...(indexEntries.get(c.term) ?? []), c.id]);
  }
}

function search(now: number, term: string, ownWrites: boolean): number[] {
  tick(now);
  const found = new Set(indexEntries.get(term) ?? []);
  // read-your-writes overlay: add own writes from the last second that the index may not show yet
  if (ownWrites) for (const w of myRecentWrites) if (now - w.at < 1000 && w.terms.includes(term)) found.add(w.id);
  return [...found].sort((a, b) => a - b);
}

writeProduct(0, 25, ['color:red', 'category:shoe']);
console.log(\`t=100ms  plain search:   \${search(100, 'color:red', false).join(', ')}\`);
console.log(\`t=100ms  with own writes: \${search(100, 'color:red', true).join(', ')}\`);
console.log(\`t=400ms  plain search:   \${search(400, 'color:red', false).join(', ')}\`);`;

export const lagInput = `$ npx tsx lag.ts`;

export const lagOutput = `t=100ms  plain search:   4, 10
t=100ms  with own writes: 4, 10, 25
t=400ms  plain search:   4, 10, 25`;

export const lagPython = {
  code: `# A global index updated asynchronously: the write commits on its own partition at once,
# the index entry arrives later through a queue. Time is simulated in milliseconds.
from collections import deque

LAG = 300  # assumed delay before the index partition applies a change

index_entries = {'color:red': [4, 10]}
queue = deque()
my_recent_writes = []


def write_product(now, pid, terms):
    for term in terms:
        queue.append({'apply_at': now + LAG, 'term': term, 'id': pid})
    my_recent_writes.append({'id': pid, 'terms': terms, 'at': now})  # the seller's own client remembers what it wrote


def tick(now):
    while queue and queue[0]['apply_at'] <= now:
        c = queue.popleft()
        index_entries.setdefault(c['term'], []).append(c['id'])


def search(now, term, own_writes):
    tick(now)
    found = set(index_entries.get(term, []))
    # read-your-writes overlay: add own writes from the last second that the index may not show yet
    if own_writes:
        for w in my_recent_writes:
            if now - w['at'] < 1000 and term in w['terms']:
                found.add(w['id'])
    return sorted(found)


write_product(0, 25, ['color:red', 'category:shoe'])
print(f"t=100ms  plain search:   {', '.join(map(str, search(100, 'color:red', False)))}")
print(f"t=100ms  with own writes: {', '.join(map(str, search(100, 'color:red', True)))}")
print(f"t=400ms  plain search:   {', '.join(map(str, search(400, 'color:red', False)))}")`,
  input: `$ python lag.py`,
  output: `t=100ms  plain search:   4, 10
t=100ms  with own writes: 4, 10, 25
t=400ms  plain search:   4, 10, 25`,
  note: `সময় এখানে হিসাব করা সংখ্যা, আসল ঘড়ি না; 300 ms দেরি একটা অনুমান। 'নিজের লেখা মিশিয়ে দেখানো' কৌশলটা শুধু যে লিখেছে তার জন্য কাজ করে; অন্য buyer index আপডেট না হওয়া পর্যন্ত #25 দেখবে না।`,
};
