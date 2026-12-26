/**
 * Two small models for the lesson.
 * 1. A wide-column table: rows grouped into partitions by partition key and sorted by clustering key
 *    inside each partition. A query either goes to one partition and reads a contiguous slice, or has to
 *    read every row of every partition.
 * 2. Time-series storage: raw points kept for a short time, rolled-up points (avg, min, max, count) kept longer.
 */

export interface OrderRow {
  id: string;
  customer: string;
  day: number;
  total: number;
}

export const ORDER_ROWS: OrderRow[] = [
  { id: 'o1', customer: 'C1', day: 2, total: 1200 },
  { id: 'o2', customer: 'C1', day: 9, total: 6400 },
  { id: 'o3', customer: 'C1', day: 21, total: 800 },
  { id: 'o4', customer: 'C2', day: 3, total: 2500 },
  { id: 'o5', customer: 'C2', day: 11, total: 900 },
  { id: 'o6', customer: 'C2', day: 14, total: 7200 },
  { id: 'o7', customer: 'C2', day: 18, total: 1500 },
  { id: 'o8', customer: 'C2', day: 27, total: 3100 },
  { id: 'o9', customer: 'C3', day: 5, total: 5600 },
  { id: 'o10', customer: 'C3', day: 16, total: 450 },
  { id: 'o11', customer: 'C3', day: 30, total: 2000 },
];

export type WideQuery = 'range' | 'latest' | 'filter';

export const QUERY_TEXT: Record<WideQuery, string> = {
  range: "SELECT * FROM orders_by_customer WHERE customer_id = 'C2' AND day >= 10 AND day <= 20",
  latest: "SELECT * FROM orders_by_customer WHERE customer_id = 'C2' ORDER BY day DESC LIMIT 3",
  filter: 'SELECT * FROM orders_by_customer WHERE total > 5000 ALLOW FILTERING',
};

export function partitions(rows: OrderRow[] = ORDER_ROWS): Map<string, OrderRow[]> {
  const map = new Map<string, OrderRow[]>();
  for (const r of rows) map.set(r.customer, [...(map.get(r.customer) ?? []), r]);
  for (const list of map.values()) list.sort((a, b) => a.day - b.day);
  return map;
}

export interface WideResult {
  partitionsTouched: string[];
  rowsRead: string[];
  rowsReturned: string[];
}

export function runWideQuery(q: WideQuery, rows: OrderRow[] = ORDER_ROWS): WideResult {
  const parts = partitions(rows);
  if (q === 'filter') {
    const all = [...parts.values()].flat();
    return {
      partitionsTouched: [...parts.keys()],
      rowsRead: all.map((r) => r.id),
      rowsReturned: all.filter((r) => r.total > 5000).map((r) => r.id),
    };
  }
  const list = parts.get('C2') ?? [];
  if (q === 'range') {
    // Rows are sorted by day, so the database seeks to day 10 and stops after day 20.
    const slice = list.filter((r) => r.day >= 10 && r.day <= 20);
    return { partitionsTouched: ['C2'], rowsRead: slice.map((r) => r.id), rowsReturned: slice.map((r) => r.id) };
  }
  const latest = list.slice(-3).reverse();
  return { partitionsTouched: ['C2'], rowsRead: latest.map((r) => r.id), rowsReturned: latest.map((r) => r.id) };
}

export interface RetentionInput {
  series: number;
  intervalSec: number;
  bytesPerValue: number;
  rawDays: number;
  minuteDays: number;
  hourDays: number;
}

export interface RetentionResult {
  rawPointsPerDay: number;
  rawBytes: number;
  minuteBytes: number;
  hourBytes: number;
  totalBytes: number;
  /** Bytes if every raw point were kept for the longest retention. */
  keepAllRawBytes: number;
}

/** A rolled-up point stores four values: avg, min, max and count. */
export const ROLLUP_VALUES = 4;

export function retentionStorage(i: RetentionInput): RetentionResult {
  const rawPointsPerDay = i.series * (86_400 / i.intervalSec);
  const rawBytes = rawPointsPerDay * i.bytesPerValue * i.rawDays;
  const minuteBytes = i.series * 1_440 * ROLLUP_VALUES * i.bytesPerValue * i.minuteDays;
  const hourBytes = i.series * 24 * ROLLUP_VALUES * i.bytesPerValue * i.hourDays;
  const longest = Math.max(i.rawDays, i.minuteDays, i.hourDays);
  return {
    rawPointsPerDay,
    rawBytes,
    minuteBytes,
    hourBytes,
    totalBytes: rawBytes + minuteBytes + hourBytes,
    keepAllRawBytes: rawPointsPerDay * i.bytesPerValue * longest,
  };
}
