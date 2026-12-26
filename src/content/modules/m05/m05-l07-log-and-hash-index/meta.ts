import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l07-log-and-hash-index',
  module: 'm05',
  title: 'Database ভেতরে: Append-only Log আর Hash Index',
  summary: 'দুই function-এর database (শেষে append, পুরো file পড়ে শেষ মিল); log কী; index-এর trade-off (পড়া দ্রুত, লেখা ধীর, তাই index তুমি বাছো); in-memory hash index (key → byte offset), Bitcask; segment, compaction আর merge background-এ; tombstone দিয়ে delete; crash recovery (hash map আবার বানানো, snapshot), checksum দিয়ে অর্ধেক লেখা record ধরা, এক writer অনেক reader; overwrite না করে append কেন (পরপর লেখা, crash-নিরাপত্তা, fragmentation নেই); সীমা: সব key memory-তে, range query নেই।',
  level: 'intermediate',
  prerequisites: ['m05-l01-sql-vs-nosql', 'm01-l08-estimation-numbers'],
  recall: [
    { label: 'Latency ladder: disk-এ কোন কাজে কত সময়', lesson: 'm01-l08-estimation-numbers', section: '5. Latency ladder: কোন কাজে কত সময়' },
    { label: 'NoSQL-এর পরিবার, key-value কোথায়', lesson: 'm05-l01-sql-vs-nosql', section: '9. NoSQL-এর জন্ম, আর NoSQL একটা পরিবার' },
  ],
  minutes: 17,
  hasVideo: false,
};
