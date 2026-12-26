/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const reuseCode = `// Virtual clock: opening a connection costs 8 ms (TCP + TLS + auth + a new server process),
// one query costs 2 ms. 100 requests, one after another.
const CONNECT_MS = 8;
const QUERY_MS = 2;
let clock = 0;
let opened = 0;

type Conn = { id: number };
const connect = (): Conn => { clock += CONNECT_MS; opened++; return { id: opened }; };
const query = (_c: Conn) => { clock += QUERY_MS; };

// 1) New connection for every request
clock = 0; opened = 0;
for (let i = 0; i < 100; i++) { const c = connect(); query(c); }
console.log(\`No pool : \${clock} ms, connections opened = \${opened}\`);

// 2) Pool: borrow an idle connection, open one only if none is idle
clock = 0; opened = 0;
const idle: Conn[] = [];
for (let i = 0; i < 100; i++) {
  const c = idle.pop() ?? connect();
  query(c);
  idle.push(c); // release back to the pool
}
console.log(\`Pool    : \${clock} ms, connections opened = \${opened}\`);`;

export const reuseInput = `$ npx tsx reuse.ts`;

export const reuseOutput = `No pool : 1000 ms, connections opened = 100
Pool    : 208 ms, connections opened = 1`;

export const reusePython = {
  code: `# Virtual clock: opening a connection costs 8 ms (TCP + TLS + auth + a new server process),
# one query costs 2 ms. 100 requests, one after another.
CONNECT_MS = 8
QUERY_MS = 2
state = {'clock': 0, 'opened': 0}


def connect():
    state['clock'] += CONNECT_MS
    state['opened'] += 1
    return {'id': state['opened']}


def query(conn):
    state['clock'] += QUERY_MS


# 1) New connection for every request
state.update(clock=0, opened=0)
for _ in range(100):
    c = connect()
    query(c)
print(f"No pool : {state['clock']} ms, connections opened = {state['opened']}")

# 2) Pool: borrow an idle connection, open one only if none is idle
state.update(clock=0, opened=0)
idle = []
for _ in range(100):
    c = idle.pop() if idle else connect()
    query(c)
    idle.append(c)  # release back to the pool
print(f"Pool    : {state['clock']} ms, connections opened = {state['opened']}")`,
  input: `$ python reuse.py`,
  output: `No pool : 1000 ms, connections opened = 100
Pool    : 208 ms, connections opened = 1`,
  note: `সময়গুলো একটা কাল্পনিক ঘড়িতে, যাতে ফল প্রতিবার একই আসে। Connection খোলার 8 ms একটা অনুমান; আসল খরচ network দূরত্ব, TLS আর database-এর ওপর নির্ভর করে, নিজের system-এ মেপে নিও।`,
};

export const queueCode = `// A pool of 3 connections, 6 requests arrive at t = 0, each holds a connection for 100 ms.
// Requests that find no free connection wait in a FIFO queue, optionally with an acquire timeout.
function simulate(poolSize: number, holdMs: number, arrivals: number[], acquireTimeoutMs: number | null) {
  const freeAt: number[] = Array(poolSize).fill(0); // when each connection becomes free
  return arrivals.map((t, i) => {
    freeAt.sort((a, b) => a - b);
    const start = Math.max(t, freeAt[0]);
    const wait = start - t;
    if (acquireTimeoutMs !== null && wait > acquireTimeoutMs) return \`r\${i + 1} timeout after \${acquireTimeoutMs} ms\`;
    freeAt[0] = start + holdMs;
    return \`r\${i + 1} waited \${wait} ms\`;
  });
}

const arrivals = [0, 0, 0, 0, 0, 0];
console.log('No timeout   :', simulate(3, 100, arrivals, null).join(', '));
console.log('Timeout 50 ms:', simulate(3, 100, arrivals, 50).join(', '));`;

export const queueInput = `$ npx tsx queue.ts`;

export const queueOutput = `No timeout   : r1 waited 0 ms, r2 waited 0 ms, r3 waited 0 ms, r4 waited 100 ms, r5 waited 100 ms, r6 waited 100 ms
Timeout 50 ms: r1 waited 0 ms, r2 waited 0 ms, r3 waited 0 ms, r4 timeout after 50 ms, r5 timeout after 50 ms, r6 timeout after 50 ms`;

