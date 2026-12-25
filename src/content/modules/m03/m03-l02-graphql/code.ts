/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const basicsCode = `import express from 'express';
import { buildSchema, graphql } from 'graphql';

// The schema: every type, field and argument the API offers
const schema = buildSchema(\`
  type Seller { id: ID!, name: String!, rating: Float! }
  type Review { stars: Int!, text: String! }
  type Product {
    id: ID!
    name: String!
    price: Int!
    description: String!
    seller: Seller!
    reviews(first: Int = 3): [Review!]!
  }
  type Query { product(id: ID!): Product }
  type Mutation { addReview(productId: ID!, stars: Int!, text: String!): Review! }
\`);

type ProductRow = { id: string; name: string; price: number; description: string; sellerId: string };
const sellers: Record<string, { id: string; name: string; rating: number }> = { 9: { id: '9', name: 'Dhaka Shoe House', rating: 4.6 } };
const products: Record<string, ProductRow> = { 42: { id: '42', name: 'Running shoe', price: 2499, description: 'Light mesh shoe for daily runs.', sellerId: '9' } };
const reviews: Record<string, { stars: number; text: string }[]> = {
  42: [{ stars: 5, text: 'Very comfortable' }, { stars: 4, text: 'Good value' }, { stars: 3, text: 'Runs small' }, { stars: 5, text: 'Great' }],
};

// Resolvers: one function per field that is not a plain property of the parent object
type Fields = Record<string, { resolve?: (parent: never, args: never) => unknown }>;
const fields = (type: string) => (schema.getType(type) as unknown as { getFields(): Fields }).getFields();
fields('Query').product!.resolve = (_: unknown, { id }: { id: string }) => products[id] ?? null;
fields('Product').seller!.resolve = (p: ProductRow) => sellers[p.sellerId];
fields('Product').reviews!.resolve = (p: ProductRow, { first }: { first: number }) => (reviews[p.id] ?? []).slice(0, first);
fields('Mutation').addReview!.resolve = (_: unknown, a: { productId: string; stars: number; text: string }) => {
  const review = { stars: a.stars, text: a.text };
  (reviews[a.productId] ??= []).unshift(review);
  return review;
};

const app = express();
app.use(express.json());
// One endpoint for everything; the query in the body says what to fetch
app.post('/graphql', async (req, res) => {
  res.json(await graphql({ schema, source: req.body.query, variableValues: req.body.variables }));
});
const server = app.listen(4991);

async function ask(label: string, query: string, variables?: object) {
  const res = await fetch('http://127.0.0.1:4991/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const text = await res.text();
  console.log(\`\${label} (\${res.status}, \${text.length} bytes)\\n  \${text}\`);
}

// The web page wants a lot; the mobile list wants little. Same endpoint, different shapes.
await ask('web page', '{ product(id: 42) { name price description seller { name rating } reviews(first: 3) { stars text } } }');
await ask('mobile list', '{ product(id: 42) { name price } }');
await ask('mutation', 'mutation($t: String!) { addReview(productId: 42, stars: 5, text: $t) { stars text } }', { t: 'Fast delivery' });
await ask('after it', '{ product(id: 42) { reviews(first: 1) { text } } }');
await ask('typo', '{ product(id: 42) { name colour } }');
server.close();`;

export const basicsInput = `$ npx tsx basics.ts     # npm i express graphql`;

export const basicsOutput = `web page (200, 269 bytes)
  {"data":{"product":{"name":"Running shoe","price":2499,"description":"Light mesh shoe for daily runs.","seller":{"name":"Dhaka Shoe House","rating":4.6},"reviews":[{"stars":5,"text":"Very comfortable"},{"stars":4,"text":"Good value"},{"stars":3,"text":"Runs small"}]}}}
mobile list (200, 57 bytes)
  {"data":{"product":{"name":"Running shoe","price":2499}}}
mutation (200, 57 bytes)
  {"data":{"addReview":{"stars":5,"text":"Fast delivery"}}}
after it (200, 59 bytes)
  {"data":{"product":{"reviews":[{"text":"Fast delivery"}]}}}
typo (200, 114 bytes)
  {"errors":[{"message":"Cannot query field \\"colour\\" on type \\"Product\\".","locations":[{"line":1,"column":26}]}]}`;

