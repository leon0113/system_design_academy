/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const configCode = `// Read the database address from the environment, so moving the database needs no code change.
function databaseConfig(env: Record<string, string | undefined>) {
  const raw = env.DATABASE_URL;
  if (!raw) throw new Error('DATABASE_URL is not set');
  const url = new URL(raw);
  const local = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
  if (env.NODE_ENV === 'production' && local) {
    throw new Error('DATABASE_URL points to this machine, but production uses a separate database server');
  }
  return {
    host: url.hostname,
    port: Number(url.port || 5432),
    database: url.pathname.slice(1),
    user: url.username,
    sameMachine: local,
  };
}

const cases: Record<string, string | undefined>[] = [
  { NODE_ENV: 'development', DATABASE_URL: 'postgres://shop:secret@localhost:5432/shop' },
  { NODE_ENV: 'production', DATABASE_URL: 'postgres://shop:secret@10.0.1.25:5432/shop' },
  { NODE_ENV: 'production', DATABASE_URL: 'postgres://shop:secret@localhost:5432/shop' },
];

for (const env of cases) {
  try {
    console.log(env.NODE_ENV, '->', databaseConfig(env));
  } catch (err) {
    console.log(env.NODE_ENV, '-> refused:', (err as Error).message);
  }
}`;

export const configInput = `$ npx tsx config.ts`;

export const configOutput = `development -> {
  host: 'localhost',
  port: 5432,
  database: 'shop',
  user: 'shop',
  sameMachine: true
}
production -> {
  host: '10.0.1.25',
  port: 5432,
  database: 'shop',
  user: 'shop',
  sameMachine: false
}
production -> refused: DATABASE_URL points to this machine, but production uses a separate database server`;

export const configPython = {
  code: `from urllib.parse import urlparse

# Read the database address from the environment, so moving the database needs no code change.


def database_config(env: dict[str, str]) -> dict[str, object]:
    raw = env.get("DATABASE_URL")
    if not raw:
        raise ValueError("DATABASE_URL is not set")
    url = urlparse(raw)
    local = url.hostname in ("localhost", "127.0.0.1", "::1")
    if env.get("APP_ENV") == "production" and local:
        raise ValueError("DATABASE_URL points to this machine, but production uses a separate database server")
    return {
        "host": url.hostname,
        "port": url.port or 5432,
        "database": url.path.lstrip("/"),
        "user": url.username,
        "same_machine": local,
    }


cases = [
    {"APP_ENV": "development", "DATABASE_URL": "postgres://shop:secret@localhost:5432/shop"},
    {"APP_ENV": "production", "DATABASE_URL": "postgres://shop:secret@10.0.1.25:5432/shop"},
    {"APP_ENV": "production", "DATABASE_URL": "postgres://shop:secret@localhost:5432/shop"},
]

for env in cases:
    try:
        print(env["APP_ENV"], "->", database_config(env))
    except ValueError as err:
        print(env["APP_ENV"], "-> refused:", err)`,
  input: `$ python config.py`,
  output: `development -> {'host': 'localhost', 'port': 5432, 'database': 'shop', 'user': 'shop', 'same_machine': True}
production -> {'host': '10.0.1.25', 'port': 5432, 'database': 'shop', 'user': 'shop', 'same_machine': False}
production -> refused: DATABASE_URL points to this machine, but production uses a separate database server`,
  note: 'Python-এ NODE_ENV-এর বদলে APP_ENV নাম রাখা হয়েছে, কারণ NODE_ENV Node-এর প্রচলিত নাম। FastAPI-তে এই কাজ সাধারণত pydantic-settings দিয়ে করা হয়; নীতি একই: ঠিকানা code-এ না, environment-এ।',
};

export const reachCode = `import net from 'node:net';

// Can the app machine reach the database machine? Two different failures look very different.
function checkTcp(host: string, port: number, timeoutMs: number): Promise<string> {
  const started = performance.now();
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    const done = (result: string) => {
      socket.destroy();
      resolve(\`\${result} after \${Math.round(performance.now() - started)} ms\`);
    };
    socket.setTimeout(timeoutMs, () => done('TIMEOUT'));
    socket.once('connect', () => done('OK'));
    socket.once('error', (err: NodeJS.ErrnoException) => done(err.code ?? 'ERROR'));
  });
}

const server = net.createServer((s) => s.end()).listen(5433, '127.0.0.1');
await new Promise((r) => server.once('listening', r));

console.log('db up, port open     ', await checkTcp('127.0.0.1', 5433, 3000));
console.log('db process stopped   ', await checkTcp('127.0.0.1', 5434, 3000));
console.log('firewall drops packet', await checkTcp('10.255.255.1', 5432, 3000));
server.close();`;

export const reachInput = `$ npx tsx reach.ts     # one run on a Windows laptop`;

export const reachOutput = `db up, port open      OK after 5 ms
db process stopped    ECONNREFUSED after 2 ms
firewall drops packet TIMEOUT after 3002 ms`;

