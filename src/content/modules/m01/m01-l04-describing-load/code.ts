/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const logsCode = `import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

// Each access log line: "2026-12-24T20:15:03Z GET /api/products/42 200 38ms"
const perSecond = new Map<string, number>();
let reads = 0;
let writes = 0;
const perRoute = new Map<string, number>();

const lines = createInterface({ input: createReadStream('access.log') });
for await (const line of lines) {
  const [time, method, path] = line.split(' ');
  if (!time || !method || !path) continue;
  const second = time.slice(0, 19); // drop the "Z"
  perSecond.set(second, (perSecond.get(second) ?? 0) + 1);
  if (method === 'GET') reads++;
  else writes++;
  // Group /api/products/42 and /api/products/77 as one route.
  const route = path.replace(/\\/\\d+/g, '/:id');
  perRoute.set(route, (perRoute.get(route) ?? 0) + 1);
}

const counts = [...perSecond.values()];
const total = counts.reduce((a, b) => a + b, 0);
console.log('busiest second :', Math.max(...counts), 'req/s');
console.log('average        :', (total / counts.length).toFixed(1), 'req/s (seconds with traffic)');
console.log('read : write   :', \`\${Math.round(reads / Math.max(writes, 1))} : 1\`);
console.log('top routes     :', [...perRoute].sort((a, b) => b[1] - a[1]).slice(0, 3));`;

export const logsInput = `$ node load-report.js     # one evening of access.log, 8 pm to 11 pm`;

export const logsOutput = `busiest second : 41 req/s
average        : 6.3 req/s (seconds with traffic)
read : write   : 37 : 1
top routes     : [ [ '/api/products/:id', 31842 ], [ '/api/products', 20517 ], [ '/api/cart', 9120 ] ]`;

export const logsPython = {
  code: `import re
from collections import Counter

# Each access log line: "2026-12-24T20:15:03Z GET /api/products/42 200 38ms"
per_second: Counter[str] = Counter()
per_route: Counter[str] = Counter()
reads = writes = 0

with open("access.log", encoding="utf-8") as log:
    for line in log:
        parts = line.split(" ")
        if len(parts) < 3:
            continue
        time, method, path = parts[0], parts[1], parts[2]
        per_second[time[:19]] += 1  # drop the "Z"
        if method == "GET":
            reads += 1
        else:
            writes += 1
        # Group /api/products/42 and /api/products/77 as one route.
        per_route[re.sub(r"/\\d+", "/:id", path)] += 1

total = sum(per_second.values())
print("busiest second :", max(per_second.values()), "req/s")
print(f"average        : {total / len(per_second):.1f} req/s (seconds with traffic)")
print(f"read : write   : {round(reads / max(writes, 1))} : 1")
print("top routes     :", per_route.most_common(3))`,
  input: `$ python load_report.py     # one evening of access.log, 8 pm to 11 pm`,
  output: `busiest second : 41 req/s
average        : 6.3 req/s (seconds with traffic)
read : write   : 37 : 1
top routes     : [('/api/products/:id', 31842), ('/api/products', 20517), ('/api/cart', 9120)]`,
};

export const pushCode = `import { createClient } from 'redis';
import { db } from './db.js';

const redis = await createClient({ url: process.env.REDIS_URL }).connect();
const FEED_LENGTH = 500; // keep only the newest 500 entries per customer

// Push: do the work when a seller posts, so opening the feed is one read.
export async function fanOutNewProduct(sellerId: string, productId: string): Promise<number> {
  const followers = await db.followerIds(sellerId); // e.g. 5,000 customer ids
  const batch = redis.multi();
  for (const customerId of followers) {
    const key = \`feed:\${customerId}\`;
    batch.lPush(key, productId);
    batch.lTrim(key, 0, FEED_LENGTH - 1);
  }
  await batch.exec(); // one round trip for the whole batch
  return followers.length;
}

export async function readFeed(customerId: string, count = 20): Promise<string[]> {
  return redis.lRange(\`feed:\${customerId}\`, 0, count - 1);
}`;