export const basicsPython = {
  code: `import threading
import time

import httpx
import strawberry
import uvicorn
from fastapi import FastAPI
from strawberry.fastapi import GraphQLRouter

sellers = {"9": {"id": "9", "name": "Dhaka Shoe House", "rating": 4.6}}
products = {"42": {"id": "42", "name": "Running shoe", "price": 2499, "description": "Light mesh shoe for daily runs.", "seller_id": "9"}}
reviews = {"42": [{"stars": 5, "text": "Very comfortable"}, {"stars": 4, "text": "Good value"}, {"stars": 3, "text": "Runs small"}, {"stars": 5, "text": "Great"}]}


# The schema comes from these classes; methods are the resolvers
@strawberry.type
class Seller:
    id: strawberry.ID
    name: str
    rating: float


@strawberry.type
class Review:
    stars: int
    text: str


@strawberry.type
class Product:
    id: strawberry.ID
    name: str
    price: int
    description: str
    seller_id: strawberry.Private[str]

    @strawberry.field
    def seller(self) -> Seller:
        return Seller(**sellers[self.seller_id])

    @strawberry.field
    def reviews(self, first: int = 3) -> list[Review]:
        return [Review(**r) for r in reviews.get(self.id, [])[:first]]


@strawberry.type
class Query:
    @strawberry.field
    def product(self, id: strawberry.ID) -> Product | None:
        row = products.get(id)
        return Product(**row) if row else None


@strawberry.type
class Mutation:
    @strawberry.mutation
    def add_review(self, product_id: strawberry.ID, stars: int, text: str) -> Review:
        reviews.setdefault(product_id, []).insert(0, {"stars": stars, "text": text})
        return Review(stars=stars, text=text)


app = FastAPI()
# One endpoint for everything; the query in the body says what to fetch
app.include_router(GraphQLRouter(strawberry.Schema(query=Query, mutation=Mutation)), prefix="/graphql")

server = uvicorn.Server(uvicorn.Config(app, port=4992, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

client = httpx.Client()


def ask(label: str, query: str, variables: dict | None = None) -> None:
    res = client.post("http://127.0.0.1:4992/graphql", json={"query": query, "variables": variables})
    print(f"{label} ({res.status_code}, {len(res.content)} bytes)\\n  {res.text}")


# The web page wants a lot; the mobile list wants little. Same endpoint, different shapes.
ask("web page", "{ product(id: 42) { name price description seller { name rating } reviews(first: 3) { stars text } } }")
ask("mobile list", "{ product(id: 42) { name price } }")
ask("mutation", "mutation($t: String!) { addReview(productId: 42, stars: 5, text: $t) { stars text } }", {"t": "Fast delivery"})
ask("after it", "{ product(id: 42) { reviews(first: 1) { text } } }")
ask("typo", "{ product(id: 42) { name colour } }")`,
  input: `$ python basics.py     # pip install "strawberry-graphql[fastapi]" uvicorn httpx`,
  output: `web page (200, 269 bytes)
  {"data":{"product":{"name":"Running shoe","price":2499,"description":"Light mesh shoe for daily runs.","seller":{"name":"Dhaka Shoe House","rating":4.6},"reviews":[{"stars":5,"text":"Very comfortable"},{"stars":4,"text":"Good value"},{"stars":3,"text":"Runs small"}]}}}
mobile list (200, 57 bytes)
  {"data":{"product":{"name":"Running shoe","price":2499}}}
mutation (200, 57 bytes)
  {"data":{"addReview":{"stars":5,"text":"Fast delivery"}}}
after it (200, 59 bytes)
  {"data":{"product":{"reviews":[{"text":"Fast delivery"}]}}}
typo (200, 122 bytes)
  {"data":null,"errors":[{"message":"Cannot query field 'colour' on type 'Product'.","locations":[{"line":1,"column":26}]}]}`,
  note: `Strawberry-তে schema আসে Python class আর type থেকে, আলাদা SDL লিখতে হয় না। Field-এর নাম add_review লিখলেও schema-তে addReview হয়। ভুল field-এ strawberry "data": null-ও পাঠায়; graphql-js data বাদ দেয়। দুটোই spec মানে।`,
};

