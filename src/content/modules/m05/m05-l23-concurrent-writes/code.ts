/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const siblingsCode = `// One replica, one version number per key. Concurrent writes become siblings instead of overwriting.
type Sibling = { version: number; items: string[] };
let version = 0;
let siblings: Sibling[] = [];

// The client sends the version it last read; values at or below it were merged by the client.
function put(items: string[], baseVersion: number | null) {
  version += 1;
  siblings = siblings.filter((s) => s.version > (baseVersion ?? -1));
  siblings.push({ version, items });
  return { version, siblings: siblings.map((s) => s.items) };
}
const show = (who: string, r: { version: number; siblings: string[][] }) =>
  console.log(\`\${who.padEnd(30)} -> v\${r.version}, siblings: \${JSON.stringify(r.siblings)}\`);

const p1 = put(['charger'], null);
show('phone adds charger', p1);
const l1 = put(['cable'], null); // laptop has not read anything yet
show('laptop adds cable', l1);
const p2 = put(['charger', 'case'], p1.version); // phone only knew v1
show('phone adds case (base v1)', p2);
const merged = [...new Set(l1.siblings.flat())]; // laptop merges what it got back
const l2 = put([...merged, 'earbuds'], l1.version);
show('laptop adds earbuds (base v2)', l2);
console.log(\`union for the user: \${[...new Set(l2.siblings.flat())].join(', ')}\`);`;

export const siblingsInput = `$ npx tsx siblings.ts`;

export const siblingsOutput = `phone adds charger             -> v1, siblings: [["charger"]]
laptop adds cable              -> v2, siblings: [["charger"],["cable"]]
phone adds case (base v1)      -> v3, siblings: [["cable"],["charger","case"]]
laptop adds earbuds (base v2)  -> v4, siblings: [["charger","case"],["charger","cable","earbuds"]]
union for the user: charger, case, cable, earbuds`;

export const siblingsPython = {
  code: `# One replica, one version number per key. Concurrent writes become siblings instead of overwriting.
import json

version = 0
siblings = []


# The client sends the version it last read; values at or below it were merged by the client.
def put(items, base_version):
    global version, siblings
    version += 1
    base = -1 if base_version is None else base_version
    siblings = [s for s in siblings if s['version'] > base]
    siblings.append({'version': version, 'items': items})
    return {'version': version, 'siblings': [s['items'] for s in siblings]}


def show(who, r):
    print(f"{who:<30} -> v{r['version']}, siblings: {json.dumps(r['siblings'], separators=(',', ':'))}")


def dedupe(items):
    return list(dict.fromkeys(items))


p1 = put(['charger'], None)
show('phone adds charger', p1)
l1 = put(['cable'], None)  # laptop has not read anything yet
show('laptop adds cable', l1)
p2 = put(['charger', 'case'], p1['version'])  # phone only knew v1
show('phone adds case (base v1)', p2)
merged = dedupe([i for s in l1['siblings'] for i in s])  # laptop merges what it got back
l2 = put(merged + ['earbuds'], l1['version'])
show('laptop adds earbuds (base v2)', l2)
print('union for the user: ' + ', '.join(dedupe([i for s in l2['siblings'] for i in s])))`,
  input: `$ python siblings.py`,
  output: `phone adds charger             -> v1, siblings: [["charger"]]
laptop adds cable              -> v2, siblings: [["charger"],["cable"]]
phone adds case (base v1)      -> v3, siblings: [["cable"],["charger","case"]]
laptop adds earbuds (base v2)  -> v4, siblings: [["charger","case"],["charger","cable","earbuds"]]
union for the user: charger, case, cable, earbuds`,
  note: `এটা এক replica-র server, এক process-এর ভেতরে। আসল database-এ version নম্বর server দেয় আর read-এর সাথে ফেরত পাঠায়; client-কে পরের write-এ সেটা ফেরত দিতে হয়। Version ছাড়া লেখা কিছুই overwrite করে না, শুধু আরেকটা sibling যোগ করে।`,
};

