/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const quorumCode = `// A leaderless cart store: 3 replicas, write quorum w = 2, read quorum r = 2.
// The client (or a coordinator) talks to every replica itself; there is no leader.
type Versioned = { version: number; items: string[] };
const replicas: { name: string; up: boolean; data: Map<string, Versioned> }[] = [
  { name: 'r1', up: true, data: new Map() },
  { name: 'r2', up: true, data: new Map() },
  { name: 'r3', up: true, data: new Map() },
];
const W = 2;
const R = 2;

function put(key: string, value: Versioned): void {
  const acks = replicas.filter((rep) => rep.up).map((rep) => (rep.data.set(key, value), rep.name));
  const ok = acks.length >= W;
  console.log(\`put v\${value.version}: acks from \${acks.join(', ')} -> \${ok ? 'success' : 'FAILED'} (need \${W})\`);
}

function get(key: string, answerOrder: string[]): Versioned | undefined {
  // Use the first R replies; the highest version wins, stale replicas get repaired.
  const replies = answerOrder.slice(0, R).map((name) => replicas.find((rep) => rep.name === name)!);
  const newest = replies
    .map((rep) => rep.data.get(key))
    .reduce((a, b) => ((b?.version ?? 0) > (a?.version ?? 0) ? b : a));
  for (const rep of replies) console.log(\`  \${rep.name} answered v\${rep.data.get(key)?.version ?? 0}\`);
  for (const rep of replies) {
    const have = rep.data.get(key)?.version ?? 0;
    if (newest && have < newest.version) {
      rep.data.set(key, newest);
      console.log(\`  read repair: \${rep.name} v\${have} -> v\${newest.version}\`);
    }
  }
  return newest;
}

put('cart:42', { version: 1, items: ['charger'] });
replicas[2]!.up = false; // r3 reboots for an update
put('cart:42', { version: 2, items: ['charger', 'cable'] });
replicas[2]!.up = true; // r3 is back, still holding v1
console.log('get, r3 answers first:');
const cart = get('cart:42', ['r3', 'r1', 'r2']);
console.log(\`client sees v\${cart?.version}: \${cart?.items.join(', ')}\`);
console.log(\`replica versions now: \${replicas.map((rep) => \`\${rep.name}=v\${rep.data.get('cart:42')?.version}\`).join(' ')}\`);`;

export const quorumInput = `$ npx tsx quorum.ts`;

export const quorumOutput = `put v1: acks from r1, r2, r3 -> success (need 2)
put v2: acks from r1, r2 -> success (need 2)
get, r3 answers first:
  r3 answered v1
  r1 answered v2
  read repair: r3 v1 -> v2
client sees v2: charger, cable
replica versions now: r1=v2 r2=v2 r3=v2`;

