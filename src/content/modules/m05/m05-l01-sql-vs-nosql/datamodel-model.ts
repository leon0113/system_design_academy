/**
 * Cost of one read and one write in three data layouts for the shop's order page.
 * Simplified on purpose: counts round trips, index lookups and document/row writes,
 * then turns them into milliseconds with fixed per-step costs. Not a benchmark.
 */

export type Layout = 'relational' | 'docEmbed' | 'docRef';

export const LAYOUTS: { value: Layout; label: string }[] = [
  { value: 'relational', label: 'Relational, JOIN' },
  { value: 'docEmbed', label: 'Document, নাম copy করে ভেতরে' },
  { value: 'docRef', label: 'Document, শুধু id রেখে' },
];

/** Cost of finding one row or document through an index that is already in RAM (assumption). */
export const LOOKUP_MS = 0.05;
/** Cost of rewriting one row or document, including its log write (assumption). */
export const WRITE_MS = 0.2;

export interface CostInputs {
  /** Items in one order. Each item shows its product name and seller name. */
  items: number;
  /** Documents that hold a copy of one seller's name (products and orders). */
  copies: number;
  /** App server to database round trip in milliseconds. */
  rttMs: number;
}

export interface LayoutCost {
  layout: Layout;
  readRoundTrips: number;
  readLookups: number;
  readMs: number;
  renameWrites: number;
  renameMs: number;
  /** True when a rename can stop halfway and leave old and new names side by side. */
  partialRisk: boolean;
}

const round = (n: number) => Math.round(n * 100) / 100;

export function layoutCost(layout: Layout, { items, copies, rttMs }: CostInputs): LayoutCost {
  let readRoundTrips: number;
  let readLookups: number;
  let renameWrites: number;
  let partialRisk = false;
  switch (layout) {
    case 'relational':
      // One JOIN: the order row, one range scan of its items, then each item's product and seller.
      readRoundTrips = 1;
      readLookups = 2 + 2 * items;
      renameWrites = 1;
      break;
    case 'docEmbed':
      // The order document already holds product and seller names.
      readRoundTrips = 1;
      readLookups = 1;
      renameWrites = copies;
      partialRisk = copies > 1;
      break;
    case 'docRef':
      // Order first, then products by $in, then sellers by $in: the join moves into the app.
      readRoundTrips = 3;
      readLookups = 1 + 2 * items;
      renameWrites = 1;
      break;
  }
  return {
    layout,
    readRoundTrips,
    readLookups,
    readMs: round(readRoundTrips * rttMs + readLookups * LOOKUP_MS),
    renameWrites,
    renameMs: round(rttMs + renameWrites * WRITE_MS),
    partialRisk,
  };
}

export function compareLayouts(inputs: CostInputs): LayoutCost[] {
  return LAYOUTS.map((l) => layoutCost(l.value, inputs));
}

/** Total database time in one day for a mix of page views and renames. */
export function dailyMs(cost: LayoutCost, views: number, renames: number): number {
  return round(cost.readMs * views + cost.renameMs * renames);
}
