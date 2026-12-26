/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const stmtrowCode = `import { DatabaseSync } from 'node:sqlite';

// A leader and a follower, each its own SQLite database.
const setup = () => {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, voucher INTEGER)');
  return db;
};
const row = (db: DatabaseSync) => JSON.stringify(db.prepare('SELECT * FROM orders WHERE id = 1').get());

// The write: give order 1 a random 6-digit voucher code
const statement = 'INSERT INTO orders (id, voucher) VALUES (1, abs(random()) % 1000000)';

// 1) Statement-based: ship the SQL text, the follower runs it again
{
  const leader = setup();
  const follower = setup();
  leader.exec(statement);
  follower.exec(statement); // random() runs a second time, on another machine
  console.log(\`Statement-based: same row on both = \${row(leader) === row(follower)}\`);
}

// 2) Row-based (logical): ship the resulting row values
{
  const leader = setup();
  const follower = setup();
  leader.exec(statement);
  const changed = leader.prepare('SELECT id, voucher FROM orders WHERE id = 1').get() as { id: number; voucher: number };
  follower.prepare('INSERT INTO orders (id, voucher) VALUES (?, ?)').run(changed.id, changed.voucher);
  console.log(\`Row-based:       same row on both = \${row(leader) === row(follower)}\`);
}`;

export const stmtrowInput = `$ npx tsx stmtrow.ts`;

export const stmtrowOutput = `Statement-based: same row on both = false
Row-based:       same row on both = true`;

export const stmtrowPython = {
  code: `import json
import sqlite3


# A leader and a follower, each its own SQLite database.
def setup():
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, voucher INTEGER)')
    return db


def row(db):
    return json.dumps(db.execute('SELECT * FROM orders WHERE id = 1').fetchone())


# The write: give order 1 a random 6-digit voucher code
statement = 'INSERT INTO orders (id, voucher) VALUES (1, abs(random()) % 1000000)'

# 1) Statement-based: ship the SQL text, the follower runs it again
leader, follower = setup(), setup()
leader.execute(statement)
follower.execute(statement)  # random() runs a second time, on another machine
print(f'Statement-based: same row on both = {str(row(leader) == row(follower)).lower()}')

# 2) Row-based (logical): ship the resulting row values
leader, follower = setup(), setup()
leader.execute(statement)
changed = leader.execute('SELECT id, voucher FROM orders WHERE id = 1').fetchone()
follower.execute('INSERT INTO orders (id, voucher) VALUES (?, ?)', changed)
print(f'Row-based:       same row on both = {str(row(leader) == row(follower)).lower()}')`,
  input: `$ python stmtrow.py`,
  output: `Statement-based: same row on both = false
Row-based:       same row on both = true`,
  note: `দুটো in-memory SQLite database leader আর follower সেজেছে; আসল replication-এ log network দিয়ে যায়। Statement-based-এর ফল প্রায় সবসময় false, কারণ দুটো random() একই সংখ্যা দেওয়ার সম্ভাবনা দশ লাখে এক।`,
};

export const newfollowerCode = `// Building a new follower while the leader keeps taking writes.
// Two wallets; every change moves 10 from A to B, so the total must stay 200.
type State = { a: number; b: number };
const log: { lsn: number; apply: (s: State) => void }[] = [];
const leader: State = { a: 100, b: 100 };
let lsn = 0;
function transfer() {
  lsn += 1;
  const change = (s: State) => { s.a -= 10; s.b += 10; };
  change(leader);
  log.push({ lsn, apply: change });
}

// 1) Naive copy: copy wallet A, a transfer happens, then copy wallet B
const naive: State = { a: 0, b: 0 };
naive.a = leader.a;
transfer();
naive.b = leader.b;
console.log(\`Naive file copy : a=\${naive.a}, b=\${naive.b}, total=\${naive.a + naive.b}\`);

// 2) Consistent snapshot tagged with its log position, then replay the log after it
const snapshot = { state: { ...leader }, lsn }; // taken at one instant
transfer();
transfer();
const follower: State = { ...snapshot.state };
const backlog = log.filter((e) => e.lsn > snapshot.lsn);
backlog.forEach((e) => e.apply(follower));
console.log(\`Snapshot at LSN \${snapshot.lsn} + replay \${backlog.length} changes: a=\${follower.a}, b=\${follower.b}, total=\${follower.a + follower.b}\`);
console.log(\`Leader          : a=\${leader.a}, b=\${leader.b}, caught up = \${follower.a === leader.a && follower.b === leader.b}\`);`;

export const newfollowerInput = `$ npx tsx newfollower.ts`;

export const newfollowerOutput = `Naive file copy : a=100, b=110, total=210
Snapshot at LSN 1 + replay 2 changes: a=70, b=130, total=200
Leader          : a=70, b=130, caught up = true`;

