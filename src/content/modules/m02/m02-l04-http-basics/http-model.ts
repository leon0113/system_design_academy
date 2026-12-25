/**
 * HTTP models for the lesson's labs. Pure functions.
 *
 * shopRespond() is a tiny pretend shop API: it shows which status code and headers a real
 * API would send for a request, and why. waterfall() shows how HTTP/1.1 spreads files over
 * a few connections when each connection carries one request at a time.
 */

export type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
export type ShopPath = '/api/products' | '/api/products/7' | '/api/products/999' | '/api/orders' | '/api/orders/42';
export type AppState = 'up' | 'down' | 'slow';

export interface ShopRequest {
  method: Method;
  path: ShopPath;
  auth: boolean;
  jsonContentType: boolean;
  validBody: boolean;
  ifNoneMatch: boolean;
  app: AppState;
}

export interface ShopResponse {
  status: number;
  reason: string;
  headers: [string, string][];
  body: string;
  /** Who produced the answer. */
  from: 'app' | 'load balancer';
  /** Short Bangla explanation of why this status. */
  why: string;
}

export const PRODUCTS_ETAG = '"v7"';

const REASONS: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  304: 'Not Modified',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  415: 'Unsupported Media Type',
  422: 'Unprocessable Content',
  502: 'Bad Gateway',
  504: 'Gateway Timeout',
};

function reply(status: number, from: ShopResponse['from'], why: string, body = '', extra: [string, string][] = []): ShopResponse {
  const headers: [string, string][] = [];
  if (body) headers.push(['Content-Type', 'application/json'], ['Content-Length', String(new TextEncoder().encode(body).length)]);
  headers.push(...extra);
  return { status, reason: REASONS[status] ?? '', headers, body, from, why };
}

function allowed(path: ShopPath): Method[] {
  if (path === '/api/orders') return ['GET', 'POST'];
  if (path === '/api/orders/42') return ['GET', 'DELETE'];
  return ['GET'];
}

export function shopRespond(req: ShopRequest): ShopResponse {
  if (req.app === 'down') {
    return reply(502, 'load balancer', 'App server-এ connection খোলা গেল না (refused)। তাই load balancer নিজে 502 দিল: "পেছনের server থেকে ঠিক উত্তর পাইনি"।');
  }
  if (req.app === 'slow') {
    return reply(504, 'load balancer', 'App server connection নিল, কিন্তু load balancer-এর timeout (ধরো 30 সেকেন্ড) পর্যন্ত কোনো উত্তর দিল না। তাই load balancer 504 দিল।');
  }

  const methods = allowed(req.path);
  if (!methods.includes(req.method)) {
    return reply(405, 'app', `এই path-এ ${req.method} চলে না। Allow header বলে দেয় কোনগুলো চলে।`, '{"error":"method not allowed"}', [['Allow', methods.join(', ')]]);
  }

  if (req.path === '/api/products') {
    if (req.ifNoneMatch) {
      return reply(304, 'app', `Client বলল "আমার কাছে ${PRODUCTS_ETAG} version আছে"। Server দেখল list বদলায়নি, তাই body ছাড়াই 304: আগেরটাই ব্যবহার করো।`, '', [['ETag', PRODUCTS_ETAG]]);
    }
    return reply(200, 'app', 'সফল। ETag হলো এই উত্তরের version-এর চিহ্ন; পরের বার client এটা ফেরত পাঠালে server 304 দিতে পারে।', '{"products":[{"id":7,"name":"Tea","price":120}]}', [['ETag', PRODUCTS_ETAG]]);
  }
  if (req.path === '/api/products/7') {
    return reply(200, 'app', 'সফল: product পাওয়া গেছে।', '{"id":7,"name":"Tea","price":120}');
  }
  if (req.path === '/api/products/999') {
    return reply(404, 'app', 'Path-এর আকার ঠিক, কিন্তু 999 নম্বর product নেই।', '{"error":"no such product"}');
  }

  // Orders need a logged-in user.
  if (!req.auth) {
    return reply(401, 'app', 'Authorization header নেই, তাই server জানে না তুমি কে। নাম "Unauthorized" হলেও আসল মানে "login করো"।', '{"error":"login required"}', [['WWW-Authenticate', 'Bearer']]);
  }
  if (req.path === '/api/orders/42') {
    if (req.method === 'DELETE') {
      return reply(403, 'app', 'Server জানে তুমি কে, কিন্তু order মোছার অনুমতি শুধু admin-এর। 401 মানে "কে তুমি?", 403 মানে "চিনি, কিন্তু অনুমতি নেই"।', '{"error":"admins only"}');
    }
    return reply(200, 'app', 'সফল: তোমার order।', '{"id":42,"productId":7,"qty":2}');
  }
  if (req.method === 'GET') {
    return reply(200, 'app', 'সফল: তোমার order-এর তালিকা।', '{"orders":[{"id":42,"productId":7,"qty":2}]}');
  }
  if (!req.jsonContentType) {
    return reply(415, 'app', 'Body পাঠানো হয়েছে, কিন্তু Content-Type: application/json নেই। Server জানে না body-টা কোন format-এ।', '{"error":"send JSON with Content-Type: application/json"}');
  }
  if (!req.validBody) {
    return reply(422, 'app', 'JSON ঠিকমতো পড়া গেছে, কিন্তু ভেতরের মান নিয়ম মানে না (qty 0)। তাই 422।', '{"error":"qty must be at least 1"}');
  }
  return reply(201, 'app', 'নতুন order তৈরি হলো। 201 বলে "তৈরি হয়েছে", আর Location header বলে নতুন order-টা কোথায় পাওয়া যাবে।', '{"id":43,"productId":7,"qty":2}', [['Location', '/api/orders/43']]);
}

/** The request as it travels on the wire (HTTP/1.1 text). */
export function rawRequest(req: ShopRequest): string {
  const lines = [`${req.method} ${req.path} HTTP/1.1`, 'Host: shop.example.com', 'Accept: application/json'];
  if (req.auth) lines.push('Authorization: Bearer eyJhbGciOi...');
  if (req.ifNoneMatch && req.method === 'GET') lines.push(`If-None-Match: ${PRODUCTS_ETAG}`);
  const body = req.method === 'POST' ? (req.validBody ? '{"productId":7,"qty":2}' : '{"productId":7,"qty":0}') : '';
  if (body) {
    if (req.jsonContentType) lines.push('Content-Type: application/json');
    lines.push(`Content-Length: ${body.length}`);
  }
  return `${lines.join('\n')}\n\n${body}`;
}

export function rawResponse(res: ShopResponse): string {
  const lines = [`HTTP/1.1 ${res.status} ${res.reason}`, ...res.headers.map(([k, v]) => `${k}: ${v}`)];
  return `${lines.join('\n')}\n\n${res.body}`;
}

export interface Waterfall {
  /** File numbers carried by each connection, in order. */
  lanes: number[][];
  rounds: number;
  totalMs: number;
}

/** HTTP/1.1 without pipelining: each connection carries one small file per round trip. */
export function waterfall(files: number, connections: number, rttMs: number): Waterfall {
  const conns = Math.max(1, Math.floor(connections));
  const lanes: number[][] = Array.from({ length: conns }, () => []);
  for (let f = 1; f <= files; f++) lanes[(f - 1) % conns]?.push(f);
  const rounds = Math.ceil(files / conns);
  return { lanes, rounds, totalMs: rounds * rttMs };
}