export const pushInput = `await fanOutNewProduct('seller-77', 'p-90211');   // seller with 5,000 followers
await readFeed('customer-12');`;

export const pushOutput = `5000
[ 'p-90211', 'p-90188', 'p-90150', ... ]   // newest first`;

export const pushPython = {
  code: `import os

import redis.asyncio as redis

from .db import follower_ids

r = redis.from_url(os.environ["REDIS_URL"], decode_responses=True)
FEED_LENGTH = 500  # keep only the newest 500 entries per customer


# Push: do the work when a seller posts, so opening the feed is one read.
async def fan_out_new_product(seller_id: str, product_id: str) -> int:
    followers = await follower_ids(seller_id)  # e.g. 5,000 customer ids
    async with r.pipeline(transaction=True) as batch:
        for customer_id in followers:
            key = f"feed:{customer_id}"
            batch.lpush(key, product_id)
            batch.ltrim(key, 0, FEED_LENGTH - 1)
        await batch.execute()  # one round trip for the whole batch
    return len(followers)


async def read_feed(customer_id: str, count: int = 20) -> list[str]:
    return await r.lrange(f"feed:{customer_id}", 0, count - 1)`,
  input: `await fan_out_new_product("seller-77", "p-90211")   # seller with 5,000 followers
await read_feed("customer-12")`,
  output: `5000
['p-90211', 'p-90188', 'p-90150', ...]   # newest first`,
};

export const hybridCode = `import { db } from './db.js';
import { readFeed } from './feed-push.js';

const BIG_SELLER_FOLLOWERS = 100_000;

// Hybrid: big sellers are not pushed; their newest products are merged in when the feed opens.
export async function homeFeed(customerId: string): Promise<{ id: string; postedAt: number }[]> {
  const [pushedIds, bigSellers] = await Promise.all([
    readFeed(customerId, 50),
    db.followedSellers(customerId, { minFollowers: BIG_SELLER_FOLLOWERS }), // usually 0 to 3 sellers
  ]);
  const [pushed, pulled] = await Promise.all([
    db.productsByIds(pushedIds),
    db.latestProducts(bigSellers.map((s) => s.id), { limit: 20 }),
  ]);
  return [...pushed, ...pulled].sort((a, b) => b.postedAt - a.postedAt).slice(0, 20);
}`;

export const hybridInput = `await homeFeed('customer-12');   // follows 48 ordinary sellers and 2 big brands`;

export const hybridOutput = `[
  { id: 'p-90311', postedAt: 1766596510 },   // from a big brand, pulled now
  { id: 'p-90211', postedAt: 1766596402 },   // pushed earlier
  ... 18 more
]`;

export const hybridPython = {
  code: `import asyncio

from .db import followed_sellers, latest_products, products_by_ids
from .feed_push import read_feed

BIG_SELLER_FOLLOWERS = 100_000


# Hybrid: big sellers are not pushed; their newest products are merged in when the feed opens.
async def home_feed(customer_id: str) -> list[dict]:
    pushed_ids, big_sellers = await asyncio.gather(
        read_feed(customer_id, 50),
        followed_sellers(customer_id, min_followers=BIG_SELLER_FOLLOWERS),  # usually 0 to 3
    )
    pushed, pulled = await asyncio.gather(
        products_by_ids(pushed_ids),
        latest_products([s["id"] for s in big_sellers], limit=20),
    )
    return sorted(pushed + pulled, key=lambda p: p["posted_at"], reverse=True)[:20]`,
  input: `await home_feed("customer-12")   # follows 48 ordinary sellers and 2 big brands`,
  output: `[{'id': 'p-90311', 'posted_at': 1766596510},   # from a big brand, pulled now
 {'id': 'p-90211', 'posted_at': 1766596402},   # pushed earlier
 ... 18 more]`,
};