export const reachPython = {
  code: `import asyncio
import time

# Can the app machine reach the database machine? Two different failures look very different.


async def check_tcp(host: str, port: int, timeout_s: float) -> str:
    started = time.perf_counter()
    try:
        _, writer = await asyncio.wait_for(asyncio.open_connection(host, port), timeout_s)
        writer.close()
        result = "OK"
    except TimeoutError:
        result = "TIMEOUT"
    except ConnectionRefusedError:
        result = "ECONNREFUSED"
    except OSError as err:
        result = type(err).__name__
    return f"{result} after {round((time.perf_counter() - started) * 1000)} ms"


async def main() -> None:
    server = await asyncio.start_server(lambda r, w: w.close(), "127.0.0.1", 5433)
    print("db up, port open     ", await check_tcp("127.0.0.1", 5433, 3))
    print("db process stopped   ", await check_tcp("127.0.0.1", 5434, 3))
    print("firewall drops packet", await check_tcp("10.255.255.1", 5432, 3))
    server.close()


asyncio.run(main())`,
  input: `$ python reach.py     # same laptop`,
  output: `db up, port open      OK after 1 ms
db process stopped    ECONNREFUSED after 2019 ms
firewall drops packet TIMEOUT after 3011 ms`,
  note: 'এই Windows machine-এ Python-এ ECONNREFUSED আসতে প্রায় 2 সেকেন্ড লেগেছে, কারণ Windows বন্ধ port-এ নিজে থেকে কয়েকবার আবার চেষ্টা করে। Linux server-এ সাধারণত সাথে সাথে আসে। তাই timeout খুব ছোট রাখলে refused-কেও timeout মনে হতে পারে।',
};

export const reuseCode = `import net from 'node:net';

// A tiny "database": answers every line with "ok". Measures new connection per query vs one reused connection.
const server = net.createServer((s) => s.on('data', () => s.write('ok\\n'))).listen(5435, '127.0.0.1');
await new Promise((r) => server.once('listening', r));

function ask(socket: net.Socket): Promise<void> {
  return new Promise((resolve) => {
    socket.once('data', () => resolve());
    socket.write('SELECT 1\\n');
  });
}

function open(): Promise<net.Socket> {
  return new Promise((resolve) => {
    const s = net.connect(5435, '127.0.0.1', () => resolve(s));
    s.setNoDelay(true);
  });
}

const N = 1000;

let t = performance.now();
for (let i = 0; i < N; i++) {
  const s = await open(); // new TCP connection for every query
  await ask(s);
  s.destroy();
}
const fresh = (performance.now() - t) / N;

const shared = await open(); // one connection, reused
t = performance.now();
for (let i = 0; i < N; i++) await ask(shared);
const reused = (performance.now() - t) / N;
shared.destroy();
server.close();

console.log(\`new connection each query  \${fresh.toFixed(3)} ms per query\`);
console.log(\`one reused connection      \${reused.toFixed(3)} ms per query\`);
console.log(\`ratio                      \${(fresh / reused).toFixed(1)}x\`);`;

export const reuseInput = `$ npx tsx reuse.ts     # one run on a Windows laptop; your numbers will differ`;

export const reuseOutput = `new connection each query  0.486 ms per query
one reused connection      0.045 ms per query
ratio                      10.8x`;

export const reusePython = {
  code: `import asyncio
import time

# A tiny "database": answers every line with "ok". Measures new connection per query vs one reused connection.
N = 1000


async def handle(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    while await reader.readline():
        writer.write(b"ok\\n")
        await writer.drain()
    writer.close()


async def ask(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    writer.write(b"SELECT 1\\n")
    await writer.drain()
    await reader.readline()


async def main() -> None:
    server = await asyncio.start_server(handle, "127.0.0.1", 5435)

    t = time.perf_counter()
    for _ in range(N):
        reader, writer = await asyncio.open_connection("127.0.0.1", 5435)  # new TCP connection every query
        await ask(reader, writer)
        writer.close()
        await writer.wait_closed()
    fresh = (time.perf_counter() - t) * 1000 / N

    reader, writer = await asyncio.open_connection("127.0.0.1", 5435)  # one connection, reused
    t = time.perf_counter()
    for _ in range(N):
        await ask(reader, writer)
    reused = (time.perf_counter() - t) * 1000 / N
    writer.close()
    server.close()

    print(f"new connection each query  {fresh:.3f} ms per query")
    print(f"one reused connection      {reused:.3f} ms per query")
    print(f"ratio                      {fresh / reused:.1f}x")


asyncio.run(main())`,
  input: `$ python reuse.py     # same laptop`,
  output: `new connection each query  0.787 ms per query
one reused connection      0.089 ms per query
ratio                      8.9x`,
  note: 'Python-এর asyncio-তে প্রতিটা await-এর নিজের খরচ আছে, তাই দুটো সংখ্যাই Node-এর চেয়ে বেশি। অনুপাতটা (প্রায় 10 গুণ) একই কথা বলে।',
};
