/**
 * GraphQL lesson model: picking fields, the N+1 resolver problem, and how fast nested lists grow. Pure functions.
 */

export interface FieldOption {
  id: string;
  /** The text inside the query. */
  query: string;
  /** Example size of this part in the JSON answer, in bytes. */
  bytes: number;
  /** A separate REST request is needed for this part when it is not on the product itself. */
  restRequest?: string;
}

export const PRODUCT_FIELDS: FieldOption[] = [
  { id: 'name', query: 'name', bytes: 22 },
  { id: 'price', query: 'price', bytes: 13 },
  { id: 'description', query: 'description', bytes: 420 },
  { id: 'images', query: 'images { url }', bytes: 260 },
  { id: 'seller', query: 'seller { name rating }', bytes: 48, restRequest: 'GET /sellers/9' },
  { id: 'reviews', query: 'reviews(first: 3) { stars text }', bytes: 180, restRequest: 'GET /products/42/reviews' },
];

/** The full product resource from REST, with every field it has, in bytes (example). */
export const REST_PRODUCT_BYTES = 2000;
export const REST_SELLER_BYTES = 1200;
export const REST_REVIEWS_BYTES = 5000;

export function buildQuery(selected: string[]): string {
  const parts = PRODUCT_FIELDS.filter((f) => selected.includes(f.id)).map((f) => f.query);
  return `{ product(id: 42) { ${parts.length ? parts.join(' ') : 'id'} } }`;
}

export interface Comparison {
  graphqlRequests: number;
  graphqlBytes: number;
  restRequests: number;
  restBytes: number;
  restPaths: string[];
}

export function compare(selected: string[]): Comparison {
  const chosen = PRODUCT_FIELDS.filter((f) => selected.includes(f.id));
  const graphqlBytes = 30 + chosen.reduce((sum, f) => sum + f.bytes, 0);
  const restPaths = ['GET /products/42', ...chosen.flatMap((f) => (f.restRequest ? [f.restRequest] : []))];
  const restBytes = REST_PRODUCT_BYTES + (selected.includes('seller') ? REST_SELLER_BYTES : 0) + (selected.includes('reviews') ? REST_REVIEWS_BYTES : 0);
  return { graphqlRequests: 1, graphqlBytes, restRequests: restPaths.length, restBytes, restPaths };
}

export interface NPlusOne {
  queries: number;
  /** Rounds of queries that must wait for a free connection or for the previous round. */
  rounds: number;
  ms: number;
}

/**
 * A list of n products, each with a seller. Naive: one query for the list, then one per product.
 * With a loader: one query for the list, one for all sellers. Queries beyond the pool size wait.
 */
export function nPlusOne(n: number, batching: boolean, pool: number, queryMs: number): NPlusOne {
  if (batching) return { queries: n > 0 ? 2 : 1, rounds: n > 0 ? 2 : 1, ms: (n > 0 ? 2 : 1) * queryMs };
  const rounds = 1 + Math.ceil(n / pool);
  return { queries: 1 + n, rounds, ms: rounds * queryMs };
}

export interface NestedCost {
  /** Depth as counted by the lesson's code sample: one per selection set. */
  depth: number;
  /** Order objects the server would build. */
  objects: number;
}

/** `me { orders(first: f) { buyer { orders(first: f) { ... } } } }` with `levels` levels of orders. */
export function nestedCost(levels: number, first: number): NestedCost {
  let objects = 0;
  for (let k = 1; k <= levels; k++) objects += first ** k;
  return { depth: 1 + 2 * levels, objects };
}

export function nestedQuery(levels: number, first: number): string {
  const level = (k: number): string => (k === levels ? `orders(first: ${first}) { id }` : `orders(first: ${first}) { buyer { ${level(k + 1)} } }`);
  return `{ me { ${level(1)} } }`;
}