export const nplus1Code = `import { buildSchema, graphql } from 'graphql';

const schema = buildSchema(\`
  type Seller { id: ID!, name: String! }
  type Product { id: ID!, name: String!, seller: Seller! }
  type Query { products: [Product!]! }
\`);

// A fake database: a pool of 5 connections, every query takes about 20 ms, and we count them
let queries = 0;
let lastSql = '';
const sellerRows = new Map(Array.from({ length: 5 }, (_, i) => [String(i + 1), { id: String(i + 1), name: \`Seller \${i + 1}\` }]));
const productRows = Array.from({ length: 20 }, (_, i) => ({ id: String(100 + i), name: \`Product \${i}\`, sellerId: String((i % 5) + 1) }));
const POOL = 5;
let busy = 0;
const waiting: (() => void)[] = [];
async function db<T>(sql: string, result: T): Promise<T> {
  if (busy === POOL) await new Promise<void>((r) => waiting.push(r)); // wait for a free connection
  busy++;
  queries++;
  lastSql = sql;
  await new Promise((r) => setTimeout(r, 20));
  busy--;
  waiting.shift()?.();
  return result;
}

// A tiny DataLoader: collect every key asked for in this tick, then load them all in one query
function makeSellerLoader() {
  let pending: { id: string; resolve: (s: unknown) => void }[] = [];
  return (id: string) =>
    new Promise((resolve) => {
      pending.push({ id, resolve });
      if (pending.length === 1)
        queueMicrotask(async () => {
          const batch = pending;
          pending = [];
          const ids = [...new Set(batch.map((b) => b.id))];
          const rows = await db(\`SELECT * FROM sellers WHERE id IN (\${ids.join(',')})\`, ids.map((i) => sellerRows.get(i)));
          for (const b of batch) b.resolve(rows.find((r) => r?.id === b.id));
        });
    });
}

type Fields = Record<string, { resolve?: (parent: never, args: never, ctx: never) => unknown }>;
const fields = (type: string) => (schema.getType(type) as unknown as { getFields(): Fields }).getFields();
fields('Query').products!.resolve = () => db('SELECT * FROM products LIMIT 20', productRows);

const query = '{ products { name seller { name } } }';
for (const batching of [false, true]) {
  const loadSeller = makeSellerLoader(); // one loader per request, so caches never leak between users
  fields('Product').seller!.resolve = (p: { sellerId: string }) =>
    batching ? loadSeller(p.sellerId) : db(\`SELECT * FROM sellers WHERE id = \${p.sellerId}\`, sellerRows.get(p.sellerId));
  queries = 0;
  const start = performance.now();
  const result = await graphql({ schema, source: query });
  const count = (result.data as { products: unknown[] }).products.length;
  console.log(\`\${batching ? 'with loader' : 'naive      '}: \${count} products, \${queries} database queries, \${Math.round(performance.now() - start)} ms\`);
  console.log(\`  last query: \${lastSql}\`);
}`;

export const nplus1Input = `$ npx tsx nplus1.ts     # npm i graphql`;

export const nplus1Output = `naive      : 20 products, 21 database queries, 155 ms
  last query: SELECT * FROM sellers WHERE id = 5
with loader: 20 products, 2 database queries, 60 ms
  last query: SELECT * FROM sellers WHERE id IN (1,2,3,4,5)`;

