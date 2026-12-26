/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const mvccCode = `// A tiny PostgreSQL-style MVCC table: every version has xmin (creator) and xmax (deleter).
type Version = { key: string; value: number; xmin: number; xmax: number | null };
type Snapshot = { next: number; active: number[] };

const versions: Version[] = [
  { key: 'w1', value: 500, xmin: 10, xmax: null },
  { key: 'w2', value: 500, xmin: 10, xmax: null },
];
const status = new Map<number, 'active' | 'committed' | 'aborted'>([[10, 'committed']]);
let nextTxid = 11;

const begin = () => { const id = nextTxid++; status.set(id, 'active'); return id; };
const snapshot = (): Snapshot => ({ next: nextTxid, active: [...status].filter(([, s]) => s === 'active').map(([id]) => id) });
const committedBefore = (s: Snapshot, id: number) => id < s.next && !s.active.includes(id) && status.get(id) === 'committed';
const visible = (s: Snapshot, self: number, v: Version) =>
  (v.xmin === self || committedBefore(s, v.xmin)) && !(v.xmax !== null && (v.xmax === self || committedBefore(s, v.xmax)));
const read = (s: Snapshot, self: number, key: string) => versions.find((v) => v.key === key && visible(s, self, v))!.value;
function update(s: Snapshot, self: number, key: string, value: number) {
  const old = versions.find((v) => v.key === key && visible(s, self, v))!;
  old.xmax = self; // the old version is not overwritten, only marked
  versions.push({ key, value, xmin: self, xmax: null });
}

function run(mode: 'read committed' | 'snapshot') {
  const report = begin();
  const reportSnap = snapshot();
  const snapForRead = () => (mode === 'snapshot' ? reportSnap : snapshot()); // per transaction vs per statement
  const w1 = read(snapForRead(), report, 'w1');

  const transfer = begin(); // moves 100 from w2 to w1
  const ts = snapshot();
  update(ts, transfer, 'w1', versions.find((v) => v.key === 'w1' && visible(ts, transfer, v))!.value + 100);
  update(ts, transfer, 'w2', versions.find((v) => v.key === 'w2' && visible(ts, transfer, v))!.value - 100);
  status.set(transfer, 'committed');

  const w2 = read(snapForRead(), report, 'w2');
  status.set(report, 'committed');
  console.log(\`\${mode.padEnd(14)} report txid \${report}: w1 = \${w1}, w2 = \${w2}, total = \${w1 + w2}\`);
}

run('read committed');
run('snapshot');
console.log('Versions in the table now:');
for (const v of versions) console.log(\`  \${v.key} = \${String(v.value).padEnd(4)} xmin \${v.xmin}  xmax \${v.xmax ?? '-'}\`);`;

export const mvccInput = `$ npx tsx mvcc.ts`;

export const mvccOutput = `read committed report txid 11: w1 = 500, w2 = 400, total = 900
snapshot       report txid 13: w1 = 600, w2 = 400, total = 1000
Versions in the table now:
  w1 = 500  xmin 10  xmax 12
  w2 = 500  xmin 10  xmax 12
  w1 = 600  xmin 12  xmax 14
  w2 = 400  xmin 12  xmax 14
  w1 = 700  xmin 14  xmax -
  w2 = 300  xmin 14  xmax -`;

