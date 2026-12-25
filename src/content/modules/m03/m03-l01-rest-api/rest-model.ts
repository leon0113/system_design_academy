/**
 * REST lesson model: how a user action maps to a request, what that choice means for caching and retries,
 * and how many round trips a product page needs under different API shapes. Pure functions.
 */

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type Style = 'rest' | 'rpc';

export interface MethodProps {
  /** Must not change anything on the server. */
  safe: boolean;
  /** Sending it twice leaves the same state as sending it once. */
  idempotent: boolean;
  /** Shared caches (CDN, proxy) may store the answer by default rules. */
  cacheable: boolean;
}

/** Same table as the HTTP lesson. PATCH is not idempotent by definition; it depends on the body. */
export function methodProps(method: Method): MethodProps {
  switch (method) {
    case 'GET':
      return { safe: true, idempotent: true, cacheable: true };
    case 'PUT':
    case 'DELETE':
      return { safe: false, idempotent: true, cacheable: false };
    case 'POST':
    case 'PATCH':
      return { safe: false, idempotent: false, cacheable: false };
  }
}

export interface RequestShape {
  method: Method;
  path: string;
  body?: string;
  status: number;
  response: string;
}

export interface ShopAction {
  id: string;
  label: string;
  /** Does the action change data on the server? */
  changesState: boolean;
  rest: RequestShape;
  rpc: RequestShape;
}

export const ACTIONS: ShopAction[] = [
  {
    id: 'list',
    label: '3,000 টাকার নিচের জুতা, দাম কম থেকে বেশি',
    changesState: false,
    rest: { method: 'GET', path: '/api/products?category=shoes&max_price=3000&sort=price', status: 200, response: '{"items":[{"id":42,...}],"next_cursor":"p42"}' },
    rpc: { method: 'POST', path: '/api/searchProducts', body: '{"category":"shoes","maxPrice":3000}', status: 200, response: '{"items":[...]}' },
  },
  {
    id: 'one',
    label: 'একটা product দেখা',
    changesState: false,
    rest: { method: 'GET', path: '/api/products/42', status: 200, response: '{"id":42,"name":"Running shoe","price":2499}' },
    rpc: { method: 'POST', path: '/api/getProduct', body: '{"id":42}', status: 200, response: '{"id":42,...}' },
  },
  {
    id: 'add-cart',
    label: 'Cart-এ জুতা যোগ',
    changesState: true,
    rest: { method: 'POST', path: '/api/carts/me/items', body: '{"product_id":42,"qty":1}', status: 201, response: 'Location: /api/carts/me/items/7' },
    rpc: { method: 'GET', path: '/api/addToCart?productId=42', status: 200, response: '{"ok":true}' },
  },
  {
    id: 'set-qty',
    label: 'Cart-এ qty 3 করা',
    changesState: true,
    rest: { method: 'PUT', path: '/api/carts/me/items/7', body: '{"product_id":42,"qty":3}', status: 200, response: '{"id":7,"qty":3}' },
    rpc: { method: 'POST', path: '/api/increaseQty', body: '{"itemId":7}', status: 200, response: '{"qty":2}' },
  },
  {
    id: 'phone',
    label: 'Profile-এ শুধু phone বদলানো',
    changesState: true,
    rest: { method: 'PATCH', path: '/api/users/me', body: '{"phone":"01700000000"}', status: 200, response: '{"id":5,"name":"Rahim","phone":"01700000000"}' },
    rpc: { method: 'POST', path: '/api/updateUser', body: '{"phone":"01700000000"}', status: 200, response: '{"ok":true}' },
  },
  {
    id: 'remove',
    label: 'Cart থেকে item সরানো',
    changesState: true,
    rest: { method: 'DELETE', path: '/api/carts/me/items/7', status: 204, response: '(body নেই)' },
    rpc: { method: 'GET', path: '/api/removeItem?id=7', status: 200, response: '{"ok":true}' },
  },
  {
    id: 'cancel',
    label: 'Order cancel করা',
    changesState: true,
    rest: { method: 'POST', path: '/api/orders/1001/cancel', status: 200, response: '{"id":1001,"status":"cancelled"}' },
    rpc: { method: 'GET', path: '/api/cancelOrder?id=1001', status: 200, response: '{"ok":true}' },
  },
];

export type Tone = 'ok' | 'warn' | 'error';

export interface Finding {
  tone: Tone;
  text: string;
}

/**
 * What a request shape means in practice. Pure rules from HTTP semantics, written as Bangla notes for the lab.
 */
