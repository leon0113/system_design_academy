// N buyers hit "Buy" on the same product row at the same moment.
// Each buyer's transaction: read the row, run app logic for `logicMs`, write, commit.
// We compare five ways to do it. Worst case: everyone starts together.

export type Method = 'read-modify-write' | 'atomic' | 'for-update' | 'auto-detect' | 'optimistic';

export interface ContentionInput {
  method: Method;
  buyers: number;
  stock: number;
  logicMs: number; // app work between read and write (validation, price rules...)
  writeMs: number; // time the database needs for the write itself
}

export interface ContentionResult {
  orders: number; // orders the app created (it told this many buyers "success")
  finalStock: number;
  expectedStock: number; // what stock should be for that many orders (never below 0 if correct)
  correct: boolean;
  lostUpdates: number;
  retries: number; // aborted attempts that had to run again
  rejected: number; // buyers told "out of stock" correctly
  worstWaitMs: number; // how long the last buyer waited before getting an answer
  attempts: number; // total transaction attempts the database ran
}

export function contention({ method, buyers, stock, logicMs, writeMs }: ContentionInput): ContentionResult {
  const attemptMs = logicMs + writeMs;

  if (method === 'read-modify-write') {
    // Everyone reads the same stock, everyone writes stock - 1.
    const orders = stock > 0 ? buyers : 0;
    const finalStock = stock > 0 ? stock - 1 : stock;
    const expectedStock = stock - orders;
    return {
      orders,
      finalStock,
      expectedStock,
      correct: finalStock === expectedStock && expectedStock >= 0,
      lostUpdates: Math.max(0, orders - 1),
      retries: 0,
      rejected: buyers - orders,
      worstWaitMs: attemptMs,
      attempts: buyers,
    };
  }

  const orders = Math.min(buyers, Math.max(0, stock));
  const rejected = buyers - orders;
  const base = { orders, finalStock: stock - orders, expectedStock: stock - orders, correct: true, lostUpdates: 0, rejected };

  if (method === 'atomic') {
    // Logic runs before (no stale read used); only the short write is serialized on the row lock.
    return { ...base, retries: 0, worstWaitMs: logicMs + buyers * writeMs, attempts: buyers };
  }
  if (method === 'for-update') {
    // The lock is taken at the read and held through the logic: everything is serialized.
    return { ...base, retries: 0, worstWaitMs: buyers * attemptMs, attempts: buyers };
  }
  // auto-detect and optimistic: everyone runs in parallel; in each round one commits, the rest retry.
  // Once stock is gone, the remaining buyers read 0 and stop without a conflict.
  let remaining = buyers;
  let left = stock;
  let rounds = 0;
  let attempts = 0;
  let retries = 0;
  while (remaining > 0) {
    rounds++;
    attempts += remaining;
    if (left > 0) {
      left--;
      remaining--; // one winner
      retries += remaining; // everyone else conflicted
    } else {
      remaining = 0; // all read 0 and answer "out of stock"
    }
  }
  return { ...base, retries, worstWaitMs: rounds * attemptMs, attempts };
}

/* ------------------------------------------------------------------ */
/* Two admins editing one product (whole-row save vs version check)   */
/* ------------------------------------------------------------------ */

export interface Product {
  price: number;
  description: string;
  version: number;
}

export type SaveMode = 'whole-row' | 'version-check';

export interface EditOutcome {
  final: Product;
  log: string[];
  lost: string[]; // changes that silently disappeared
}

export function twoAdmins(mode: SaveMode): EditOutcome {
  let db: Product = { price: 1000, description: 'পুরোনো বর্ণনা', version: 1 };
  const log: string[] = [];
  const a = { ...db }; // admin A loads the form
  const b = { ...db }; // admin B loads the form
  log.push('A আর B দুজনেই form খুলল (version 1)');
  a.price = 900;
  b.description = 'নতুন বর্ণনা';

  const save = (who: string, form: Product): boolean => {
    if (mode === 'version-check' && form.version !== db.version) {
      log.push(`${who} save করল, কিন্তু WHERE version = ${form.version} মেলেনি (এখন ${db.version}): 0 row বদলাল → conflict`);
      return false;
    }
    db = { price: form.price, description: form.description, version: db.version + 1 };
    log.push(`${who} save করল: price ${db.price}, description "${db.description}", version ${db.version}`);
    return true;
  };

  save('A', a);
  if (!save('B', b) && mode === 'version-check') {
    // B reloads, re-applies only its own change, saves again.
    const fresh = { ...db, description: b.description };
    log.push(`B নতুন করে পড়ল (version ${db.version}), নিজের বদলটা আবার বসাল`);
    save('B', fresh);
  }
  const lost: string[] = [];
  if (db.price !== 900) lost.push('A-এর দাম বদল (900)');
  if (db.description !== 'নতুন বর্ণনা') lost.push('B-এর বর্ণনা বদল');
  return { final: db, log, lost };
}
