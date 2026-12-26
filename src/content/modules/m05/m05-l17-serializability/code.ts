/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const serialloopCode = `// Slot "fri-18" takes at most 3 orders and already has 2. Five customers check out at once.
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// 1) Interactive transactions: read, wait for the network, then write
async function interactive() {
  const orders = ['fri-18', 'fri-18'];
  const book = async (who: string) => {
    const n = orders.filter((s) => s === 'fri-18').length; // query 1
    await sleep(1); // round trip back to the app, then query 2
    if (n < 3) { orders.push('fri-18'); return 'booked'; }
    return 'slot full';
  };
  const results = await Promise.all(['c1', 'c2', 'c3', 'c4', 'c5'].map(book));
  const booked = results.filter((r) => r === 'booked').length;
  console.log(\`Interactive: booked \${booked}, full \${5 - booked}, orders in slot = \${orders.length} (limit 3)\`);
}

// 2) Serial execution: each transaction is one function (like a stored procedure or a Redis Lua script)
//    and a single loop runs them one at a time, start to finish, with no await inside.
function serialLoop() {
  const orders = ['fri-18', 'fri-18'];
  const queue: Array<() => string> = [];
  const bookProc = () => {
    const n = orders.filter((s) => s === 'fri-18').length;
    if (n < 3) { orders.push('fri-18'); return 'booked'; }
    return 'slot full';
  };
  for (let i = 0; i < 5; i++) queue.push(bookProc);
  const results = queue.map((proc) => proc()); // one at a time, in order
  console.log(\`Serial loop: \${results.map((r, i) => \`c\${i + 1} \${r}\`).join(', ')}\`);
  console.log(\`Serial loop: orders in slot = \${orders.length} (limit 3)\`);
}

await interactive();
serialLoop();`;

export const serialloopInput = `$ npx tsx serialloop.ts`;

export const serialloopOutput = `Interactive: booked 5, full 0, orders in slot = 7 (limit 3)
Serial loop: c1 booked, c2 slot full, c3 slot full, c4 slot full, c5 slot full
Serial loop: orders in slot = 3 (limit 3)`;

export const serialloopPython = {
  code: `# Slot "fri-18" takes at most 3 orders and already has 2. Five customers check out at once.
import asyncio


# 1) Interactive transactions: read, wait for the network, then write
async def interactive():
    orders = ['fri-18', 'fri-18']

    async def book(who):
        n = orders.count('fri-18')  # query 1
        await asyncio.sleep(0.001)  # round trip back to the app, then query 2
        if n < 3:
            orders.append('fri-18')
            return 'booked'
        return 'slot full'

    results = await asyncio.gather(*(book(c) for c in ['c1', 'c2', 'c3', 'c4', 'c5']))
    booked = results.count('booked')
    print(f'Interactive: booked {booked}, full {5 - booked}, orders in slot = {len(orders)} (limit 3)')


# 2) Serial execution: each transaction is one function (like a stored procedure or a Redis Lua script)
#    and a single loop runs them one at a time, start to finish, with no await inside.
def serial_loop():
    orders = ['fri-18', 'fri-18']

    def book_proc():
        if orders.count('fri-18') < 3:
            orders.append('fri-18')
            return 'booked'
        return 'slot full'

    queue = [book_proc for _ in range(5)]
    results = [proc() for proc in queue]  # one at a time, in order
    line = ', '.join(f'c{i + 1} {r}' for i, r in enumerate(results))
    print(f'Serial loop: {line}')
    print(f'Serial loop: orders in slot = {len(orders)} (limit 3)')


asyncio.run(interactive())
serial_loop()`,
  input: `$ python serialloop.py`,
  output: `Interactive: booked 5, full 0, orders in slot = 7 (limit 3)
Serial loop: c1 booked, c2 slot full, c3 slot full, c4 slot full, c5 slot full
Serial loop: orders in slot = 3 (limit 3)`,
  note: `Database-এর বদলে একটা in-memory array, আর network round trip-এর বদলে 1 ms-এর await। আসল serial database (যেমন Redis-এ Lua script) এই loop-টাই চালায়: একটা script শেষ না হওয়া পর্যন্ত অন্য কোনো command চলে না।`,
};

