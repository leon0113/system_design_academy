/**
 * The three classic anomalies of a table that copies seller details into product rows,
 * next to the same actions on a normalized pair of tables.
 */

export interface FlatRow {
  id: number;
  name: string;
  sellerName: string;
  sellerPhone: string;
}
export interface Seller {
  id: number;
  name: string;
  phone: string;
}
export interface Product {
  id: number;
  name: string;
  sellerId: number;
}
export interface NormState {
  sellers: Seller[];
  products: Product[];
}

export type AnomalyAction = 'phone' | 'delete' | 'insertSeller';

export const NEW_PHONE = '01700-999999';
export const NEW_SELLER = { id: 3, name: 'Nakshi Craft', phone: '01900-000003' };

export function initialFlat(): FlatRow[] {
  return [
    { id: 101, name: 'Power Bank', sellerName: 'Dhaka Gadgets', sellerPhone: '01700-000001' },
    { id: 102, name: 'USB-C Cable', sellerName: 'Dhaka Gadgets', sellerPhone: '01700-000001' },
    { id: 103, name: 'Cotton Panjabi', sellerName: 'Rong Fashion', sellerPhone: '01800-000002' },
  ];
}

export function initialNorm(): NormState {
  return {
    sellers: [
      { id: 1, name: 'Dhaka Gadgets', phone: '01700-000001' },
      { id: 2, name: 'Rong Fashion', phone: '01800-000002' },
    ],
    products: [
      { id: 101, name: 'Power Bank', sellerId: 1 },
      { id: 102, name: 'USB-C Cable', sellerId: 1 },
      { id: 103, name: 'Cotton Panjabi', sellerId: 2 },
    ],
  };
}

export interface Applied<T> {
  next: T;
  /** True when the action left the data contradictory or lost a fact. */
  anomaly: boolean;
  message: string;
}

export function applyFlat(rows: FlatRow[], action: AnomalyAction): Applied<FlatRow[]> {
  switch (action) {
    case 'phone': {
      const next = rows.map((r) => (r.id === 101 ? { ...r, sellerPhone: NEW_PHONE } : r));
      const phones = new Set(next.filter((r) => r.sellerName === 'Dhaka Gadgets').map((r) => r.sellerPhone));
      return { next, anomaly: phones.size > 1, message: `Update anomaly: Dhaka Gadgets-এর এখন ${phones.size}টা phone নম্বর। কোনটা ঠিক, data দেখে বলার উপায় নেই।` };
    }
    case 'delete': {
      const next = rows.filter((r) => r.id !== 103);
      const lost = !next.some((r) => r.sellerName === 'Rong Fashion');
      return { next, anomaly: lost, message: 'Delete anomaly: Rong Fashion-এর একমাত্র product মুছতেই seller-এর নাম আর phone-ও হারিয়ে গেল।' };
    }
    case 'insertSeller':
      return { next: rows, anomaly: true, message: 'Insert anomaly: Nakshi Craft-এর এখনো কোনো product নেই, তাই তার তথ্য রাখার মতো কোনো row-ই নেই। ফাঁকা product বানিয়ে রাখা ছাড়া উপায় নেই।' };
  }
}

export function applyNorm(state: NormState, action: AnomalyAction): Applied<NormState> {
  switch (action) {
    case 'phone':
      return { next: { ...state, sellers: state.sellers.map((s) => (s.id === 1 ? { ...s, phone: NEW_PHONE } : s)) }, anomaly: false, message: 'sellers table-এর একটা row বদলাল; Dhaka Gadgets-এর সব product নতুন নম্বর দেখায়।' };
    case 'delete':
      return { next: { ...state, products: state.products.filter((p) => p.id !== 103) }, anomaly: false, message: 'Product মুছল, কিন্তু Rong Fashion নিজের row-এ রয়ে গেছে; নতুন product দিলেই আবার দেখা যাবে।' };
    case 'insertSeller':
      if (state.sellers.some((s) => s.id === NEW_SELLER.id)) return { next: state, anomaly: false, message: 'Nakshi Craft আগেই যোগ হয়েছে।' };
      return { next: { ...state, sellers: [...state.sellers, NEW_SELLER] }, anomaly: false, message: 'Nakshi Craft নিজের row পেল, product ছাড়াই।' };
  }
}
