import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'kv-when',
    level: 'beginner',
    question: 'What is a key-value store, and when would you use one?',
    spokenAnswer:
      'A key-value store keeps a value under a key and supports get, set and delete by that key, often with a TTL. It does not understand what is inside the value, so you cannot query by its contents. That makes it very fast and easy to scale. I use it when every access is by a known key: sessions, shopping carts, OTP codes, rate-limit counters, feature flags and caching. Redis keeps everything in memory; DynamoDB stores it on disk and scales across machines.',
    explanation:
      'Key দিয়ে get/set/delete আর TTL; মানের ভেতরে খোঁজা নেই, তাই দ্রুত আর ছড়ানো সরল। Session, cart, OTP, counter, cache: যেখানে সব প্রশ্ন key দিয়ে।',
    followUp: 'How would you find all carts that contain a given product?',
  },
  {
    id: 'partition-clustering',
    level: 'intermediate',
    question: 'In Cassandra, what is the difference between the partition key and the clustering key?',
    spokenAnswer:
      'The partition key decides which partition a row belongs to, and therefore which nodes store it. All rows with the same partition key live together. The clustering key decides the sort order of rows inside a partition. So with a primary key of customer id, then order time, all orders of one customer sit together sorted by time, and reading the latest twenty or a date range is one sequential read on one partition. Queries must give the partition key; ranges work only on the clustering columns, in their order.',
    explanation:
      'Partition key: row কোন partition আর কোন node-এ। Clustering key: partition-এর ভেতরের ক্রম। তাই এক customer-এর order পাশাপাশি সময় ধরে সাজানো, শেষ N বা তারিখের range এক জায়গা থেকে পরপর পড়া।',
    followUp: 'What happens if you query by a column that is not part of the key?',
  },
  {
    id: 'query-first',
    level: 'intermediate',
    question: 'How is data modeling in a wide-column database different from a relational database?',
    spokenAnswer:
      'In a relational database I normalize first and answer any question later with joins. In Cassandra there are no joins and every query needs the partition key, so I start from the list of queries and design one table per query. If I need orders by customer and orders by product, I keep two tables and write each order to both. Disk and writes are cheap there, so this denormalization is the normal approach. The risk is that a new query means a new table and backfilling old data.',
    explanation:
      'Relational: আগে normalize, পরে JOIN দিয়ে যেকোনো প্রশ্ন। Wide-column: JOIN নেই, partition key লাগবেই, তাই আগে প্রশ্নের তালিকা, প্রতি প্রশ্নে একটা table, একই order দুবার লেখা। নতুন প্রশ্নে নতুন table আর পুরোনো data নতুন করে লেখা।',
    followUp: 'When would this approach be a bad fit?',
  },
  {
    id: 'big-partition',
    level: 'advanced',
    question: 'You store IoT readings in Cassandra with sensor_id as the partition key. What goes wrong over time, and how do you fix it?',
    spokenAnswer:
      'Each partition grows forever. At one reading every ten seconds that is over three million rows a year per sensor, roughly a hundred and fifty megabytes, and it keeps growing, while one partition lives on a fixed set of nodes. Reads get slower and those nodes get uneven load. The fix is bucketing: make the partition key sensor id plus a time bucket, such as the day. Each partition then has a fixed size of about eight thousand six hundred rows. The cost is that a seven-day query reads seven partitions, which the application can do in parallel.',
    explanation:
      'Partition সীমাহীন বাড়ে (বছরে প্রায় 158 MB, থামে না); এক partition নির্দিষ্ট node-এ। সমাধান bucketing: (sensor_id, day), প্রতিটা partition স্থির মাপের। দাম: সাত দিনের জন্য সাতটা partition, একসাথে পড়া যায়।',
    followUp: 'How would you pick the bucket size?',
  },
  {
    id: 'tsdb-features',
    level: 'intermediate',
    question: 'What makes a time-series database different from storing metrics in a normal table?',
    spokenAnswer:
      'Time-series data is append-only, ordered by time, and recent data is read far more than old data. A time-series database uses that. It splits data into time chunks, so a query for the last hour touches only the newest chunk and old data is dropped by deleting whole chunks. It runs roll-ups, for example keeping raw points for fifteen days and hourly average, min and max for two years, with retention policies that delete old data automatically. And it compresses heavily, for example with delta-of-delta encoding for timestamps, because neighboring points are very similar.',
    explanation:
      'শুধু শেষে যোগ, সময় ধরে সাজানো, সাম্প্রতিক data গরম। তাই সময়ের chunk (পুরোনো chunk পুরোটা ফেলে দেওয়া), roll-up আর retention (raw 15 দিন, ঘণ্টার avg/min/max 2 বছর), আর ঘন compression (delta-of-delta)।',
    followUp: 'What is high cardinality, and why is it dangerous here?',
  },
  {
    id: 'choose-store',
    level: 'advanced',
    question: 'For an e-commerce app, where would you store sessions, orders, activity events and metrics, and why?',
    spokenAnswer:
      'Sessions and carts go in Redis, because every access is by key and they need a TTL. Orders, payments and stock stay in PostgreSQL, because they need transactions and flexible queries. Activity events start in PostgreSQL with an index on customer id and time; only when writes reach thousands per second, the data is terabytes and the queries are fixed would I move them to Cassandra or DynamoDB. Business metrics can be a roll-up table or TimescaleDB on the same PostgreSQL, and server metrics go to Prometheus. Every extra database is another system to run and keep in sync, so I add one only when numbers show the current one is not enough.',
    explanation:
      'Session/cart: Redis (key আর TTL)। Order/payment/stock: PostgreSQL (transaction, নমনীয় query)। Activity: শুরুতে PostgreSQL-এ (customer_id, time) index; হাজারো লেখা/সেকেন্ড আর স্থির প্রশ্ন হলে Cassandra বা DynamoDB। Metric: roll-up table বা TimescaleDB, server-এর জন্য Prometheus। নতুন database মানে নতুন system, তাই সংখ্যা দেখে।',
    followUp: 'What would make you move activity events out of PostgreSQL?',
  },
];
