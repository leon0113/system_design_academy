// Pure models for the lesson's labs.
// 1) A checkout with four writes: with or without a transaction, with crashes, lost acks and retries.
// 2) Two buyers racing for the same stock: read-modify-write vs an atomic update.

/* ------------------------------------------------------------------ */
/* Checkout                                                            */
/* ------------------------------------------------------------------ */

export const START_STOCK = 10;

export const STEPS = ['stock', 'order', 'payment', 'counter'] as const;
export type Step = (typeof STEPS)[number];

export const STEP_TEXT: Record<Step, string> = {
  stock: 'products.stock 1 কমানো',
  order: 'orders-এ নতুন row',
  payment: 'payments-এ নতুন row',
  counter: 'users.order_count 1 বাড়ানো',
};

export interface DbState {
  stock: number;
  orders: string[]; // idempotency keys (or generated ids) of created orders
  payments: number;
  orderCount: number;
}

export interface CheckoutInput {
  useTx: boolean;
  crashAfter: 0 | 1 | 2 | 3; // 0 = no crash; k = crash after the k-th write on the first attempt
  ackLost: boolean; // first attempt commits, but the reply never reaches the app
  retry: boolean; // the app retries once after an error
  idempotencyKey: boolean; // the app sends the same key on retry; orders.key is UNIQUE
}

export interface Attempt {
  n: number;
  events: string[];
  clientSaw: 'success' | 'error';
}

export interface Invariant {
  label: string;
  ok: boolean;
}

export interface CheckoutResult {
  attempts: Attempt[];
  state: DbState;
  invariants: Invariant[];
}

const KEY = 'cart-7f3a';

function apply(s: DbState, step: Step, orderId: string): DbState {
  switch (step) {
    case 'stock':
      return { ...s, stock: s.stock - 1 };
    case 'order':
      return { ...s, orders: [...s.orders, orderId] };
    case 'payment':
      return { ...s, payments: s.payments + 1 };
    case 'counter':
      return { ...s, orderCount: s.orderCount + 1 };
  }
}

export function invariants(s: DbState): Invariant[] {
  const n = s.orders.length;
  return [
    { label: 'stock + বিক্রি = শুরুর stock', ok: s.stock + n === START_STOCK },
    { label: 'প্রতিটা order-এর একটা payment', ok: s.payments === n },
    { label: 'users.order_count = আসল order সংখ্যা', ok: s.orderCount === n },
    { label: 'customer একবারই কিনেছে', ok: n <= 1 },
  ];
}

export function runCheckout(input: CheckoutInput): CheckoutResult {
  let db: DbState = { stock: START_STOCK, orders: [], payments: 0, orderCount: 0 };
  const attempts: Attempt[] = [];
  const maxAttempts = input.retry ? 2 : 1;

  for (let n = 1; n <= maxAttempts; n++) {
    const events: string[] = [];
    const orderId = input.idempotencyKey ? KEY : `order-${n}`;
    if (input.idempotencyKey && db.orders.includes(KEY)) {
      events.push(`একই idempotency key (${KEY}) দিয়ে order আগেই আছে: নতুন কিছু লেখা হলো না, আগের order ফেরত`);
      attempts.push({ n, events, clientSaw: 'success' });
      break;
    }
    if (input.useTx) events.push('BEGIN');
    let work = db;
    let crashed = false;
    for (let i = 0; i < STEPS.length; i++) {
      const step = STEPS[i]!;
      work = apply(work, step, orderId);
      if (!input.useTx) db = work; // every statement is saved on its own
      events.push(`${i + 1}. ${STEP_TEXT[step]}`);
      if (n === 1 && input.crashAfter === i + 1) {
        crashed = true;
        events.push('App crash! বাকি লেখাগুলো আর হলো না');
        break;
      }
    }
    if (crashed) {
      if (input.useTx) events.push('Connection কেটে গেল: database নিজেই পুরো transaction ROLLBACK করল, কিছুই থাকল না');
      else events.push('Transaction নেই: এ পর্যন্ত যা লেখা হয়েছে তা থেকে গেল');
      attempts.push({ n, events, clientSaw: 'error' });
      continue;
    }
    if (input.useTx) events.push('COMMIT');
    db = work;
    if (n === 1 && input.ackLost) {
      events.push('Database-এ সব লেখা হয়ে গেছে, কিন্তু উত্তর আসার আগে network কেটে গেল: app ভাবল ব্যর্থ');
      attempts.push({ n, events, clientSaw: 'error' });
      continue;
    }
    attempts.push({ n, events, clientSaw: 'success' });
    break;
  }
  return { attempts, state: db, invariants: invariants(db) };
}

/* ------------------------------------------------------------------ */
/* Race on stock                                                       */
/* ------------------------------------------------------------------ */

export type RaceMode = 'read-modify-write' | 'atomic';

export interface RaceStep {
  actor: 'A' | 'B';
  text: string;
  stock: number;
  aSees: number | null;
  bSees: number | null;
  orders: number;
}

/** Two buyers, interleaved so that the race shows up. */
export function raceSteps(mode: RaceMode, startStock: number): RaceStep[] {
  const steps: RaceStep[] = [];
  let stock = startStock;
  let orders = 0;
  if (mode === 'read-modify-write') {
    const a = stock;
    steps.push({ actor: 'A', text: `A পড়ল: stock = ${a}`, stock, aSees: a, bSees: null, orders });
    const b = stock;
    steps.push({ actor: 'B', text: `B পড়ল: stock = ${b}`, stock, aSees: a, bSees: b, orders });
    if (a > 0) {
      stock = a - 1;
      orders++;
      steps.push({ actor: 'A', text: `A দেখল ${a} > 0, লিখল stock = ${a - 1}, order বানাল`, stock, aSees: a, bSees: b, orders });
    }
    if (b > 0) {
      stock = b - 1;
      orders++;
      steps.push({ actor: 'B', text: `B-ও দেখল ${b} > 0 (পুরোনো মান), লিখল stock = ${b - 1}, order বানাল`, stock, aSees: a, bSees: b, orders });
    }
  } else {
    for (const actor of ['A', 'B'] as const) {
      if (stock > 0) {
        stock -= 1;
        orders++;
        steps.push({ actor, text: `${actor}: UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0 → 1 row বদলাল, stock = ${stock}, order বানাল`, stock, aSees: null, bSees: null, orders });
      } else {
        steps.push({ actor, text: `${actor}: একই UPDATE → 0 row বদলাল (stock > 0 না), তাই order বাতিল: "stock শেষ"`, stock, aSees: null, bSees: null, orders });
      }
    }
  }
  return steps;
}

export function raceOutcome(steps: RaceStep[], startStock: number): { expectedStock: number; finalStock: number; orders: number; oversold: boolean; lostUpdate: boolean } {
  const last = steps[steps.length - 1]!;
  const orders = last.orders;
  const expectedStock = startStock - orders;
  return { expectedStock, finalStock: last.stock, orders, oversold: orders > startStock, lostUpdate: last.stock !== expectedStock };
}