export const newfollowerPython = {
  code: `# Building a new follower while the leader keeps taking writes.
# Two wallets; every change moves 10 from A to B, so the total must stay 200.
log = []
leader = {'a': 100, 'b': 100}
state = {'lsn': 0}


def change(s):
    s['a'] -= 10
    s['b'] += 10


def transfer():
    state['lsn'] += 1
    change(leader)
    log.append({'lsn': state['lsn'], 'apply': change})


# 1) Naive copy: copy wallet A, a transfer happens, then copy wallet B
naive = {'a': 0, 'b': 0}
naive['a'] = leader['a']
transfer()
naive['b'] = leader['b']
print(f"Naive file copy : a={naive['a']}, b={naive['b']}, total={naive['a'] + naive['b']}")

# 2) Consistent snapshot tagged with its log position, then replay the log after it
snapshot = {'state': dict(leader), 'lsn': state['lsn']}  # taken at one instant
transfer()
transfer()
follower = dict(snapshot['state'])
backlog = [e for e in log if e['lsn'] > snapshot['lsn']]
for e in backlog:
    e['apply'](follower)
print(f"Snapshot at LSN {snapshot['lsn']} + replay {len(backlog)} changes: a={follower['a']}, b={follower['b']}, total={follower['a'] + follower['b']}")
caught = follower == leader
print(f"Leader          : a={leader['a']}, b={leader['b']}, caught up = {str(caught).lower()}")`,
  input: `$ python newfollower.py`,
  output: `Naive file copy : a=100, b=110, total=210
Snapshot at LSN 1 + replay 2 changes: a=70, b=130, total=200
Leader          : a=70, b=130, caught up = true`,
  note: `আসল database-এ snapshot নেয় pg_basebackup (PostgreSQL) বা mysqldump/clone plugin (MySQL), আর log-এর অবস্থান হলো LSN বা binlog coordinates/GTID। এখানে পুরোটা memory-তে, ধারণাটা দেখানোর জন্য।`,
};

export const failoveridsCode = `// Async replication: the leader confirmed orders 1-5, the follower has only 1-3.
// A separate payments service already stored payments keyed by order id.
const leaderOrders = [1, 2, 3, 4, 5].map((id) => ({ id, customer: \`c\${id}\` }));
const followerOrders = leaderOrders.slice(0, 3);
const payments = new Map<number, string>([[4, 'c4 paid 1,250'], [5, 'c5 paid 640']]);

// The leader dies; the follower is promoted and its id counter continues from what it has
const newLeader = [...followerOrders];
let nextId = Math.max(...newLeader.map((o) => o.id)) + 1;
const lost = leaderOrders.filter((o) => !newLeader.some((n) => n.id === o.id)).map((o) => o.id);
console.log(\`Promoted follower is missing confirmed orders: \${lost.join(', ')}\`);

// New customers place orders on the new leader
for (const customer of ['c9', 'c10']) newLeader.push({ id: nextId++, customer });
for (const o of newLeader.slice(3)) {
  console.log(\`Order \${o.id} now belongs to \${o.customer}, payments service says: "\${payments.get(o.id)}"\`);
}`;

export const failoveridsInput = `$ npx tsx failoverids.ts`;

export const failoveridsOutput = `Promoted follower is missing confirmed orders: 4, 5
Order 4 now belongs to c9, payments service says: "c4 paid 1,250"
Order 5 now belongs to c10, payments service says: "c5 paid 640"`;

export const failoveridsPython = {
  code: `# Async replication: the leader confirmed orders 1-5, the follower has only 1-3.
# A separate payments service already stored payments keyed by order id.
leader_orders = [{'id': i, 'customer': f'c{i}'} for i in range(1, 6)]
follower_orders = leader_orders[:3]
payments = {4: 'c4 paid 1,250', 5: 'c5 paid 640'}

# The leader dies; the follower is promoted and its id counter continues from what it has
new_leader = list(follower_orders)
next_id = max(o['id'] for o in new_leader) + 1
have = {o['id'] for o in new_leader}
lost = [str(o['id']) for o in leader_orders if o['id'] not in have]
print('Promoted follower is missing confirmed orders: ' + ', '.join(lost))

# New customers place orders on the new leader
for customer in ['c9', 'c10']:
    new_leader.append({'id': next_id, 'customer': customer})
    next_id += 1
for o in new_leader[3:]:
    print(f"Order {o['id']} now belongs to {o['customer']}, payments service says: \\"{payments.get(o['id'])}\\"")`,
  input: `$ python failoverids.py`,
  output: `Promoted follower is missing confirmed orders: 4, 5
Order 4 now belongs to c9, payments service says: "c4 paid 1,250"
Order 5 now belongs to c10, payments service says: "c5 paid 640"`,
  note: `এখানে database নেই, শুধু ঘটনার ক্রম। বাস্তবে ঠিক এমন ঘটে যখন async replication-এ পিছিয়ে থাকা follower leader হয় আর id আসে auto-increment counter থেকে। প্রতিকার: UUID বা অন্য id পদ্ধতি, আর failover-এ সবচেয়ে এগিয়ে থাকা follower বাছাই।`,
};
