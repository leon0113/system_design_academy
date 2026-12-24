/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const targetsCode = `// Non-functional requirements as numbers the whole team can check.
export const targets = {
  availability: 0.999, // 99.9% of the month
  productPageP95Ms: 300,
  checkoutP95Ms: 800,
  peakRps: 2000, // Eid sale
  lostPaidOrders: 0,
} as const;

const MINUTES_PER_MONTH = 30 * 24 * 60;

export function downtimeBudgetMinutes(availability: number): number {
  return (1 - availability) * MINUTES_PER_MONTH;
}

for (const a of [0.99, 0.999, 0.9999]) {
  console.log(\`\${(a * 100).toFixed(2)}% -> \${downtimeBudgetMinutes(a).toFixed(1)} min/month\`);
}`;

export const targetsOutput = `99.00% -> 432.0 min/month
99.90% -> 43.2 min/month
99.99% -> 4.3 min/month`;

export const targetsPython = {
  code: `# Non-functional requirements as numbers the whole team can check.
TARGETS = {
    "availability": 0.999,  # 99.9% of the month
    "product_page_p95_ms": 300,
    "checkout_p95_ms": 800,
    "peak_rps": 2000,  # Eid sale
    "lost_paid_orders": 0,
}

MINUTES_PER_MONTH = 30 * 24 * 60


def downtime_budget_minutes(availability: float) -> float:
    return (1 - availability) * MINUTES_PER_MONTH


for a in (0.99, 0.999, 0.9999):
    print(f"{a * 100:.2f}% -> {downtime_budget_minutes(a):.1f} min/month")`,
  output: targetsOutput,
};

export const latencyCode = `// Checks one requirement: 95 of every 100 product page requests finish within 300 ms.
const URL_TO_TEST = 'http://localhost:3000/api/products/665f1c2e9b1e4a3d2c8b4567';
const TARGET_P95_MS = 300;

const timings: number[] = [];
for (let i = 0; i < 200; i++) {
  const start = performance.now();
  const res = await fetch(URL_TO_TEST);
  await res.arrayBuffer(); // wait for the whole body, not only the headers
  timings.push(performance.now() - start);
}

timings.sort((a, b) => a - b);
// The time that 95% of requests stayed under.
const p95 = timings[Math.ceil(timings.length * 0.95) - 1] ?? 0;
console.log(\`p95 = \${p95.toFixed(0)} ms (target \${TARGET_P95_MS} ms)\`);
process.exitCode = p95 <= TARGET_P95_MS ? 0 : 1;
console.log(p95 <= TARGET_P95_MS ? 'PASS' : 'FAIL');`;

export const latencyInput = `$ node check-latency.mjs`;

export const latencyOutput = `p95 = 41 ms (target 300 ms)
PASS`;

export const latencyPython = {
  code: `# Checks one requirement: 95 of every 100 product page requests finish within 300 ms.
import math
import sys
import time

import httpx  # pip install httpx

URL_TO_TEST = "http://localhost:3000/api/products/665f1c2e9b1e4a3d2c8b4567"
TARGET_P95_MS = 300

timings = []
with httpx.Client() as client:
    for _ in range(200):
        start = time.perf_counter()
        client.get(URL_TO_TEST)  # returns after the whole body has arrived
        timings.append((time.perf_counter() - start) * 1000)

timings.sort()
# The time that 95% of requests stayed under.
p95 = timings[math.ceil(len(timings) * 0.95) - 1]
print(f"p95 = {p95:.0f} ms (target {TARGET_P95_MS} ms)")
print("PASS" if p95 <= TARGET_P95_MS else "FAIL")
sys.exit(0 if p95 <= TARGET_P95_MS else 1)`,
  input: `$ python check_latency.py`,
  output: latencyOutput,
};

export const acceptanceCode = `import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { resetDb, seedProduct } from './helpers.js';

// Functional requirement: "A customer cannot order more than the stock."
describe('checkout', () => {
  it('places an order when stock is enough', async () => {
    await resetDb();
    const id = await seedProduct({ name: 'Panjabi, cotton', stock: 2 });
    const res = await request(createApp()).post('/api/orders').send({ productId: id, qty: 2 });
    expect(res.status).toBe(201);
  });

  it('refuses an order larger than the stock', async () => {
    await resetDb();
    const id = await seedProduct({ name: 'Panjabi, cotton', stock: 1 });
    const res = await request(createApp()).post('/api/orders').send({ productId: id, qty: 2 });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('out_of_stock');
  });
});`;

export const acceptanceInput = `$ npx vitest run test/checkout.test.ts`;

export const acceptanceOutput = ` ✓ test/checkout.test.ts (2 tests)
   ✓ checkout > places an order when stock is enough
   ✓ checkout > refuses an order larger than the stock

 Test Files  1 passed (1)
      Tests  2 passed (2)`;

export const acceptancePython = {
  code: `from fastapi.testclient import TestClient

from shop.main import app
from tests.helpers import reset_db, seed_product

client = TestClient(app)


# Functional requirement: "A customer cannot order more than the stock."
def test_places_an_order_when_stock_is_enough():
    reset_db()
    product_id = seed_product(name="Panjabi, cotton", stock=2)
    res = client.post("/api/orders", json={"productId": product_id, "qty": 2})
    assert res.status_code == 201


def test_refuses_an_order_larger_than_the_stock():
    reset_db()
    product_id = seed_product(name="Panjabi, cotton", stock=1)
    res = client.post("/api/orders", json={"productId": product_id, "qty": 2})
    assert res.status_code == 409
    assert res.json()["detail"] == "out_of_stock"`,
  input: `$ pytest tests/test_checkout.py -v`,
  output: `tests/test_checkout.py::test_places_an_order_when_stock_is_enough PASSED
tests/test_checkout.py::test_refuses_an_order_larger_than_the_stock PASSED

============================== 2 passed in 0.41s ===============================`,
  note: 'FastAPI-র `TestClient` server চালু না করেই app-কে request পাঠায়, Node-এর `supertest`-এর মতো। `raise HTTPException(status_code=409, detail="out_of_stock")` দিলে body হয় `{"detail": "out_of_stock"}`, তাই test-এ `detail` দেখা হচ্ছে।',
};
