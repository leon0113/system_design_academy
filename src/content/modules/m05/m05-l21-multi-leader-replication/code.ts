/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const lwwCode = `// Last write wins (LWW) between two leaders. Each leader stamps writes with its own clock.
// Real times are in ms; replication takes 150 ms; Frankfurt's clock runs 300 ms behind.
type Write = { title: string; region: string; realMs: number; stampMs: number };

const skew: Record<string, number> = { Singapore: 0, Frankfurt: -300 };
const write = (region: string, realMs: number, title: string): Write =>
  ({ title, region, realMs, stampMs: realMs + (skew[region] ?? 0) });

// Every leader keeps the write with the highest stamp (ties: alphabetical region).
function lww(writes: Write[]): Write {
  return writes.reduce((best, w) =>
    w.stampMs > best.stampMs || (w.stampMs === best.stampMs && w.region > best.region) ? w : best);
}

function report(label: string, writes: Write[]) {
  const win = lww(writes);
  const lost = writes.filter((w) => w !== win);
  console.log(\`\${label}\`);
  for (const w of writes) console.log(\`  \${w.region.padEnd(9)} real \${w.realMs} ms, stamp \${w.stampMs} ms: "\${w.title}"\`);
  console.log(\`  both leaders keep: "\${win.title}"; silently dropped: \${lost.map((w) => \`"\${w.title}"\`).join(', ')}\`);
}

// 1) Concurrent edits: one survives, the other disappears without an error
report('Concurrent edits (100 ms apart):', [
  write('Singapore', 0, 'Charger 65W'),
  write('Frankfurt', 100, 'Charger 65W USB-C'),
]);

// 2) Frankfurt edits 250 ms later, after it already saw Singapore's title, yet still loses
report('Frankfurt fixes a typo 250 ms later:', [
  write('Singapore', 0, 'Chargr 65W'),
  write('Frankfurt', 250, 'Charger 65W'),
]);`;

export const lwwInput = `$ npx tsx lww.ts`;

export const lwwOutput = `Concurrent edits (100 ms apart):
  Singapore real 0 ms, stamp 0 ms: "Charger 65W"
  Frankfurt real 100 ms, stamp -200 ms: "Charger 65W USB-C"
  both leaders keep: "Charger 65W"; silently dropped: "Charger 65W USB-C"
Frankfurt fixes a typo 250 ms later:
  Singapore real 0 ms, stamp 0 ms: "Chargr 65W"
  Frankfurt real 250 ms, stamp -50 ms: "Charger 65W"
  both leaders keep: "Chargr 65W"; silently dropped: "Charger 65W"`;

export const lwwPython = {
  code: `# Last write wins (LWW) between two leaders. Each leader stamps writes with its own clock.
# Real times are in ms; replication takes 150 ms; Frankfurt's clock runs 300 ms behind.
skew = {'Singapore': 0, 'Frankfurt': -300}


def write(region, real_ms, title):
    return {'title': title, 'region': region, 'realMs': real_ms, 'stampMs': real_ms + skew[region]}


# Every leader keeps the write with the highest stamp (ties: alphabetical region).
def lww(writes):
    return max(writes, key=lambda w: (w['stampMs'], w['region']))


def report(label, writes):
    win = lww(writes)
    lost = [w for w in writes if w is not win]
    print(label)
    for w in writes:
        print(f"  {w['region']:<9} real {w['realMs']} ms, stamp {w['stampMs']} ms: \\"{w['title']}\\"")
    dropped = ', '.join(f"\\"{w['title']}\\"" for w in lost)
    print(f"  both leaders keep: \\"{win['title']}\\"; silently dropped: {dropped}")


# 1) Concurrent edits: one survives, the other disappears without an error
report('Concurrent edits (100 ms apart):', [
    write('Singapore', 0, 'Charger 65W'),
    write('Frankfurt', 100, 'Charger 65W USB-C'),
])

# 2) Frankfurt edits 250 ms later, after it already saw Singapore's title, yet still loses
report('Frankfurt fixes a typo 250 ms later:', [
    write('Singapore', 0, 'Chargr 65W'),
    write('Frankfurt', 250, 'Charger 65W'),
])`,
  input: `$ python lww.py`,
  output: `Concurrent edits (100 ms apart):
  Singapore real 0 ms, stamp 0 ms: "Charger 65W"
  Frankfurt real 100 ms, stamp -200 ms: "Charger 65W USB-C"
  both leaders keep: "Charger 65W"; silently dropped: "Charger 65W USB-C"
Frankfurt fixes a typo 250 ms later:
  Singapore real 0 ms, stamp 0 ms: "Chargr 65W"
  Frankfurt real 250 ms, stamp -50 ms: "Charger 65W"
  both leaders keep: "Chargr 65W"; silently dropped: "Charger 65W"`,
  note: `দুই leader-এর clock আর সময় কাল্পনিক। বাস্তবে NTP-তে মেলানো server-এর clock-ও কয়েক ms থেকে কয়েকশো ms সরে যেতে পারে; LWW সেই ভুল ঘড়ি দিয়েই বিজয়ী বাছে, আর হারা লেখা কোনো error ছাড়াই হারায়।`,
};

