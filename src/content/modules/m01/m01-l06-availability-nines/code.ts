/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const healthCode = `import express from 'express';
import { MongoClient } from 'mongodb';

const app = express();
const mongo = new MongoClient(process.env.MONGO_URL!, { serverSelectionTimeoutMS: 1000 });
await mongo.connect();

// Liveness: is this Node.js process alive at all? Never touch other services here.
app.get('/health/live', (_req, res) => {
  res.json({ status: 'ok' });
});

// Readiness: can this server do real work right now? The load balancer and the
// uptime monitor call this every few seconds.
app.get('/health/ready', async (_req, res) => {
  const started = Date.now();
  try {
    await mongo.db('shop').command({ ping: 1 }, { timeoutMS: 1000 });
    res.json({ status: 'ok', db: 'ok', ms: Date.now() - started });
  } catch {
    // 503 tells the load balancer: stop sending traffic to me for now.
    res.status(503).json({ status: 'unavailable', db: 'down', ms: Date.now() - started });
  }
});

app.listen(3000);`;

export const healthInput = `$ curl -i http://localhost:3000/health/ready     # database running
$ curl -i http://localhost:3000/health/ready     # database stopped`;

export const healthOutput = `HTTP/1.1 200 OK
{"status":"ok","db":"ok","ms":3}

HTTP/1.1 503 Service Unavailable
{"status":"unavailable","db":"down","ms":1004}`;

export const healthPython = {
  code: `import os
import time

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from pymongo import AsyncMongoClient

app = FastAPI()
mongo = AsyncMongoClient(os.environ["MONGO_URL"], serverSelectionTimeoutMS=1000)


# Liveness: is this process alive at all? Never touch other services here.
@app.get("/health/live")
async def live():
    return {"status": "ok"}


# Readiness: can this server do real work right now? The load balancer and the
# uptime monitor call this every few seconds.
@app.get("/health/ready")
async def ready():
    started = time.perf_counter()
    try:
        await mongo.shop.command("ping")
        return {"status": "ok", "db": "ok", "ms": round((time.perf_counter() - started) * 1000)}
    except Exception:
        # 503 tells the load balancer: stop sending traffic to me for now.
        return JSONResponse(
            status_code=503,
            content={"status": "unavailable", "db": "down", "ms": round((time.perf_counter() - started) * 1000)},
        )`,
  input: `$ curl -i http://localhost:8000/health/ready     # database running
$ curl -i http://localhost:8000/health/ready     # database stopped`,
  output: `HTTP/1.1 200 OK
{"status":"ok","db":"ok","ms":3}

HTTP/1.1 503 Service Unavailable
{"status":"unavailable","db":"down","ms":1004}`,
  note: 'এখানে PyMongo-র নিজের async client (AsyncMongoClient) ব্যবহার করা হয়েছে। পুরনো project-এ একই কাজে Motor library দেখতে পারো।',
};

export const requestsCode = `import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

// Each line: "2026-12-24T20:15:03Z POST /api/checkout 503 1004ms"
const totals = new Map<string, { all: number; failed: number }>();

const lines = createInterface({ input: createReadStream('access-december.log') });
for await (const line of lines) {
  const [, method, path, status] = line.split(' ');
  if (!method || !path || !status) continue;
  const route = \`\${method} \${path.replace(/\\/\\d+/g, '/:id')}\`;
  const t = totals.get(route) ?? { all: 0, failed: 0 };
  t.all++;
  // 5xx is our fault. 4xx (wrong input, not logged in) is not counted as downtime.
  if (Number(status) >= 500) t.failed++;
  totals.set(route, t);
}

for (const [route, t] of totals) {
  const availability = (1 - t.failed / t.all) * 100;
  console.log(route.padEnd(24), \`\${availability.toFixed(3)}%\`, \`(\${t.failed} of \${t.all})\`);
}`;

export const requestsInput = `$ node availability-report.js`;

export const requestsOutput = `GET /api/products/:id    99.981%  (2,914 of 15,402,118)
POST /api/cart           99.952%  (731 of 1,520,447)
POST /api/checkout       99.410%  (1,187 of 201,206)`;

export const requestsPython = {
  code: `import re
from collections import defaultdict

# Each line: "2026-12-24T20:15:03Z POST /api/checkout 503 1004ms"
totals: dict[str, list[int]] = defaultdict(lambda: [0, 0])  # [all, failed]

with open("access-december.log", encoding="utf-8") as log:
    for line in log:
        parts = line.split(" ")
        if len(parts) < 4:
            continue
        _, method, path, status = parts[:4]
        route = method + " " + re.sub(r"/\\d+", "/:id", path)
        totals[route][0] += 1
        # 5xx is our fault. 4xx (wrong input, not logged in) is not counted as downtime.
        if int(status) >= 500:
            totals[route][1] += 1

for route, (count, failed) in totals.items():
    availability = (1 - failed / count) * 100
    print(f"{route:<24} {availability:.3f}%  ({failed:,} of {count:,})")`,
  input: `$ python availability_report.py`,
  output: `GET /api/products/:id    99.981%  (2,914 of 15,402,118)
POST /api/cart           99.952%  (731 of 1,520,447)
POST /api/checkout       99.410%  (1,187 of 201,206)`,
};

export const budgetCode = `const SLO = 0.999; // 99.9% of the month
const MONTH_MIN = 30 * 24 * 60;

interface Incident { date: string; minutes: number; cause: string }

const december: Incident[] = [
  { date: '2026-12-03', minutes: 6, cause: 'bad deploy, rolled back' },
  { date: '2026-12-11', minutes: 14, cause: 'database disk full' },
  { date: '2026-12-24', minutes: 18, cause: 'payment gateway outage' },
];

const budget = (1 - SLO) * MONTH_MIN;
const used = december.reduce((sum, i) => sum + i.minutes, 0);
const left = budget - used;

console.log(\`budget : \${budget.toFixed(1)} min\`);
console.log(\`used   : \${used} min (\${((used / budget) * 100).toFixed(0)}%)\`);
console.log(\`left   : \${left.toFixed(1)} min\`);
console.log(left < budget * 0.25 ? 'decision: freeze risky deploys until next month' : 'decision: normal releases');`;

export const budgetInput = `$ node error-budget.js`;

export const budgetOutput = `budget : 43.2 min
used   : 38 min (88%)
left   : 5.2 min
decision: freeze risky deploys until next month`;

export const budgetPython = {
  code: `SLO = 0.999  # 99.9% of the month
MONTH_MIN = 30 * 24 * 60

december = [
    {"date": "2026-12-03", "minutes": 6, "cause": "bad deploy, rolled back"},
    {"date": "2026-12-11", "minutes": 14, "cause": "database disk full"},
    {"date": "2026-12-24", "minutes": 18, "cause": "payment gateway outage"},
]

budget = (1 - SLO) * MONTH_MIN
used = sum(i["minutes"] for i in december)
left = budget - used

print(f"budget : {budget:.1f} min")
print(f"used   : {used} min ({used / budget * 100:.0f}%)")
print(f"left   : {left:.1f} min")
print("decision: freeze risky deploys until next month" if left < budget * 0.25 else "decision: normal releases")`,
  input: `$ python error_budget.py`,
  output: `budget : 43.2 min
used   : 38 min (88%)
left   : 5.2 min
decision: freeze risky deploys until next month`,
};