export const twoplCode = `// A tiny two-phase lock manager: shared (S) and exclusive (X) locks, held until commit or abort.
type Mode = 'S' | 'X';
const held = new Map<string, Map<string, Mode>>(); // resource -> (tx -> mode)
const waitsFor = new Map<string, string[]>(); // tx -> txs it waits for

function compatible(res: string, tx: string, mode: Mode): string[] {
  const owners = held.get(res) ?? new Map<string, Mode>();
  const blockers: string[] = [];
  for (const [other, m] of owners) {
    if (other === tx) continue;
    if (mode === 'X' || m === 'X') blockers.push(other);
  }
  return blockers;
}
function reaches(from: string, target: string, seen = new Set<string>()): boolean {
  for (const next of waitsFor.get(from) ?? []) {
    if (next === target) return true;
    if (!seen.has(next)) { seen.add(next); if (reaches(next, target, seen)) return true; }
  }
  return false;
}
function lock(tx: string, res: string, mode: Mode): string {
  const blockers = compatible(res, tx, mode);
  if (blockers.length === 0) {
    const owners = held.get(res) ?? new Map<string, Mode>();
    owners.set(tx, mode === 'X' || owners.get(tx) === 'X' ? 'X' : 'S');
    held.set(res, owners);
    return \`\${tx} \${mode}(\${res}): granted\`;
  }
  waitsFor.set(tx, blockers);
  if (blockers.some((b) => reaches(b, tx))) {
    release(tx);
    return \`\${tx} \${mode}(\${res}): waits for \${blockers.join(',')} -> deadlock, \${tx} aborted\`;
  }
  return \`\${tx} \${mode}(\${res}): waits for \${blockers.join(',')}\`;
}
function release(tx: string) {
  for (const owners of held.values()) owners.delete(tx);
  waitsFor.delete(tx);
  for (const [t, list] of waitsFor) waitsFor.set(t, list.filter((x) => x !== tx));
}

// Part 1: both read the slot (count), then both insert into it
console.log(lock('A', 'slot:fri-18', 'S'));
console.log(lock('B', 'slot:fri-18', 'S'));
console.log(lock('A', 'slot:fri-18', 'X'));
console.log(lock('B', 'slot:fri-18', 'X'));
waitsFor.delete('A');
console.log(lock('A', 'slot:fri-18', 'X'));
release('A');
console.log('A commits; B retries, sees 3 orders, slot full');

// Part 2: a 3,000 ms report holds S on the orders table; checkouts need X
const reportEnds = 3000;
const arrivals = [0, 500, 1000, 1500, 2000];
const waits = arrivals.map((t) => reportEnds - t);
console.log(\`Checkout waits behind the report (ms): \${waits.join(', ')}\`);
console.log(\`Average wait \${waits.reduce((a, b) => a + b, 0) / waits.length} ms, longest \${Math.max(...waits)} ms\`);`;

export const twoplInput = `$ npx tsx twopl.ts`;

export const twoplOutput = `A S(slot:fri-18): granted
B S(slot:fri-18): granted
A X(slot:fri-18): waits for B
B X(slot:fri-18): waits for A -> deadlock, B aborted
A X(slot:fri-18): granted
A commits; B retries, sees 3 orders, slot full
Checkout waits behind the report (ms): 3000, 2500, 2000, 1500, 1000
Average wait 2000 ms, longest 3000 ms`;

export const twoplPython = {
  code: `# A tiny two-phase lock manager: shared (S) and exclusive (X) locks, held until commit or abort.
held = {}  # resource -> {tx: mode}
waits_for = {}  # tx -> txs it waits for


def compatible(res, tx, mode):
    owners = held.get(res, {})
    return [o for o, m in owners.items() if o != tx and (mode == 'X' or m == 'X')]


def reaches(src, target, seen=None):
    seen = seen if seen is not None else set()
    for nxt in waits_for.get(src, []):
        if nxt == target:
            return True
        if nxt not in seen:
            seen.add(nxt)
            if reaches(nxt, target, seen):
                return True
    return False


def lock(tx, res, mode):
    blockers = compatible(res, tx, mode)
    if not blockers:
        owners = held.setdefault(res, {})
        owners[tx] = 'X' if mode == 'X' or owners.get(tx) == 'X' else 'S'
        return f'{tx} {mode}({res}): granted'
    waits_for[tx] = blockers
    names = ','.join(blockers)
    if any(reaches(b, tx) for b in blockers):
        release(tx)
        return f'{tx} {mode}({res}): waits for {names} -> deadlock, {tx} aborted'
    return f'{tx} {mode}({res}): waits for {names}'


def release(tx):
    for owners in held.values():
        owners.pop(tx, None)
    waits_for.pop(tx, None)
    for t in list(waits_for):
        waits_for[t] = [x for x in waits_for[t] if x != tx]


# Part 1: both read the slot (count), then both insert into it
print(lock('A', 'slot:fri-18', 'S'))
print(lock('B', 'slot:fri-18', 'S'))
print(lock('A', 'slot:fri-18', 'X'))
print(lock('B', 'slot:fri-18', 'X'))
waits_for.pop('A', None)
print(lock('A', 'slot:fri-18', 'X'))
release('A')
print('A commits; B retries, sees 3 orders, slot full')

# Part 2: a 3,000 ms report holds S on the orders table; checkouts need X
report_ends = 3000
arrivals = [0, 500, 1000, 1500, 2000]
waits = [report_ends - t for t in arrivals]
print('Checkout waits behind the report (ms): ' + ', '.join(str(w) for w in waits))
print(f'Average wait {sum(waits) // len(waits)} ms, longest {max(waits)} ms')`,
  input: `$ python twopl.py`,
  output: `A S(slot:fri-18): granted
B S(slot:fri-18): granted
A X(slot:fri-18): waits for B
B X(slot:fri-18): waits for A -> deadlock, B aborted
A X(slot:fri-18): granted
A commits; B retries, sees 3 orders, slot full
Checkout waits behind the report (ms): 3000, 2500, 2000, 1500, 1000
Average wait 2000 ms, longest 3000 ms`,
  note: `এখানে lock শুধু একটা নামের (slot:fri-18) ওপর, যেন index-range lock। আসল database lock-এর তালিকা, অপেক্ষার সারি আর deadlock খোঁজা আরও দক্ষভাবে করে, আর অপেক্ষা সত্যিকারের সময় নেয়।`,
};

