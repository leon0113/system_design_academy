/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const rywCode = `// Read-your-writes with a log position (LSN). Times are on a virtual clock in ms.
// Leader log: each write gets the next LSN. A replica applies LSN n at (write time + lag).
type Write = { lsn: number; at: number; text: string };
const leaderLog: Write[] = [];
const REPLICA_LAG = 800;

function write(at: number, text: string): number {
  const lsn = leaderLog.length + 1;
  leaderLog.push({ lsn, at, text });
  return lsn; // returned to the client together with "saved"
}
const replicaLsn = (now: number) => leaderLog.filter((w) => w.at + REPLICA_LAG <= now).length;
const reviews = (upTo: number) => leaderLog.slice(0, upTo).map((w) => w.text);

write(0, 'old review by someone else');
const myLsn = write(1000, 'my 5-star review');

// 1) Naive: always read from the replica
const now = 1200;
console.log(\`Naive replica read at \${now} ms: [\${reviews(replicaLsn(now)).join(' | ')}]\`);

// 2) Client sends its last LSN; serve from the replica only if it has reached it
function readWithLsn(t: number, needLsn: number, maxWaitMs: number) {
  const have = replicaLsn(t);
  if (have >= needLsn) return \`replica (lsn \${have})\`;
  const readyAt = leaderLog[needLsn - 1].at + REPLICA_LAG;
  if (readyAt - t <= maxWaitMs) return \`replica after waiting \${readyAt - t} ms\`;
  return \`leader (replica at lsn \${have}, needs \${needLsn})\`;
}
console.log(\`LSN check at 1200 ms, wait limit 100 ms: \${readWithLsn(1200, myLsn, 100)}\`);
console.log(\`LSN check at 1700 ms, wait limit 100 ms: \${readWithLsn(1700, myLsn, 100)}\`);
console.log(\`LSN check at 1900 ms, wait limit 100 ms: \${readWithLsn(1900, myLsn, 100)}\`);`;

export const rywInput = `$ npx tsx ryw.ts`;

export const rywOutput = `Naive replica read at 1200 ms: [old review by someone else]
LSN check at 1200 ms, wait limit 100 ms: leader (replica at lsn 1, needs 2)
LSN check at 1700 ms, wait limit 100 ms: replica after waiting 100 ms
LSN check at 1900 ms, wait limit 100 ms: replica (lsn 2)`;

export const rywPython = {
  code: `# Read-your-writes with a log position (LSN). Times are on a virtual clock in ms.
# Leader log: each write gets the next LSN. A replica applies LSN n at (write time + lag).
leader_log = []
REPLICA_LAG = 800


def write(at, text):
    lsn = len(leader_log) + 1
    leader_log.append({'lsn': lsn, 'at': at, 'text': text})
    return lsn  # returned to the client together with "saved"


def replica_lsn(now):
    return len([w for w in leader_log if w['at'] + REPLICA_LAG <= now])


def reviews(up_to):
    return [w['text'] for w in leader_log[:up_to]]


write(0, 'old review by someone else')
my_lsn = write(1000, 'my 5-star review')

# 1) Naive: always read from the replica
now = 1200
print(f"Naive replica read at {now} ms: [{' | '.join(reviews(replica_lsn(now)))}]")


# 2) Client sends its last LSN; serve from the replica only if it has reached it
def read_with_lsn(t, need_lsn, max_wait_ms):
    have = replica_lsn(t)
    if have >= need_lsn:
        return f'replica (lsn {have})'
    ready_at = leader_log[need_lsn - 1]['at'] + REPLICA_LAG
    if ready_at - t <= max_wait_ms:
        return f'replica after waiting {ready_at - t} ms'
    return f'leader (replica at lsn {have}, needs {need_lsn})'


print(f'LSN check at 1200 ms, wait limit 100 ms: {read_with_lsn(1200, my_lsn, 100)}')
print(f'LSN check at 1700 ms, wait limit 100 ms: {read_with_lsn(1700, my_lsn, 100)}')
print(f'LSN check at 1900 ms, wait limit 100 ms: {read_with_lsn(1900, my_lsn, 100)}')`,
  input: `$ python ryw.py`,
  output: `Naive replica read at 1200 ms: [old review by someone else]
LSN check at 1200 ms, wait limit 100 ms: leader (replica at lsn 1, needs 2)
LSN check at 1700 ms, wait limit 100 ms: replica after waiting 100 ms
LSN check at 1900 ms, wait limit 100 ms: replica (lsn 2)`,
  note: `সময় আর replica কাল্পনিক। PostgreSQL-এ leader-এ commit-এর পর pg_current_wal_lsn() দিয়ে অবস্থান নেওয়া যায়, আর replica-তে pg_last_wal_replay_lsn() দিয়ে দেখা যায় সে কতদূর বসিয়েছে; দুটো তুলনা করেই এই সিদ্ধান্ত।`,
};

