// Secondary indexes on a partitioned product catalog: local (document-partitioned)
// vs global (term-partitioned) indexes. Pure functions only, used by the lab and tests.

export type Product = { id: number; category: string; color: string };
export type IndexMode = 'local' | 'global';

export const CATEGORIES = ['shoe', 'shirt', 'bag', 'watch'] as const;
export const COLORS = ['red', 'black', 'white', 'blue'] as const;

/** FNV-1a 32-bit followed by the murmur3 finalizer, so short keys spread well. */
export function hash32(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Split the 32-bit hash space into `partitions` equal ranges. */
export function partitionOf(key: string, partitions: number): number {
  return Math.floor((hash32(key) * partitions) / 2 ** 32);
}

/** A small deterministic catalog: ids 1..n, category and color picked by simple rules. */
export function catalog(n = 24): Product[] {
  const out: Product[] = [];
  for (let id = 1; id <= n; id++) {
    out.push({
      id,
      category: CATEGORIES[(id * 7) % CATEGORIES.length] ?? 'shoe',
      color: COLORS[(id * 5 + Math.floor(id / 7) * 2) % COLORS.length] ?? 'red',
    });
  }
  return out;
}

export function termsOf(p: Product): string[] {
  return [`category:${p.category}`, `color:${p.color}`];
}

export function docPartition(id: number, partitions: number): number {
  return partitionOf(`product:${id}`, partitions);
}

export function termPartition(term: string, partitions: number): number {
  return partitionOf(term, partitions);
}

/** Ids matching every term (AND), sorted. */
export function search(products: Product[], terms: string[]): number[] {
  return products
    .filter((p) => {
      const t = termsOf(p);
      return terms.every((q) => t.includes(q));
    })
    .map((p) => p.id)
    .sort((a, b) => a - b);
}

const uniqSorted = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

export type ReadPlan = {
  /** Partitions asked for index entries. */
  indexPartitions: number[];
  /** Extra partitions asked to fetch the full documents (global index without stored fields). */
  fetchPartitions: number[];
  requests: number;
  results: number[];
};

/**
 * Local: every partition holds an index of its own documents only, so the query goes to all
 * partitions and each returns full documents. Global: the term decides the index partition;
 * the index returns ids, and unless it stores the needed fields, documents are fetched from
 * their own partitions.
 */
export function planRead(
  mode: IndexMode,
  products: Product[],
  terms: string[],
  partitions: number,
  storedFields = false,
): ReadPlan {
  const results = search(products, terms);
  if (mode === 'local') {
    const all = Array.from({ length: partitions }, (_, i) => i);
    return { indexPartitions: all, fetchPartitions: [], requests: partitions, results };
  }
  const indexPartitions = uniqSorted(terms.map((t) => termPartition(t, partitions)));
  const fetchPartitions = storedFields ? [] : uniqSorted(results.map((id) => docPartition(id, partitions)));
  return { indexPartitions, fetchPartitions, requests: indexPartitions.length + fetchPartitions.length, results };
}

/** Partitions one write touches: the document's own, plus (global) one per term's index partition. */
export function planWrite(mode: IndexMode, product: Product, partitions: number): number[] {
  const own = docPartition(product.id, partitions);
  if (mode === 'local') return [own];
  return uniqSorted([own, ...termsOf(product).map((t) => termPartition(t, partitions))]);
}

/**
 * Average load per partition for a workload. Local: every search reaches every partition, writes
 * split evenly. Global: single-term searches split evenly across index partitions; each write is one
 * document write plus one index write per term (upper bound: assumes no two land on the same partition).
 */
export function loadPerPartition(
  mode: IndexMode,
  partitions: number,
  searchesPerSec: number,
  writesPerSec: number,
  termsPerDoc: number,
): { search: number; write: number } {
  if (mode === 'local') return { search: searchesPerSec, write: writesPerSec / partitions };
  return { search: searchesPerSec / partitions, write: (writesPerSec * (1 + termsPerDoc)) / partitions };
}

/** Expected number of distinct partitions hit when k ids are spread uniformly over n partitions. */
export function expectedDistinctPartitions(k: number, n: number): number {
  return n * (1 - ((n - 1) / n) ** k);
}

/** A global index updated asynchronously: a read sees the write only once the lag has passed. */
export function visibleInIndex(mode: IndexMode, lagMs: number, readAfterMs: number): boolean {
  if (mode === 'local') return true;
  return readAfterMs >= lagMs;
}