export function review(action: ShopAction, style: Style): Finding[] {
  const req = style === 'rest' ? action.rest : action.rpc;
  const p = methodProps(req.method);
  const out: Finding[] = [];

  if (!action.changesState && p.safe) out.push({ tone: 'ok', text: 'GET: browser, CDN আর proxy নিজের নিয়মে cache করতে পারে।' });
  if (!action.changesState && !p.safe) out.push({ tone: 'warn', text: 'পড়ার কাজ POST-এ: কোনো cache এটা রাখবে না, link share বা bookmark করা যায় না।' });

  if (action.changesState && p.safe) {
    out.push({ tone: 'error', text: 'Data বদলায় অথচ GET: link preview, prefetch, crawler বা browser-এর আবার চেষ্টাতেই কাজটা হয়ে যেতে পারে।' });
    out.push({ tone: 'error', text: 'GET-এর উত্তর কোনো cache রেখে দিলে পরের বার কাজটা server পর্যন্ত পৌঁছায়ই না।' });
  }

  if (action.changesState && !p.safe && p.idempotent) out.push({ tone: 'ok', text: `${req.method} idempotent: network ভেঙে আবার পাঠালেও ফল একই।` });
  if (action.changesState && !p.idempotent) {
    const twice =
      action.id === 'set-qty' && style === 'rpc'
        ? 'দুবার গেলে qty দুবার বাড়বে।'
        : action.id === 'phone'
          ? 'এখানে body-তে পুরো নতুন মান, তাই দুবার গেলেও একই ফল; কিন্তু PATCH সবসময় এমন না।'
          : 'দুবার গেলে কাজ দুবার হতে পারে; idempotency key লাগবে।';
    out.push({ tone: action.id === 'phone' && style === 'rest' ? 'ok' : 'warn', text: `${req.method} idempotent না: ${twice}` });
  }

  if (style === 'rpc') out.push({ tone: 'warn', text: 'URL-এ কাজের নাম (verb)। প্রতিটা নতুন কাজে নতুন endpoint, আর HTTP-র নিজের নিয়ম (method, status) কাজে লাগে না।' });
  else if (req.path.endsWith('/cancel')) out.push({ tone: 'ok', text: 'CRUD-এ পড়ে না এমন কাজ: resource-এর নিচে একটা action, POST দিয়ে। Order-এর status-এর নিয়ম server-এ থাকে।' });
  else out.push({ tone: 'ok', text: 'URL-এ জিনিসের নাম (noun), কাজ বলে method।' });

  return out;
}

/* ------------------------------------------------------------------ */
/* Product page: how many requests and round trips                      */
/* ------------------------------------------------------------------ */

export type Design = 'sequential' | 'parallel' | 'include' | 'page';

export interface Part {
  name: string;
  /** Full resource size in KB. */
  fullKb: number;
  /** Size of only the fields this page shows. */
  neededKb: number;
}

/** What the product page shows. Sizes are example values. */
export const PAGE_PARTS = {
  product: { name: 'product', fullKb: 2, neededKb: 0.6 },
  seller: { name: 'seller', fullKb: 1.2, neededKb: 0.2 },
  reviews: { name: 'reviews (10)', fullKb: 5, neededKb: 2 },
  related: { name: 'related product', fullKb: 2, neededKb: 0.3 },
} satisfies Record<string, Part>;

export const RELATED_COUNT = 4;
/** The small list of related product ids, only needed when each product is fetched separately. */
export const RELATED_IDS_KB = 0.2;
/** Assumption: one combined response costs twice the server time of one small resource. */
export const COMBINED_SERVER_FACTOR = 2;

export interface PageLoad {
  requests: number;
  /** Groups of requests that must wait for the previous group. */
  waves: number;
  latencyMs: number;
  transferKb: number;
  neededKb: number;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * - sequential: one resource per request, each awaited before the next (the classic N+1 loop).
 * - parallel: one resource per request, independent ones sent together over one HTTP/2 connection.
 * - include: GET /products/42?include=seller,reviews,related returns full embedded resources.
 * - page: a page-specific endpoint returns only the fields this screen shows.
 */
export function productPage(design: Design, rttMs: number, serverMs: number): PageLoad {
  const { product, seller, reviews, related } = PAGE_PARTS;
  const neededKb = round1(product.neededKb + seller.neededKb + reviews.neededKb + RELATED_COUNT * related.neededKb);
  const fullKb = round1(product.fullKb + seller.fullKb + reviews.fullKb + RELATED_COUNT * related.fullKb);
  // Product first (seller id and related ids are inside), then seller + reviews + related ids, then each related product.
  const requests = design === 'include' || design === 'page' ? 1 : 1 + 3 + RELATED_COUNT;
  const waves = design === 'sequential' ? requests : design === 'parallel' ? 3 : 1;
  const transferKb = design === 'page' ? neededKb : design === 'include' ? fullKb : round1(fullKb + RELATED_IDS_KB);
  // One combined answer needs more database work than one small resource.
  const perRequestServerMs = design === 'include' || design === 'page' ? COMBINED_SERVER_FACTOR * serverMs : serverMs;
  return { requests, waves, latencyMs: waves * (rttMs + perRequestServerMs), transferKb, neededKb };
}
