/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const productsCode = `import express, { type Response } from 'express';

type Product = { id: number; name: string; category: string; price: number };
const products = new Map<number, Product>([
  [42, { id: 42, name: 'Running shoe', category: 'shoes', price: 2499 }],
  [43, { id: 43, name: 'Leather sandal', category: 'shoes', price: 1800 }],
  [44, { id: 44, name: 'Cotton panjabi', category: 'clothing', price: 3200 }],
]);
let nextId = 45;

// One error shape for the whole API (RFC 9457 "problem details")
function problem(res: Response, status: number, title: string, errors?: Record<string, string>) {
  res.status(status).type('application/problem+json').json({ status, title, ...(errors && { errors }) });
}

// Full validation: used by POST and PUT, where the client sends the whole product
function check(body: Partial<Product>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (typeof body.name !== 'string' || body.name.trim() === '') errors.name = 'required';
  if (typeof body.category !== 'string') errors.category = 'required';
  if (typeof body.price !== 'number' || body.price <= 0) errors.price = 'must be a positive number';
  return errors;
}

const app = express();
app.use(express.json());

// Collection: filter and sort with query parameters, never with new URLs
app.get('/products', (req, res) => {
  const { category, max_price, sort } = req.query as Record<string, string | undefined>;
  let list = [...products.values()];
  if (category) list = list.filter((p) => p.category === category);
  if (max_price) list = list.filter((p) => p.price <= Number(max_price));
  if (sort === 'price') list.sort((a, b) => a.price - b.price);
  if (sort === '-price') list.sort((a, b) => b.price - a.price);
  res.json({ items: list });
});

app.get('/products/:id', (req, res) => {
  const p = products.get(Number(req.params.id));
  if (!p) return problem(res, 404, 'Product not found');
  res.json(p);
});

app.post('/products', (req, res) => {
  const errors = check(req.body);
  if (Object.keys(errors).length) return problem(res, 422, 'Invalid product', errors);
  const p = { id: nextId++, name: req.body.name, category: req.body.category, price: req.body.price };
  products.set(p.id, p);
  res.status(201).location(\`/products/\${p.id}\`).json(p);
});

// PUT replaces the whole product: a missing field is an error, not "keep the old value"
app.put('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!products.has(id)) return problem(res, 404, 'Product not found');
  const errors = check(req.body);
  if (Object.keys(errors).length) return problem(res, 422, 'Invalid product', errors);
  const p = { id, name: req.body.name, category: req.body.category, price: req.body.price };
  products.set(id, p);
  res.json(p);
});

// PATCH changes only the fields that are sent, and only fields a client may change
app.patch('/products/:id', (req, res) => {
  const p = products.get(Number(req.params.id));
  if (!p) return problem(res, 404, 'Product not found');
  const { name, category, price } = req.body as Partial<Product>;
  const updated = { ...p, ...(name !== undefined && { name }), ...(category !== undefined && { category }), ...(price !== undefined && { price }) };
  const errors = check(updated);
  if (Object.keys(errors).length) return problem(res, 422, 'Invalid product', errors);
  products.set(p.id, updated);
  res.json(updated);
});

app.delete('/products/:id', (req, res) => {
  if (!products.delete(Number(req.params.id))) return problem(res, 404, 'Product not found');
  res.status(204).end();
});

const server = app.listen(4981);

// --- A client trying the API ---
async function call(method: string, path: string, body?: object) {
  const res = await fetch(\`http://127.0.0.1:4981\${path}\`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const location = res.headers.get('location');
  console.log(\`\${method.padEnd(6)} \${path.padEnd(42)} \${res.status}\${location ? \` Location: \${location}\` : ''}\`);
  if (text) console.log(\`       \${text}\`);
}

await call('GET', '/products?category=shoes&max_price=2000');
await call('GET', '/products/99');
await call('POST', '/products', { name: 'Silk saree', category: 'clothing', price: 0 });
await call('POST', '/products', { name: 'Silk saree', category: 'clothing', price: 5500 });
await call('PATCH', '/products/42', { price: 2299 });
await call('PUT', '/products/42', { price: 2199 });
await call('DELETE', '/products/43');
await call('DELETE', '/products/43');
server.close();`;

export const productsInput = `$ npx tsx products.ts     # npm i express`;

