/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const verifyCode = `import { createHmac, timingSafeEqual } from 'node:crypto';

// A test secret. A real one comes from the provider's dashboard and lives in an env variable.
const SECRET = 'whsec_test_5f2a9c';
const TOLERANCE_SECONDS = 300;

function sign(secret: string, timestamp: number, rawBody: string) {
  return createHmac('sha256', secret).update(\`\${timestamp}.\${rawBody}\`).digest('hex');
}

// Header looks like: t=1767000000,v1=<hex signature>
function verify(rawBody: string, header: string | undefined, secret: string, now: number) {
  if (!header) return 'no signature header';
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=') as [string, string]));
  const timestamp = Number(parts.t);
  if (!parts.v1 || !Number.isFinite(timestamp)) return 'malformed header';
  if (Math.abs(now - timestamp) > TOLERANCE_SECONDS) return 'too old (possible replay)';
  const expected = Buffer.from(sign(secret, timestamp, rawBody), 'hex');
  const given = Buffer.from(parts.v1, 'hex');
  // Constant-time compare, so an attacker cannot guess the signature byte by byte from timing
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return 'bad signature';
  return 'ok';
}

// The provider sends pretty-printed JSON. These exact bytes were signed.
const raw = '{\\n  "id": "evt_1",\\n  "type": "payment.succeeded",\\n  "data": { "orderId": 9001, "amount": 2499 }\\n}';
const sentAt = 1767000000;
const header = \`t=\${sentAt},v1=\${sign(SECRET, sentAt, raw)}\`;
console.log('header:', header.slice(0, 30) + '...');

const cases: [string, string, string, string, number][] = [
  ['genuine event', raw, header, SECRET, sentAt + 2],
  ['amount changed to 1', raw.replace('2499', '1'), header, SECRET, sentAt + 2],
  ['same event 1 hour later', raw, header, SECRET, sentAt + 3600],
  ['signed with another secret', raw, header, 'whsec_other', sentAt + 2],
  ['parsed then re-stringified', JSON.stringify(JSON.parse(raw)), header, SECRET, sentAt + 2],
];
for (const [label, body, h, secret, now] of cases) {
  console.log(\`\${label.padEnd(28)} \${verify(body, h, secret, now)}\`);
}
console.log(\`\${'no header'.padEnd(28)} \${verify(raw, undefined, SECRET, sentAt)}\`);`;

export const verifyInput = `$ npx tsx verify.ts`;

export const verifyOutput = `header: t=1767000000,v1=146805fac6505e...
genuine event                ok
amount changed to 1          bad signature
same event 1 hour later      too old (possible replay)
signed with another secret   bad signature
parsed then re-stringified   bad signature
no header                    no signature header`;

export const verifyPython = {
  code: `import hashlib
import hmac
import json

# A test secret. A real one comes from the provider's dashboard and lives in an env variable.
SECRET = "whsec_test_5f2a9c"
TOLERANCE_SECONDS = 300


def sign(secret: str, timestamp: int, raw_body: str) -> str:
    return hmac.new(secret.encode(), f"{timestamp}.{raw_body}".encode(), hashlib.sha256).hexdigest()


def verify(raw_body: str, header: str | None, secret: str, now: int) -> str:
    # Header looks like: t=1767000000,v1=<hex signature>
    if not header:
        return "no signature header"
    parts = dict(p.split("=", 1) for p in header.split(","))
    if "v1" not in parts or not parts.get("t", "").isdigit():
        return "malformed header"
    timestamp = int(parts["t"])
    if abs(now - timestamp) > TOLERANCE_SECONDS:
        return "too old (possible replay)"
    # Constant-time compare, so an attacker cannot guess the signature byte by byte from timing
    if not hmac.compare_digest(sign(secret, timestamp, raw_body), parts["v1"]):
        return "bad signature"
    return "ok"


# The provider sends pretty-printed JSON. These exact bytes were signed.
raw = '{\\n  "id": "evt_1",\\n  "type": "payment.succeeded",\\n  "data": { "orderId": 9001, "amount": 2499 }\\n}'
sent_at = 1767000000
header = f"t={sent_at},v1={sign(SECRET, sent_at, raw)}"
print("header:", header[:30] + "...")

cases = [
    ("genuine event", raw, header, SECRET, sent_at + 2),
    ("amount changed to 1", raw.replace("2499", "1"), header, SECRET, sent_at + 2),
    ("same event 1 hour later", raw, header, SECRET, sent_at + 3600),
    ("signed with another secret", raw, header, "whsec_other", sent_at + 2),
    ("parsed then re-stringified", json.dumps(json.loads(raw)), header, SECRET, sent_at + 2),
]
for label, body, h, secret, now in cases:
    print(f"{label:<28} {verify(body, h, secret, now)}")
print(f"{'no header':<28} {verify(raw, None, SECRET, sent_at)}")`,
  input: `$ python verify.py`,
  output: `header: t=1767000000,v1=146805fac6505e...
genuine event                ok
amount changed to 1          bad signature
same event 1 hour later      too old (possible replay)
signed with another secret   bad signature
parsed then re-stringified   bad signature
no header                    no signature header`,
  note: `কোনো package লাগে না: Node-এ node:crypto, Python-এ hmac আর hashlib, দুটোই built-in। Secret-টা test-এর জন্য বানানো; আসলটা env variable-এ থাকে।`,
};