export const ringCode = `// Circular multi-leader topology: each node forwards writes to the next one.
// A write carries the ids of nodes it has passed, so it stops instead of looping forever.
const ring = ['Singapore', 'Frankfurt', 'Virginia', 'Mumbai'];

function send(origin: string, down: string[] = []): void {
  let path = [origin];
  let at = origin;
  for (let hop = 1; hop <= 10; hop++) {
    const next = ring[(ring.indexOf(at) + 1) % ring.length]!;
    if (down.includes(next)) {
      console.log(\`  hop \${hop}: \${next} is down, replication stops here\`);
      break;
    }
    if (path.includes(next)) {
      console.log(\`  hop \${hop}: \${next} sees its own id in [\${path.join(' > ')}], ignores it\`);
      break;
    }
    path = [...path, next];
    console.log(\`  hop \${hop}: \${next} applies the write\`);
    at = next;
  }
  const missed = ring.filter((n) => !path.includes(n) && !down.includes(n));
  console.log(\`  reached: \${path.length - 1} of \${ring.length - 1} other nodes; missed: \${missed.join(', ') || 'none'}\`);
}

console.log('Write from Singapore, all nodes up:');
send('Singapore');
console.log('Write from Singapore, Frankfurt down:');
send('Singapore', ['Frankfurt']);`;

export const ringInput = `$ npx tsx ring.ts`;

export const ringOutput = `Write from Singapore, all nodes up:
  hop 1: Frankfurt applies the write
  hop 2: Virginia applies the write
  hop 3: Mumbai applies the write
  hop 4: Singapore sees its own id in [Singapore > Frankfurt > Virginia > Mumbai], ignores it
  reached: 3 of 3 other nodes; missed: none
Write from Singapore, Frankfurt down:
  hop 1: Frankfurt is down, replication stops here
  reached: 0 of 3 other nodes; missed: Virginia, Mumbai`;

export const ringPython = {
  code: `# Circular multi-leader topology: each node forwards writes to the next one.
# A write carries the ids of nodes it has passed, so it stops instead of looping forever.
ring = ['Singapore', 'Frankfurt', 'Virginia', 'Mumbai']


def send(origin, down=()):
    path = [origin]
    at = origin
    for hop in range(1, 11):
        nxt = ring[(ring.index(at) + 1) % len(ring)]
        if nxt in down:
            print(f'  hop {hop}: {nxt} is down, replication stops here')
            break
        if nxt in path:
            print(f"  hop {hop}: {nxt} sees its own id in [{' > '.join(path)}], ignores it")
            break
        path = path + [nxt]
        print(f'  hop {hop}: {nxt} applies the write')
        at = nxt
    missed = [n for n in ring if n not in path and n not in down]
    print(f"  reached: {len(path) - 1} of {len(ring) - 1} other nodes; missed: {', '.join(missed) or 'none'}")


print('Write from Singapore, all nodes up:')
send('Singapore')
print('Write from Singapore, Frankfurt down:')
send('Singapore', ['Frankfurt'])`,
  input: `$ python ring.py`,
  output: `Write from Singapore, all nodes up:
  hop 1: Frankfurt applies the write
  hop 2: Virginia applies the write
  hop 3: Mumbai applies the write
  hop 4: Singapore sees its own id in [Singapore > Frankfurt > Virginia > Mumbai], ignores it
  reached: 3 of 3 other nodes; missed: none
Write from Singapore, Frankfurt down:
  hop 1: Frankfurt is down, replication stops here
  reached: 0 of 3 other nodes; missed: Virginia, Mumbai`,
  note: `প্রতিটা লেখার সাথে যে node-গুলো সে পার হয়েছে তাদের id থাকে। MySQL-এর circular replication-এ এই কাজ করে server_id: নিজের server_id-ওয়ালা event এলে server সেটা বাদ দেয়।`,
};

