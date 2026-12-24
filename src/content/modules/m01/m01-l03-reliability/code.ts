/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const timeoutCode = `import { enqueueRetry } from './retry-queue.js';

// A slow SMS provider must not hold our checkout hostage.
export async function sendOrderSms(phone: string, text: string): Promise<'sent' | 'queued'> {
  try {
    const res = await fetch('https://sms.example.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: \`Bearer \${process.env.SMS_API_KEY}\` },
      body: JSON.stringify({ to: phone, text }),
      signal: AbortSignal.timeout(2000), // give up after 2 seconds
    });
    if (!res.ok) throw new Error(\`sms provider answered \${res.status}\`);
    return 'sent';
  } catch (err) {
    // The order is already saved. The SMS can go later; the customer must not wait.
    console.warn('sms delayed:', (err as Error).message);
    await enqueueRetry({ phone, text });
    return 'queued';
  }
}`;

export const timeoutInput = `// SMS provider is taking 30 s to answer
await sendOrderSms('+8801700000000', 'Order #1042 confirmed');`;

export const timeoutOutput = `sms delayed: The operation was aborted due to timeout
'queued'   // returned after 2.0 s, not 30 s`;

export const timeoutPython = {
  code: `import os

import httpx

from .retry_queue import enqueue_retry

# A slow SMS provider must not hold our checkout hostage.
client = httpx.AsyncClient(timeout=httpx.Timeout(2.0))  # give up after 2 seconds


async def send_order_sms(phone: str, text: str) -> str:
    try:
        res = await client.post(
            "https://sms.example.com/v1/messages",
            headers={"authorization": f"Bearer {os.environ['SMS_API_KEY']}"},
            json={"to": phone, "text": text},
        )
        res.raise_for_status()
        return "sent"
    except httpx.HTTPError as err:
        # The order is already saved. The SMS can go later; the customer must not wait.
        print(f"sms delayed: {err!r}")
        await enqueue_retry({"phone": phone, "text": text})
        return "queued"`,
  input: `# SMS provider is taking 30 s to answer
await send_order_sms("+8801700000000", "Order #1042 confirmed")`,
  output: `sms delayed: ReadTimeout('timed out')
'queued'   # returned after 2.0 s, not 30 s`,
  note: '`httpx`-এ timeout না দিলে default 5 সেকেন্ড। অনেক library-তে default-এ কোনো timeout-ই থাকে না, তাই সবসময় নিজে লিখে দাও। `except httpx.HTTPError` timeout, connection-এর সমস্যা আর 4xx/5xx উত্তর (`raise_for_status`) সব ধরে।',
};

export const validationCode = `import express from 'express';
import { z } from 'zod';
import { products } from './db.js';

// What a product must look like. Anything else is rejected before it reaches the database.
const Product = z.object({
  name: z.string().trim().min(2).max(120),
  priceBdt: z.number().int().positive().max(1_000_000),
  stock: z.number().int().min(0),
});

const app = express();
app.use(express.json({ limit: '100kb' }));

app.post('/api/admin/products', async (req, res) => {
  const parsed = Product.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'invalid_product', issues: parsed.error.issues.map((i) => i.path.join('.')) });
    return;
  }
  const { insertedId } = await products.insertOne(parsed.data);
  res.status(201).json({ id: insertedId });
});`;

export const validationInput = `$ curl -s -X POST localhost:3000/api/admin/products \\
    -H 'content-type: application/json' \\
    -d '{"name":"","priceBdt":-5,"stock":"many"}'`;

export const validationOutput = `{"error":"invalid_product","issues":["name","priceBdt","stock"]}`;

export const validationPython = {
  code: `from fastapi import FastAPI
from pydantic import BaseModel, Field

from .db import products

app = FastAPI()


# What a product must look like. Anything else is rejected before it reaches the database.
class Product(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    price_bdt: int = Field(gt=0, le=1_000_000, alias="priceBdt")
    stock: int = Field(ge=0)


@app.post("/api/admin/products", status_code=201)
async def create_product(product: Product):
    result = await products.insert_one(product.model_dump(by_alias=True))
    return {"id": str(result.inserted_id)}`,
  input: validationInput,
  output: `{"detail":[{"type":"string_too_short","loc":["body","name"],...},
            {"type":"greater_than","loc":["body","priceBdt"],...},
            {"type":"int_parsing","loc":["body","stock"],...}]}
# HTTP 422`,
  note: 'FastAPI-তে আলাদা validation library লাগে না: function-এর parameter-এ Pydantic model দিলেই FastAPI body পরীক্ষা করে, আর ভুল হলে নিজে থেকে 422 status-এ কোন field কেন ভুল তা ফেরত দেয়। Output-এ `...` জায়গায় আসলে আরও কিছু field (msg, input) থাকে।',
};

export const invariantCode = `import pg from 'pg';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// Something that must always be true: every successful payment belongs to a confirmed order.
// If a bug or a crash breaks it, we want to know in minutes, not when a customer complains.
async function checkPaidOrders(): Promise<void> {
  const { rows } = await db.query(\`
    SELECT p.id, p.order_id
    FROM payments p
    LEFT JOIN orders o ON o.id = p.order_id AND o.status = 'confirmed'
    WHERE p.status = 'succeeded'
      AND p.created_at > now() - interval '1 day'
      AND o.id IS NULL\`);
  if (rows.length > 0) {
    console.error(\`ALERT: \${rows.length} paid payment(s) without a confirmed order\`, rows);
  } else {
    console.log('ok: every payment from the last day has a confirmed order');
  }
}

setInterval(() => void checkPaidOrders().catch((err) => console.error('check failed', err)), 5 * 60_000);
await checkPaidOrders();`;

export const invariantInput = `$ node check-paid-orders.js     # payment 881 succeeded, but the server crashed before saving the order`;

export const invariantOutput = `ALERT: 1 paid payment(s) without a confirmed order [ { id: 881, order_id: 1043 } ]`;

export const invariantPython = {
  code: `import asyncio
import os

import psycopg  # pip install "psycopg[binary]"

# Something that must always be true: every successful payment belongs to a confirmed order.
# If a bug or a crash breaks it, we want to know in minutes, not when a customer complains.
QUERY = """
    SELECT p.id, p.order_id
    FROM payments p
    LEFT JOIN orders o ON o.id = p.order_id AND o.status = 'confirmed'
    WHERE p.status = 'succeeded'
      AND p.created_at > now() - interval '1 day'
      AND o.id IS NULL
"""


async def check_paid_orders() -> None:
    async with await psycopg.AsyncConnection.connect(os.environ["DATABASE_URL"]) as conn:
        rows = await (await conn.execute(QUERY)).fetchall()
    if rows:
        print(f"ALERT: {len(rows)} paid payment(s) without a confirmed order {rows}")
    else:
        print("ok: every payment from the last day has a confirmed order")


async def main() -> None:
    while True:
        try:
            await check_paid_orders()
        except Exception as err:  # keep checking even if one run fails
            print(f"check failed: {err!r}")
        await asyncio.sleep(5 * 60)


asyncio.run(main())`,
  input: `$ python check_paid_orders.py     # payment 881 succeeded, but the server crashed before saving the order`,
  output: `ALERT: 1 paid payment(s) without a confirmed order [(881, 1043)]`,
};