export const quorumPython = {
  code: `# A leaderless cart store: 3 replicas, write quorum w = 2, read quorum r = 2.
# The client (or a coordinator) talks to every replica itself; there is no leader.
replicas = [
    {'name': 'r1', 'up': True, 'data': {}},
    {'name': 'r2', 'up': True, 'data': {}},
    {'name': 'r3', 'up': True, 'data': {}},
]
W = 2
R = 2


def put(key, value):
    acks = []
    for rep in replicas:
        if rep['up']:
            rep['data'][key] = value
            acks.append(rep['name'])
    ok = len(acks) >= W
    print(f"put v{value['version']}: acks from {', '.join(acks)} -> {'success' if ok else 'FAILED'} (need {W})")


def get(key, answer_order):
    # Use the first R replies; the highest version wins, stale replicas get repaired.
    replies = [next(rep for rep in replicas if rep['name'] == name) for name in answer_order[:R]]
    newest = max((rep['data'].get(key) for rep in replies), key=lambda v: v['version'] if v else 0)
    for rep in replies:
        print(f"  {rep['name']} answered v{rep['data'].get(key, {}).get('version', 0)}")
    for rep in replies:
        have = rep['data'].get(key, {}).get('version', 0)
        if newest and have < newest['version']:
            rep['data'][key] = newest
            print(f"  read repair: {rep['name']} v{have} -> v{newest['version']}")
    return newest


put('cart:42', {'version': 1, 'items': ['charger']})
replicas[2]['up'] = False  # r3 reboots for an update
put('cart:42', {'version': 2, 'items': ['charger', 'cable']})
replicas[2]['up'] = True  # r3 is back, still holding v1
print('get, r3 answers first:')
cart = get('cart:42', ['r3', 'r1', 'r2'])
print(f"client sees v{cart['version']}: {', '.join(cart['items'])}")
print('replica versions now: ' + ' '.join(f"{rep['name']}=v{rep['data']['cart:42']['version']}" for rep in replicas))`,
  input: `$ python quorum.py`,
  output: `put v1: acks from r1, r2, r3 -> success (need 2)
put v2: acks from r1, r2 -> success (need 2)
get, r3 answers first:
  r3 answered v1
  r1 answered v2
  read repair: r3 v1 -> v2
client sees v2: charger, cable
replica versions now: r1=v2 r2=v2 r3=v2`,
  note: `Replica এখানে একই process-এর ভেতরে Map; বাস্তবে প্রতিটা আলাদা machine, আর client বা coordinator node সবাইকে একসাথে request পাঠিয়ে প্রথম w বা r উত্তরের অপেক্ষা করে। Version নম্বর এখানে হাতে দেওয়া; একসাথে দুটো লেখা হলে কী হয়, পরের lesson-এ।`,
};

export const calcCode = `// Quorum calculator: stale-read chance, availability and latency for n, w, r.
function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let out = 1;
  for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i;
  return Math.round(out);
}
// The write reached exactly w replicas; the read asks r random replicas.
const staleChance = (n: number, w: number, r: number) => choose(n - w, r) / choose(n, r);
// Each replica is up with probability p; the operation needs k of n.
function available(n: number, k: number, p: number): number {
  let sum = 0;
  for (let i = k; i <= n; i++) sum += choose(n, i) * p ** i * (1 - p) ** (n - i);
  return sum;
}
const latencies = [4, 6, 150]; // ms; one replica is in a long GC pause
const kth = (k: number) => [...latencies].sort((a, b) => a - b)[k - 1];

const pct = (x: number) => \`\${(x * 100).toFixed(4)}%\`.padStart(9);
console.log('n w r | w+r>n | stale read   | write avail   | read avail   | write wait (n=3)');
for (const [n, w, r] of [[3, 1, 1], [3, 2, 1], [3, 2, 2], [3, 3, 1], [5, 2, 2], [5, 3, 3]]) {
  const wait = n === 3 ? \`\${kth(w)} ms\` : '-';
  console.log(\`\${n} \${w} \${r} | \${String(w + r > n).padEnd(5)} |   \${pct(staleChance(n, w, r))}  |   \${pct(available(n, w, 0.99))}   |  \${pct(available(n, r, 0.99))}   | \${wait}\`);
}`;

export const calcInput = `$ npx tsx calc.ts`;

export const calcOutput = `n w r | w+r>n | stale read   | write avail   | read avail   | write wait (n=3)
3 1 1 | false |    66.6667%  |    99.9999%   |   99.9999%   | 4 ms
3 2 1 | false |    33.3333%  |    99.9702%   |   99.9999%   | 6 ms
3 2 2 | true  |     0.0000%  |    99.9702%   |   99.9702%   | 6 ms
3 3 1 | true  |     0.0000%  |    97.0299%   |   99.9999%   | 150 ms
5 2 2 | false |    30.0000%  |   100.0000%   |  100.0000%   | -
5 3 3 | true  |     0.0000%  |    99.9990%   |   99.9990%   | -`;

