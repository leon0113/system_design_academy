/**
 * Where the work happens for one dashboard query: "daily sales of one seller this month".
 * Five ways to run it, compared by rows the database reads, bytes sent to the app and a rough time.
 * Every per-row and per-byte cost is an assumption for illustration, not a benchmark.
 */

export type Approach = 'appLoop' | 'sqlNoIndex' | 'sqlIndex' | 'pipeGroupFirst' | 'pipeMatchFirst';

export const APPROACHES: { value: Approach; label: string }[] = [
  { value: 'appLoop', label: 'সব order app-এ এনে JavaScript loop' },
  { value: 'sqlNoIndex', label: 'SQL GROUP BY, index নেই' },
  { value: 'sqlIndex', label: 'SQL GROUP BY, (seller_id, day) index' },
  { value: 'pipeGroupFirst', label: 'Pipeline: আগে $group, পরে $match' },
  { value: 'pipeMatchFirst', label: 'Pipeline: আগে $match (index), পরে $group' },
];

/** Reading one row inside the database, from memory (assumption). */
export const SCAN_MS_PER_ROW = 0.001;
/** Network between app and database: 1 Gbit/s = 125,000 bytes per ms. */
export const NET_BYTES_PER_MS = 125_000;
/** Handling one row in a JavaScript loop, including decoding it (assumption). */
export const APP_MS_PER_ROW = 0.002;
export const ROW_BYTES = 200;
export const RESULT_ROWS = 31;
export const RESULT_ROW_BYTES = 40;

export interface QueryInputs {
  /** All orders in the table, every seller and every month. */
  totalOrders: number;
  /** Orders of this seller in this month. */
  matchingOrders: number;
}

export interface QueryCost {
  approach: Approach;
  rowsRead: number;
  bytesToApp: number;
  appRows: number;
  ms: number;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function queryCost(approach: Approach, { totalOrders, matchingOrders }: QueryInputs): QueryCost {
  const small = RESULT_ROWS * RESULT_ROW_BYTES;
  let rowsRead: number;
  let bytesToApp: number;
  let appRows = 0;
  switch (approach) {
    case 'appLoop':
      rowsRead = totalOrders;
      bytesToApp = totalOrders * ROW_BYTES;
      appRows = totalOrders;
      break;
    case 'sqlNoIndex':
    case 'pipeGroupFirst':
      rowsRead = totalOrders;
      bytesToApp = small;
      break;
    case 'sqlIndex':
    case 'pipeMatchFirst':
      rowsRead = matchingOrders;
      bytesToApp = small;
      break;
  }
  const ms = rowsRead * SCAN_MS_PER_ROW + bytesToApp / NET_BYTES_PER_MS + appRows * APP_MS_PER_ROW;
  return { approach, rowsRead, bytesToApp, appRows, ms: r1(ms) };
}

export function compareQueries(i: QueryInputs): QueryCost[] {
  return APPROACHES.map((a) => queryCost(a.value, i));
}