export const productsOutput = `GET    /products?category=shoes&max_price=2000    200
       {"items":[{"id":43,"name":"Leather sandal","category":"shoes","price":1800}]}
GET    /products/99                               404
       {"status":404,"title":"Product not found"}
POST   /products                                  422
       {"status":422,"title":"Invalid product","errors":{"price":"must be a positive number"}}
POST   /products                                  201 Location: /products/45
       {"id":45,"name":"Silk saree","category":"clothing","price":5500}
PATCH  /products/42                               200
       {"id":42,"name":"Running shoe","category":"shoes","price":2299}
PUT    /products/42                               422
       {"status":422,"title":"Invalid product","errors":{"name":"required","category":"required"}}
DELETE /products/43                               204
DELETE /products/43                               404
       {"status":404,"title":"Product not found"}`;

export const productsPython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse

products = {
    42: {"id": 42, "name": "Running shoe", "category": "shoes", "price": 2499},
    43: {"id": 43, "name": "Leather sandal", "category": "shoes", "price": 1800},
    44: {"id": 44, "name": "Cotton panjabi", "category": "clothing", "price": 3200},
}
next_id = 45


# One error shape for the whole API (RFC 9457 "problem details")
def problem(status: int, title: str, errors: dict | None = None) -> JSONResponse:
    body = {"status": status, "title": title, **({"errors": errors} if errors else {})}
    return JSONResponse(body, status_code=status, media_type="application/problem+json")


# Full validation: used by POST and PUT, where the client sends the whole product
def check(body: dict) -> dict:
    errors = {}
    if not isinstance(body.get("name"), str) or not body["name"].strip():
        errors["name"] = "required"
    if not isinstance(body.get("category"), str):
        errors["category"] = "required"
    price = body.get("price")
    if not isinstance(price, (int, float)) or isinstance(price, bool) or price <= 0:
        errors["price"] = "must be a positive number"
    return errors


app = FastAPI()


# Collection: filter and sort with query parameters, never with new URLs
@app.get("/products")
def list_products(category: str | None = None, max_price: float | None = None, sort: str | None = None):
    items = list(products.values())
    if category:
        items = [p for p in items if p["category"] == category]
    if max_price is not None:
        items = [p for p in items if p["price"] <= max_price]
    if sort in ("price", "-price"):
        items.sort(key=lambda p: p["price"], reverse=sort == "-price")
    return {"items": items}


@app.get("/products/{pid}")
def get_product(pid: int):
    return products.get(pid) or problem(404, "Product not found")


@app.post("/products")
async def create_product(request: Request):
    global next_id
    body = await request.json()
    if errors := check(body):
        return problem(422, "Invalid product", errors)
    p = {"id": next_id, "name": body["name"], "category": body["category"], "price": body["price"]}
    products[next_id] = p
    next_id += 1
    return JSONResponse(p, status_code=201, headers={"Location": f"/products/{p['id']}"})


# PUT replaces the whole product: a missing field is an error, not "keep the old value"
@app.put("/products/{pid}")
async def replace_product(pid: int, request: Request):
    if pid not in products:
        return problem(404, "Product not found")
    body = await request.json()
    if errors := check(body):
        return problem(422, "Invalid product", errors)
    products[pid] = {"id": pid, "name": body["name"], "category": body["category"], "price": body["price"]}
    return products[pid]


# PATCH changes only the fields that are sent, and only fields a client may change
@app.patch("/products/{pid}")
async def update_product(pid: int, request: Request):
    if pid not in products:
        return problem(404, "Product not found")
    body = await request.json()
    allowed = {k: v for k, v in body.items() if k in ("name", "category", "price")}
    updated = {**products[pid], **allowed}
    if errors := check(updated):
        return problem(422, "Invalid product", errors)
    products[pid] = updated
    return updated


@app.delete("/products/{pid}")
def delete_product(pid: int):
    if products.pop(pid, None) is None:
        return problem(404, "Product not found")
    return Response(status_code=204)


