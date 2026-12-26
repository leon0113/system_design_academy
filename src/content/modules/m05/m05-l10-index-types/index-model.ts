// Pure models for the lesson's two labs.
// 1) A rough write-amplification model for a B-tree and an LSM-tree.
// 2) A tiny query planner that decides how a multi-column index serves a query.

/* ------------------------------------------------------------------ */
/* Write amplification                                                 */
/* ------------------------------------------------------------------ */

export interface AmpInput {
  rowBytes: number; // size of one logical write
  pageBytes: number; // B-tree page size
  writesPerPage: number; // how many changes hit the same page before it is flushed (coalescing)
  dataGB: number; // total data size
  memtableMB: number; // LSM memtable size
  sizeRatio: number; // leveled compaction: each level is this many times larger
  writesPerSec: number; // incoming logical writes per second
  diskMBps: number; // disk write bandwidth
}

export interface EngineCost {
  amplification: number; // disk bytes written per logical byte
  diskMBps: number; // disk bandwidth this write rate needs
  maxWritesPerSec: number; // write rate that would use all disk bandwidth
  overloaded: boolean;
}

export interface AmpResult {
  btree: EngineCost;
  leveled: EngineCost;
  tiered: EngineCost;
  levels: number;
}

/** Number of LSM levels below the memtable needed to hold the data. */
export function lsmLevels(dataGB: number, memtableMB: number, sizeRatio: number): number {
  const ratio = (dataGB * 1024) / memtableMB;
  if (ratio <= 1) return 1;
  return Math.max(1, Math.ceil(Math.log(ratio) / Math.log(sizeRatio)));
}

function cost(amplification: number, input: AmpInput): EngineCost {
  const logicalMBps = (input.writesPerSec * input.rowBytes) / 1e6;
  const diskMBps = logicalMBps * amplification;
  const maxWritesPerSec = Math.floor((input.diskMBps * 1e6) / (input.rowBytes * amplification));
  return { amplification, diskMBps, maxWritesPerSec, overloaded: diskMBps > input.diskMBps };
}

export function amplification(input: AmpInput): AmpResult {
  // B-tree: WAL record + a share of one page write (several changes may share one flush)
  const btree = 1 + input.pageBytes / input.writesPerPage / input.rowBytes;
  const levels = lsmLevels(input.dataGB, input.memtableMB, input.sizeRatio);
  // Leveled: WAL + flush + on average about half the size ratio rewritten at every level
  const leveled = 2 + levels * (input.sizeRatio / 2);
  // Size-tiered: WAL + flush + each byte merged once per tier
  const tiered = 2 + levels;
  return { btree: cost(btree, input), leveled: cost(leveled, input), tiered: cost(tiered, input), levels };
}

/* ------------------------------------------------------------------ */
/* Multi-column index planner                                          */
/* ------------------------------------------------------------------ */

export type Column = 'user_id' | 'status' | 'created_at' | 'total';

export interface IndexDef {
  id: string;
  label: string;
  cols: Column[];
  include: Column[];
}

export interface QueryDef {
  id: string;
  label: string;
  sql: string;
  eq: Column[]; // equality conditions
  range: Column | null; // one range condition
  orderBy: Column | null;
  select: Column[] | 'all';
  limit: number | null;
}

export interface TableStats {
  rows: number;
  users: number;
  statuses: number;
  rangeFraction: number; // share of rows inside the date range
}

export const ORDERS_STATS: TableStats = { rows: 1_000_000, users: 10_000, statuses: 4, rangeFraction: 7 / 365 };

export const INDEXES: IndexDef[] = [
  { id: 'none', label: 'কোনো index নেই', cols: [], include: [] },
  { id: 'user', label: '(user_id)', cols: ['user_id'], include: [] },
  { id: 'user_date', label: '(user_id, created_at)', cols: ['user_id', 'created_at'], include: [] },
  { id: 'date_user', label: '(created_at, user_id)', cols: ['created_at', 'user_id'], include: [] },
  { id: 'user_date_total', label: '(user_id, created_at) INCLUDE (total)', cols: ['user_id', 'created_at'], include: ['total'] },
  { id: 'status', label: '(status)', cols: ['status'], include: [] },
];

export const QUERIES: QueryDef[] = [
  { id: 'by_user', label: 'একজন user-এর সব order', sql: 'SELECT * FROM orders WHERE user_id = ?', eq: ['user_id'], range: null, orderBy: null, select: 'all', limit: null },
  { id: 'latest', label: 'একজন user-এর শেষ 20টা order', sql: 'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20', eq: ['user_id'], range: null, orderBy: 'created_at', select: 'all', limit: 20 },
  { id: 'last_week', label: 'শেষ 7 দিনের সব order', sql: "SELECT * FROM orders WHERE created_at >= now() - interval '7 days'", eq: [], range: 'created_at', orderBy: null, select: 'all', limit: null },
  { id: 'user_pending', label: 'একজন user-এর pending order', sql: "SELECT * FROM orders WHERE user_id = ? AND status = 'pending'", eq: ['user_id', 'status'], range: null, orderBy: null, select: 'all', limit: null },
  { id: 'user_week_total', label: 'একজন user-এর শেষ 7 দিনের মোট', sql: "SELECT created_at, total FROM orders WHERE user_id = ? AND created_at >= now() - interval '7 days'", eq: ['user_id'], range: 'created_at', orderBy: null, select: ['created_at', 'total'], limit: null },
];

export type Storage = 'heap' | 'clustered';

export interface Plan {
  usesIndex: boolean;
  matched: Column[]; // index columns the search could use, in order
  sortAvoided: boolean;
  indexOnly: boolean;
  indexEntries: number; // entries read from the index
  rowsFiltered: number; // rows checked after fetching
  tableFetches: number; // row fetches from the table
  pageReads: number; // rough random page reads
  steps: string[];
}

