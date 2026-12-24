/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const clusterCode = `import cluster from 'node:cluster';
import { availableParallelism } from 'node:os';
import { createApp } from './app.js';

// One worker process per core, unless WEB_CONCURRENCY says otherwise.
const workers = Number(process.env.WEB_CONCURRENCY ?? availableParallelism());

if (cluster.isPrimary) {
  console.log(\`primary \${process.pid}: starting \${workers} workers\`);
  for (let i = 0; i < workers; i++) cluster.fork();

  // Replace a worker that crashes, so capacity comes back on its own.
  cluster.on('exit', (worker, code) => {
    console.log(\`worker \${worker.process.pid} exited (code \${code}), starting a new one\`);
    cluster.fork();
  });
} else {
  createApp().listen(3000, () => console.log(\`worker \${process.pid} listening on 3000\`));
}`;

export const clusterInput = `$ node dist/server.js      # on a 4 vCPU machine`;

export const clusterOutput = `primary 4120: starting 4 workers
worker 4127 listening on 3000
worker 4128 listening on 3000
worker 4133 listening on 3000
worker 4134 listening on 3000`;

export const statelessCode = `import express from 'express';
import { hostname } from 'node:os';
import { findProduct } from './db.js';

export function createApp() {
  const app = express();
  // Every copy runs the same code; only this id differs.
  const instance = process.env.INSTANCE_ID ?? hostname();

  // Shows which copy answered. Useful when checking the load balancer.
  app.use((_req, res, next) => {
    res.setHeader('X-Served-By', instance);
    next();
  });

  // The load balancer calls this to know whether the copy can take traffic.
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', instance });
  });

  // Data comes from the shared database, never from this process's memory.
  app.get('/products/:id', async (req, res) => {
    const product = await findProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'not_found' });
    res.json(product);
  });

  return app;
}`;

export const statelessInput = `$ curl -s -D - http://shop.example/health -o /dev/null | grep X-Served-By
# run 3 times through the load balancer`;

export const statelessOutput = `X-Served-By: app-1
X-Served-By: app-2
X-Served-By: app-3`;

export const serversCode = `export function serversNeeded(
  peakRps: number,
  perServerRps: number,
  targetUtilization = 0.7,
  spare = 1,
): number {
  if (perServerRps <= 0 || targetUtilization <= 0 || targetUtilization > 1) {
    throw new RangeError('perServerRps must be > 0 and targetUtilization in (0, 1]');
  }
  const usablePerServer = perServerRps * targetUtilization;
  return Math.ceil(peakRps / usablePerServer) + spare;
}

console.log(serversNeeded(2000, 500)); // Eid sale
console.log(serversNeeded(300, 500));  // a normal day
console.log(serversNeeded(2000, 500, 0.7, 0)); // no spare`;

export const serversOutput = `7
2
6`;

/* Python (FastAPI) versions of the same examples. */

export const clusterPython = {
  lang: 'bash',
  code: `# One worker process per core. Each worker runs its own copy of the app.
uvicorn shop.main:app --host 0.0.0.0 --port 3000 --workers 4

# Common in production: gunicorn manages the workers and replaces one that crashes.
gunicorn shop.main:app -k uvicorn.workers.UvicornWorker -w 4 -b 0.0.0.0:3000`,
  input: `$ uvicorn shop.main:app --host 0.0.0.0 --port 3000 --workers 4   # on a 4 vCPU machine`,
  output: `INFO:     Uvicorn running on http://0.0.0.0:3000 (Press CTRL+C to quit)
INFO:     Started parent process [4120]
INFO:     Started server process [4127]
INFO:     Started server process [4128]
INFO:     Started server process [4133]
INFO:     Started server process [4134]`,
  note: 'Python-এও একই সমস্যা: একটা Python process-এ একসাথে একটাই thread Python code চালায় (GIL-এর কারণে), তাই একটা process মূলত একটা core ব্যবহার করে। এখানে নিজে cluster code লিখতে হয় না, uvicorn বা gunicorn-কে বললেই core-প্রতি একটা worker process চালায়। Worker-রা আলাদা process, তাই memory ভাগ করে না: Node.js-এর মতোই।',
};

export const statelessPython = {
  code: `import os
import socket

from fastapi import FastAPI, HTTPException, Request

from .db import find_product

app = FastAPI()
# Every copy runs the same code; only this id differs.
INSTANCE = os.environ.get("INSTANCE_ID", socket.gethostname())


# Shows which copy answered. Useful when checking the load balancer.
@app.middleware("http")
async def served_by(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Served-By"] = INSTANCE
    return response


# The load balancer calls this to know whether the copy can take traffic.
@app.get("/health")
async def health():
    return {"status": "ok", "instance": INSTANCE}


# Data comes from the shared database, never from this process's memory.
@app.get("/products/{product_id}")
async def get_product(product_id: str):
    product = await find_product(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="not_found")
    return product`,
  input: statelessInput,
  output: statelessOutput,
  note: 'Express-এর middleware-এর জায়গায় এখানে `@app.middleware("http")`। কাজ একই: প্রতিটা response-এ header বসানো। 404-এর body FastAPI-তে হয় `{"detail": "not_found"}`।',
};

export const serversPython = {
  code: `import math


def servers_needed(
    peak_rps: float,
    per_server_rps: float,
    target_utilization: float = 0.7,
    spare: int = 1,
) -> int:
    if per_server_rps <= 0 or not 0 < target_utilization <= 1:
        raise ValueError("per_server_rps must be > 0 and target_utilization in (0, 1]")
    usable_per_server = per_server_rps * target_utilization
    return math.ceil(peak_rps / usable_per_server) + spare


print(servers_needed(2000, 500))  # Eid sale
print(servers_needed(300, 500))  # a normal day
print(servers_needed(2000, 500, 0.7, 0))  # no spare`,
  output: serversOutput,
};