export const nplus1Python = {
  code: `import asyncio
import time

import strawberry
from strawberry.dataloader import DataLoader

# A fake database: a pool of 5 connections, every query takes about 20 ms, and we count them
queries = 0
last_sql = ""
seller_rows = {str(i + 1): {"id": str(i + 1), "name": f"Seller {i + 1}"} for i in range(5)}
product_rows = [{"id": str(100 + i), "name": f"Product {i}", "seller_id": str(i % 5 + 1)} for i in range(20)]


pool = asyncio.Semaphore(5)


async def db(sql: str, result):
    global queries, last_sql
    async with pool:  # wait for a free connection
        queries += 1
        last_sql = sql
        await asyncio.sleep(0.02)
    return result


# Strawberry's DataLoader collects every key asked for in this tick and calls this once
async def load_sellers(ids: list[str]) -> list[dict]:
    unique = sorted(set(ids), key=ids.index)
    await db(f"SELECT * FROM sellers WHERE id IN ({','.join(unique)})", None)
    return [seller_rows[i] for i in ids]


@strawberry.type
class Seller:
    id: strawberry.ID
    name: str


@strawberry.type
class Product:
    id: strawberry.ID
    name: str
    seller_id: strawberry.Private[str]

    @strawberry.field
    async def seller(self, info: strawberry.Info) -> Seller:
        if info.context["batching"]:
            row = await info.context["seller_loader"].load(self.seller_id)
        else:
            row = await db(f"SELECT * FROM sellers WHERE id = {self.seller_id}", seller_rows[self.seller_id])
        return Seller(**row)


@strawberry.type
class Query:
    @strawberry.field
    async def products(self) -> list[Product]:
        rows = await db("SELECT * FROM products LIMIT 20", product_rows)
        return [Product(**r) for r in rows]


schema = strawberry.Schema(query=Query)


async def main() -> None:
    global queries
    for batching in (False, True):
        # One loader per request, so caches never leak between users
        context = {"batching": batching, "seller_loader": DataLoader(load_fn=load_sellers)}
        queries = 0
        start = time.perf_counter()
        result = await schema.execute("{ products { name seller { name } } }", context_value=context)
        count = len(result.data["products"])
        label = "with loader" if batching else "naive      "
        print(f"{label}: {count} products, {queries} database queries, {round((time.perf_counter() - start) * 1000)} ms")
        print(f"  last query: {last_sql}")


asyncio.run(main())`,
  input: `$ python nplus1.py`,
  output: `naive      : 20 products, 21 database queries, 152 ms
  last query: SELECT * FROM sellers WHERE id = 5
with loader: 20 products, 2 database queries, 62 ms
  last query: SELECT * FROM sellers WHERE id IN (1,2,3,4,5)`,
  note: `Strawberry-র নিজের DataLoader আছে; load_sellers-কে একবারে সব id-র list দেয়। Node-এ এখানে ছোট একটা loader হাতে লেখা, ভেতরটা বোঝাতে; আসল project-এ dataloader package ব্যবহার করো।`,
};

export const limitsCode = `import { buildSchema, graphql, parse, type SelectionSetNode } from 'graphql';

const schema = buildSchema(\`
  type User { name: String!, orders(first: Int = 10): [Order!]! }
  type Order { id: ID!, total: Int!, buyer: User!, tracking: String }
  type Query { me: User! }
\`);

// Every order points back to its buyer, so a client can nest forever
const me = { name: 'Rahim' };
const orders = Array.from({ length: 10 }, (_, i) => ({ id: String(1000 + i), total: 500 + i * 100 }));
type Fields = Record<string, { resolve?: (parent: never, args: never) => unknown }>;
const fields = (type: string) => (schema.getType(type) as unknown as { getFields(): Fields }).getFields();
fields('Query').me!.resolve = () => me;
fields('User').orders!.resolve = (_: unknown, { first }: { first: number }) => orders.slice(0, first);
fields('Order').buyer!.resolve = () => me;
fields('Order').tracking!.resolve = (o: { id: string }) => {
  if (o.id === '1001') throw new Error('Courier API timed out');
  return \`TRK-\${o.id}\`;
};

// Check the query before running it: how deep does it go?
function depth(set: SelectionSetNode | undefined): number {
  if (!set) return 0;
  return 1 + Math.max(0, ...set.selections.map((s) => ('selectionSet' in s ? depth(s.selectionSet) : 0)));
}
const MAX_DEPTH = 5;

async function run(label: string, source: string) {
  const doc = parse(source);
  const op = doc.definitions[0] as { selectionSet: SelectionSetNode };
  const d = depth(op.selectionSet);
  if (d > MAX_DEPTH) return console.log(\`\${label}: depth \${d} > \${MAX_DEPTH}, rejected before any resolver ran\`);
  const result = await graphql({ schema, source });
  const list = (result.data as { me: { orders: unknown[] } } | null)?.me.orders ?? [];
  console.log(\`\${label}: depth \${d}, \${list.length} orders, errors: \${result.errors?.map((e) => \`\${e.message} at \${e.path?.join('.')}\`).join('; ') ?? 'none'}\`);
  if (label === 'partial') console.log(\`  \${JSON.stringify(list.slice(0, 3))}\`);
}

await run('normal', '{ me { name orders(first: 3) { id total } } }');
await run('partial', '{ me { orders(first: 3) { id tracking } } }');
await run('nested', '{ me { orders { buyer { orders { buyer { orders { buyer { orders { id } } } } } } } } }');`;

