import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l06-kv-widecolumn-timeseries',
  module: 'm05',
  title: 'Key-Value, Wide-Column আর Time-Series Database',
  summary: 'Key-value store: শুধু key দিয়ে get/set/delete, value-র ভেতরে query নেই, TTL, key-এর নাম ঠিক করা, নিজে বানানো দ্বিতীয় index; wide-column (Cassandra, HBase, Bigtable): partition key আর clustering key, partition-এর ভেতরে সাজানো row, query-first modeling আর একই data কয়েকবার লেখা, partition key ছাড়া query কেন বাধা পায়, column family কেন column-oriented না, partition কত বড় হবে আর সময় দিয়ে ভাগ; time-series: শেষে যোগ হওয়া data, metric আর tag, cardinality, সময় ধরে chunk, roll-up আর retention, delta-of-delta compression; দোকানের কোন data কোথায়।',
  level: 'intermediate',
  prerequisites: ['m05-l01-sql-vs-nosql'],
  recall: [
    { label: 'NoSQL-এর চারটা পরিবার', lesson: 'm05-l01-sql-vs-nosql', section: '9. NoSQL-এর জন্ম, আর NoSQL একটা পরিবার' },
    { label: 'Locality: একসাথে পড়া data একসাথে রাখা', lesson: 'm05-l01-sql-vs-nosql', section: '6. Locality: সব এক জায়গায়' },
  ],
  minutes: 18,
  hasVideo: false,
};
