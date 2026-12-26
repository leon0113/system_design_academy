/**
 * A tiny aggregation pipeline with three stages, enough to show how documents flow through
 * $match, $group and $sort. It follows MongoDB's meaning for these stages on flat documents.
 */

export interface Order {
  _id: number;
  sellerId: number;
  day: number;
  status: 'delivered' | 'cancelled';
  total: number;
}

export type Doc = Record<string, string | number>;

export type Stage =
  | { $match: Record<string, string | number> }
  | { $group: { by: string; sumOf: string; as: string } }
  | { $sort: Record<string, 1 | -1> };

export function runStage(docs: Doc[], stage: Stage): Doc[] {
  if ('$match' in stage) {
    return docs.filter((d) => Object.entries(stage.$match).every(([k, v]) => d[k] === v));
  }
  if ('$group' in stage) {
    const { by, sumOf, as } = stage.$group;
    const groups = new Map<string | number, number>();
    for (const d of docs) {
      const key = d[by]!;
      groups.set(key, (groups.get(key) ?? 0) + Number(d[sumOf] ?? 0));
    }
    return [...groups].map(([key, sum]) => ({ _id: key, [as]: sum }));
  }
  const [[field, dir]] = Object.entries(stage.$sort) as [[string, 1 | -1]];
  return [...docs].sort((a, b) => (a[field]! < b[field]! ? -dir : a[field]! > b[field]! ? dir : 0));
}

/** Every intermediate result, starting with the input. */
export function runPipeline(docs: Doc[], stages: Stage[]): Doc[][] {
  const out: Doc[][] = [docs];
  let cur = docs;
  for (const s of stages) {
    cur = runStage(cur, s);
    out.push(cur);
  }
  return out;
}

export const SAMPLE_ORDERS: Order[] = [
  { _id: 1, sellerId: 7, day: 1, status: 'delivered', total: 1500 },
  { _id: 2, sellerId: 3, day: 1, status: 'delivered', total: 900 },
  { _id: 3, sellerId: 7, day: 1, status: 'cancelled', total: 2200 },
  { _id: 4, sellerId: 7, day: 2, status: 'delivered', total: 350 },
  { _id: 5, sellerId: 3, day: 2, status: 'delivered', total: 4100 },
  { _id: 6, sellerId: 7, day: 2, status: 'delivered', total: 2200 },
  { _id: 7, sellerId: 7, day: 3, status: 'delivered', total: 700 },
  { _id: 8, sellerId: 5, day: 3, status: 'delivered', total: 1250 },
];

export const DASHBOARD_STAGES: Stage[] = [
  { $match: { sellerId: 7, status: 'delivered' } },
  { $group: { by: 'day', sumOf: 'total', as: 'sales' } },
  { $sort: { _id: 1 } },
];