export const receiverCode = `import { createHmac, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import express from 'express';

const SECRET = 'whsec_test_5f2a9c';
const sign = (ts: number, raw: string) => createHmac('sha256', SECRET).update(\`\${ts}.\${raw}\`).digest('hex');
function validSignature(raw: string, header: string | undefined, now: number) {
  const parts = Object.fromEntries((header ?? '').split(',').map((p) => p.split('=') as [string, string]));
  const ts = Number(parts.t);
  if (!parts.v1 || Math.abs(now - ts) > 300) return false;
  const a = Buffer.from(sign(ts, raw), 'hex');
  const b = Buffer.from(parts.v1, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

const db = new DatabaseSync(':memory:');
db.exec(\`
  CREATE TABLE webhook_events (id TEXT PRIMARY KEY, type TEXT, created INTEGER, body TEXT, processed INTEGER DEFAULT 0);
  CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT, last_event_at INTEGER DEFAULT 0);
  INSERT INTO orders (id, status) VALUES (9001, 'pending');
\`);

const app = express();
// Keep the raw bytes: the signature is over them, not over a parsed object
app.post('/webhooks/payments', express.raw({ type: 'application/json' }), (req, res) => {
  const raw = (req.body as Buffer).toString('utf8');
  if (!validSignature(raw, req.get('payment-signature'), Number(req.get('x-test-now')))) {
    res.status(400).json({ error: 'invalid signature' });
    return;
  }
  const event = JSON.parse(raw) as { id: string; type: string; created: number };
  // Save first, answer fast. The unique id makes a redelivery a no-op.
  const { changes } = db
    .prepare('INSERT INTO webhook_events (id, type, created, body) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING')
    .run(event.id, event.type, event.created, raw);
  res.status(200).json({ received: true, duplicate: changes === 0 });
});

// A worker processes saved events later, away from the request
const NEW_STATUS: Record<string, string> = { 'payment.succeeded': 'paid', 'refund.succeeded': 'refunded' };
function processPending() {
  const events = db.prepare('SELECT id, type, created, body FROM webhook_events WHERE processed = 0 ORDER BY rowid').all() as {
    id: string; type: string; created: number; body: string;
  }[];
  for (const e of events) {
    const { orderId } = (JSON.parse(e.body) as { data: { orderId: number } }).data;
    // Apply only if this event is newer than the last one applied to the order
    const { changes } = db
      .prepare('UPDATE orders SET status = ?, last_event_at = ? WHERE id = ? AND last_event_at < ?')
      .run(NEW_STATUS[e.type] ?? 'unknown', e.created, orderId, e.created);
    db.prepare('UPDATE webhook_events SET processed = 1 WHERE id = ?').run(e.id);
    console.log(\`worker: \${e.id} \${e.type.padEnd(18)} \${changes ? 'applied' : 'skipped, older than current state'}\`);
  }
}

const server = app.listen(5003);
const now = 1767000100;
async function deliver(label: string, event: object, secret = SECRET) {
  const raw = JSON.stringify(event);
  const sig = createHmac('sha256', secret).update(\`\${now}.\${raw}\`).digest('hex');
  const res = await fetch('http://127.0.0.1:5003/webhooks/payments', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'payment-signature': \`t=\${now},v1=\${sig}\`, 'x-test-now': String(now) },
    body: raw,
  });
  console.log(\`\${label.padEnd(26)} \${res.status} \${await res.text()}\`);
}

const paid = { id: 'evt_1', type: 'payment.succeeded', created: 1767000010, data: { orderId: 9001 } };
const refunded = { id: 'evt_2', type: 'refund.succeeded', created: 1767000050, data: { orderId: 9001 } };
await deliver('refund arrives first', refunded);
await deliver('payment arrives late', paid);
await deliver('payment redelivered', paid);
await deliver('forged event', { ...refunded, id: 'evt_x' }, 'guessed_secret');
processPending();
console.log('order 9001:', { ...(db.prepare('SELECT status FROM orders WHERE id = 9001').get() as object) });
server.close();`;