export const limitsInput = `$ npx tsx limits.ts`;

export const limitsOutput = `normal: depth 3, 3 orders, errors: none
partial: depth 3, 3 orders, errors: Courier API timed out at me.orders.1.tracking
  [{"id":"1000","tracking":"TRK-1000"},{"id":"1001","tracking":null},{"id":"1002","tracking":"TRK-1002"}]
nested: depth 9 > 5, rejected before any resolver ran`;

export const limitsPython = {
  code: `import asyncio

import strawberry
from strawberry.extensions import QueryDepthLimiter

orders = [{"id": str(1000 + i), "total": 500 + i * 100} for i in range(10)]


@strawberry.type
class Order:
    id: strawberry.ID
    total: int

    # Every order points back to its buyer, so a client can nest forever
    @strawberry.field
    def buyer(self) -> "User":
        return User(name="Rahim")

    @strawberry.field
    def tracking(self) -> str | None:
        if self.id == "1001":
            raise Exception("Courier API timed out")
        return f"TRK-{self.id}"


@strawberry.type
class User:
    name: str

    @strawberry.field
    def orders(self, first: int = 10) -> list[Order]:
        return [Order(**o) for o in orders[:first]]


@strawberry.type
class Query:
    @strawberry.field
    def me(self) -> User:
        return User(name="Rahim")


# Check the query before running it: queries deeper than 5 are refused
schema = strawberry.Schema(query=Query, extensions=[QueryDepthLimiter(max_depth=5)])


async def run(label: str, source: str) -> None:
    result = await schema.execute(source)
    data = result.data["me"]["orders"] if result.data else []
    errors = "; ".join(e.message + (f" at {'.'.join(map(str, e.path))}" if e.path else "") for e in result.errors or []) or "none"
    print(f"{label}: {len(data)} orders, errors: {errors}")
    if label == "partial":
        print(f"  {data[:3]}")


asyncio.run(run("normal", "{ me { name orders(first: 3) { id total } } }"))
asyncio.run(run("partial", "{ me { orders(first: 3) { id tracking } } }"))
asyncio.run(run("nested", "{ me { orders { buyer { orders { buyer { orders { buyer { orders { id } } } } } } } } }"))`,
  input: `$ python limits.py`,
  output: `normal: 3 orders, errors: none
partial: 3 orders, errors: Courier API timed out at me.orders.1.tracking
  [{'id': '1000', 'tracking': 'TRK-1000'}, {'id': '1001', 'tracking': None}, {'id': '1002', 'tracking': 'TRK-1002'}]
nested: 0 orders, errors: 'anonymous' exceeds maximum operation depth of 5`,
  note: `Strawberry-র QueryDepthLimiter extension নিজেই গভীরতা মাপে; তার গোনার নিয়ম Node version-এর হাতে লেখা নিয়মের থেকে সামান্য আলাদা হতে পারে, কিন্তু কাজ একই: resolver চালানোর আগেই বাতিল।`,
};