export const calcPython = {
  code: `# Quorum calculator: stale-read chance, availability and latency for n, w, r.
def choose(n, k):
    if k < 0 or k > n:
        return 0
    out = 1
    for i in range(1, k + 1):
        out = out * (n - k + i) / i
    return round(out)


# The write reached exactly w replicas; the read asks r random replicas.
def stale_chance(n, w, r):
    return choose(n - w, r) / choose(n, r)


# Each replica is up with probability p; the operation needs k of n.
def available(n, k, p):
    return sum(choose(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k, n + 1))


latencies = [4, 6, 150]  # ms; one replica is in a long GC pause


def kth(k):
    return sorted(latencies)[k - 1]


def pct(x):
    return f'{x * 100:.4f}%'.rjust(9)


print('n w r | w+r>n | stale read   | write avail   | read avail   | write wait (n=3)')
for n, w, r in [(3, 1, 1), (3, 2, 1), (3, 2, 2), (3, 3, 1), (5, 2, 2), (5, 3, 3)]:
    wait = f'{kth(w)} ms' if n == 3 else '-'
    flag = str(w + r > n).lower()
    print(f'{n} {w} {r} | {flag:<5} |   {pct(stale_chance(n, w, r))}  |   {pct(available(n, w, 0.99))}   |  {pct(available(n, r, 0.99))}   | {wait}')`,
  input: `$ python calc.py`,
  output: `n w r | w+r>n | stale read   | write avail   | read avail   | write wait (n=3)
3 1 1 | false |    66.6667%  |    99.9999%   |   99.9999%   | 4 ms
3 2 1 | false |    33.3333%  |    99.9702%   |   99.9999%   | 6 ms
3 2 2 | true  |     0.0000%  |    99.9702%   |   99.9702%   | 6 ms
3 3 1 | true  |     0.0000%  |    97.0299%   |   99.9999%   | 150 ms
5 2 2 | false |    30.0000%  |   100.0000%   |  100.0000%   | -
5 3 3 | true  |     0.0000%  |    99.9990%   |   99.9990%   | -`,
  note: `ধরা হয়েছে প্রতিটা replica 99% সময় চালু আর একে অপরের থেকে স্বাধীনভাবে নষ্ট হয়; বাস্তবে একই rack বা data center-এর node একসাথে নষ্ট হতে পারে। Stale-এর হিসাবে লেখা ঠিক w-টা replica-তে পৌঁছেছে আর read এলোমেলো r-টা replica বাছে, এই সবচেয়ে খারাপ অবস্থা। 100.0000% মানে 99.99995%-এর বেশি, পুরোপুরি 100 না।`,
};

export const merkleCode = `// Anti-entropy with a Merkle tree: find which buckets differ between two replicas
// by comparing hashes top-down, instead of comparing every key.
import { createHash } from 'node:crypto';
const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 8);

const BUCKETS = 8; // leaves; real stores use thousands
const keys = Array.from({ length: 64 }, (_, i) => \`cart:\${i}\`);
const replicaA = new Map(keys.map((k) => [k, 'v1']));
const replicaB = new Map(replicaA);
replicaB.set('cart:13', 'v0'); // missed a write while down
replicaB.set('cart:50', 'v0');

function leaves(data: Map<string, string>): string[] {
  return Array.from({ length: BUCKETS }, (_, b) =>
    sha(keys.filter((_, i) => i % BUCKETS === b).map((k) => \`\${k}=\${data.get(k)}\`).join('|')));
}
function tree(data: Map<string, string>): string[][] {
  const levels = [leaves(data)];
  while (levels[0]!.length > 1) {
    const below = levels[0]!;
    levels.unshift(Array.from({ length: below.length / 2 }, (_, i) => sha(below[2 * i]! + below[2 * i + 1]!)));
  }
  return levels; // levels[0] is the root
}

const ta = tree(replicaA);
const tb = tree(replicaB);
let compared = 0;
const differing: number[] = [];
function walk(level: number, i: number): void {
  compared += 1;
  if (ta[level]![i] === tb[level]![i]) return; // whole subtree is identical
  if (level === ta.length - 1) return void differing.push(i);
  walk(level + 1, 2 * i);
  walk(level + 1, 2 * i + 1);
}
walk(0, 0);
console.log(\`root A \${ta[0]![0]} vs B \${tb[0]![0]}: \${ta[0]![0] === tb[0]![0] ? 'same' : 'different'}\`);
console.log(\`hashes compared: \${compared} (tree has \${ta.flat().length})\`);
console.log(\`buckets to sync: \${differing.join(', ')}\`);
const toCopy = keys.filter((_, i) => differing.includes(i % BUCKETS));
const fixed = toCopy.filter((k) => replicaA.get(k) !== replicaB.get(k));
console.log(\`keys sent: \${toCopy.length} of \${keys.length}; actually different: \${fixed.join(', ')}\`);`;

