import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l08-lsm-tree',
  module: 'm05',
  title: 'SSTable আর LSM Tree',
  summary: 'SSTable (key ধরে সাজানো অপরিবর্তনীয় segment) আর তার তিন লাভ: merge sort-এর মতো সস্তা মেলানো, sparse index, block compression; memtable দিয়ে এলোমেলো লেখা থেকে সাজানো file, flush; WAL দিয়ে crash-এ memtable ফেরত; Bloom filter দিয়ে না-থাকা key-তে disk read বাঁচানো; LSM-tree নাম আর কারা ব্যবহার করে (LevelDB, RocksDB, Cassandra, HBase, Lucene); size-tiered বনাম leveled compaction; Cassandra-র লেখা আর পড়ার পথ; শক্তি (দ্রুত লেখা, range, বড় data) আর দুর্বলতা (কয়েক file পড়া, compaction-এর চাপ)।',
  level: 'advanced',
  prerequisites: ['m05-l07-log-and-hash-index'],
  recall: [
    { label: 'Segment, compaction আর tombstone', lesson: 'm05-l07-log-and-hash-index', section: '5. Disk একদিন ভরে যাবে: segment আর compaction' },
    { label: 'Hash index-এর দুই সীমা', lesson: 'm05-l07-log-and-hash-index', section: '9. Hash index-এর সীমা' },
  ],
  minutes: 19,
  hasVideo: true,
};
