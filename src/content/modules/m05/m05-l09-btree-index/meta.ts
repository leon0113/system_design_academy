import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l09-btree-index',
  module: 'm05',
  title: 'Indexing আর B-Tree',
  summary: 'Index ছাড়া full table scan (Seq Scan, COLLSCAN); CREATE INDEX আর createIndex; সাজানো file-এ binary search কেন যথেষ্ট না; page (4, 8, 16 KB) আর page-এর ঠিকানা; root, internal আর leaf page, সীমানা ধরে নামা; B+ tree; branching factor আর log হারে গভীরতা, উপরের level cache-এ; মান বদলানো, নতুন key, page split, উপরে বাড়া আর balanced থাকা; মুছে ফেলা; split-এর মাঝপথে crash, orphan page, WAL, torn page আর full page write; latch বনাম transaction lock; leaf sibling pointer দিয়ে range query আর leaf-এর disk-এ ক্রম; copy-on-write, সীমানা ছোট করা, fractal tree; প্রতিটা index-এর লেখার খরচ।',
  level: 'intermediate',
  prerequisites: ['m05-l07-log-and-hash-index', 'm05-l08-lsm-tree', 'm01-l08-estimation-numbers'],
  recall: [
    { label: 'Hash index-এর দুই সীমা', lesson: 'm05-l07-log-and-hash-index', section: '9. Hash index-এর সীমা' },
    { label: 'WAL: আগে log, তারপর আসল কাজ', lesson: 'm05-l08-lsm-tree', section: '6. Crash হলে memtable-এর কী হবে: WAL' },
    { label: 'Disk read কত সময় নেয়', lesson: 'm01-l08-estimation-numbers', section: '5. Latency ladder: কোন কাজে কত সময়' },
  ],
  minutes: 20,
  hasVideo: true,
};
