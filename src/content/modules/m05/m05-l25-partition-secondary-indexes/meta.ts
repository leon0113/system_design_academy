import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l25-partition-secondary-indexes',
  module: 'm05',
  title: 'Partition আর Secondary Index',
  summary: 'Primary key ছাড়া খোঁজা (রং, category, status) partition করা database-এ কেন কঠিন; local বা document-partitioned index: প্রতিটা partition নিজের document-এর index রাখে, লেখা এক partition-এ, খোঁজা সব partition-এ (scatter-gather), partition বাড়ালেও খোঁজার চাপ কমে না; global বা term-partitioned index: term দিয়ে index ভাগ, খোঁজা এক partition-এ, লেখা কয়েক partition-এ, term-এর range বনাম hash; global index সাধারণত async, তাই লেখার পরপর খুঁজলে না পাওয়া, আর তার প্রতিকার; id-only index বনাম দরকারি field রাখা index, ফল আনতে আবার ছড়িয়ে পড়া; কম মানের term-এর hot spot; unique constraint আর global index; app-এর নিজের বানানো index table, dual write আর outbox/CDC; MongoDB, Elasticsearch, Cassandra, DynamoDB LSI/GSI, Citus, Vitess-এ কোনটা।',
  level: 'advanced',
  prerequisites: ['m05-l24-partitioning-sharding', 'm05-l10-index-types', 'm05-l20-replication-lag'],
  recall: [
    { label: 'Secondary index', lesson: 'm05-l10-index-types', section: '7. Secondary index: একই key-তে অনেক row' },
    { label: 'Covering index', lesson: 'm05-l10-index-types', section: '10. Covering index: দরকারি column-গুলো index-এই রেখে দাও' },
    { label: 'Scatter-gather আর tail latency', lesson: 'm05-l24-partitioning-sharding', section: '8. Shard ছাড়ানো query: join, scatter-gather, transaction' },
    { label: 'Read-your-writes', lesson: 'm05-l20-replication-lag', section: '4. Read-your-writes কীভাবে' },
  ],
  minutes: 16,
  hasVideo: false,
};
