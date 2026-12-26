import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'mod-n',
    level: 'beginner',
    question: 'Why not assign keys to nodes with hash mod N?',
    spokenAnswer:
      'Because when N changes, almost every key changes node. Going from 10 to 11 nodes, a key stays only if its hash gives the same remainder for 10 and 11, which is 10 out of every 110 values, so about 91 percent of the data moves, while the new node only needs about 9 percent. Rebalancing should move no more data than necessary, so we need a scheme where only the new node’s share moves.',
    explanation:
      'N বদলালে প্রায় সব ভাগশেষ বদলায়: 10 থেকে 11-এ 91% সরে, দরকার ছিল 9%।',
    followUp: 'What would you use instead?',
  },
  {
    id: 'fixed',
    level: 'beginner',
    question: 'Explain rebalancing with a fixed number of partitions.',
    spokenAnswer:
      'You create many more partitions than nodes up front, for example 1,000 partitions for 10 nodes. The key to partition mapping never changes; only the partition to node assignment does. When a node joins, it takes whole partitions from the existing nodes until the load is even, so only its fair share moves. While a partition is being copied, the old owner keeps serving it. Elasticsearch shards and Redis Cluster’s 16,384 hash slots work this way. The catch is choosing the number: it caps the number of nodes, and partitions grow with the data.',
    explanation:
      'অনেক partition আগে থেকে; key → partition স্থির, শুধু partition → node বদলায়। সংখ্যাটাই সর্বোচ্চ node, আর data বাড়লে partition বড়।',
    followUp: 'How would you pick the number of partitions?',
  },
  {
    id: 'dynamic',
    level: 'intermediate',
    question: 'When would you prefer dynamic partitioning, and what is its pitfall?',
    spokenAnswer:
      'Dynamic partitioning splits a partition when it grows past a size limit, like 10 GB in HBase, and merges small ones, so the number of partitions follows the data volume and each partition stays a manageable size. It suits key range partitioning and data whose size is hard to predict. MongoDB and DynamoDB also split automatically. The pitfall is a new, empty database: it starts with one partition, so all writes hit one node until the first split. Pre-splitting fixes that, but for key ranges you must know the key distribution in advance.',
    explanation:
      'আকার ধরে ভাঙে আর জোড়ে, তাই partition-এর মাপ ঠিক থাকে। খালি database-এ এক partition, তাই pre-split।',
    followUp: 'How would you pre-split a table keyed by user id?',
  },
  {
    id: 'auto',
    level: 'intermediate',
    question: 'Should rebalancing be fully automatic?',
    spokenAnswer:
      'Automatic is convenient but risky. Rebalancing moves a lot of data and reroutes requests. Combined with automatic failure detection it can cause a cascading failure: a node is slow because it is overloaded, others declare it dead and start moving its partitions, which adds more load to it, to the receivers and to the network, so more nodes slow down. I would add a delay before reacting to a node leaving, throttle the transfer rate, and for planned changes keep a human approving the plan, the way Couchbase and Riak suggest a plan and wait for an admin.',
    explanation:
      'সুবিধা আছে, কিন্তু failure detection-এর সাথে cascading failure-এর ঝুঁকি। অপেক্ষা, গতির সীমা, পরিকল্পিত বদলে মানুষ।',
    followUp: 'How long would it take to move 182 GB at 100 MB per second?',
  },
  {
    id: 'routing',
    level: 'advanced',
    question: 'How does a request find the node that owns a key, and how do routers learn about moves?',
    spokenAnswer:
      'There are three patterns: send to any node and let it forward, as Cassandra does; send to a partition-aware routing tier, like mongos in MongoDB; or make the client partition-aware, like Redis Cluster clients or token-aware Cassandra drivers. The hard part is keeping the partition map consistent. Many systems store it in a coordination service such as ZooKeeper or etcd, which uses consensus, and routers subscribe to changes. Kafka moved from ZooKeeper to its own Raft-based KRaft. Others use gossip between nodes. If a request arrives with stale information, the old owner forwards it or replies with a redirect like MOVED, so nothing is written in the wrong place.',
    explanation:
      'তিন পথ: যেকোনো node, routing স্তর, partition-জানা client। Map থাকে coordination service-এ বা gossip-এ; পুরোনো খবরে forward বা MOVED।',
    followUp: 'Which would you choose for an internal service with many different client languages?',
  },
  {
    id: 'design',
    level: 'advanced',
    question: 'You shard PostgreSQL yourself for an orders table. How do you set it up so you can add servers later?',
    spokenAnswer:
      'I would hash the shard key, user id, into a fixed, generous number of logical shards, say 1,024, and place several logical shards on each physical server. A small mapping from logical shard to server lives in config or etcd, and the data access layer routes every query through it. To add a server, I copy some logical shards to it, for example with logical replication, switch their entries in the mapping once caught up, and then delete the old copies. Only whole logical shards move, and never with hash mod the number of servers. I would plan capacity so the move finishes well before peak traffic.',
    explanation:
      'অনেক logical shard, কয়েকটা করে এক server-এ; ছোট তালিকা etcd-এ; নতুন server-এ পুরো logical shard copy, তারপর তালিকা বদল।',
    followUp: 'How do you handle writes that arrive during the switch?',
  },
];