export const queuePython = {
  code: `# A pool of 3 connections, 6 requests arrive at t = 0, each holds a connection for 100 ms.
# Requests that find no free connection wait in a FIFO queue, optionally with an acquire timeout.


def simulate(pool_size, hold_ms, arrivals, acquire_timeout_ms):
    free_at = [0] * pool_size  # when each connection becomes free
    out = []
    for i, t in enumerate(arrivals):
        free_at.sort()
        start = max(t, free_at[0])
        wait = start - t
        if acquire_timeout_ms is not None and wait > acquire_timeout_ms:
            out.append(f'r{i + 1} timeout after {acquire_timeout_ms} ms')
            continue
        free_at[0] = start + hold_ms
        out.append(f'r{i + 1} waited {wait} ms')
    return out


arrivals = [0, 0, 0, 0, 0, 0]
print('No timeout   : ' + ', '.join(simulate(3, 100, arrivals, None)))
print('Timeout 50 ms: ' + ', '.join(simulate(3, 100, arrivals, 50)))`,
  input: `$ python queue.py`,
  output: `No timeout   : r1 waited 0 ms, r2 waited 0 ms, r3 waited 0 ms, r4 waited 100 ms, r5 waited 100 ms, r6 waited 100 ms
Timeout 50 ms: r1 waited 0 ms, r2 waited 0 ms, r3 waited 0 ms, r4 timeout after 50 ms, r5 timeout after 50 ms, r6 timeout after 50 ms`,
  note: `node-postgres-এর Pool-ও অপেক্ষার request-গুলোকে FIFO queue-তে রাখে; connectionTimeoutMillis-এর default 0, মানে অপেক্ষার কোনো সীমা নেই। এখানে সময় কাল্পনিক, আসল pool event loop-এ চলে।`,
};

export const leakCode = `// A pool of 5. Every 4th request throws inside the handler.
// Version A releases only on success; version B releases in finally.
class Pool {
  free: number;
  constructor(size: number) { this.free = size; }
  acquire(): boolean { if (this.free === 0) return false; this.free--; return true; }
  release() { this.free++; }
}

function handle(pool: Pool, n: number, safe: boolean): string {
  if (!pool.acquire()) return 'no connection';
  const fails = n % 4 === 0;
  if (safe) {
    try { if (fails) throw new Error('bad input'); return 'ok'; }
    catch { return 'error'; }
    finally { pool.release(); }
  }
  try {
    if (fails) throw new Error('bad input');
    pool.release(); // only on the success path: the bug
    return 'ok';
  } catch { return 'error'; }
}

for (const safe of [false, true]) {
  const pool = new Pool(5);
  const results = Array.from({ length: 24 }, (_, i) => handle(pool, i + 1, safe));
  const firstStuck = results.indexOf('no connection');
  const label = safe ? 'release in finally' : 'release on success';
  console.log(\`\${label}: free = \${pool.free}, first "no connection" at request \${firstStuck === -1 ? 'never' : firstStuck + 1}\`);
}`;

export const leakInput = `$ npx tsx leak.ts`;

export const leakOutput = `release on success: free = 0, first "no connection" at request 21
release in finally: free = 5, first "no connection" at request never`;

export const leakPython = {
  code: `# A pool of 5. Every 4th request throws inside the handler.
# Version A releases only on success; version B releases in finally.


class Pool:
    def __init__(self, size):
        self.free = size

    def acquire(self):
        if self.free == 0:
            return False
        self.free -= 1
        return True

    def release(self):
        self.free += 1


def handle(pool, n, safe):
    if not pool.acquire():
        return 'no connection'
    fails = n % 4 == 0
    if safe:
        try:
            if fails:
                raise ValueError('bad input')
            return 'ok'
        except ValueError:
            return 'error'
        finally:
            pool.release()
    try:
        if fails:
            raise ValueError('bad input')
        pool.release()  # only on the success path: the bug
        return 'ok'
    except ValueError:
        return 'error'


for safe in (False, True):
    pool = Pool(5)
    results = [handle(pool, i + 1, safe) for i in range(24)]
    first = results.index('no connection') + 1 if 'no connection' in results else 'never'
    label = 'release in finally' if safe else 'release on success'
    print(f'{label}: free = {pool.free}, first "no connection" at request {first}')`,
  input: `$ python leak.py`,
  output: `release on success: free = 0, first "no connection" at request 21
release in finally: free = 5, first "no connection" at request never`,
  note: `আসল pool-এ ফেরত না দেওয়া connection database-এ খোলাই থাকে, অনেক সময় খোলা transaction নিয়ে (idle in transaction)। তাই leak শুধু app থামায় না, database-এর lock আর VACUUM-কেও আটকায়।`,
};
