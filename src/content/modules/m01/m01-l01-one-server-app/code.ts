/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const serverCode = `import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';

// The database runs on the same machine, so the app reaches it on localhost.
const client = new MongoClient(process.env.MONGO_URL ?? 'mongodb://127.0.0.1:27017');
await client.connect();
const products = client.db('shop').collection('products');

const app = express();

// API: the React app and the mobile app both call this and get JSON back.
app.get('/api/products/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    res.status(400).json({ error: 'bad_id' });
    return;
  }
  const product = await products.findOne(
    { _id: new ObjectId(req.params.id) },
    { projection: { name: 1, priceBdt: 1, stock: 1 } },
  );
  if (!product) {
    res.status(404).json({ error: 'not_found' });
    return;
  }
  res.json(product);
});

// Product images are plain files on this machine's disk.
app.use('/images', express.static('/var/shop/uploads', { maxAge: '7d' }));

// The built React app (npm run build) is served by the same process.
app.use(express.static('client/dist'));
// Any other path gets index.html, so React Router can show the right page.
app.use((_req, res) => res.sendFile('index.html', { root: 'client/dist' }));

app.listen(3000, () => console.log('shop listening on 3000'));`;

export const serverInput = `$ node server.js
$ curl -s http://localhost:3000/api/products/665f1c2e9b1e4a3d2c8b4567`;

export const serverOutput = `shop listening on 3000
{"_id":"665f1c2e9b1e4a3d2c8b4567","name":"Panjabi, cotton","priceBdt":1850,"stock":12}`;

export const journeyCode = `# 1. DNS: which IP address does the name point to?
dig +short shop.example.com

# 2. HTTP: send a request to that address and print the whole response
curl -i http://shop.example.com/api/products/665f1c2e9b1e4a3d2c8b4567`;

export const journeyOutput = `203.0.113.10

HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 86
ETag: W/"56-mN2kQ8vXb1sZ7yTq4rLp0eHcW3g"
Date: Thu, 24 Dec 2026 15:04:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"_id":"665f1c2e9b1e4a3d2c8b4567","name":"Panjabi, cotton","priceBdt":1850,"stock":12}`;

export const resourcesCode = `import { statfs } from 'node:fs/promises';
import { availableParallelism, freemem, loadavg, totalmem } from 'node:os';

const gb = (bytes: number) => (bytes / 1024 ** 3).toFixed(1);

// Load average: roughly how many processes wanted the CPU over the last minute.
// Linux and macOS only; on Windows it is always 0.
const cores = availableParallelism();
const load = loadavg()[0] ?? 0;
const disk = await statfs('/');

console.log(\`cpu  : load \${load.toFixed(2)} on \${cores} cores (\${Math.round((load / cores) * 100)}%)\`);
console.log(\`ram  : \${gb(totalmem() - freemem())} of \${gb(totalmem())} GB in use\`);
console.log(\`disk : \${gb(disk.bavail * disk.bsize)} GB free of \${gb(disk.blocks * disk.bsize)} GB\`);`;

export const resourcesInput = `$ node check-server.js     # on the shop's server, during the evening rush`;

export const resourcesOutput = `cpu  : load 0.14 on 2 cores (7%)
ram  : 1.6 of 3.8 GB in use
disk : 41.3 GB free of 48.4 GB`;

/* Python (FastAPI) versions of the same examples. */

export const serverPython = {
  code: `import os
from pathlib import Path

from bson import ObjectId
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pymongo import AsyncMongoClient

# The database runs on the same machine, so the app reaches it on localhost.
client = AsyncMongoClient(os.environ.get("MONGO_URL", "mongodb://127.0.0.1:27017"))
products = client["shop"]["products"]

app = FastAPI()


# API: the React app and the mobile app both call this and get JSON back.
@app.get("/api/products/{product_id}")
async def get_product(product_id: str):
    if not ObjectId.is_valid(product_id):
        raise HTTPException(status_code=400, detail="bad_id")
    product = await products.find_one(
        {"_id": ObjectId(product_id)},
        {"name": 1, "priceBdt": 1, "stock": 1},
    )
    if product is None:
        raise HTTPException(status_code=404, detail="not_found")
    product["_id"] = str(product["_id"])  # ObjectId cannot be turned into JSON as it is
    return product


# Product images are plain files on this machine's disk.
app.mount("/images", StaticFiles(directory="/var/shop/uploads"), name="images")

# The built React app (npm run build) is served by the same process.
DIST = Path("client/dist").resolve()


@app.get("/{path:path}")
async def react_app(path: str):
    file = (DIST / path).resolve()
    # Real files (JavaScript, CSS, favicon) as they are, but never outside DIST.
    if path and file.is_file() and file.is_relative_to(DIST):
        return FileResponse(file)
    # Any other path gets index.html, so React Router can show the right page.
    return FileResponse(DIST / "index.html")`,
  input: `$ uvicorn server:app --port 3000
$ curl -s http://localhost:3000/api/products/665f1c2e9b1e4a3d2c8b4567`,
  output: `INFO:     Uvicorn running on http://127.0.0.1:3000 (Press CTRL+C to quit)
{"_id":"665f1c2e9b1e4a3d2c8b4567","name":"Panjabi, cotton","priceBdt":1850,"stock":12}`,
  note: 'FastAPI-তে route-এর ক্রম গুরুত্বপূর্ণ: `/{path:path}` সব path ধরে, তাই সেটা সবার শেষে রাখতে হয়। MongoDB-র `_id` একটা ObjectId, যা সরাসরি JSON হয় না, তাই string-এ বদলানো হয়েছে। `is_relative_to` check না থাকলে কেউ `/../../etc/passwd`-এর মতো path চেয়ে server-এর অন্য file পড়ার চেষ্টা করতে পারত। Error-এর body FastAPI-তে হয় `{"detail": "not_found"}`।',
};

export const resourcesPython = {
  code: `import psutil  # pip install psutil


def gb(n: int) -> str:
    return f"{n / 1024**3:.1f}"


# Load average: roughly how many processes wanted the CPU over the last minute.
cores = psutil.cpu_count()
load = psutil.getloadavg()[0]
mem = psutil.virtual_memory()
disk = psutil.disk_usage("/")

print(f"cpu  : load {load:.2f} on {cores} cores ({round(load / cores * 100)}%)")
print(f"ram  : {gb(mem.total - mem.available)} of {gb(mem.total)} GB in use")
print(f"disk : {gb(disk.free)} GB free of {gb(disk.total)} GB")`,
  input: `$ python check_server.py     # on the shop's server, during the evening rush`,
  output: resourcesOutput,
  note: 'Python-এর standard library-তে RAM দেখার portable উপায় নেই, তাই `psutil` package ব্যবহার করা হয়েছে। `mem.available` disk cache-কে খালি জায়গা ধরে, তাই RAM-এর হিসাব Node.js-এর `freemem()`-এর চেয়ে বাস্তবের কাছাকাছি।',
};
