import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-why',
    level: 'beginner',
    question: 'What is sharding, and how is it different from replication?',
    spokenAnswer:
      'Sharding, or partitioning, splits a large dataset into pieces so that each record lives in exactly one piece, and the pieces sit on different machines. Replication keeps full copies of the same data on several machines. Replication helps with read load and availability, but every replica stores all the data and applies every write. Sharding is what spreads storage and write load. In practice you combine them: each shard is itself replicated.',
    explanation:
      'Replication = একই data-র কয়েকটা copy, পড়া ভাগ। Sharding = data টুকরো করা, data আর লেখা ভাগ। বাস্তবে প্রতিটা shard-ও replicate করা।',
    followUp: 'When would you not shard, even with a large table?',
  },
  {
    id: 'range-vs-hash',
    level: 'beginner',
    question: 'Compare key range partitioning and hash partitioning.',
    spokenAnswer:
      'With key ranges, each partition owns a contiguous range of keys, and keys are sorted inside it, so range queries such as all orders this week are cheap. The risk is hot spots: if the key is a timestamp or an increasing id, all new writes hit the last partition. With hashing, the key is hashed and each partition owns a range of hash values, so even neighbouring keys spread out and load is even, but range queries over the key have to go to every partition.',
    explanation:
      'Range: পরিসর-query দ্রুত, সময়/বাড়তে থাকা key-তে hot spot। Hash: সমান ভাগ, পরিসর-query সব partition-এ।',
    followUp: 'Is there a way to get some of both?',
  },
  {
    id: 'shard-key',
    level: 'intermediate',
    question: 'How do you choose a shard key for an e-commerce orders table?',
    spokenAnswer:
      'I look at the main access patterns first. The key should have high cardinality so load spreads, it should appear in the most frequent queries so they hit one shard, and it should not be monotonically increasing if I use ranges. Data that is read or written together should share the key, so that joins and transactions stay inside one shard. For orders, user id works well if the customer order history page dominates, or seller id for a seller dashboard. Then I check for hot keys, like a very large seller.',
    explanation:
      'অনেক মান, ঘনঘন query-র key, একদিকে বাড়ে না, একসাথে লাগা data একই key-তে। তারপর hot key খোঁজো।',
    followUp: 'What do you do with queries that do not include the shard key?',
  },
  {
    id: 'hot-key',
    level: 'intermediate',
    question: 'Hash partitioning spreads load. Why can you still get a hot shard?',
    spokenAnswer:
      'Hashing spreads different keys, but all requests for the same key always go to the same partition. A celebrity post or a huge seller during a flash sale can push one shard over its limit while others are idle, and adding shards does not help. Most databases do not fix this automatically, so the application has to. One technique is to add a small random suffix to a known hot key so its writes spread over, say, 100 keys, at the cost of reading all 100 and merging, and tracking which keys are split.',
    explanation:
      'একই key সবসময় একই shard-এ। প্রতিকার app-এর: hot key-এর শেষে random অংশ, দাম পড়ার সময় সব মিলানো।',
    followUp: 'How would you detect hot keys in production?',
  },
  {
    id: 'cross-shard',
    level: 'advanced',
    question: 'What becomes hard once data is sharded?',
    spokenAnswer:
      'Anything that spans shards. Joins across shards are not done by the database, so you denormalize or co-locate related tables on the same key. Queries without the shard key become scatter-gather: they go to every shard and wait for the slowest, so tail latency grows with the number of shards. With a 1 percent chance of a slow shard, a query over 32 shards is slow about 27 percent of the time. Transactions across shards need two-phase commit or a saga. And resharding moves data, which is expensive.',
    explanation:
      'Join (denormalize বা co-locate), scatter-gather-এর tail latency, cross-shard transaction (2PC বা saga), আর resharding।',
    followUp: 'How would you serve a global "latest orders" admin page efficiently?',
  },
  {
    id: 'mod-n',
    level: 'advanced',
    question: 'Why is hash(key) mod N a poor way to assign shards?',
    spokenAnswer:
      'Because changing N moves almost every key. Going from 4 to 5 shards, a key stays only if its hash gives the same remainder mod 4 and mod 5, which is 4 out of every 20 values, so about 80 percent of the data moves. Ideally only a fifth would move to the new shard. Better schemes use a fixed large number of partitions assigned to nodes, dynamic splitting of partitions, or consistent hashing, so that adding a node moves only a fair share.',
    explanation:
      'N বদলালে প্রায় সব ভাগশেষ বদলায়: 4 থেকে 5-এ 80% সরে। ভালো উপায়: নির্দিষ্ট অনেক partition, dynamic split, consistent hashing।',
    followUp: 'How does a client then find which node holds a key?',
  },
];
