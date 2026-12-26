import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l10-index-types',
  module: 'm05',
  title: 'B-Tree vs LSM, আর অন্য Index-গুলো',
  summary: 'B-tree বনাম LSM-tree: মোটা দাগের নিয়ম আর কেন benchmark workload-নির্ভর; write amplification (WAL, পুরো page, split, compaction) আর তার দুই ফল (disk-এর গতি, SSD-র আয়ু); LSM-এর বেশি লেখা সামলানো, compression আর fragmentation, SSD firmware; compaction-এর ধাক্কায় p99 আর compaction পিছিয়ে পড়া; B-tree-তে প্রতিটা key এক জায়গায় আর range lock; কোনটা কখন; secondary index আর non-unique key-র দুই উপায়; heap file, জায়গায় update, row সরলে index বদলানো বা forwarding pointer, PostgreSQL-এর HOT update; clustered index (InnoDB), primary key-র মাপ আর ক্রম; covering index আর index-only scan; composite index, leftmost prefix, equality-sort-range ক্রম, selectivity; যা B-tree পারে না (spatial, fuzzy, in-memory)।',
  level: 'intermediate',
  prerequisites: ['m05-l08-lsm-tree', 'm05-l09-btree-index'],
  recall: [
    { label: 'Size-tiered আর leveled compaction', lesson: 'm05-l08-lsm-tree', section: '9. Compaction কখন, কীভাবে: size-tiered আর leveled' },
    { label: 'Page split আর পুরো page লেখা', lesson: 'm05-l09-btree-index', section: '6. নতুন key ঢোকানো: page split' },
    { label: 'প্রতিটা index-এর লেখার খরচ', lesson: 'm05-l09-btree-index', section: '11. প্রতিটা index-এর একটা দাম আছে' },
  ],
  minutes: 20,
  hasVideo: false,
};
