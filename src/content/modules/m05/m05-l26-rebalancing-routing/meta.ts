import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l26-rebalancing-routing',
  module: 'm05',
  title: 'Rebalancing আর Request Routing',
  summary: 'Node যোগ, বাদ বা নষ্ট হলে partition সরানো (rebalancing) আর তার তিন শর্ত; hash % N কেন না; নির্দিষ্ট সংখ্যক partition (node-এর চেয়ে অনেক বেশি): পুরো partition সরে, key-এর partition বদলায় না, সংখ্যা বাছাইয়ের দ্বিধা (Elasticsearch, Redis Cluster-এর 16,384 slot, Couchbase); dynamic partitioning: সীমা ছাড়ালে ভাগ, ছোট হলে জোড়া, খালি database আর pre-splitting (HBase, MongoDB, DynamoDB); node-প্রতি নির্দিষ্ট token-এর ring (Cassandra, vnode, consistent hashing); automatic বনাম manual rebalancing, failure detection-এর সাথে cascading failure, সরানোর গতি সীমিত রাখা; request routing-এর তিন পথ (যেকোনো node, routing স্তর, partition-জানা client), map কে রাখে: coordination service (ZooKeeper, etcd, Kafka-র KRaft) বনাম gossip, MOVED redirect; বিশ্লেষণী query-র parallel execution (MPP); M05-এর শেষে দোকানের চেহারা।',
  level: 'advanced',
  prerequisites: ['m05-l24-partitioning-sharding', 'm05-l19-leader-follower-replication'],
  recall: [
    { label: 'hash % N-এর সমস্যা', lesson: 'm05-l24-partitioning-sharding', section: '9. Resharding কেন কঠিন' },
    { label: 'Key range partition', lesson: 'm05-l24-partitioning-sharding', section: '4. Key range দিয়ে ভাগ' },
    { label: 'Failover-এর বিপদ', lesson: 'm05-l19-leader-follower-replication', section: '7. Failover-এর বিপদ' },
  ],
  minutes: 18,
  hasVideo: false,
};
