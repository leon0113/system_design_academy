// A small B+ tree used by the lesson's lab. Values live only in leaf pages;
// internal pages hold boundary keys. Leaves are linked left to right.
// Every function is pure: it returns a new tree and never mutates its input.

export interface Page {
  id: number;
  leaf: boolean;
  keys: number[];
  children: number[]; // internal pages only
  next: number | null; // leaf pages only: right sibling
}

export interface BTree {
  maxKeys: number;
  root: number;
  pages: Record<number, Page>;
  nextId: number;
}

export type InsertEvent =
  | { kind: 'found-leaf'; page: number; path: number[] }
  | { kind: 'duplicate'; page: number }
  | { kind: 'placed'; page: number }
  | { kind: 'split-leaf'; page: number; right: number; up: number }
  | { kind: 'split-internal'; page: number; right: number; up: number }
  | { kind: 'new-root'; page: number };

export interface InsertResult {
  tree: BTree;
  events: InsertEvent[];
  pagesWritten: number[];
}

export function createTree(maxKeys = 3): BTree {
  if (maxKeys < 2) throw new Error('maxKeys must be at least 2');
  return { maxKeys, root: 1, pages: { 1: { id: 1, leaf: true, keys: [], children: [], next: null } }, nextId: 2 };
}

function clonePages(tree: BTree): Record<number, Page> {
  const pages: Record<number, Page> = {};
  for (const [id, p] of Object.entries(tree.pages)) {
    pages[Number(id)] = { ...p, keys: [...p.keys], children: [...p.children] };
  }
  return pages;
}

/** Index of the child to follow: the number of boundaries that are <= key. */
export function childIndex(keys: number[], key: number): number {
  let i = 0;
  while (i < keys.length && key >= keys[i]!) i++;
  return i;
}

/** Pages visited from the root down to the leaf that owns `key`. */
export function searchPath(tree: BTree, key: number): number[] {
  const path: number[] = [];
  let page = tree.pages[tree.root]!;
  path.push(page.id);
  while (!page.leaf) {
    page = tree.pages[page.children[childIndex(page.keys, key)]!]!;
    path.push(page.id);
  }
  return path;
}

export function contains(tree: BTree, key: number): boolean {
  const path = searchPath(tree, key);
  return tree.pages[path[path.length - 1]!]!.keys.includes(key);
}

export function insert(tree: BTree, key: number): InsertResult {
  const pages = clonePages(tree);
  let nextId = tree.nextId;
  let root = tree.root;
  const events: InsertEvent[] = [];
  const written = new Set<number>();
  const path = searchPath(tree, key);
  const leafId = path[path.length - 1]!;
  const leaf = pages[leafId]!;
  events.push({ kind: 'found-leaf', page: leafId, path });
  if (leaf.keys.includes(key)) {
    events.push({ kind: 'duplicate', page: leafId });
    return { tree, events, pagesWritten: [] };
  }
  leaf.keys.splice(childIndex(leaf.keys, key), 0, key);
  written.add(leafId);
  events.push({ kind: 'placed', page: leafId });

  // Walk back up the path while a page is overfull.
  let level = path.length - 1;
  let current = leaf;
  while (current.keys.length > tree.maxKeys) {
    const rightId = nextId++;
    let up: number;
    let right: Page;
    if (current.leaf) {
      const mid = Math.ceil(current.keys.length / 2);
      right = { id: rightId, leaf: true, keys: current.keys.slice(mid), children: [], next: current.next };
      current.keys = current.keys.slice(0, mid);
      current.next = rightId;
      up = right.keys[0]!; // copied up: the key stays in the leaf too
      events.push({ kind: 'split-leaf', page: current.id, right: rightId, up });
    } else {
      const mid = Math.floor(current.keys.length / 2);
      up = current.keys[mid]!; // moved up: boundary leaves this page
      right = { id: rightId, leaf: false, keys: current.keys.slice(mid + 1), children: current.children.slice(mid + 1), next: null };
      current.keys = current.keys.slice(0, mid);
      current.children = current.children.slice(0, mid + 1);
      events.push({ kind: 'split-internal', page: current.id, right: rightId, up });
    }
    pages[rightId] = right;
    written.add(current.id);
    written.add(rightId);

    if (level === 0) {
      const newRootId = nextId++;
      pages[newRootId] = { id: newRootId, leaf: false, keys: [up], children: [current.id, rightId], next: null };
      root = newRootId;
      written.add(newRootId);
      events.push({ kind: 'new-root', page: newRootId });
      break;
    }
    level--;
    const parent = pages[path[level]!]!;
    const at = parent.children.indexOf(current.id);
    parent.keys.splice(at, 0, up);
    parent.children.splice(at + 1, 0, rightId);
    written.add(parent.id);
    current = parent;
  }
  return { tree: { maxKeys: tree.maxKeys, root, pages, nextId }, events, pagesWritten: [...written] };
}