export const receiverInput = `$ npx tsx receiver.ts     # npm i express   (Node 22.5+, node:sqlite-এর জন্য)`;

export const receiverOutput = `refund arrives first       200 {"received":true,"duplicate":false}
payment arrives late       200 {"received":true,"duplicate":false}
payment redelivered        200 {"received":true,"duplicate":true}
forged event               400 {"error":"invalid signature"}
worker: evt_2 refund.succeeded   applied
worker: evt_1 payment.succeeded  skipped, older than current state
order 9001: { status: 'refunded' }`;

export const receiverPython = {
  code: `import hashlib
import hmac
import json
import sqlite3
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

SECRET = "whsec_test_5f2a9c"


def sign(ts: int, raw: str, secret: str = SECRET) -> str:
    return hmac.new(secret.encode(), f"{ts}.{raw}".encode(), hashlib.sha256).hexdigest()


def valid_signature(raw: str, header: str | None, now: int) -> bool:
    parts = dict(p.split("=", 1) for p in (header or "").split(",") if "=" in p)
    if "v1" not in parts or not parts.get("t", "").isdigit():
        return False
    ts = int(parts["t"])
    return abs(now - ts) <= 300 and hmac.compare_digest(sign(ts, raw), parts["v1"])


db = sqlite3.connect(":memory:", check_same_thread=False, isolation_level=None)
db.executescript("""
CREATE TABLE webhook_events (id TEXT PRIMARY KEY, type TEXT, created INTEGER, body TEXT, processed INTEGER DEFAULT 0);
CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT, last_event_at INTEGER DEFAULT 0);
INSERT INTO orders (id, status) VALUES (9001, 'pending');
""")
lock = threading.Lock()
app = FastAPI()


@app.post("/webhooks/payments")
async def payments(request: Request):
    # Keep the raw bytes: the signature is over them, not over a parsed object
    raw = (await request.body()).decode()
    if not valid_signature(raw, request.headers.get("payment-signature"), int(request.headers.get("x-test-now", "0"))):
        return JSONResponse({"error": "invalid signature"}, 400)
    event = json.loads(raw)
    # Save first, answer fast. The unique id makes a redelivery a no-op.
    with lock:
        changes = db.execute(
            "INSERT INTO webhook_events (id, type, created, body) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING",
            (event["id"], event["type"], event["created"], raw),
        ).rowcount
    return JSONResponse({"received": True, "duplicate": changes == 0}, 200)


NEW_STATUS = {"payment.succeeded": "paid", "refund.succeeded": "refunded"}


def process_pending():
    # A worker processes saved events later, away from the request
    rows = db.execute("SELECT id, type, created, body FROM webhook_events WHERE processed = 0 ORDER BY rowid").fetchall()
    for event_id, event_type, created, body in rows:
        order_id = json.loads(body)["data"]["orderId"]
        # Apply only if this event is newer than the last one applied to the order
        changes = db.execute(
            "UPDATE orders SET status = ?, last_event_at = ? WHERE id = ? AND last_event_at < ?",
            (NEW_STATUS.get(event_type, "unknown"), created, order_id, created),
        ).rowcount
        db.execute("UPDATE webhook_events SET processed = 1 WHERE id = ?", (event_id,))
        print(f"worker: {event_id} {event_type:<18} {'applied' if changes else 'skipped, older than current state'}")


server = uvicorn.Server(uvicorn.Config(app, port=5004, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)
client = httpx.Client(base_url="http://127.0.0.1:5004")
now = 1767000100


def deliver(label, event, secret=SECRET):
    raw = json.dumps(event, separators=(",", ":"))
    headers = {"content-type": "application/json", "payment-signature": f"t={now},v1={sign(now, raw, secret)}", "x-test-now": str(now)}
    res = client.post("/webhooks/payments", content=raw, headers=headers)
    print(f"{label:<26} {res.status_code} {res.text}")


paid = {"id": "evt_1", "type": "payment.succeeded", "created": 1767000010, "data": {"orderId": 9001}}
refunded = {"id": "evt_2", "type": "refund.succeeded", "created": 1767000050, "data": {"orderId": 9001}}
deliver("refund arrives first", refunded)
deliver("payment arrives late", paid)
deliver("payment redelivered", paid)
deliver("forged event", {**refunded, "id": "evt_x"}, "guessed_secret")
process_pending()
print("order 9001:", {"status": db.execute("SELECT status FROM orders WHERE id = 9001").fetchone()[0]})
server.should_exit = True`,
  input: `$ python receiver.py     # pip install fastapi uvicorn httpx`,
  output: `refund arrives first       200 {"received":true,"duplicate":false}
payment arrives late       200 {"received":true,"duplicate":false}
payment redelivered        200 {"received":true,"duplicate":true}
forged event               400 {"error":"invalid signature"}
worker: evt_2 refund.succeeded   applied
worker: evt_1 payment.succeeded  skipped, older than current state
order 9001: {'status': 'refunded'}`,
  note: `শেষ লাইনে object ছাপানোর ধরন দুই ভাষায় আলাদা ({ status: ... } বনাম {'status': ...}); মান একই। x-test-now header শুধু উদাহরণে সময় স্থির রাখার জন্য; আসল server নিজের ঘড়ি দেখে।`,
};