export const stickyCode = `// Monotonic reads: pin each user to one replica with a hash of the user id.
// FNV-1a 32-bit, so Node and Python pick the same replica.
function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (const ch of Buffer.from(s, 'utf8')) {
    h ^= ch;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}
const replicas = ['replica-1', 'replica-2', 'replica-3'];
const pick = (userId: string) => replicas[fnv1a(userId) % replicas.length];

for (const u of ['user-17', 'user-42', 'user-108']) {
  const picks = [1, 2, 3].map(() => pick(u));
  console.log(\`\${u}: \${picks.join(', ')}\`);
}

// What a user sees on reloads when replica-2 lags far behind (it has 3 comments, others have 5)
const comments: Record<string, number> = { 'replica-1': 5, 'replica-2': 3, 'replica-3': 5 };
const rotating = ['replica-1', 'replica-2', 'replica-3', 'replica-2'].map((r) => comments[r]);
console.log(\`Round robin reloads see comment counts: \${rotating.join(' -> ')}\`);
const pinned = [1, 2, 3, 4].map(() => comments[pick('user-42')]);
console.log(\`Pinned (user-42 -> \${pick('user-42')}) sees:   \${pinned.join(' -> ')}\`);`;

export const stickyInput = `$ npx tsx sticky.ts`;

export const stickyOutput = `user-17: replica-3, replica-3, replica-3
user-42: replica-1, replica-1, replica-1
user-108: replica-1, replica-1, replica-1
Round robin reloads see comment counts: 5 -> 3 -> 5 -> 3
Pinned (user-42 -> replica-1) sees:   5 -> 5 -> 5 -> 5`;

export const stickyPython = {
  code: `# Monotonic reads: pin each user to one replica with a hash of the user id.
# FNV-1a 32-bit, so Node and Python pick the same replica.


def fnv1a(s):
    h = 0x811C9DC5
    for ch in s.encode('utf-8'):
        h ^= ch
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


replicas = ['replica-1', 'replica-2', 'replica-3']


def pick(user_id):
    return replicas[fnv1a(user_id) % len(replicas)]


for u in ['user-17', 'user-42', 'user-108']:
    picks = [pick(u) for _ in range(3)]
    print(f"{u}: {', '.join(picks)}")

# What a user sees on reloads when replica-2 lags far behind (it has 3 comments, others have 5)
comments = {'replica-1': 5, 'replica-2': 3, 'replica-3': 5}
rotating = [comments[r] for r in ['replica-1', 'replica-2', 'replica-3', 'replica-2']]
print('Round robin reloads see comment counts: ' + ' -> '.join(str(c) for c in rotating))
pinned = [comments[pick('user-42')] for _ in range(4)]
print(f"Pinned (user-42 -> {pick('user-42')}) sees:   " + ' -> '.join(str(c) for c in pinned))`,
  input: `$ python sticky.py`,
  output: `user-17: replica-3, replica-3, replica-3
user-42: replica-1, replica-1, replica-1
user-108: replica-1, replica-1, replica-1
Round robin reloads see comment counts: 5 -> 3 -> 5 -> 3
Pinned (user-42 -> replica-1) sees:   5 -> 5 -> 5 -> 5`,
  note: `FNV-1a একটা ছোট, দ্রুত hash, শুধু replica বাছাইয়ের জন্য; নিরাপত্তার কাজে ব্যবহার করা যায় না। Replica-র সংখ্যা বদলালে বেশিরভাগ user অন্য replica পায়; এটা কমানোর কৌশল consistent hashing, M10-এ।`,
};

