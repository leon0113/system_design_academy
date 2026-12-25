/**
 * Offset and cursor pagination over a list sorted newest first.
 * Products have ids 1..total and the highest id is the newest.
 */

export type PageMode = 'offset' | 'cursor';

/** Rows the database walks to answer one page: skipped rows plus returned rows. */
export function rowsTouched(mode: PageMode, page: number, limit: number): number {
  if (page < 1 || limit < 1) throw new Error('page and limit start at 1');
  return mode === 'offset' ? page * limit : limit;
}

export interface BrowseResult {
  page1: number[];
  page2: number[];
  duplicates: number[];
  skipped: number[];
}

/**
 * The user reads page 1, then `inserted` newer products are added and the
 * first `deleted` products of page 1 are removed, then the user loads page 2.
 */
export function browse(mode: PageMode, total: number, limit: number, inserted: number, deleted: number): BrowseResult {
  let shop = Array.from({ length: total }, (_, i) => total - i); // newest first
  const page1 = shop.slice(0, limit);
  const lastSeen = page1[page1.length - 1];

  const added = Array.from({ length: inserted }, (_, i) => total + inserted - i);
  const removed = new Set(page1.slice(0, Math.min(deleted, page1.length)));
  shop = [...added, ...shop.filter((id) => !removed.has(id))];

  const page2 = mode === 'offset' ? shop.slice(limit, limit * 2) : shop.filter((id) => lastSeen !== undefined && id < lastSeen).slice(0, limit);

  const seen = new Set([...page1, ...page2]);
  const oldestShown = Math.min(...seen);
  const duplicates = page2.filter((id) => page1.includes(id));
  // Products that existed before the user started and should have appeared by now
  const skipped = shop.filter((id) => id <= total && id > oldestShown && !seen.has(id));
  return { page1, page2, duplicates, skipped };
}

/** Bytes for returning every product at once, to motivate paging. */
export const allAtOnceBytes = (products: number, bytesEach: number) => products * bytesEach;