export const vectorsCode = `// Version vectors: one counter per replica. Compare two states to tell overwrite from concurrency.
type VV = Record<string, number>;

function compare(a: VV, b: VV): string {
  let aMore = false;
  let bMore = false;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if ((a[k] ?? 0) > (b[k] ?? 0)) aMore = true;
    if ((b[k] ?? 0) > (a[k] ?? 0)) bMore = true;
  }
  return aMore && bMore ? 'concurrent: keep both as siblings' : aMore ? 'A is newer: drop B' : bMore ? 'B is newer: drop A' : 'equal';
}
const bump = (v: VV, replica: string): VV => ({ ...v, [replica]: (v[replica] ?? 0) + 1 });
const merge = (a: VV, b: VV): VV => {
  const out = { ...a };
  for (const [k, n] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, n);
  return out;
};
const fmt = (v: VV) => JSON.stringify(v).replace(/"/g, '');

const v1 = bump({}, 'r1'); // address saved via replica r1
const home = bump(v1, 'r2'); // user edits on phone, handled by r2, based on v1
const office = bump(v1, 'r3'); // same user on laptop, handled by r3, also based on v1
console.log(\`v1 \${fmt(v1)} vs home \${fmt(home)}: \${compare(v1, home)}\`);
console.log(\`home \${fmt(home)} vs office \${fmt(office)}: \${compare(home, office)}\`);
const fixed = bump(merge(home, office), 'r1'); // user picks one address, written via r1
console.log(\`fixed \${fmt(fixed)} vs home: \${compare(fixed, home)}\`);
console.log(\`fixed vs office: \${compare(fixed, office)}\`);`;

export const vectorsInput = `$ npx tsx vectors.ts`;

export const vectorsOutput = `v1 {r1:1} vs home {r1:1,r2:1}: B is newer: drop A
home {r1:1,r2:1} vs office {r1:1,r3:1}: concurrent: keep both as siblings
fixed {r1:2,r2:1,r3:1} vs home: A is newer: drop B
fixed vs office: A is newer: drop B`;

export const vectorsPython = {
  code: `# Version vectors: one counter per replica. Compare two states to tell overwrite from concurrency.
def compare(a, b):
    keys = set(a) | set(b)
    a_more = any(a.get(k, 0) > b.get(k, 0) for k in keys)
    b_more = any(b.get(k, 0) > a.get(k, 0) for k in keys)
    if a_more and b_more:
        return 'concurrent: keep both as siblings'
    if a_more:
        return 'A is newer: drop B'
    if b_more:
        return 'B is newer: drop A'
    return 'equal'


def bump(v, replica):
    return {**v, replica: v.get(replica, 0) + 1}


def merge(a, b):
    out = dict(a)
    for k, n in b.items():
        out[k] = max(out.get(k, 0), n)
    return out


def fmt(v):
    return '{' + ','.join(f'{k}:{n}' for k, n in v.items()) + '}'


v1 = bump({}, 'r1')  # address saved via replica r1
home = bump(v1, 'r2')  # user edits on phone, handled by r2, based on v1
office = bump(v1, 'r3')  # same user on laptop, handled by r3, also based on v1
print(f'v1 {fmt(v1)} vs home {fmt(home)}: {compare(v1, home)}')
print(f'home {fmt(home)} vs office {fmt(office)}: {compare(home, office)}')
fixed = bump(merge(home, office), 'r1')  # user picks one address, written via r1
print(f'fixed {fmt(fixed)} vs home: {compare(fixed, home)}')
print(f'fixed vs office: {compare(fixed, office)}')`,
  input: `$ python vectors.py`,
  output: `v1 {r1:1} vs home {r1:1,r2:1}: B is newer: drop A
home {r1:1,r2:1} vs office {r1:1,r3:1}: concurrent: keep both as siblings
fixed {r1:2,r2:1,r3:1} vs home: A is newer: drop B
fixed vs office: A is newer: drop B`,
  note: `প্রতিটা replica শুধু নিজের counter বাড়ায়; client read-এর সাথে পাওয়া vector পরের write-এ ফেরত পাঠায়। দুটো vector-এর একটাও অন্যটার সব ঘরে বড় বা সমান না হলে লেখা দুটো concurrent।`,
};