export const prefixCode = `// Consistent prefix: a product question and the seller's answer.
// Partition replicas lag differently; a reader merges what each replica has applied.
type Msg = { id: string; text: string; writtenAt: number; partition: 'P1' | 'P2' };
const lag = { P1: 1500, P2: 100 };

function view(msgs: Msg[], at: number) {
  return msgs
    .filter((m) => at >= m.writtenAt + lag[m.partition])
    .sort((a, b) => a.writtenAt + lag[a.partition] - (b.writtenAt + lag[b.partition]))
    .map((m) => m.text);
}

// 1) Partitioned by message id: question lands on P1, answer on P2
const split: Msg[] = [
  { id: 'q1', text: 'Q: Is this charger 65W?', writtenAt: 0, partition: 'P1' },
  { id: 'a1', text: 'A: Yes, 65W with USB-C PD.', writtenAt: 400, partition: 'P2' },
];
console.log(\`Split partitions at 600 ms : \${JSON.stringify(view(split, 600))}\`);
console.log(\`Split partitions at 1600 ms: \${JSON.stringify(view(split, 1600))}\`);

// 2) Partitioned by thread (question id): both go to P1 and arrive in write order
const sameThread: Msg[] = split.map((m) => ({ ...m, partition: 'P1' }));
console.log(\`Same partition at 600 ms   : \${JSON.stringify(view(sameThread, 600))}\`);
console.log(\`Same partition at 1950 ms  : \${JSON.stringify(view(sameThread, 1950))}\`);`;

export const prefixInput = `$ npx tsx prefix.ts`;

export const prefixOutput = `Split partitions at 600 ms : ["A: Yes, 65W with USB-C PD."]
Split partitions at 1600 ms: ["A: Yes, 65W with USB-C PD.","Q: Is this charger 65W?"]
Same partition at 600 ms   : []
Same partition at 1950 ms  : ["Q: Is this charger 65W?","A: Yes, 65W with USB-C PD."]`;

export const prefixPython = {
  code: `# Consistent prefix: a product question and the seller's answer.
# Partition replicas lag differently; a reader merges what each replica has applied.
import json

lag = {'P1': 1500, 'P2': 100}


def view(msgs, at):
    seen = [m for m in msgs if at >= m['writtenAt'] + lag[m['partition']]]
    seen.sort(key=lambda m: m['writtenAt'] + lag[m['partition']])
    return [m['text'] for m in seen]


def dumps(x):
    return json.dumps(x, separators=(',', ':'))


# 1) Partitioned by message id: question lands on P1, answer on P2
split = [
    {'id': 'q1', 'text': 'Q: Is this charger 65W?', 'writtenAt': 0, 'partition': 'P1'},
    {'id': 'a1', 'text': 'A: Yes, 65W with USB-C PD.', 'writtenAt': 400, 'partition': 'P2'},
]
print(f'Split partitions at 600 ms : {dumps(view(split, 600))}')
print(f'Split partitions at 1600 ms: {dumps(view(split, 1600))}')

# 2) Partitioned by thread (question id): both go to P1 and arrive in write order
same_thread = [dict(m, partition='P1') for m in split]
print(f'Same partition at 600 ms   : {dumps(view(same_thread, 600))}')
print(f'Same partition at 1950 ms  : {dumps(view(same_thread, 1950))}')`,
  input: `$ python prefix.py`,
  output: `Split partitions at 600 ms : ["A: Yes, 65W with USB-C PD."]
Split partitions at 1600 ms: ["A: Yes, 65W with USB-C PD.","Q: Is this charger 65W?"]
Same partition at 600 ms   : []
Same partition at 1950 ms  : ["Q: Is this charger 65W?","A: Yes, 65W with USB-C PD."]`,
  note: `দুটো partition-এর replica আলাদা গতিতে চলে, এটুকুই মডেল করা। একই partition-এ রাখলে প্রশ্ন আর উত্তর একসাথে দেরিতে আসে, কিন্তু কখনো উল্টো ক্রমে না।`,
};
