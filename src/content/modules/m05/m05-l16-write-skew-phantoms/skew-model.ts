// Two transactions that each check a rule, then write a *different* row.
// Scenario 'owners': a shop must keep at least one owner; Alice and Bob both step down.
// Scenario 'room': hotel room 101 must not be booked twice for the same nights; two guests book.

export type Scenario = 'owners' | 'room';
export type Method = 'snapshot' | 'for-update' | 'materialize' | 'constraint' | 'serializable';

export const METHODS: Record<Scenario, Method[]> = {
  owners: ['snapshot', 'for-update', 'serializable'],
  room: ['snapshot', 'for-update', 'materialize', 'constraint', 'serializable'],
};

export interface SkewStep {
  actor: 'A' | 'B';
  kind: 'read' | 'write' | 'wait' | 'commit' | 'abort' | 'refuse';
  text: string;
}

export interface SkewResult {
  steps: SkewStep[];
  finalCount: number; // owners left, or bookings for the nights
  ok: boolean;
  verdict: string;
}

export function runSkew(scenario: Scenario, method: Method): SkewResult {
  return scenario === 'owners' ? owners(method) : room(method);
}

function owners(method: Method): SkewResult {
  const steps: SkewStep[] = [];
  const s = (actor: 'A' | 'B', kind: SkewStep['kind'], text: string) => steps.push({ actor, kind, text });
  const forUpdate = method === 'for-update' ? ' FOR UPDATE' : '';

  s('A', 'read', `Alice: SELECT owner যারা active${forUpdate} → 2 জন${forUpdate ? ' (দুটো row lock করল)' : ''}`);
  if (method === 'for-update') {
    s('B', 'wait', 'Bob: একই SELECT … FOR UPDATE → Alice-এর lock করা row, অপেক্ষা');
    s('A', 'write', 'Alice: 2 ≥ 2, তাই নিজের row-এ active = false');
    s('A', 'commit', 'Alice: COMMIT, lock ছাড়ল');
    s('B', 'read', 'Bob: lock পেল, শর্ত নতুন করে দেখা হলো → active owner এখন 1 জন');
    s('B', 'refuse', 'Bob: 1 < 2, তাই ছাড়া যাবে না: "তুমিই শেষ owner"। ROLLBACK');
    return { steps, finalCount: 1, ok: true, verdict: 'Bob-এর সিদ্ধান্ত Alice-এর commit-এর পরের data দেখে হয়েছে। একজন owner থাকল।' };
  }
  s('B', 'read', 'Bob: SELECT owner যারা active → 2 জন (একই snapshot)');
  s('A', 'write', 'Alice: 2 ≥ 2, তাই নিজের row-এ active = false');
  s('B', 'write', 'Bob: 2 ≥ 2, তাই নিজের row-এ active = false (অন্য row, কোনো lock সংঘাত নেই)');
  s('A', 'commit', 'Alice: COMMIT');
  if (method === 'serializable') {
    s('B', 'abort', 'Bob: COMMIT → ERROR 40001: Bob যা পড়েছিল (Alice active) সেটা Alice বদলে commit করেছে');
    s('B', 'read', 'Bob: retry, নতুন transaction: active owner 1 জন');
    s('B', 'refuse', 'Bob: 1 < 2, ছাড়া যাবে না');
    return { steps, finalCount: 1, ok: true, verdict: 'Serializable isolation বুঝেছে যে দুজনকে একটার পর একটা চালালে এই ফল সম্ভব না, তাই একজনকে abort করেছে।' };
  }
  s('B', 'commit', 'Bob: COMMIT, কোনো error নেই');
  return { steps, finalCount: 0, ok: false, verdict: 'দুজনেই নিয়ম মেনে চলেছে, দুজনেই আলাদা row লিখেছে, তবু দোকানে owner 0 জন: write skew। Snapshot isolation শুধু একই row-এ দুটো লেখা ধরে।' };
}