export const orsetCode = `// Cart as a CRDT (an observed-remove set). Every add gets a unique tag; a remove deletes the tags
// it has seen. Merging two replicas never resurrects a removed item and never loses a concurrent add.
type ORSet = { adds: Map<string, Set<string>>; removed: Set<string> };
const empty = (): ORSet => ({ adds: new Map(), removed: new Set() });
let counter = 0;

function add(s: ORSet, item: string, replica: string) {
  const tag = \`\${replica}-\${++counter}\`;
  if (!s.adds.has(item)) s.adds.set(item, new Set());
  s.adds.get(item)!.add(tag);
}
function remove(s: ORSet, item: string) {
  for (const tag of s.adds.get(item) ?? []) s.removed.add(tag); // tombstones for seen tags
}
function merge(a: ORSet, b: ORSet): ORSet {
  const out = empty();
  for (const src of [a, b]) {
    for (const [item, tags] of src.adds) {
      if (!out.adds.has(item)) out.adds.set(item, new Set());
      for (const t of tags) out.adds.get(item)!.add(t);
    }
    for (const t of src.removed) out.removed.add(t);
  }
  return out;
}
const items = (s: ORSet) => [...s.adds].filter(([, tags]) => [...tags].some((t) => !s.removed.has(t))).map(([i]) => i).sort();
const clone = (s: ORSet): ORSet => merge(s, empty());

const phone = empty();
add(phone, 'charger', 'phone');
add(phone, 'case', 'phone');
const laptop = clone(phone); // both devices synced: [case, charger]
remove(phone, 'case'); // offline on the phone
add(laptop, 'cable', 'laptop'); // meanwhile on the laptop
console.log(\`phone:  \${items(phone).join(', ')}\`);
console.log(\`laptop: \${items(laptop).join(', ')}\`);
const naive = [...new Set([...items(phone), ...items(laptop)])].sort();
console.log(\`naive union of values: \${naive.join(', ')}   <- removed case is back\`);
console.log(\`OR-set merge:          \${items(merge(phone, laptop)).join(', ')}\`);
console.log(\`merge is order-free:   \${items(merge(laptop, phone)).join(', ')}\`);`;

export const orsetInput = `$ npx tsx orset.ts`;

export const orsetOutput = `phone:  charger
laptop: cable, case, charger
naive union of values: cable, case, charger   <- removed case is back
OR-set merge:          cable, charger
merge is order-free:   cable, charger`;

export const orsetPython = {
  code: `# Cart as a CRDT (an observed-remove set). Every add gets a unique tag; a remove deletes the tags
# it has seen. Merging two replicas never resurrects a removed item and never loses a concurrent add.
import itertools

counter = itertools.count(1)


def empty():
    return {'adds': {}, 'removed': set()}


def add(s, item, replica):
    s['adds'].setdefault(item, set()).add(f'{replica}-{next(counter)}')


def remove(s, item):
    s['removed'] |= s['adds'].get(item, set())  # tombstones for seen tags


def merge(a, b):
    out = empty()
    for src in (a, b):
        for item, tags in src['adds'].items():
            out['adds'].setdefault(item, set()).update(tags)
        out['removed'] |= src['removed']
    return out


def items(s):
    return sorted(i for i, tags in s['adds'].items() if any(t not in s['removed'] for t in tags))


phone = empty()
add(phone, 'charger', 'phone')
add(phone, 'case', 'phone')
laptop = merge(phone, empty())  # both devices synced: [case, charger]
remove(phone, 'case')  # offline on the phone
add(laptop, 'cable', 'laptop')  # meanwhile on the laptop
print(f"phone:  {', '.join(items(phone))}")
print(f"laptop: {', '.join(items(laptop))}")
naive = sorted(set(items(phone)) | set(items(laptop)))
print(f"naive union of values: {', '.join(naive)}   <- removed case is back")
print(f"OR-set merge:          {', '.join(items(merge(phone, laptop)))}")
print(f"merge is order-free:   {', '.join(items(merge(laptop, phone)))}")`,
  input: `$ python orset.py`,
  output: `phone:  charger
laptop: cable, case, charger
naive union of values: cable, case, charger   <- removed case is back
OR-set merge:          cable, charger
merge is order-free:   cable, charger`,
  note: `এটা observed-remove set-এর সবচেয়ে ছোট রূপ। বাস্তবের library (JavaScript-এ Automerge, Yjs) tag আর tombstone-কে অনেক ছোট করে রাখে আর পুরোনো tombstone পরিষ্কার করে।`,
};