function eqSelectivity(col: Column, s: TableStats): number {
  if (col === 'user_id') return 1 / s.users;
  if (col === 'status') return 1 / s.statuses;
  return 1;
}

export function planQuery(index: IndexDef, query: QueryDef, storage: Storage, s: TableStats = ORDERS_STATS): Plan {
  const steps: string[] = [];
  // longest usable prefix: equality columns first, then at most one range column
  const matched: Column[] = [];
  let usedRange = false;
  for (const col of index.cols) {
    if (query.eq.includes(col)) {
      matched.push(col);
      continue;
    }
    if (query.range === col) {
      matched.push(col);
      usedRange = true;
    }
    break;
  }

  // selectivity of the whole query, and of the part the index can use
  let fullSel = query.eq.reduce((p, c) => p * eqSelectivity(c, s), 1);
  if (query.range) fullSel *= s.rangeFraction;
  let indexSel = matched.reduce((p, c) => p * (c === query.range ? s.rangeFraction : eqSelectivity(c, s)), 1);
  if (matched.length === 0) indexSel = 1;
  const matchingRows = Math.max(1, Math.round(s.rows * fullSel));

  if (matched.length === 0) {
    const sortNeeded = query.orderBy !== null;
    steps.push(`Index কাজে লাগে না: পুরো table পড়া (${s.rows.toLocaleString('en-US')}টা row)`);
    steps.push(`প্রতিটা row-এ শর্ত মেলানো → ${matchingRows.toLocaleString('en-US')}টা মেলে`);
    if (sortNeeded) steps.push(`তারপর আলাদা করে sort, তারপর প্রথম ${query.limit ?? matchingRows}টা`);
    const pages = Math.ceil(s.rows / 40); // about 40 rows per page, read sequentially
    return { usesIndex: false, matched, sortAvoided: false, indexOnly: false, indexEntries: 0, rowsFiltered: s.rows, tableFetches: 0, pageReads: pages, steps };
  }

  const candidates = Math.max(1, Math.round(s.rows * indexSel));
  // the index order serves ORDER BY when the order column comes right after the equality prefix
  const eqPrefix = matched.filter((c) => c !== query.range).length;
  const sortAvoided = query.orderBy !== null && index.cols[eqPrefix] === query.orderBy && (!usedRange || query.range === query.orderBy);
  const needed: Column[] = query.select === 'all' ? ['user_id', 'status', 'created_at', 'total'] : [...query.select];
  const whereCols: Column[] = [...query.eq, ...(query.range ? [query.range] : [])];
  const covered = [...index.cols, ...index.include];
  const indexOnly = query.select !== 'all' && [...needed, ...whereCols].every((c) => covered.includes(c));
  const residual = whereCols.filter((c) => !matched.includes(c));
  const residualCoveredByIndex = residual.every((c) => covered.includes(c));

  let indexEntries = candidates;
  if (sortAvoided && query.limit !== null && residual.length === 0) indexEntries = Math.min(candidates, query.limit);
  const tableFetches = indexOnly ? 0 : residual.length > 0 && !residualCoveredByIndex ? indexEntries : Math.min(indexEntries, sortAvoided && query.limit !== null ? query.limit : matchingRows);
  const resultRows = sortAvoided && query.limit !== null ? Math.min(query.limit, matchingRows) : matchingRows;

  steps.push(`Index ${index.label}-এ নামা (3টা page), ব্যবহার হলো: ${matched.join(', ')}${usedRange ? ' (শেষটা range)' : ''}`);
  steps.push(`Index-এ পাশাপাশি ${indexEntries.toLocaleString('en-US')}টা entry পড়া`);
  if (residual.length > 0)
    steps.push(
      residualCoveredByIndex
        ? `${residual.join(', ')} index-এ আছে, কিন্তু সাজানো ক্রমে কাজে লাগে না: প্রতিটা entry দেখে বাদ দিতে হয়`
        : `${residual.join(', ')}-এর শর্ত index-এ নেই, তাই প্রতিটা row table থেকে এনে মেলাতে হয়`,
    );
  if (indexOnly) steps.push('দরকারি সব column index-এই আছে: table-এ যেতে হয় না (index-only)');
  else
    steps.push(
      storage === 'heap'
        ? `প্রতিটা entry-র ঠিকানা ধরে heap থেকে row আনা: ${tableFetches.toLocaleString('en-US')}বার`
        : `প্রতিটা entry-র primary key দিয়ে clustered index-এ আবার নামা: ${tableFetches.toLocaleString('en-US')}বার`,
    );
  if (query.orderBy) steps.push(sortAvoided ? 'Index আগে থেকেই created_at ধরে সাজানো: আলাদা sort লাগে না' : 'Index-এর ক্রম কাজে লাগে না: আলাদা করে sort করতে হয়');
  steps.push(`ফল: ${resultRows.toLocaleString('en-US')}টা row`);

  const perFetch = storage === 'heap' ? 1 : 2; // heap: one page; clustered: walk the PK tree (top levels cached)
  const indexLeafPages = Math.max(1, Math.ceil(indexEntries / 200));
  const pageReads = 3 + indexLeafPages - 1 + tableFetches * perFetch;
  const scanPages = Math.ceil(s.rows / 40);
  if (pageReads > scanPages / 4) steps.push('এত বেশি এলোমেলো page পড়ার চেয়ে পুরো table একটানা পড়া প্রায় সমান বা সস্তা: আসল database হয়তো full scan-ই বেছে নেবে');
  return { usesIndex: true, matched, sortAvoided, indexOnly, indexEntries, rowsFiltered: residual.length > 0 ? tableFetches : 0, tableFetches, pageReads, steps };
}