export const mvccPython = {
  code: `# A tiny PostgreSQL-style MVCC table: every version has xmin (creator) and xmax (deleter).
versions = [
    {'key': 'w1', 'value': 500, 'xmin': 10, 'xmax': None},
    {'key': 'w2', 'value': 500, 'xmin': 10, 'xmax': None},
]
status = {10: 'committed'}
next_txid = 11


def begin():
    global next_txid
    tx = next_txid
    next_txid += 1
    status[tx] = 'active'
    return tx


def snapshot():
    return {'next': next_txid, 'active': [t for t, s in status.items() if s == 'active']}


def committed_before(s, tx):
    return tx < s['next'] and tx not in s['active'] and status.get(tx) == 'committed'


def visible(s, me, v):
    created = v['xmin'] == me or committed_before(s, v['xmin'])
    deleted = v['xmax'] is not None and (v['xmax'] == me or committed_before(s, v['xmax']))
    return created and not deleted


def find(s, me, key):
    return next(v for v in versions if v['key'] == key and visible(s, me, v))


def update(s, me, key, value):
    old = find(s, me, key)
    old['xmax'] = me  # the old version is not overwritten, only marked
    versions.append({'key': key, 'value': value, 'xmin': me, 'xmax': None})


def run(mode):
    report = begin()
    report_snap = snapshot()
    snap_for_read = lambda: report_snap if mode == 'snapshot' else snapshot()  # per transaction vs per statement
    w1 = find(snap_for_read(), report, 'w1')['value']

    transfer = begin()  # moves 100 from w2 to w1
    ts = snapshot()
    update(ts, transfer, 'w1', find(ts, transfer, 'w1')['value'] + 100)
    update(ts, transfer, 'w2', find(ts, transfer, 'w2')['value'] - 100)
    status[transfer] = 'committed'

    w2 = find(snap_for_read(), report, 'w2')['value']
    status[report] = 'committed'
    print(f'{mode:<14} report txid {report}: w1 = {w1}, w2 = {w2}, total = {w1 + w2}')


run('read committed')
run('snapshot')
print('Versions in the table now:')
for v in versions:
    xmax = v['xmax'] if v['xmax'] is not None else '-'
    print(f"  {v['key']} = {str(v['value']):<4} xmin {v['xmin']}  xmax {xmax}")`,
  input: `$ python mvcc.py`,
  output: `read committed report txid 11: w1 = 500, w2 = 400, total = 900
snapshot       report txid 13: w1 = 600, w2 = 400, total = 1000
Versions in the table now:
  w1 = 500  xmin 10  xmax 12
  w2 = 500  xmin 10  xmax 12
  w1 = 600  xmin 12  xmax 14
  w2 = 400  xmin 12  xmax 14
  w1 = 700  xmin 14  xmax -
  w2 = 300  xmin 14  xmax -`,
  note: `দুটো run একই table-এ পরপর চলেছে, তাই দ্বিতীয় run-এ wallet শুরু হয় 600 আর 400 থেকে, আর শেষে মোট 6টা version। আসল PostgreSQL-এ xmin আর xmax প্রতিটা row-এর লুকানো system column, \`SELECT xmin, xmax, * FROM wallets\` দিয়ে দেখা যায়।`,
};

export const snapreadCode = `import { DatabaseSync } from 'node:sqlite';
import { rmSync } from 'node:fs';

const file = 'wallet-node.db';
const clean = () => { for (const f of [file, \`\${file}-wal\`, \`\${file}-shm\`]) rmSync(f, { force: true }); };
clean();
const app = new DatabaseSync(file); // does the transfer
const report = new DatabaseSync(file); // reads balances
app.exec('PRAGMA journal_mode = WAL; CREATE TABLE wallets (id INTEGER PRIMARY KEY, balance INTEGER); INSERT INTO wallets VALUES (1, 500), (2, 500);');

const balance = (db: DatabaseSync, id: number) => (db.prepare('SELECT balance FROM wallets WHERE id = ?').get(id) as { balance: number }).balance;
const transfer = (from: number, to: number, amount: number) => {
  app.exec('BEGIN');
  app.prepare('UPDATE wallets SET balance = balance - ? WHERE id = ?').run(amount, from);
  app.prepare('UPDATE wallets SET balance = balance + ? WHERE id = ?').run(amount, to);
  app.exec('COMMIT');
};

// 1) Each SELECT on its own (like read committed): a new view every statement
let w1 = balance(report, 1);
transfer(2, 1, 100);
let w2 = balance(report, 2);
console.log(\`Separate statements:  w1 = \${w1}, w2 = \${w2}, total = \${w1 + w2}\`);

// 2) Both SELECTs inside one read transaction: one snapshot for the whole transaction
report.exec('BEGIN');
w1 = balance(report, 1);
transfer(2, 1, 100);
w2 = balance(report, 2);
console.log(\`One read transaction: w1 = \${w1}, w2 = \${w2}, total = \${w1 + w2}\`);
report.exec('COMMIT');
console.log(\`After COMMIT, fresh:  w1 = \${balance(report, 1)}, w2 = \${balance(report, 2)}, total = \${balance(report, 1) + balance(report, 2)}\`);
app.close(); report.close(); clean();`;

export const snapreadInput = `$ npx tsx snapread.ts`;