server = uvicorn.Server(uvicorn.Config(app, port=4982, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

# --- A client trying the API ---
client = httpx.Client(base_url="http://127.0.0.1:4982")


def call(method: str, path: str, body: dict | None = None) -> None:
    res = client.request(method, path, json=body)
    location = res.headers.get("location")
    print(f"{method:<6} {path:<42} {res.status_code}" + (f" Location: {location}" if location else ""))
    if res.content:
        print(f"       {res.text}")


call("GET", "/products?category=shoes&max_price=2000")
call("GET", "/products/99")
call("POST", "/products", {"name": "Silk saree", "category": "clothing", "price": 0})
call("POST", "/products", {"name": "Silk saree", "category": "clothing", "price": 5500})
call("PATCH", "/products/42", {"price": 2299})
call("PUT", "/products/42", {"price": 2199})
call("DELETE", "/products/43")
call("DELETE", "/products/43")`,
  input: `$ python products.py     # pip install fastapi uvicorn httpx`,
  output: `GET    /products?category=shoes&max_price=2000    200
       {"items":[{"id":43,"name":"Leather sandal","category":"shoes","price":1800}]}
GET    /products/99                               404
       {"status":404,"title":"Product not found"}
POST   /products                                  422
       {"status":422,"title":"Invalid product","errors":{"price":"must be a positive number"}}
POST   /products                                  201 Location: /products/45
       {"id":45,"name":"Silk saree","category":"clothing","price":5500}
PATCH  /products/42                               200
       {"id":42,"name":"Running shoe","category":"shoes","price":2299}
PUT    /products/42                               422
       {"status":422,"title":"Invalid product","errors":{"name":"required","category":"required"}}
DELETE /products/43                               204
DELETE /products/43                               404
       {"status":404,"title":"Product not found"}`,
  note: `FastAPI সাধারণত pydantic model দিয়ে নিজেই body যাচাই করে আর নিজের আকারের 422 দেয় (code sample 3-এ দেখবে)। এখানে Node version-এর সাথে লাইন ধরে মেলাতে যাচাই হাতে লেখা হয়েছে, যাতে error-এর আকার দুই জায়গায় একই থাকে।`,
};

export const ordersCode = `import express, { type Response } from 'express';

// What the database stores: more than any client should see
type OrderRow = { id: number; user_id: number; status: 'placed' | 'shipped' | 'cancelled'; total: number; supplier_cost: number; internal_note: string };
const orders = new Map<number, OrderRow>([
  [1001, { id: 1001, user_id: 5, status: 'placed', total: 2499, supplier_cost: 1650, internal_note: 'VIP' }],
  [1002, { id: 1002, user_id: 5, status: 'shipped', total: 1800, supplier_cost: 1100, internal_note: '' }],
]);

// What the API returns: a chosen shape, not the database row
const toPublic = (o: OrderRow) => ({ id: o.id, status: o.status, total: o.total, links: { self: \`/orders/\${o.id}\` } });

function problem(res: Response, status: number, title: string, detail?: string) {
  res.status(status).type('application/problem+json').json({ status, title, ...(detail && { detail }) });
}

const app = express();

app.get('/orders/:id', (req, res) => {
  const o = orders.get(Number(req.params.id));
  if (!o) return problem(res, 404, 'Order not found');
  res.json(toPublic(o));
});

// An action that is not create/read/update/delete: a POST on a sub-resource
app.post('/orders/:id/cancel', (req, res) => {
  const o = orders.get(Number(req.params.id));
  if (!o) return problem(res, 404, 'Order not found');
  if (o.status === 'shipped') return problem(res, 409, 'Order cannot be cancelled', 'It has already been shipped.');
  o.status = 'cancelled'; // cancelling twice leaves the same state
  res.json(toPublic(o));
});

// The path exists but this method does not: 405 with the methods that do work
app.all('/orders/:id', (_req, res) => {
  res.set('Allow', 'GET');
  problem(res, 405, 'Method not allowed');
});

const server = app.listen(4983);

async function call(method: string, path: string) {
  const res = await fetch(\`http://127.0.0.1:4983\${path}\`, { method });
  const allow = res.headers.get('allow');
  console.log(\`\${method.padEnd(6)} \${path.padEnd(20)} \${res.status}\${allow ? \` Allow: \${allow}\` : ''}\`);
  console.log(\`       \${await res.text()}\`);
}

await call('GET', '/orders/1001');
await call('POST', '/orders/1001/cancel');
await call('POST', '/orders/1001/cancel');
await call('POST', '/orders/1002/cancel');
await call('DELETE', '/orders/1001');
server.close();`;

export const ordersInput = `$ npx tsx orders.ts`;

export const ordersOutput = `GET    /orders/1001         200
       {"id":1001,"status":"placed","total":2499,"links":{"self":"/orders/1001"}}
POST   /orders/1001/cancel  200
       {"id":1001,"status":"cancelled","total":2499,"links":{"self":"/orders/1001"}}
POST   /orders/1001/cancel  200
       {"id":1001,"status":"cancelled","total":2499,"links":{"self":"/orders/1001"}}
POST   /orders/1002/cancel  409
       {"status":409,"title":"Order cannot be cancelled","detail":"It has already been shipped."}
DELETE /orders/1001         405 Allow: GET
       {"status":405,"title":"Method not allowed"}`;

export const ordersPython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI
from fastapi.responses import JSONResponse

# What the database stores: more than any client should see
orders = {
    1001: {"id": 1001, "user_id": 5, "status": "placed", "total": 2499, "supplier_cost": 1650, "internal_note": "VIP"},
    1002: {"id": 1002, "user_id": 5, "status": "shipped", "total": 1800, "supplier_cost": 1100, "internal_note": ""},
}


# What the API returns: a chosen shape, not the database row
def to_public(o: dict) -> dict:
    return {"id": o["id"], "status": o["status"], "total": o["total"], "links": {"self": f"/orders/{o['id']}"}}


def problem(status: int, title: str, detail: str | None = None, headers: dict | None = None) -> JSONResponse:
    body = {"status": status, "title": title, **({"detail": detail} if detail else {})}
    return JSONResponse(body, status_code=status, media_type="application/problem+json", headers=headers)


app = FastAPI()


@app.get("/orders/{oid}")
def get_order(oid: int):
    o = orders.get(oid)
    return to_public(o) if o else problem(404, "Order not found")


# An action that is not create/read/update/delete: a POST on a sub-resource
@app.post("/orders/{oid}/cancel")
def cancel_order(oid: int):
    o = orders.get(oid)
    if not o:
        return problem(404, "Order not found")
    if o["status"] == "shipped":
        return problem(409, "Order cannot be cancelled", "It has already been shipped.")
    o["status"] = "cancelled"  # cancelling twice leaves the same state
    return to_public(o)


# The path exists but this method does not: 405 with the methods that do work
@app.api_route("/orders/{oid}", methods=["POST", "PUT", "PATCH", "DELETE"])
def not_allowed(oid: int):
    return problem(405, "Method not allowed", headers={"Allow": "GET"})


server = uvicorn.Server(uvicorn.Config(app, port=4984, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

client = httpx.Client(base_url="http://127.0.0.1:4984")


def call(method: str, path: str) -> None:
    res = client.request(method, path)
    allow = res.headers.get("allow")
    print(f"{method:<6} {path:<20} {res.status_code}" + (f" Allow: {allow}" if allow else ""))
    print(f"       {res.text}")


call("GET", "/orders/1001")
call("POST", "/orders/1001/cancel")
call("POST", "/orders/1001/cancel")
call("POST", "/orders/1002/cancel")
call("DELETE", "/orders/1001")`,
  input: `$ python orders.py`,
  output: `GET    /orders/1001         200
       {"id":1001,"status":"placed","total":2499,"links":{"self":"/orders/1001"}}
POST   /orders/1001/cancel  200
       {"id":1001,"status":"cancelled","total":2499,"links":{"self":"/orders/1001"}}
POST   /orders/1001/cancel  200
       {"id":1001,"status":"cancelled","total":2499,"links":{"self":"/orders/1001"}}
POST   /orders/1002/cancel  409
       {"status":409,"title":"Order cannot be cancelled","detail":"It has already been shipped."}
DELETE /orders/1001         405 Allow: GET
       {"status":405,"title":"Method not allowed"}`,
  note: `api_route দিয়ে একই path-এ বাকি method-গুলো ধরে 405 আর Allow header দেওয়া হয়েছে। FastAPI নিজেও অজানা method-এ 405 দেয়, কিন্তু তার body-র আকার আলাদা।`,
};

export const openapiCode = `import express from 'express';

// The contract, written by hand. Libraries such as zod-openapi or tsoa can generate it from code.
const spec = {
  openapi: '3.1.0',
  info: { title: 'Shop API', version: '1.0.0' },
  paths: {
    '/products': {
      get: { summary: 'List products', parameters: [{ name: 'category', in: 'query', schema: { type: 'string' } }], responses: { 200: { description: 'OK' } } },
      post: { summary: 'Create a product', responses: { 201: { description: 'Created' }, 422: { description: 'Invalid product' } } },
    },
    '/products/{id}': {
      get: { summary: 'Get one product', responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } } },
    },
  },
};

const app = express();
app.get('/openapi.json', (_req, res) => res.json(spec));
app.get('/products', (_req, res) => res.json({ items: [] }));
app.post('/products', (_req, res) => res.status(201).json({}));
app.get('/products/:id', (_req, res) => res.json({}));
app.delete('/products/:id', (_req, res) => res.status(204).end()); // added later, forgotten in the spec

const server = app.listen(4985);

// A client (or a code generator) reads the contract instead of guessing
const contract = (await (await fetch('http://127.0.0.1:4985/openapi.json')).json()) as typeof spec;
for (const [path, ops] of Object.entries(contract.paths)) {
  for (const [method, op] of Object.entries(ops)) {
    console.log(\`\${method.toUpperCase().padEnd(6)} \${path.padEnd(16)} \${Object.keys(op.responses).join(', ').padEnd(13)} \${op.summary}\`);
  }
}

// A check worth running in CI: every route in the code must be in the contract
type Layer = { route?: { path: string; methods: Record<string, boolean> } };
const routes = (app.router.stack as Layer[]).flatMap((l) => (l.route ? Object.keys(l.route.methods).map((m) => [m, l.route!.path] as const) : []));
const documented = (m: string, p: string) => Boolean((contract.paths as Record<string, Record<string, unknown>>)[p.replace(/:(\\w+)/g, '{$1}')]?.[m]);
const missing = routes.filter(([m, p]) => p !== '/openapi.json' && !documented(m, p));
console.log(\`not in the contract: \${missing.map(([m, p]) => \`\${m.toUpperCase()} \${p}\`).join(', ') || 'none'}\`);
server.close();`;

export const openapiInput = `$ npx tsx openapi.ts`;

export const openapiOutput = `GET    /products        200           List products
POST   /products        201, 422      Create a product
GET    /products/{id}   200, 404      Get one product
not in the contract: DELETE /products/:id`;

export const openapiPython = {
  code: `from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel, Field

app = FastAPI(title="Shop API", version="1.0.0")


class ProductIn(BaseModel):
    name: str = Field(min_length=1)
    category: str
    price: float = Field(gt=0)


class Product(ProductIn):
    id: int


# The types and parameters below are the contract: FastAPI turns them into OpenAPI by itself
@app.get("/products", summary="List products")
def list_products(category: str | None = None) -> dict:
    return {"items": []}


@app.post("/products", status_code=201, summary="Create a product")
def create_product(body: ProductIn) -> Product:
    return Product(id=45, **body.model_dump())


@app.get("/products/{pid}", summary="Get one product", responses={404: {"description": "Not found"}})
def get_product(pid: int) -> Product:
    raise HTTPException(404)


@app.delete("/products/{pid}", status_code=204, summary="Delete a product")
def delete_product(pid: int) -> Response:
    return Response(status_code=204)


# A client (or a code generator) reads the contract instead of guessing
contract = app.openapi()
for path, ops in contract["paths"].items():
    for method, op in ops.items():
        print(f"{method.upper():<6} {path:<16} {', '.join(op['responses']):<13} {op['summary']}")
schema = contract["components"]["schemas"]["ProductIn"]
print(f"ProductIn: required {schema['required']}, price > {schema['properties']['price']['exclusiveMinimum']}")`,
  input: `$ python openapi.py`,
  output: `GET    /products        200, 422      List products
POST   /products        201, 422      Create a product
GET    /products/{pid}  200, 404, 422 Get one product
DELETE /products/{pid}  204, 422      Delete a product
ProductIn: required ['name', 'category', 'price'], price > 0.0`,
  note: `FastAPI type আর parameter থেকে contract নিজে বানায়, তাই নতুন route (এখানে DELETE) আপনা থেকেই তালিকায় আসে। প্রতিটা operation-এ 422 সে নিজেই যোগ করে, কারণ parameter বা body ভুল হলে সে ওটাই দেয়।`,
};