export const ssiCode = `// Serializable snapshot isolation, reduced to its core check:
// reads are recorded (no locks); at commit, a transaction that WROTE something aborts
// if a concurrent transaction already committed a write to something it READ.
type Tx = { name: string; reads: string[]; writes: string[] };

function run(label: string, granularity: 'slot' | 'table') {
  // Coarser tracking: every read or write of an order counts as "the orders table"
  const key = (k: string) => (granularity === 'table' ? 'orders' : k);
  const txs: Tx[] = [
    { name: 'T1', reads: ['slot:fri-18'], writes: ['slot:fri-18'] }, // book fri-18
    { name: 'T2', reads: ['slot:fri-18'], writes: ['slot:fri-18'] }, // book fri-18 too
    { name: 'T3', reads: ['slot:sat-10'], writes: ['slot:sat-10'] }, // book a different slot
    { name: 'R', reads: ['slot:fri-18', 'slot:sat-10'], writes: [] }, // read-only report
  ];
  const committedWrites = new Set<string>(); // all four started together, so every commit is concurrent
  const out: string[] = [];
  for (const tx of txs) {
    const stale = tx.reads.map(key).find((k) => committedWrites.has(k));
    if (tx.writes.length > 0 && stale) { out.push(\`\${tx.name} abort (read \${stale} went stale)\`); continue; }
    tx.writes.map(key).forEach((k) => committedWrites.add(k));
    out.push(\`\${tx.name} commit\`);
  }
  console.log(\`\${label}: \${out.join(', ')}\`);
}

run('Track per slot ', 'slot');
run('Track per table', 'table');`;

export const ssiInput = `$ npx tsx ssi.ts`;

export const ssiOutput = `Track per slot : T1 commit, T2 abort (read slot:fri-18 went stale), T3 commit, R commit
Track per table: T1 commit, T2 abort (read orders went stale), T3 abort (read orders went stale), R commit`;

export const ssiPython = {
  code: `# Serializable snapshot isolation, reduced to its core check:
# reads are recorded (no locks); at commit, a transaction that WROTE something aborts
# if a concurrent transaction already committed a write to something it READ.


def run(label, granularity):
    # Coarser tracking: every read or write of an order counts as "the orders table"
    def key(k):
        return 'orders' if granularity == 'table' else k

    txs = [
        {'name': 'T1', 'reads': ['slot:fri-18'], 'writes': ['slot:fri-18']},  # book fri-18
        {'name': 'T2', 'reads': ['slot:fri-18'], 'writes': ['slot:fri-18']},  # book fri-18 too
        {'name': 'T3', 'reads': ['slot:sat-10'], 'writes': ['slot:sat-10']},  # book a different slot
        {'name': 'R', 'reads': ['slot:fri-18', 'slot:sat-10'], 'writes': []},  # read-only report
    ]
    committed_writes = set()  # all four started together, so every commit is concurrent
    out = []
    for tx in txs:
        stale = next((key(k) for k in tx['reads'] if key(k) in committed_writes), None)
        if tx['writes'] and stale:
            out.append(f"{tx['name']} abort (read {stale} went stale)")
            continue
        committed_writes.update(key(k) for k in tx['writes'])
        out.append(f"{tx['name']} commit")
    print(f'{label}: ' + ', '.join(out))


run('Track per slot ', 'slot')
run('Track per table', 'table')`,
  input: `$ python ssi.py`,
  output: `Track per slot : T1 commit, T2 abort (read slot:fri-18 went stale), T3 commit, R commit
Track per table: T1 commit, T2 abort (read orders went stale), T3 abort (read orders went stale), R commit`,
  note: `এটা SSI-এর মূল ভাবনার খুব সরল রূপ। PostgreSQL দুটো read-write নির্ভরতার একটা বিপজ্জনক ছক খোঁজে, তাই এখানে যেখানে abort হয় তার কিছু ক্ষেত্রে আসল database commit করতে দেয়। Granularity-র trade-off (বেশি খুঁটিনাটি বনাম বেশি অকারণ abort) দুটোতেই একই।`,
};
