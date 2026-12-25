/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const rawCode = `import http from 'node:http';
import net from 'node:net';

// A tiny HTTP server, then a client that speaks HTTP by hand over a plain TCP socket.
const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ products: [{ id: 1, name: 'Tea', price: 120 }] }));
});

server.listen(3411, () => {
  const socket = net.connect(3411, '127.0.0.1', () => {
    // An HTTP/1.1 request is just text: a request line, headers, an empty line.
    socket.write(
      'GET /api/products?page=1 HTTP/1.1\\r\\n' +
        'Host: shop.example.com\\r\\n' +
        'Accept: application/json\\r\\n' +
        'Connection: close\\r\\n' +
        '\\r\\n',
    );
  });
  let raw = '';
  socket.on('data', (chunk) => (raw += chunk));
  socket.on('end', () => {
    console.log(raw.replace(/^Date: .*\\r\\n/m, 'Date: (now)\\r\\n'));
    server.close();
  });
});`;

export const rawInput = `$ npx tsx raw.ts`;

export const rawOutput = `HTTP/1.1 200 OK
Content-Type: application/json
Date: (now)
Connection: close
Content-Length: 48

{"products":[{"id":1,"name":"Tea","price":120}]}`;

export const rawPython = {
  code: `import re
import socket
import threading
import time

import uvicorn
from fastapi import FastAPI

# A tiny HTTP server, then a client that speaks HTTP by hand over a plain TCP socket.
app = FastAPI()


@app.get("/api/products")
def products(page: int = 1):
    return {"products": [{"id": 1, "name": "Tea", "price": 120}]}


server = uvicorn.Server(uvicorn.Config(app, port=3421, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

with socket.create_connection(("127.0.0.1", 3421)) as sock:
    # An HTTP/1.1 request is just text: a request line, headers, an empty line.
    sock.sendall(
        b"GET /api/products?page=1 HTTP/1.1\\r\\n"
        b"Host: shop.example.com\\r\\n"
        b"Accept: application/json\\r\\n"
        b"Connection: close\\r\\n"
        b"\\r\\n"
    )
    raw = b""
    while chunk := sock.recv(4096):
        raw += chunk

print(re.sub(r"(?m)^date: .*\\r\\n", "date: (now)\\r\\n", raw.decode()))
server.should_exit = True`,
  input: `$ pip install fastapi uvicorn
$ python raw.py`,
  output: `HTTP/1.1 200 OK

date: (now)

server: uvicorn

content-length: 48

content-type: application/json

connection: close



{"products":[{"id":1,"name":"Tea","price":120}]}`,
  note: `Uvicorn header-এর নাম ছোট হাতে লেখে (content-type), Node বড় হাতে (Content-Type)। HTTP/1.1-এ header-এর নামে বড়-ছোট হাতের পার্থক্য নেই, দুটোই ঠিক।`,
};

export const statusCode = `import express from 'express';

// Each answer tells the client what happened through the status code, not only the body.
const app = express();
app.use(express.json());
const orders = new Map<number, { id: number; productId: number; qty: number }>();
let nextId = 41;

app.post('/api/orders', (req, res) => {
  if (req.get('Authorization') !== 'Bearer demo-token') {
    return res.status(401).json({ error: 'login required' });          // who are you?
  }
  const { productId, qty } = req.body ?? {};
  if (!Number.isInteger(productId) || !Number.isInteger(qty) || qty < 1) {
    return res.status(422).json({ error: 'productId and qty must be positive integers' });
  }
  const order = { id: ++nextId, productId, qty };
  orders.set(order.id, order);
  res.status(201).location(\`/api/orders/\${order.id}\`).json(order);     // created, and where it lives
});

app.get('/api/orders/:id', (req, res) => {
  const order = orders.get(Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'no such order' });
  res.json(order);                                                       // 200 by default
});

const server = app.listen(3412, async () => {
  const base = 'http://127.0.0.1:3412';
  const json = { 'Content-Type': 'application/json' };
  const auth = { ...json, Authorization: 'Bearer demo-token' };
  const show = async (label: string, res: Response) =>
    console.log(\`\${label.padEnd(22)} \${res.status} \${res.headers.get('location') ?? ''} \${await res.text()}\`);

  await show('POST, no token', await fetch(\`\${base}/api/orders\`, { method: 'POST', headers: json, body: '{"productId":7,"qty":2}' }));
  await show('POST, qty 0', await fetch(\`\${base}/api/orders\`, { method: 'POST', headers: auth, body: '{"productId":7,"qty":0}' }));
  await show('POST, valid', await fetch(\`\${base}/api/orders\`, { method: 'POST', headers: auth, body: '{"productId":7,"qty":2}' }));
  await show('GET /api/orders/42', await fetch(\`\${base}/api/orders/42\`));
  await show('GET /api/orders/99', await fetch(\`\${base}/api/orders/99\`));
  server.close();
  server.closeAllConnections();
});`;

export const statusInput = `$ npm install express
$ npx tsx status.ts`;

export const statusOutput = `POST, no token         401  {"error":"login required"}
POST, qty 0            422  {"error":"productId and qty must be positive integers"}
POST, valid            201 /api/orders/42 {"id":42,"productId":7,"qty":2}
GET /api/orders/42     200  {"id":42,"productId":7,"qty":2}
GET /api/orders/99     404  {"error":"no such order"}`;

