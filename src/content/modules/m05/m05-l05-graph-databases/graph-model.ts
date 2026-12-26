/**
 * A small fraud graph: accounts connected through shared identifiers (phone, device, card, address).
 * Breadth-first traversal finds accounts within k "links" of a known bad account, where one link is
 * account -> identifier -> account (two edges). An optional public Wi-Fi device acts as a supernode.
 */

export type VertexKind = 'account' | 'phone' | 'device' | 'card' | 'address';

export interface Vertex {
  id: string;
  kind: VertexKind;
  label: string;
}

export const BAD_ACCOUNT = 'A17';
export const SUPERNODE = 'WIFI';
export const SUPERNODE_EXTRA = 40;

export const VERTICES: Vertex[] = [
  { id: 'A17', kind: 'account', label: 'A17' },
  { id: 'A3', kind: 'account', label: 'A3' },
  { id: 'A8', kind: 'account', label: 'A8' },
  { id: 'A21', kind: 'account', label: 'A21' },
  { id: 'A30', kind: 'account', label: 'A30' },
  { id: 'A42', kind: 'account', label: 'A42' },
  { id: 'A55', kind: 'account', label: 'A55' },
  { id: 'A60', kind: 'account', label: 'A60' },
  { id: 'P1', kind: 'phone', label: 'Phone 1' },
  { id: 'D1', kind: 'device', label: 'Device 1' },
  { id: 'C1', kind: 'card', label: 'Card 1' },
  { id: 'H1', kind: 'address', label: 'ঠিকানা 1' },
  { id: 'D2', kind: 'device', label: 'Device 2' },
  { id: 'P2', kind: 'phone', label: 'Phone 2' },
  { id: SUPERNODE, kind: 'device', label: 'Café Wi-Fi' },
];

/** Undirected USES edges: [account, identifier]. */
export const EDGES: [string, string][] = [
  ['A17', 'P1'], ['A3', 'P1'],
  ['A17', 'D1'], ['A8', 'D1'],
  ['A3', 'C1'], ['A21', 'C1'],
  ['A8', 'H1'], ['A30', 'H1'],
  ['A21', 'D2'], ['A42', 'D2'],
  ['A42', 'P2'], ['A55', 'P2'],
];

/** Accounts that logged in through the café Wi-Fi when the supernode is switched on. */
export const SUPERNODE_EDGES: [string, string][] = [['A30', SUPERNODE], ['A60', SUPERNODE]];

export function extraAccounts(): string[] {
  return Array.from({ length: SUPERNODE_EXTRA }, (_, i) => `B${i + 1}`);
}

export function buildAdjacency(withSupernode: boolean): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  const add = (a: string, b: string) => {
    adj.set(a, [...(adj.get(a) ?? []), b]);
    adj.set(b, [...(adj.get(b) ?? []), a]);
  };
  for (const [a, b] of EDGES) add(a, b);
  if (withSupernode) {
    for (const [a, b] of SUPERNODE_EDGES) add(a, b);
    for (const b of extraAccounts()) add(b, SUPERNODE);
  }
  return adj;
}

export interface Traversal {
  /** Accounts first reached at each link depth, starting with depth 1. */
  byLink: string[][];
  /** Every vertex visited, accounts and identifiers. */
  visited: Set<string>;
  /** Edges followed. */
  edgesFollowed: number;
}

const isAccount = (id: string) => id.startsWith('A') || id.startsWith('B');

/** Breadth-first search over at most maxLinks links (2 * maxLinks edges). */
export function traverse(start: string, maxLinks: number, withSupernode: boolean): Traversal {
  const adj = buildAdjacency(withSupernode);
  const visited = new Set([start]);
  let frontier = [start];
  const byLink: string[][] = [];
  let edgesFollowed = 0;
  for (let hop = 1; hop <= maxLinks * 2; hop++) {
    const next: string[] = [];
    for (const v of frontier) {
      for (const n of adj.get(v) ?? []) {
        edgesFollowed++;
        if (!visited.has(n)) {
          visited.add(n);
          next.push(n);
        }
      }
    }
    if (hop % 2 === 0) byLink.push(next.filter(isAccount));
    frontier = next;
  }
  return { byLink, visited, edgesFollowed };
}

/**
 * Rough reach of a k-hop traversal when every vertex has `degree` neighbours, capped at the
 * population: 1 + d + d^2 + ... + d^k.
 */
export function fanout(degree: number, depth: number, population: number): number[] {
  const out: number[] = [];
  let total = 1;
  let layer = 1;
  for (let k = 1; k <= depth; k++) {
    layer *= degree;
    total = Math.min(population, total + layer);
    out.push(total);
  }
  return out;
}