export const snapreadOutput = `Separate statements:  w1 = 500, w2 = 400, total = 900
One read transaction: w1 = 600, w2 = 400, total = 1000
After COMMIT, fresh:  w1 = 700, w2 = 300, total = 1000`;

export const snapreadPython = {
  code: `import os
import sqlite3

file = 'wallet-py.db'


def clean():
    for f in [file, f'{file}-wal', f'{file}-shm']:
        if os.path.exists(f):
            os.remove(f)


clean()
app = sqlite3.connect(file, isolation_level=None)  # does the transfer
report = sqlite3.connect(file, isolation_level=None)  # reads balances
app.executescript('PRAGMA journal_mode = WAL; CREATE TABLE wallets (id INTEGER PRIMARY KEY, balance INTEGER); INSERT INTO wallets VALUES (1, 500), (2, 500);')


def balance(db, wid):
    return db.execute('SELECT balance FROM wallets WHERE id = ?', (wid,)).fetchone()[0]


def transfer(src, dst, amount):
    app.execute('BEGIN')
    app.execute('UPDATE wallets SET balance = balance - ? WHERE id = ?', (amount, src))
    app.execute('UPDATE wallets SET balance = balance + ? WHERE id = ?', (amount, dst))
    app.execute('COMMIT')


# 1) Each SELECT on its own (like read committed): a new view every statement
w1 = balance(report, 1)
transfer(2, 1, 100)
w2 = balance(report, 2)
print(f'Separate statements:  w1 = {w1}, w2 = {w2}, total = {w1 + w2}')

# 2) Both SELECTs inside one read transaction: one snapshot for the whole transaction
report.execute('BEGIN')
w1 = balance(report, 1)
transfer(2, 1, 100)
w2 = balance(report, 2)
print(f'One read transaction: w1 = {w1}, w2 = {w2}, total = {w1 + w2}')
report.execute('COMMIT')
print(f'After COMMIT, fresh:  w1 = {balance(report, 1)}, w2 = {balance(report, 2)}, total = {balance(report, 1) + balance(report, 2)}')
app.close()
report.close()
clean()`,
  input: `$ python snapread.py`,
  output: `Separate statements:  w1 = 500, w2 = 400, total = 900
One read transaction: w1 = 600, w2 = 400, total = 1000
After COMMIT, fresh:  w1 = 700, w2 = 300, total = 1000`,
  note: `SQLite WAL mode-এ একটা read transaction প্রথম SELECT-এর মুহূর্তের snapshot পুরো transaction জুড়ে রাখে। PostgreSQL-এ একই ফল পেতে \`BEGIN ISOLATION LEVEL REPEATABLE READ\` লাগে; default read committed-এ প্রথম ফলটা (900) আসে।`,
};

export const undoCode = `// One hot counter row (product views) is updated 10,000 times while a report transaction stays open.
// Two ways to keep old versions: PostgreSQL appends versions to the table; InnoDB overwrites
// the row in place and keeps the old values in an undo log.
const UPDATES = 10_000;
const REPORT_TXID = 2; // started before the updates

// PostgreSQL style: every update leaves the old version in the table until VACUUM.
{
  let table: { value: number; xmin: number; xmax: number | null }[] = [{ value: 0, xmin: 1, xmax: null }];
  for (let i = 1; i <= UPDATES; i++) {
    const txid = REPORT_TXID + i;
    table[table.length - 1]!.xmax = txid;
    table.push({ value: i, xmin: txid, xmax: null });
  }
  // The horizon: the oldest transaction still open. A version deleted before it can never be seen again.
  const vacuum = (oldestOpen: number) => {
    const before = table.length;
    table = table.filter((v) => v.xmax === null || v.xmax >= oldestOpen);
    return before - table.length;
  };
  const seen = table.find((v) => v.xmin <= REPORT_TXID && (v.xmax === null || v.xmax > REPORT_TXID))!.value;
  console.log('PostgreSQL style (versions in the table)');
  console.log(\`  versions in table: \${table.length}, the report still sees value \${seen}\`);
  console.log(\`  VACUUM with report open: removed \${vacuum(REPORT_TXID)}\`);
  console.log(\`  VACUUM after report ends: removed \${vacuum(Infinity)}, versions left: \${table.length}\`);
}

// InnoDB style: the row holds only the newest value; each update copies the old value to the undo log.
{
  let row = { value: 0, txid: 1 };
  const undo: { value: number; txid: number }[] = [];
  for (let i = 1; i <= UPDATES; i++) {
    undo.push(row);
    row = { value: i, txid: REPORT_TXID + i };
  }
  // The report needs the version as of its start: walk back from the newest value through the undo log.
  let v = row;
  let steps = 0;
  for (let k = undo.length - 1; v.txid > REPORT_TXID; k--) { v = undo[k]!; steps++; }
  console.log('InnoDB style (row in place + undo log)');
  console.log(\`  rows in table: 1, undo records kept: \${undo.length}\`);
  console.log(\`  the report reads value \${v.value} after walking back \${steps} undo records\`);
  console.log(\`  after the report ends, purge can drop all \${undo.length} undo records\`);
}`;

