// Pure models for the lesson's labs.
// 1) A toy cost-based planner for one join query, to show estimates vs reality.
// 2) N+1 queries vs JOIN vs batched IN.

/* ------------------------------------------------------------------ */
/* Toy planner                                                         */
/* ------------------------------------------------------------------ */
// Query: SELECT o.* FROM users u JOIN orders o ON o.user_id = u.id
//        WHERE u.email = $1 ORDER BY o.created_at DESC LIMIT 20

export const COST = { seqPage: 1, randomPage: 4, cpuRow: 0.01 } as const;
export const USERS = { rows: 100_000, pages: 1_000 } as const;
export const ORDERS = { rows: 1_000_000, pages: 25_000 } as const;
export const LIMIT = 20;
/** Cost units to milliseconds, only for a rough feeling of time. */
export const MS_PER_UNIT = 0.01;

export type OrdersIndex = 'none' | 'user_id' | 'user_id_created_at';

export interface PlannerInput {
  emailIndex: boolean;
  ordersIndex: OrdersIndex;
  freshStats: boolean;
  userOrders: number; // real number of orders of this user
}

export interface PlanNode {
  op: string;
  detail: string;
  estRows: number;
  actualRows: number;
  children: PlanNode[];
}

export interface Candidate {
  name: string;
  estCost: number;
  actualCost: number;
  tree: PlanNode;
}

export interface PlannerResult {
  chosen: Candidate;
  candidates: Candidate[];
  estUsers: number;
  estOrders: number;
  bestActual: Candidate;
}

const AVG_ORDERS_PER_USER = ORDERS.rows / USERS.rows; // 10

function usersAccess(emailIndex: boolean, rows: number): { cost: number; node: (actual: number) => PlanNode } {
  if (emailIndex) {
    const cost = 3 * COST.randomPage + rows * COST.randomPage;
    return { cost, node: (actual) => ({ op: 'Index Scan', detail: 'users_email_idx on users (email = $1)', estRows: rows, actualRows: actual, children: [] }) };
  }
  const cost = USERS.pages * COST.seqPage + USERS.rows * COST.cpuRow;
  return { cost, node: (actual) => ({ op: 'Seq Scan', detail: 'users, filter: email = $1', estRows: rows, actualRows: actual, children: [] }) };
}

/** Cost to fetch one user's orders through an index, reading `rows` entries. */
function ordersByIndex(rows: number): number {
  return 3 * COST.randomPage + rows * COST.randomPage;
}

const seqOrdersCost = ORDERS.pages * COST.seqPage + ORDERS.rows * COST.cpuRow;
const sortCost = (rows: number) => (rows <= 1 ? 0 : rows * Math.log2(rows) * COST.cpuRow * 2);