function room(method: Method): SkewResult {
  const steps: SkewStep[] = [];
  const s = (actor: 'A' | 'B', kind: SkewStep['kind'], text: string) => steps.push({ actor, kind, text });
  const check = 'SELECT booking WHERE room = 101 AND 20-22 Dec-এর সাথে মেলে';
  const checkB = 'SELECT booking WHERE room = 101 AND 21-23 Dec-এর সাথে মেলে';

  if (method === 'materialize') {
    s('A', 'read', 'Guest A: SELECT room_nights (101, 20 Dec) আর (101, 21 Dec) FOR UPDATE → দুটো আগে থেকে বানানো row lock');
    s('B', 'wait', 'Guest B: room_nights (101, 21 Dec) আর (101, 22 Dec) FOR UPDATE → 21 Dec-এর row A-এর lock-এ, অপেক্ষা');
    s('A', 'read', `Guest A: ${check} → 0টা`);
    s('A', 'write', 'Guest A: INSERT booking (101, 20-22 Dec)');
    s('A', 'commit', 'Guest A: COMMIT, lock ছাড়ল');
    s('B', 'read', `Guest B: lock পেল, ${checkB} → 1টা`);
    s('B', 'refuse', 'Guest B: room খালি নেই, ROLLBACK');
    return { steps, finalCount: 1, ok: true, verdict: 'Lock করার মতো row ছিল না, তাই আমরা বানিয়ে নিয়েছি (প্রতি রাতের একটা row)। Phantom এখন সাধারণ lock সংঘাত।' };
  }
  if (method === 'constraint') {
    s('A', 'write', 'Guest A: INSERT booking (101, 20-22 Dec)');
    s('B', 'wait', 'Guest B: INSERT booking (101, 21-23 Dec) → exclusion constraint দেখে A-এর অসমাপ্ত booking মিলে যায়, অপেক্ষা');
    s('A', 'commit', 'Guest A: COMMIT');
    s('B', 'abort', 'Guest B: ERROR 23P01: exclusion constraint ভাঙে (একই room, রাত মিলে যায়)');
    s('B', 'refuse', 'Guest B: app error ধরে বলে "room খালি নেই"');
    return { steps, finalCount: 1, ok: true, verdict: 'নিয়মটা database নিজেই পাহারা দেয়। Index-এর ওপর বসানো constraint, তাই app-এর SELECT ভুলে গেলেও কাজ করে।' };
  }
  const fu = method === 'for-update' ? ' FOR UPDATE' : '';
  s('A', 'read', `Guest A: ${check}${fu} → 0টা${fu ? ', lock করার মতো কোনো row নেই' : ''}`);
  s('B', 'read', `Guest B: ${checkB}${fu} → 0টা${fu ? ', এখানেও lock করার কিছু নেই' : ''}`);
  s('A', 'write', 'Guest A: INSERT booking (101, 20-22 Dec)');
  s('B', 'write', 'Guest B: INSERT booking (101, 21-23 Dec)');
  s('A', 'commit', 'Guest A: COMMIT');
  if (method === 'serializable') {
    s('B', 'abort', 'Guest B: COMMIT → ERROR 40001: B যে "কোনো booking নেই" দেখেছিল, A সেই খোঁজার ফল বদলে দিয়েছে');
    s('B', 'read', `Guest B: retry, ${checkB} → 1টা`);
    s('B', 'refuse', 'Guest B: room খালি নেই');
    return { steps, finalCount: 1, ok: true, verdict: 'Serializable isolation একটা খোঁজার শর্তকেও নজরে রাখে, তাই যে row তখনো ছিল না (phantom), সেটা পরে এলেও ধরে।' };
  }
  s('B', 'commit', 'Guest B: COMMIT, কোনো error নেই');
  return {
    steps,
    finalCount: 2,
    ok: false,
    verdict:
      method === 'for-update'
        ? 'FOR UPDATE শুধু পাওয়া row lock করে। খোঁজায় কিছুই পাওয়া যায়নি, তাই কিছুই lock হয়নি: phantom। 21 Dec রাতে room 101 দুজনের।'
        : 'দুজনেই "খালি" দেখে দুটো নতুন row লিখল। 21 Dec রাতে room 101 দুজনের: write skew, phantom দিয়ে।',
  };
}