export function insertAll(tree: BTree, keys: number[]): BTree {
  return keys.reduce((t, k) => insert(t, k).tree, tree);
}

/** Pages grouped by depth, left to right, for drawing. */
export function levels(tree: BTree): number[][] {
  const out: number[][] = [];
  let row = [tree.root];
  while (row.length > 0) {
    out.push(row);
    const nextRow: number[] = [];
    for (const id of row) {
      const p = tree.pages[id]!;
      if (!p.leaf) nextRow.push(...p.children);
    }
    row = nextRow;
  }
  return out;
}

export function height(tree: BTree): number {
  return levels(tree).length;
}

export interface RangeResult {
  path: number[];
  leaves: number[];
  keys: number[];
}

/** Walk down to the first leaf, then follow sibling pointers. */
export function range(tree: BTree, lo: number, hi: number): RangeResult {
  const path = searchPath(tree, lo);
  const leaves: number[] = [];
  const keys: number[] = [];
  let id: number | null = path[path.length - 1]!;
  while (id !== null) {
    const p: Page = tree.pages[id]!;
    leaves.push(id);
    let past = false;
    for (const k of p.keys) {
      if (k > hi) { past = true; break; }
      if (k >= lo) keys.push(k);
    }
    if (past) break;
    id = p.next;
  }
  return { path, leaves, keys };
}

/** Checks the B+ tree rules. Returns a list of problems, empty when healthy. */
export function check(tree: BTree): string[] {
  const problems: string[] = [];
  const leafDepths = new Set<number>();
  const seen = new Set<number>();
  const walk = (id: number, lo: number, hi: number, depth: number) => {
    const p = tree.pages[id];
    if (!p) { problems.push(`missing page ${id}`); return; }
    seen.add(id);
    for (let i = 1; i < p.keys.length; i++) if (p.keys[i - 1]! >= p.keys[i]!) problems.push(`page ${id} not sorted`);
    for (const k of p.keys) if (k < lo || k >= hi) problems.push(`page ${id} key ${k} outside its range`);
    if (p.keys.length > tree.maxKeys) problems.push(`page ${id} overfull`);
    if (p.leaf) { leafDepths.add(depth); return; }
    if (p.children.length !== p.keys.length + 1) problems.push(`page ${id} child count`);
    p.children.forEach((c, i) => walk(c, i === 0 ? lo : p.keys[i - 1]!, i === p.keys.length ? hi : p.keys[i]!, depth + 1));
  };
  walk(tree.root, -Infinity, Infinity, 0);
  if (leafDepths.size > 1) problems.push('leaves at different depths');
  for (const id of Object.keys(tree.pages)) if (!seen.has(Number(id))) problems.push(`orphan page ${id}`);
  return problems;
}

// ---------- capacity maths for the second lab ----------

export interface DepthInput {
  rows: number;
  pageBytes: number;
  keyBytes: number;
  pointerBytes: number;
  leafEntryBytes: number;
  fill: number; // 0..1, how full pages are on average
  cachedLevels: number; // top levels kept in memory
}

export interface DepthResult {
  branching: number;
  leafEntries: number;
  leafPages: number;
  levels: number;
  totalPages: number;
  indexBytes: number;
  diskReads: number;
  binarySearchReads: number;
  cachedBytes: number;
}

export function depthFor(input: DepthInput): DepthResult {
  const usable = input.pageBytes * input.fill;
  const branching = Math.max(2, Math.floor(usable / (input.keyBytes + input.pointerBytes)));
  const leafEntries = Math.max(1, Math.floor(usable / input.leafEntryBytes));
  const leafPages = Math.max(1, Math.ceil(input.rows / leafEntries));
  let levelsCount = 1;
  let pagesAtLevel = leafPages;
  let totalPages = leafPages;
  const sizes = [leafPages];
  while (pagesAtLevel > 1) {
    pagesAtLevel = Math.ceil(pagesAtLevel / branching);
    totalPages += pagesAtLevel;
    sizes.push(pagesAtLevel);
    levelsCount++;
  }
  const cached = Math.min(input.cachedLevels, levelsCount);
  // sizes[] goes leaf -> root; cached levels are counted from the root
  let cachedPages = 0;
  for (let i = 0; i < cached; i++) cachedPages += sizes[sizes.length - 1 - i]!;
  const sortedPages = leafPages;
  return {
    branching,
    leafEntries,
    leafPages,
    levels: levelsCount,
    totalPages,
    indexBytes: totalPages * input.pageBytes,
    diskReads: levelsCount - cached,
    binarySearchReads: Math.max(1, Math.ceil(Math.log2(sortedPages))),
    cachedBytes: cachedPages * input.pageBytes,
  };
}