export const senderCode = `// Our shop sends webhooks to sellers. Three rules: never call internal addresses,
// retry with growing delays, and stop retrying when the answer says it will never work.

// 1) Block private and internal addresses (SSRF). Real code checks the resolved IP, after DNS.
function isBlocked(ip: string) {
  const [a = 0, b = 0] = ip.split('.').map(Number);
  return (
    a === 10 || a === 127 || a === 0 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254) // cloud metadata service lives here
  );
}
for (const ip of ['203.0.113.10', '10.0.0.5', '127.0.0.1', '169.254.169.254', '172.20.1.1']) {
  console.log(\`\${ip.padEnd(16)} \${isBlocked(ip) ? 'blocked' : 'allowed'}\`);
}

// 2) Retry schedule: 30 s doubling each time, capped at 6 h. Jitter picks a random point
//    between half and the full delay, so thousands of failed deliveries do not retry together.
const BASE = 30;
const CAP = 6 * 3600;
const fmt = (s: number) => (s < 60 ? \`\${s} s\` : s < 3600 ? \`\${+(s / 60).toFixed(1)} min\` : \`\${(s / 3600).toFixed(1)} h\`);
let total = 0;
for (let n = 0; n < 12; n++) {
  const delay = Math.min(CAP, BASE * 2 ** n);
  total += delay;
  if (n < 4 || n >= 9) console.log(\`retry \${String(n + 1).padStart(2)}  wait \${fmt(delay / 2)}-\${fmt(delay)}  (worst case total \${fmt(total)})\`);
  if (n === 4) console.log('...');
}

// 3) Which answers are worth retrying
const retryable = (status: number | 'timeout') =>
  status === 'timeout' || status === 408 || status === 429 || (typeof status === 'number' && status >= 500);
const answers: (number | 'timeout')[] = [503, 'timeout', 500, 200];
for (const [i, a] of answers.entries()) {
  const outcome = a === 200 ? 'delivered' : retryable(a) ? 'retry later' : 'give up';
  console.log(\`attempt \${i + 1}: \${String(a).padEnd(8)} -> \${outcome}\`);
}
for (const a of [400, 401, 410, 429] as const) console.log(\`answer \${a} -> \${retryable(a) ? 'retry later' : 'give up, alert the seller'}\`);`;

export const senderInput = `$ npx tsx sender.ts`;