export const statusPython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Header, HTTPException, Response
from pydantic import BaseModel, Field

# Each answer tells the client what happened through the status code, not only the body.
app = FastAPI()
orders: dict[int, dict] = {}
next_id = 41


class NewOrder(BaseModel):
    product_id: int = Field(alias="productId")
    qty: int = Field(ge=1)  # FastAPI answers 422 by itself when this rule fails


@app.post("/api/orders", status_code=201)
def create_order(body: NewOrder, response: Response, authorization: str | None = Header(None)):
    global next_id
    if authorization != "Bearer demo-token":
        raise HTTPException(401, "login required")  # who are you?
    next_id += 1
    order = {"id": next_id, "productId": body.product_id, "qty": body.qty}
    orders[next_id] = order
    response.headers["Location"] = f"/api/orders/{next_id}"  # created, and where it lives
    return order


@app.get("/api/orders/{order_id}")
def get_order(order_id: int):
    if order_id not in orders:
        raise HTTPException(404, "no such order")
    return orders[order_id]  # 200 by default


server = uvicorn.Server(uvicorn.Config(app, port=3422, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

base = "http://127.0.0.1:3422"
auth = {"Authorization": "Bearer demo-token"}


def show(label: str, res: httpx.Response) -> None:
    print(f"{label:<22} {res.status_code} {res.headers.get('location', '')} {res.text[:80]}")


show("POST, no token", httpx.post(f"{base}/api/orders", json={"productId": 7, "qty": 2}))
show("POST, qty 0", httpx.post(f"{base}/api/orders", json={"productId": 7, "qty": 0}, headers=auth))
show("POST, valid", httpx.post(f"{base}/api/orders", json={"productId": 7, "qty": 2}, headers=auth))
show("GET /api/orders/42", httpx.get(f"{base}/api/orders/42"))
show("GET /api/orders/99", httpx.get(f"{base}/api/orders/99"))
server.should_exit = True`,
  input: `$ python status.py`,
  output: `POST, no token         401  {"detail":"login required"}
POST, qty 0            422  {"detail":[{"type":"greater_than_equal","loc":["body","qty"],"msg":"Input should
POST, valid            201 /api/orders/42 {"id":42,"productId":7,"qty":2}
GET /api/orders/42     200  {"id":42,"productId":7,"qty":2}
GET /api/orders/99     404  {"detail":"no such order"}`,
  note: `FastAPI নিজেই body যাচাই করে: qty < 1 হলে route-এর code চলার আগেই 422 দেয়, সাথে কোন field কেন ভুল তার বিস্তারিত (এখানে প্রথম 80 অক্ষর দেখানো)। Error-এর key-ও আলাদা: FastAPI-তে detail।`,
};

export const ctypeCode = `import express from 'express';

// The same JSON bytes, with and without the Content-Type header.
const app = express();
app.use(express.json()); // parses the body only when Content-Type says application/json

app.post('/api/cart', (req, res) => {
  res.json({ contentType: req.get('Content-Type') ?? null, bodySeenByApp: req.body ?? null });
});

const server = app.listen(3413, async () => {
  const body = '{"productId":7,"qty":2}';
  for (const headers of [{ 'Content-Type': 'application/json' }, { 'Content-Type': 'text/plain' }, {}]) {
    const res = await fetch('http://127.0.0.1:3413/api/cart', { method: 'POST', headers, body });
    console.log(res.status, await res.text());
  }
  server.close();
  server.closeAllConnections();
});`;

export const ctypeInput = `$ npx tsx ctype.ts`;

export const ctypeOutput = `200 {"contentType":"application/json","bodySeenByApp":{"productId":7,"qty":2}}
200 {"contentType":"text/plain","bodySeenByApp":null}
200 {"contentType":"text/plain;charset=UTF-8","bodySeenByApp":null}`;

export const ctypePython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI
from pydantic import BaseModel

# The same JSON bytes, with and without the Content-Type header.
app = FastAPI()


class CartItem(BaseModel):
    productId: int
    qty: int


@app.post("/api/cart")
def add_to_cart(item: CartItem):
    return {"bodySeenByApp": item.model_dump()}


server = uvicorn.Server(uvicorn.Config(app, port=3423, log_level="critical"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

body = b'{"productId":7,"qty":2}'
for headers in [{"Content-Type": "application/json"}, {"Content-Type": "text/plain"}, {}]:
    res = httpx.post("http://127.0.0.1:3423/api/cart", content=body, headers=headers)
    print(res.status_code, res.text[:110])
server.should_exit = True`,
  input: `$ python ctype.py`,
  output: `200 {"bodySeenByApp":{"productId":7,"qty":2}}
422 {"detail":[{"type":"model_attributes_type","loc":["body"],"msg":"Input should be a valid dictionary or object 
422 {"detail":[{"type":"model_attributes_type","loc":["body"],"msg":"Input should be a valid dictionary or object `,
  note: `FastAPI Content-Type না দেখে body-কে JSON ধরে না, তাই 422 দেয়। Express চুপচাপ body ফাঁকা রেখে route চালায়, তাই সেখানে ভুলটা চোখে পড়ে দেরিতে।`,
};