export const merkleInput = `$ npx tsx merkle.ts`;

export const merkleOutput = `root A 8dd26e63 vs B 0c12fd42: different
hashes compared: 11 (tree has 15)
buckets to sync: 2, 5
keys sent: 16 of 64; actually different: cart:13, cart:50`;

export const merklePython = {
  code: `# Anti-entropy with a Merkle tree: find which buckets differ between two replicas
# by comparing hashes top-down, instead of comparing every key.
import hashlib


def sha(s):
    return hashlib.sha256(s.encode()).hexdigest()[:8]


BUCKETS = 8  # leaves; real stores use thousands
keys = [f'cart:{i}' for i in range(64)]
replica_a = {k: 'v1' for k in keys}
replica_b = dict(replica_a)
replica_b['cart:13'] = 'v0'  # missed a write while down
replica_b['cart:50'] = 'v0'


def leaves(data):
    return [sha('|'.join(f'{k}={data[k]}' for i, k in enumerate(keys) if i % BUCKETS == b)) for b in range(BUCKETS)]


def tree(data):
    levels = [leaves(data)]
    while len(levels[0]) > 1:
        below = levels[0]
        levels.insert(0, [sha(below[2 * i] + below[2 * i + 1]) for i in range(len(below) // 2)])
    return levels  # levels[0] is the root


ta, tb = tree(replica_a), tree(replica_b)
compared = 0
differing = []


def walk(level, i):
    global compared
    compared += 1
    if ta[level][i] == tb[level][i]:
        return  # whole subtree is identical
    if level == len(ta) - 1:
        differing.append(i)
        return
    walk(level + 1, 2 * i)
    walk(level + 1, 2 * i + 1)


walk(0, 0)
print(f"root A {ta[0][0]} vs B {tb[0][0]}: {'same' if ta[0][0] == tb[0][0] else 'different'}")
print(f'hashes compared: {compared} (tree has {sum(len(l) for l in ta)})')
print(f"buckets to sync: {', '.join(map(str, differing))}")
to_copy = [k for i, k in enumerate(keys) if i % BUCKETS in differing]
fixed = [k for k in to_copy if replica_a[k] != replica_b[k]]
print(f"keys sent: {len(to_copy)} of {len(keys)}; actually different: {', '.join(fixed)}")`,
  input: `$ python merkle.py`,
  output: `root A 8dd26e63 vs B 0c12fd42: different
hashes compared: 11 (tree has 15)
buckets to sync: 2, 5
keys sent: 16 of 64; actually different: cart:13, cart:50`,
  note: `Key-গুলো 8টা bucket-এ ভাগ, প্রতিটা bucket-এর সব key-মানের একটা hash, তার ওপর জোড়ায় জোড়ায় hash করে root পর্যন্ত। দুই replica শুধু hash বদলায়; যে শাখার hash মেলে তার নিচে আর নামে না। Cassandra-র nodetool repair এভাবেই Merkle tree দিয়ে পার্থক্য খোঁজে।`,
};
