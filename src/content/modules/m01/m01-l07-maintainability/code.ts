/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const logsCode = `import { randomUUID } from 'node:crypto';
import express from 'express';
import pino from 'pino';

const logger = pino({ level: process.env.LOG_LEVEL ?? 'info' });
const app = express();

// Every request gets an id; every log line for that request carries it.
app.use((req, res, next) => {
  const requestId = req.header('x-request-id') ?? randomUUID();
  res.setHeader('x-request-id', requestId);
  res.locals.log = logger.child({ requestId, route: \`\${req.method} \${req.path}\` });
  const started = Date.now();
  res.on('finish', () => {
    res.locals.log.info({ status: res.statusCode, ms: Date.now() - started }, 'request done');
  });
  next();
});

app.post('/api/checkout', async (req, res) => {
  const log = res.locals.log;
  log.info({ cartId: req.body?.cartId }, 'checkout started');
  try {
    // ... charge payment, save order ...
    throw new Error('payment provider timeout');
  } catch (err) {
    log.error({ err, provider: 'bkash' }, 'checkout failed');
    res.status(502).json({ error: 'payment_unavailable', requestId: res.getHeader('x-request-id') });
  }
});`;

export const logsInput = `$ curl -X POST localhost:3000/api/checkout -H 'content-type: application/json' -d '{"cartId":"c-881"}'`;

export const logsOutput = `{"level":30,"requestId":"5f0c…e2","route":"POST /api/checkout","cartId":"c-881","msg":"checkout started"}
{"level":50,"requestId":"5f0c…e2","route":"POST /api/checkout","provider":"bkash","err":{"message":"payment provider timeout",…},"msg":"checkout failed"}
{"level":30,"requestId":"5f0c…e2","route":"POST /api/checkout","status":502,"ms":2012,"msg":"request done"}`;

export const logsPython = {
  code: `import json
import logging
import time
import uuid
from contextvars import ContextVar

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

request_id: ContextVar[str] = ContextVar("request_id", default="-")


class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        line = {"level": record.levelname, "requestId": request_id.get(), "msg": record.getMessage()}
        line.update(getattr(record, "fields", {}))
        return json.dumps(line, ensure_ascii=False)


handler = logging.StreamHandler()
handler.setFormatter(JsonFormatter())
log = logging.getLogger("shop")
log.addHandler(handler)
log.setLevel(logging.INFO)
app = FastAPI()


# Every request gets an id; every log line for that request carries it.
@app.middleware("http")
async def with_request_id(request: Request, call_next):
    rid = request.headers.get("x-request-id") or str(uuid.uuid4())
    request_id.set(rid)
    started = time.perf_counter()
    response = await call_next(request)
    response.headers["x-request-id"] = rid
    ms = round((time.perf_counter() - started) * 1000)
    log.info("request done", extra={"fields": {"route": f"{request.method} {request.url.path}", "status": response.status_code, "ms": ms}})
    return response


@app.post("/api/checkout")
async def checkout(body: dict):
    log.info("checkout started", extra={"fields": {"cartId": body.get("cartId")}})
    try:
        # ... charge payment, save order ...
        raise TimeoutError("payment provider timeout")
    except TimeoutError as err:
        log.error("checkout failed", extra={"fields": {"provider": "bkash", "error": str(err)}})
        return JSONResponse(status_code=502, content={"error": "payment_unavailable", "requestId": request_id.get()})`,
  input: `$ curl -X POST localhost:8000/api/checkout -H 'content-type: application/json' -d '{"cartId":"c-881"}'`,
  output: `{"level": "INFO", "requestId": "5f0c…e2", "msg": "checkout started", "cartId": "c-881"}
{"level": "ERROR", "requestId": "5f0c…e2", "msg": "checkout failed", "provider": "bkash", "error": "payment provider timeout"}
{"level": "INFO", "requestId": "5f0c…e2", "msg": "request done", "route": "POST /api/checkout", "status": 502, "ms": 2012}`,
  note: 'Python-এ request id রাখা হয়েছে ContextVar-এ। async code-এ একসাথে অনেক request চললেও প্রতিটা request নিজের id দেখে।',
};

export const paymentCode = `// payment/provider.ts: the only thing features know about payment.
export interface ChargeResult { ok: boolean; providerRef?: string; reason?: string }

export interface PaymentProvider {
  readonly name: string;
  charge(orderId: string, amountTaka: number): Promise<ChargeResult>;
  refund(providerRef: string, amountTaka: number): Promise<ChargeResult>;
}

// payment/bkash.ts: all bKash details live here and nowhere else.
export class BkashProvider implements PaymentProvider {
  readonly name = 'bkash';
  async charge(orderId: string, amountTaka: number): Promise<ChargeResult> {
    // call bKash API, map its codes to ChargeResult ...
    return { ok: true, providerRef: \`BK-\${orderId}\` };
  }
  async refund(providerRef: string): Promise<ChargeResult> {
    return { ok: true, providerRef };
  }
}

// payment/registry.ts: adding a provider = one new file + one line here.
const providers: Record<string, PaymentProvider> = {
  bkash: new BkashProvider(),
  // nagad: new NagadProvider(),
};

export function getProvider(name: string): PaymentProvider {
  const p = providers[name];
  if (!p) throw new Error(\`unknown payment provider: \${name}\`);
  return p;
}

// checkout.ts: no "if bkash ... else if nagad ..." anywhere.
export async function payForOrder(orderId: string, amountTaka: number, method: string) {
  const result = await getProvider(method).charge(orderId, amountTaka);
  return result.ok ? { status: 'paid', ref: result.providerRef } : { status: 'failed', reason: result.reason };
}`;