export const senderOutput = `203.0.113.10     allowed
10.0.0.5         blocked
127.0.0.1        blocked
169.254.169.254  blocked
172.20.1.1       blocked
retry  1  wait 15 s-30 s  (worst case total 30 s)
retry  2  wait 30 s-1 min  (worst case total 1.5 min)
retry  3  wait 1 min-2 min  (worst case total 3.5 min)
retry  4  wait 2 min-4 min  (worst case total 7.5 min)
...
retry 10  wait 2.1 h-4.3 h  (worst case total 8.5 h)
retry 11  wait 3.0 h-6.0 h  (worst case total 14.5 h)
retry 12  wait 3.0 h-6.0 h  (worst case total 20.5 h)
attempt 1: 503      -> retry later
attempt 2: timeout  -> retry later
attempt 3: 500      -> retry later
attempt 4: 200      -> delivered
answer 400 -> give up, alert the seller
answer 401 -> give up, alert the seller
answer 410 -> give up, alert the seller
answer 429 -> retry later`;

export const senderPython = {
  code: `# Our shop sends webhooks to sellers. Three rules: never call internal addresses,
# retry with growing delays, and stop retrying when the answer says it will never work.


def is_blocked(ip: str) -> bool:
    # 1) Block private and internal addresses (SSRF). Real code checks the resolved IP, after DNS.
    a, b = (int(x) for x in ip.split(".")[:2])
    return (
        a in (10, 127, 0)
        or (a == 172 and 16 <= b <= 31)
        or (a == 192 and b == 168)
        or (a == 169 and b == 254)  # cloud metadata service lives here
    )


for ip in ["203.0.113.10", "10.0.0.5", "127.0.0.1", "169.254.169.254", "172.20.1.1"]:
    print(f"{ip:<16} {'blocked' if is_blocked(ip) else 'allowed'}")

# 2) Retry schedule: 30 s doubling each time, capped at 6 h. Jitter picks a random point
#    between half and the full delay, so thousands of failed deliveries do not retry together.
BASE = 30
CAP = 6 * 3600


def fmt(s: float) -> str:
    if s < 60:
        return f"{s:g} s"
    if s < 3600:
        return f"{round(s / 60, 1):g} min"
    return f"{s / 3600:.1f} h"


total = 0
for n in range(12):
    delay = min(CAP, BASE * 2**n)
    total += delay
    if n < 4 or n >= 9:
        print(f"retry {n + 1:>2}  wait {fmt(delay / 2)}-{fmt(delay)}  (worst case total {fmt(total)})")
    if n == 4:
        print("...")


# 3) Which answers are worth retrying
def retryable(status) -> bool:
    return status == "timeout" or status in (408, 429) or (isinstance(status, int) and status >= 500)


for i, a in enumerate([503, "timeout", 500, 200], start=1):
    outcome = "delivered" if a == 200 else "retry later" if retryable(a) else "give up"
    print(f"attempt {i}: {str(a):<8} -> {outcome}")
for a in [400, 401, 410, 429]:
    print(f"answer {a} -> {'retry later' if retryable(a) else 'give up, alert the seller'}")`,
  input: `$ python sender.py`,
  output: `203.0.113.10     allowed
10.0.0.5         blocked
127.0.0.1        blocked
169.254.169.254  blocked
172.20.1.1       blocked
retry  1  wait 15 s-30 s  (worst case total 30 s)
retry  2  wait 30 s-1 min  (worst case total 1.5 min)
retry  3  wait 1 min-2 min  (worst case total 3.5 min)
retry  4  wait 2 min-4 min  (worst case total 7.5 min)
...
retry 10  wait 2.1 h-4.3 h  (worst case total 8.5 h)
retry 11  wait 3.0 h-6.0 h  (worst case total 14.5 h)
retry 12  wait 3.0 h-6.0 h  (worst case total 20.5 h)
attempt 1: 503      -> retry later
attempt 2: timeout  -> retry later
attempt 3: 500      -> retry later
attempt 4: 200      -> delivered
answer 400 -> give up, alert the seller
answer 401 -> give up, alert the seller
answer 410 -> give up, alert the seller
answer 429 -> retry later`,
  note: `Jitter-এর মান random, তাই এখানে শুধু সীমা (অর্ধেক থেকে পুরো) ছাপানো হয়েছে, যাতে প্রতিবার একই output আসে।`,
};