export const overtakeCode = `// All-to-all topology: an update can overtake the insert it depends on.
// Leader 1 inserts order 501; leader 3 sees it and marks it paid. Leader 2 gets them in reverse.
type Change = { op: 'insert' | 'update'; id: number; status: string; version: number };
const insert: Change = { op: 'insert', id: 501, status: 'pending', version: 1 };
const update: Change = { op: 'update', id: 501, status: 'paid', version: 2 };
const arrivalAtLeader2 = [update, insert]; // the link from leader 3 was faster

// Naive: apply in arrival order; an update for a missing row does nothing
function naive(changes: Change[]) {
  const rows = new Map<number, string>();
  for (const c of changes) {
    if (c.op === 'insert') rows.set(c.id, c.status);
    else if (rows.has(c.id)) rows.set(c.id, c.status);
    else console.log(\`  naive: update for order \${c.id} skipped, row does not exist yet\`);
  }
  return rows.get(501);
}

// Buffer a change until the version it builds on has been applied
function buffered(changes: Change[]) {
  const rows = new Map<number, { status: string; version: number }>();
  const held: Change[] = [];
  const ready = (c: Change) => (rows.get(c.id)?.version ?? 0) === c.version - 1;
  for (const c of changes) {
    if (!ready(c)) {
      console.log(\`  buffered: holding \${c.op} v\${c.version}, v\${c.version - 1} not here yet\`);
      held.push(c);
      continue;
    }
    rows.set(c.id, { status: c.status, version: c.version });
    for (let h = held.findIndex(ready); h !== -1; h = held.findIndex(ready)) {
      const next = held.splice(h, 1)[0]!;
      rows.set(next.id, { status: next.status, version: next.version });
      console.log(\`  buffered: v\${next.version - 1} arrived, applying held v\${next.version}\`);
    }
  }
  return rows.get(501)?.status;
}

console.log(\`Leader 1 and 3 end with: paid\`);
console.log(\`Leader 2, naive    : \${naive(arrivalAtLeader2)}\`);
console.log(\`Leader 2, buffered : \${buffered(arrivalAtLeader2)}\`);`;

export const overtakeInput = `$ npx tsx overtake.ts`;

export const overtakeOutput = `Leader 1 and 3 end with: paid
  naive: update for order 501 skipped, row does not exist yet
Leader 2, naive    : pending
  buffered: holding update v2, v1 not here yet
  buffered: v1 arrived, applying held v2
Leader 2, buffered : paid`;

export const overtakePython = {
  code: `# All-to-all topology: an update can overtake the insert it depends on.
# Leader 1 inserts order 501; leader 3 sees it and marks it paid. Leader 2 gets them in reverse.
insert = {'op': 'insert', 'id': 501, 'status': 'pending', 'version': 1}
update = {'op': 'update', 'id': 501, 'status': 'paid', 'version': 2}
arrival_at_leader2 = [update, insert]  # the link from leader 3 was faster


# Naive: apply in arrival order; an update for a missing row does nothing
def naive(changes):
    rows = {}
    for c in changes:
        if c['op'] == 'insert' or c['id'] in rows:
            rows[c['id']] = c['status']
        else:
            print(f"  naive: update for order {c['id']} skipped, row does not exist yet")
    return rows.get(501)


# Buffer a change until the version it builds on has been applied
def buffered(changes):
    rows = {}
    held = []

    def ready(c):
        return rows.get(c['id'], {}).get('version', 0) == c['version'] - 1

    for c in changes:
        if not ready(c):
            print(f"  buffered: holding {c['op']} v{c['version']}, v{c['version'] - 1} not here yet")
            held.append(c)
            continue
        rows[c['id']] = {'status': c['status'], 'version': c['version']}
        while any(ready(h) for h in held):
            nxt = next(h for h in held if ready(h))
            held.remove(nxt)
            rows[nxt['id']] = {'status': nxt['status'], 'version': nxt['version']}
            print(f"  buffered: v{nxt['version'] - 1} arrived, applying held v{nxt['version']}")
    return rows.get(501, {}).get('status')


print('Leader 1 and 3 end with: paid')
print(f'Leader 2, naive    : {naive(arrival_at_leader2)}')
print(f'Leader 2, buffered : {buffered(arrival_at_leader2)}')`,
  input: `$ python overtake.py`,
  output: `Leader 1 and 3 end with: paid
  naive: update for order 501 skipped, row does not exist yet
Leader 2, naive    : pending
  buffered: holding update v2, v1 not here yet
  buffered: v1 arrived, applying held v2
Leader 2, buffered : paid`,
  note: `এখানে প্রতিটা row-এর একটা version নম্বর নির্ভরতা বোঝায়। সাধারণ ক্ষেত্রে কোন লেখা কোনটার ওপর নির্ভর করে তা ধরতে version vector লাগে, দুই lesson পরে Concurrent Write-এর lesson-এ।`,
};