export const paymentInput = `await payForOrder('o-1042', 1850, 'bkash');
await payForOrder('o-1043', 990, 'paypal');`;

export const paymentOutput = `{ status: 'paid', ref: 'BK-o-1042' }
Error: unknown payment provider: paypal`;

export const paymentPython = {
  code: `# payment/provider.py: the only thing features know about payment.
from dataclasses import dataclass
from typing import Protocol


@dataclass
class ChargeResult:
    ok: bool
    provider_ref: str | None = None
    reason: str | None = None


class PaymentProvider(Protocol):
    name: str

    async def charge(self, order_id: str, amount_taka: int) -> ChargeResult: ...
    async def refund(self, provider_ref: str, amount_taka: int) -> ChargeResult: ...


# payment/bkash.py: all bKash details live here and nowhere else.
class BkashProvider:
    name = "bkash"

    async def charge(self, order_id: str, amount_taka: int) -> ChargeResult:
        # call bKash API, map its codes to ChargeResult ...
        return ChargeResult(ok=True, provider_ref=f"BK-{order_id}")

    async def refund(self, provider_ref: str, amount_taka: int) -> ChargeResult:
        return ChargeResult(ok=True, provider_ref=provider_ref)


# payment/registry.py: adding a provider = one new file + one line here.
PROVIDERS: dict[str, PaymentProvider] = {
    "bkash": BkashProvider(),
    # "nagad": NagadProvider(),
}


def get_provider(name: str) -> PaymentProvider:
    if name not in PROVIDERS:
        raise ValueError(f"unknown payment provider: {name}")
    return PROVIDERS[name]


# checkout.py: no "if bkash ... elif nagad ..." anywhere.
async def pay_for_order(order_id: str, amount_taka: int, method: str) -> dict:
    result = await get_provider(method).charge(order_id, amount_taka)
    return {"status": "paid", "ref": result.provider_ref} if result.ok else {"status": "failed", "reason": result.reason}`,
  input: `await pay_for_order("o-1042", 1850, "bkash")
await pay_for_order("o-1043", 990, "paypal")`,
  output: `{'status': 'paid', 'ref': 'BK-o-1042'}
ValueError: unknown payment provider: paypal`,
  note: 'Python-এ Protocol দিয়ে interface লেখা হয়েছে। BkashProvider-কে Protocol থেকে inherit করতে হয় না; method-গুলো মিললেই type checker (mypy, pyright) মেনে নেয়।',
};

export const flagCode = `import { createHash } from 'node:crypto';

// One place that decides who gets the new code path. Changing the percent is a config
// change, not a deploy, so turning it off takes seconds.
const flags: Record<string, number> = {
  'push-feed': 20, // percent of customers on the new push-based feed
};

function bucket(flag: string, userId: string): number {
  // Same user + same flag -> always the same bucket from 0 to 99.
  const hash = createHash('sha256').update(\`\${flag}:\${userId}\`).digest();
  return hash.readUInt32BE(0) % 100;
}

export function isOn(flag: string, userId: string): boolean {
  return bucket(flag, userId) < (flags[flag] ?? 0);
}

// Usage in the feed route:
// const items = isOn('push-feed', user.id) ? await pushFeed(user.id) : await pullFeed(user.id);

let on = 0;
for (let i = 0; i < 10_000; i++) if (isOn('push-feed', \`customer-\${i}\`)) on++;
console.log('on for', on, 'of 10000 customers');
console.log('customer-42 twice:', isOn('push-feed', 'customer-42'), isOn('push-feed', 'customer-42'));`;

export const flagInput = `$ node flags.js`;

export const flagPython = {
  code: `import hashlib

# One place that decides who gets the new code path. Changing the percent is a config
# change, not a deploy, so turning it off takes seconds.
FLAGS: dict[str, int] = {
    "push-feed": 20,  # percent of customers on the new push-based feed
}


def bucket(flag: str, user_id: str) -> int:
    # Same user + same flag -> always the same bucket from 0 to 99.
    digest = hashlib.sha256(f"{flag}:{user_id}".encode()).digest()
    return int.from_bytes(digest[:4], "big") % 100


def is_on(flag: str, user_id: str) -> bool:
    return bucket(flag, user_id) < FLAGS.get(flag, 0)


# Usage in the feed route:
# items = await push_feed(user.id) if is_on("push-feed", user.id) else await pull_feed(user.id)

on = sum(is_on("push-feed", f"customer-{i}") for i in range(10_000))
print("on for", on, "of 10000 customers")
print("customer-42 twice:", is_on("push-feed", "customer-42"), is_on("push-feed", "customer-42"))`,
  input: `$ python flags.py`,
  output: `on for 1970 of 10000 customers
customer-42 twice: False False`,
};

export const flagOutput = `on for 1970 of 10000 customers
customer-42 twice: false false`;