function build(input: PlannerInput, estUsers: number, estOrders: number) {
  // estOrders = orders per matching user as the planner believes; real = input.userOrders
  const realUsers = 1;
  const realOrders = input.userOrders;
  const out: { name: string; cost: (u: number, o: number) => number; tree: PlanNode }[] = [];
  const ua = (u: number) => usersAccess(input.emailIndex, u);

  // Plan A: nested loop, orders through an index
  if (input.ordersIndex !== 'none') {
    const composite = input.ordersIndex === 'user_id_created_at';
    const cost = (u: number, o: number) => {
      const fetched = composite && u <= 1 ? Math.min(o, LIMIT) : o;
      const inner = ordersByIndex(fetched);
      const sort = composite && u <= 1 ? 0 : sortCost(u * o);
      return ua(u).cost + u * inner + sort;
    };
    const innerNode: PlanNode = {
      op: 'Index Scan',
      detail: composite ? 'orders_user_created_idx on orders (user_id = u.id), backward' : 'orders_user_idx on orders (user_id = u.id)',
      estRows: composite && estUsers <= 1 ? Math.min(estOrders, LIMIT) : estOrders,
      actualRows: composite ? Math.min(realOrders, LIMIT) : realOrders,
      children: [],
    };
    const loop: PlanNode = { op: 'Nested Loop', detail: 'প্রতিটা user-এর জন্য orders index-এ নামা', estRows: estUsers * estOrders, actualRows: realUsers * realOrders, children: [ua(estUsers).node(realUsers), innerNode] };
    const sorted = composite && estUsers <= 1;
    const tree: PlanNode = sorted
      ? { op: 'Limit', detail: `প্রথম ${LIMIT}টা`, estRows: LIMIT, actualRows: Math.min(LIMIT, realOrders), children: [loop] }
      : { op: 'Limit', detail: `প্রথম ${LIMIT}টা`, estRows: LIMIT, actualRows: Math.min(LIMIT, realOrders), children: [{ op: 'Sort', detail: 'o.created_at DESC', estRows: estUsers * estOrders, actualRows: realOrders, children: [loop] }] };
    out.push({ name: 'Nested Loop + orders index', cost, tree });
  }

  // Plan B: hash join, read all orders once
  {
    const cost = (u: number, o: number) => ua(u).cost + seqOrdersCost + sortCost(u * o);
    const tree: PlanNode = {
      op: 'Limit',
      detail: `প্রথম ${LIMIT}টা`,
      estRows: LIMIT,
      actualRows: Math.min(LIMIT, realOrders),
      children: [
        {
          op: 'Sort',
          detail: 'o.created_at DESC',
          estRows: estUsers * estOrders,
          actualRows: realOrders,
          children: [
            {
              op: 'Hash Join',
              detail: 'o.user_id = u.id',
              estRows: estUsers * estOrders,
              actualRows: realOrders,
              children: [
                { op: 'Seq Scan', detail: 'orders (10 লাখ row)', estRows: ORDERS.rows, actualRows: ORDERS.rows, children: [] },
                { op: 'Hash', detail: 'মেলানো user-দের memory-তে', estRows: estUsers, actualRows: realUsers, children: [ua(estUsers).node(realUsers)] },
              ],
            },
          ],
        },
      ],
    };
    out.push({ name: 'Hash Join + পুরো orders পড়া', cost, tree });
  }

  return out.map((c) => ({ name: c.name, estCost: c.cost(estUsers, estOrders), actualCost: c.cost(realUsers, realOrders), tree: c.tree }));
}

export function plan(input: PlannerInput): PlannerResult {
  // Fresh statistics know that email is unique and how many orders this user has.
  // Stale statistics think about 5,000 users share an email domain-like value and use the average.
  const estUsers = input.freshStats ? 1 : 5_000;
  const estOrders = input.freshStats ? input.userOrders : AVG_ORDERS_PER_USER;
  const candidates = build(input, estUsers, estOrders);
  const chosen = candidates.reduce((a, b) => (b.estCost < a.estCost ? b : a));
  const bestActual = candidates.reduce((a, b) => (b.actualCost < a.actualCost ? b : a));
  return { chosen, candidates, estUsers, estOrders, bestActual };
}

/* ------------------------------------------------------------------ */
/* N+1                                                                 */
/* ------------------------------------------------------------------ */

export interface NPlusOneInput {
  items: number; // orders on the page
  roundTripMs: number; // app <-> database network time per query
  queryMs: number; // database work per simple query
  perRowMs: number; // extra work per returned row
}

export interface Strategy {
  name: string;
  queries: number;
  totalMs: number;
}

export function nPlusOne(i: NPlusOneInput): Strategy[] {
  const q = (rows: number) => i.roundTripMs + i.queryMs + rows * i.perRowMs;
  return [
    { name: 'N+1: প্রতিটা order-এর জন্য আলাদা query', queries: 1 + i.items, totalMs: q(i.items) + i.items * q(1) },
    { name: 'IN দিয়ে একসাথে: 2টা query', queries: 2, totalMs: q(i.items) + q(i.items) },
    { name: 'JOIN: 1টা query', queries: 1, totalMs: q(i.items) + i.items * i.perRowMs },
  ];
}
