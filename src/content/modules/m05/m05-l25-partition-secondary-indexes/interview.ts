import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'problem',
    level: 'beginner',
    question: 'Why are secondary indexes a problem in a partitioned database?',
    spokenAnswer:
      'Partitioning routes a record by its key, so lookups by that key go to one partition. A secondary index searches by another value, like color or status, and the records with that value can be on any partition. So you have to decide where the index lives: next to the documents on each partition, which is a local index, or partitioned by the indexed value itself, which is a global index.',
    explanation:
      'Data এক key দিয়ে ভাগ, খোঁজা অন্য মান দিয়ে। Index কোথায় রাখবে, সেটাই প্রশ্ন: প্রতিটা partition-এ (local) নাকি term দিয়ে ভাগ করে (global)।',
    followUp: 'Which approach does MongoDB use?',
  },
  {
    id: 'local',
    level: 'beginner',
    question: 'Explain a local, document-partitioned index and its trade-offs.',
    spokenAnswer:
      'Each partition keeps an index of only its own documents. A write touches one partition, and the document and its index entry change in the same local transaction, so the index is never stale. But a query on the secondary field must go to every partition and merge the results, which is scatter-gather with tail latency. Also, adding partitions does not reduce search load per partition, because every search hits all of them. MongoDB, Cassandra, Elasticsearch and Citus work this way.',
    explanation:
      'লেখা এক জায়গায়, সবসময় হালনাগাদ। খোঁজা সব partition-এ, partition বাড়ালেও খোঁজার চাপ কমে না।',
    followUp: 'How would you reduce the cost of those scatter-gather queries?',
  },
  {
    id: 'global',
    level: 'intermediate',
    question: 'What is a global, term-partitioned index, and what does it cost?',
    spokenAnswer:
      'A global index covers all partitions, and it is itself partitioned by the term, for example all entries for color red live on one index partition. Reads become a single request instead of scatter-gather. The cost is on writes: one document write may touch several partitions, one per indexed term. Keeping them in sync needs a distributed transaction, so most systems update global indexes asynchronously, which means a read right after a write may not see it. DynamoDB global secondary indexes behave like that.',
    explanation:
      'Term দিয়ে ভাগ করা index। খোঁজা এক request, লেখা কয়েক partition, আর সাধারণত async বলে একটু পিছিয়ে।',
    followUp: 'A seller adds a product and cannot find it in search. What do you do?',
  },
  {
    id: 'projection',
    level: 'intermediate',
    question: 'Your global index returns only ids. Why can that be slow, and how do you fix it?',
    spokenAnswer:
      'The index tells you which documents match, but the documents live on their own partitions, so you need a second round of requests. With 40 results spread over 8 partitions you expect to hit almost all 8, about 7.96, so you are back to fanning out, now in two sequential rounds. The fix is to store the fields the listing needs inside the index entry, like a covering index. In DynamoDB that is the projection setting. The cost is more storage and extra index writes when those fields change.',
    explanation:
      'Id পেলেও document আনতে আবার প্রায় সব partition। দরকারি field index-এ রাখো (projection), দাম জায়গা আর বাড়তি লেখা।',
    followUp: 'Which fields would you project for a product listing page?',
  },
  {
    id: 'unique',
    level: 'advanced',
    question: 'Users are sharded by user id. How do you enforce unique email addresses?',
    spokenAnswer:
      'A local unique index cannot do it, because each shard only sees its own users; two sign-ups with the same email on different shards would both succeed. I need one place that owns each email. A common design is a separate emails table partitioned by email: sign-up first does a conditional insert there, only if the email does not exist, and creates the user only if that succeeds. If user creation then fails, I release or expire the claim. MongoDB enforces this by requiring the shard key as a prefix of any unique index.',
    explanation:
      'প্রতিটা shard শুধু নিজেরটা দেখে। Email দিয়ে ভাগ করা আলাদা table-এ আগে conditional insert, সফল হলে তবেই user।',
    followUp: 'What happens if the email claim succeeds but creating the user fails?',
  },
  {
    id: 'own-index',
    level: 'advanced',
    question: 'Your database has no global indexes. How do you serve orders by seller when orders are sharded by user?',
    spokenAnswer:
      'I keep a second table, orders by seller, partitioned by seller id, with the fields the dashboard needs. I would not write both tables directly from the request handler, because that is a dual write: a crash between them, or two updates arriving in different orders, leaves them permanently inconsistent. Instead I write the order and an outbox event in one local transaction, or read the database change log with CDC, and a worker applies the changes to the seller table in order. It is eventually consistent, like a global index, but nothing is lost. I would also avoid a low-cardinality key like status alone, since that creates a hot partition.',
    explanation:
      'আলাদা table, seller_id দিয়ে ভাগ। সরাসরি dual write না; outbox বা CDC আর worker। কম মানের key এড়াও।',
    followUp: 'How would you rebuild that table if it got corrupted?',
  },
];
