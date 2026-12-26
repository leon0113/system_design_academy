import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l24-partitioning-sharding',
  module: 'm05',
  title: 'Partitioning আর Sharding',
  summary: 'Replication কেন লেখা আর data-র আকার বাড়ায় না, আর partitioning (sharding) কী; নামের গোলমাল (shard, region, tablet, vnode, vBucket); partition আর replication একসাথে; লক্ষ্য সমান ভাগ, skew আর hot spot, এলোমেলো বসানোর সমস্যা; key range partitioning: সীমা data অনুযায়ী, partition-এর ভেতরে ক্রম, পরিসরের query, timestamp key-এর hot spot আর তার প্রতিকার; hash partitioning: ভালো hash কেমন (MD5, Murmur3, process-ভেদে বদলানো hash কেন চলে না), hash-এর range, পরিসরের query হারানো, Cassandra-র compound key দিয়ে মাঝামাঝি পথ; skew আর celebrity বা hot key (hash-এও থাকে, key-এর সাথে random সংখ্যা জোড়ার ইঙ্গিত); shard key বাছাই; shard ছাড়ানো query: join আর denormalization, scatter-gather আর tail latency, shard-জোড়া transaction; resharding কেন কঠিন; এক server-এর table partitioning বনাম কয়েক server-এর sharding (PostgreSQL, Citus, Vitess, MongoDB)।',
  level: 'intermediate',
  prerequisites: ['m05-l19-leader-follower-replication', 'm05-l06-kv-widecolumn-timeseries', 'm05-l03-normalization-denormalization'],
  recall: [
    { label: 'Replication বনাম partitioning', lesson: 'm05-l19-leader-follower-replication', section: '1. Data ছড়ানোর দুই পথ, আর replication কেন' },
    { label: 'Partition আর তার ভেতরের ক্রম', lesson: 'm05-l06-kv-widecolumn-timeseries', section: '3. Wide-column: partition আর তার ভেতরের ক্রম' },
    { label: 'Denormalization', lesson: 'm05-l03-normalization-denormalization', section: '4. Denormalization-এর তিন রূপ' },
  ],
  minutes: 18,
  hasVideo: true,
};
