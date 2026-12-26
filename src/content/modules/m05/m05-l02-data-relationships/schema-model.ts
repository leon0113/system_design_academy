/**
 * A document-schema designer for five relationships in the shop. For each one the learner keeps the
 * related data inside the parent document (embed) or stores it apart and points to it by id (reference).
 * The model reports what goes right or wrong under a few concrete events. Sizes and counts are
 * illustrative, not measured.
 */

export type Placement = 'embed' | 'reference';
export type Verdict = 'ok' | 'warn' | 'bad';

export type RelationId = 'orderItems' | 'productReviews' | 'productSeller' | 'wishlist' | 'customerDistrict';

export interface Relation {
  id: RelationId;
  label: string;
  kind: 'one-to-many' | 'many-to-one' | 'many-to-many';
}

export const RELATIONS: Relation[] = [
  { id: 'orderItems', label: 'Order → তার item', kind: 'one-to-many' },
  { id: 'productReviews', label: 'Product → তার review', kind: 'one-to-many' },
  { id: 'productSeller', label: 'Product → seller', kind: 'many-to-one' },
  { id: 'wishlist', label: 'Customer ↔ wishlist-এর product', kind: 'many-to-many' },
  { id: 'customerDistrict', label: 'Customer → জেলা', kind: 'many-to-one' },
];

/** MongoDB's maximum document size: 16 MiB. */
export const MAX_DOC_BYTES = 16 * 1024 * 1024;
export const REVIEW_BYTES = 500;
export const ITEM_BYTES = 150;
export const ITEMS_PER_ORDER = 4;

export interface Scale {
  /** Reviews on the most popular product. */
  reviewsOnTopProduct: number;
  /** Products plus orders that would hold a copy of one seller's details. */
  sellerCopies: number;
  /** Customers who wishlisted the most popular product. */
  wishlistersOfTopProduct: number;
}

export interface Outcome {
  relation: RelationId;
  placement: Placement;
  verdict: Verdict;
  /** The number that decides it, already formatted. */
  metric: string;
  /** One Bangla sentence: what happens. */
  note: string;
}

const fmt = (n: number) => n.toLocaleString('en-US');
const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export function evaluate(relation: RelationId, placement: Placement, scale: Scale): Outcome {
  const base = { relation, placement };
  switch (relation) {
    case 'orderItems':
      return placement === 'embed'
        ? { ...base, verdict: 'ok', metric: `${ITEMS_PER_ORDER * ITEM_BYTES} byte, 1 lookup`, note: 'Item order-এরই অংশ, সংখ্যায় অল্প, আর সবসময় order-এর সাথেই পড়া হয়: ভেতরে রাখাই স্বাভাবিক।' }
        : { ...base, verdict: 'warn', metric: '2 query', note: 'কাজ করে, কিন্তু প্রতিটা order page-এ দুটো query; item-এর আলাদা অস্তিত্বই নেই, তাই আলাদা রাখার লাভ নেই।' };
    case 'productReviews': {
      if (placement === 'reference') {
        return { ...base, verdict: 'ok', metric: 'প্রতি page 10টা', note: 'প্রতিটা review নিজের document-এ productId সহ; page-এ শুধু দরকারি 10টা আসে, product document ছোট থাকে।' };
      }
      const bytes = scale.reviewsOnTopProduct * REVIEW_BYTES;
      if (bytes > MAX_DOC_BYTES) return { ...base, verdict: 'bad', metric: `${mb(bytes)} > 16 MB`, note: 'সবচেয়ে জনপ্রিয় product-এর document সীমা পার হয়েছে: নতুন review আর লেখাই যায় না।' };
      if (bytes > 1024 * 1024) return { ...base, verdict: 'warn', metric: mb(bytes), note: 'এখনো সীমার ভেতরে, কিন্তু product page খুলতেই এত বড় document পড়তে হয়, প্রতিটা নতুন review-তে বড় লেখা।' };
      return { ...base, verdict: 'ok', metric: mb(bytes), note: 'Review অল্প, তাই আপাতত চলে। কিন্তু review সীমাহীন বাড়ে; জনপ্রিয় product-এ এটা ভাঙবে।' };
    }
    case 'productSeller':
      return placement === 'embed'
        ? { ...base, verdict: scale.sellerCopies > 100 ? 'bad' : 'warn', metric: `নাম বদলে ${fmt(scale.sellerCopies)} লেখা`, note: 'অনেক product আর order একই seller দেখায়; seller নাম বা ছবি বদলালে সব copy খুঁজে বদলাতে হয়, মাঝপথে থামলে মিশ্র অবস্থা।' }
        : { ...base, verdict: 'ok', metric: 'নাম বদলে 1 লেখা', note: 'Seller নিজের document-এ; product শুধু sellerId রাখে। Page-এ seller দেখাতে একটা বাড়তি lookup বা $lookup।' };
    case 'wishlist':
      return placement === 'embed'
        ? { ...base, verdict: 'bad', metric: `"কে কে চায়": ${fmt(scale.wishlistersOfTopProduct)} customer document পড়া`, note: 'Product-এর পুরো copy customer-এর ভেতরে: দাম বদলালে wishlist পুরোনো দাম দেখায়, আর উল্টো দিকের প্রশ্নে সব customer ঘাঁটতে হয়।' }
        : { ...base, verdict: 'ok', metric: 'দুই দিকেই index দিয়ে', note: 'আলাদা wishlist collection বা table: প্রতিটা জোড়া (customerId, productId) একটা record; দুই দিকের প্রশ্নই index দিয়ে।' };
    case 'customerDistrict':
      return placement === 'embed'
        ? { ...base, verdict: 'bad', metric: 'একই জেলা, অনেক বানান', note: 'নাম লেখা হিসেবে copy: "Dhaka", "dhaka", "ঢাকা" আলাদা হয়ে যায়, delivery charge-এর হিসাব ভাঙে, অনুবাদ আর বিভাগ ধরে খোঁজা কঠিন।' }
        : { ...base, verdict: 'ok', metric: '64 জেলার ছোট তালিকা', note: 'Customer শুধু districtId রাখে; তালিকাটা ছোট আর প্রায় বদলায় না, তাই app memory-তেই রেখে জোড়া যায়।' };
  }
}

export type Design = Record<RelationId, Placement>;

export const DEFAULT_DESIGN: Design = {
  orderItems: 'embed',
  productReviews: 'embed',
  productSeller: 'embed',
  wishlist: 'embed',
  customerDistrict: 'embed',
};

export function evaluateDesign(design: Design, scale: Scale): { outcomes: Outcome[]; good: number } {
  const outcomes = RELATIONS.map((r) => evaluate(r.id, design[r.id], scale));
  return { outcomes, good: outcomes.filter((o) => o.verdict === 'ok').length };
}