export const undoInput = `$ npx tsx undo.ts`;

export const undoOutput = `PostgreSQL style (versions in the table)
  versions in table: 10001, the report still sees value 0
  VACUUM with report open: removed 0
  VACUUM after report ends: removed 10000, versions left: 1
InnoDB style (row in place + undo log)
  rows in table: 1, undo records kept: 10000
  the report reads value 0 after walking back 10000 undo records
  after the report ends, purge can drop all 10000 undo records`;

export const undoPython = {
  code: `# One hot counter row (product views) is updated 10,000 times while a report transaction stays open.
# Two ways to keep old versions: PostgreSQL appends versions to the table; InnoDB overwrites
# the row in place and keeps the old values in an undo log.
import math

UPDATES = 10_000
REPORT_TXID = 2  # started before the updates

# PostgreSQL style: every update leaves the old version in the table until VACUUM.
table = [{'value': 0, 'xmin': 1, 'xmax': None}]
for i in range(1, UPDATES + 1):
    txid = REPORT_TXID + i
    table[-1]['xmax'] = txid
    table.append({'value': i, 'xmin': txid, 'xmax': None})


# The horizon: the oldest transaction still open. A version deleted before it can never be seen again.
def vacuum(oldest_open):
    global table
    before = len(table)
    table = [v for v in table if v['xmax'] is None or v['xmax'] >= oldest_open]
    return before - len(table)


seen = next(v for v in table if v['xmin'] <= REPORT_TXID and (v['xmax'] is None or v['xmax'] > REPORT_TXID))['value']
print('PostgreSQL style (versions in the table)')
print(f'  versions in table: {len(table)}, the report still sees value {seen}')
print(f'  VACUUM with report open: removed {vacuum(REPORT_TXID)}')
removed = vacuum(math.inf)
print(f'  VACUUM after report ends: removed {removed}, versions left: {len(table)}')

# InnoDB style: the row holds only the newest value; each update copies the old value to the undo log.
row = {'value': 0, 'txid': 1}
undo = []
for i in range(1, UPDATES + 1):
    undo.append(row)
    row = {'value': i, 'txid': REPORT_TXID + i}
# The report needs the version as of its start: walk back from the newest value through the undo log.
v = row
steps = 0
k = len(undo) - 1
while v['txid'] > REPORT_TXID:
    v = undo[k]
    k -= 1
    steps += 1
print('InnoDB style (row in place + undo log)')
print(f'  rows in table: 1, undo records kept: {len(undo)}')
print(f"  the report reads value {v['value']} after walking back {steps} undo records")
print(f'  after the report ends, purge can drop all {len(undo)} undo records')`,
  input: `$ python undo.py`,
  output: `PostgreSQL style (versions in the table)
  versions in table: 10001, the report still sees value 0
  VACUUM with report open: removed 0
  VACUUM after report ends: removed 10000, versions left: 1
InnoDB style (row in place + undo log)
  rows in table: 1, undo records kept: 10000
  the report reads value 0 after walking back 10000 undo records
  after the report ends, purge can drop all 10000 undo records`,
  note: `দুটো পদ্ধতিই অনেক সরল করা। PostgreSQL-এর VACUUM সবচেয়ে পুরোনো খোলা transaction-এর হিসাবে (xmin horizon) ঠিক করে কী মুছবে; InnoDB-র purge thread একই কারণে পুরোনো undo রাখে। আসল খরচ (page, I/O) এখানে মাপা হয়নি।`,
};
