import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-is-tx',
    level: 'beginner',
    question: 'What is a database transaction, and why does a checkout need one?',
    spokenAnswer:
      'A transaction groups several reads and writes into one unit: either all of them commit, or all of them are rolled back. A checkout writes to several tables: it decreases stock, inserts an order, inserts a payment and updates a counter. Without a transaction, a crash after the second write leaves stock reduced but no payment, and there is no reliable way to find and repair that later. With a transaction, the database discards the unfinished writes on crash or error, so the data is either fully before or fully after the checkout.',
    explanation:
      'কয়েকটা লেখাকে এক কাজ বানানো: সব commit, নয় সব rollback। Checkout-এ চারটা table; মাঝে crash হলে অর্ধেক অবস্থা থেকে যায়, transaction সেটা হতে দেয় না।',
    followUp: 'What happens in PostgreSQL if one statement inside the transaction fails?',
  },
  {
    id: 'acid',
    level: 'beginner',
    question: 'Explain ACID. Is each letter guaranteed by the database?',
    spokenAnswer:
      'Atomicity means that if something fails halfway, the transaction is aborted and all its writes are undone, so it is safe to retry. Consistency means the application invariants, like stock plus sold equals starting stock, hold before and after. That one is really the application’s job; the database only helps through constraints such as foreign keys, unique and check constraints. Isolation means concurrent transactions do not interfere; the strongest form, serializable, gives the same result as running them one after another, but most databases default to weaker levels. Durability means once the commit is acknowledged, the data survives a crash, through the write-ahead log, fsync and replication, although no durability is perfect.',
    explanation:
      'A = abort করা যায়, retry নিরাপদ। C = app-এর invariant, মূলত app-এর দায়িত্ব। I = একসাথে চলা transaction একে অপরকে বিরক্ত করে না, তবে default level দুর্বল। D = commit হলে হারাবে না (WAL, fsync, replica), কিন্তু নিখুঁত না।',
    followUp: 'Why do some people say the C does not really belong in ACID?',
  },
  {
    id: 'oversell',
    level: 'intermediate',
    question: 'Two users buy the last item at the same time and both succeed. The code runs inside a transaction. What went wrong and how do you fix it?',
    spokenAnswer:
      'The code probably reads the stock, checks it in the application, and writes the new value. Under the default isolation level, both transactions can read stock equals one before either writes, so both pass the check: that is a lost update, and here an oversell. The transaction does not help because the default level does not prevent this interleaving. The cheapest fix is a single atomic statement: update products set stock = stock minus one where id = 7 and stock > 0, then check the affected row count; zero means out of stock. I would also add a check constraint stock >= 0 as a safety net. If the logic cannot be written in SQL, I would use compare-and-set with a version column or a row lock with SELECT FOR UPDATE.',
    explanation:
      'পড়ো-হিসাব-লেখো ক্রমে দুজনেই 1 দেখে: lost update আর oversell। Default isolation এটা আটকায় না। সমাধান শর্তসহ atomic UPDATE আর rowCount দেখা, সাথে CHECK constraint; জটিল হিসাবে compare-and-set বা FOR UPDATE।',
    followUp: 'How would you do the same thing in MongoDB?',
  },
  {
    id: 'retry',
    level: 'intermediate',
    question: 'When should an application retry an aborted transaction, and what are the risks?',
    spokenAnswer:
      'Retry only transient errors: deadlocks, serialization failures and connection loss during failover. In PostgreSQL those are error codes 40P01 and 40001. Do not retry constraint violations or bad input, because the result will be the same. Use exponential backoff with jitter and a small maximum number of attempts, because retrying immediately under overload makes the overload worse. The biggest risk is that the commit actually succeeded but the reply was lost; retrying then creates a duplicate, so the operation needs an idempotency key with a unique constraint. Finally, any side effect outside the database, like sending an email or charging a card, is not undone by rollback, so those should go through an outbox and a separate worker.',
    explanation:
      'শুধু অস্থায়ী error (40P01, 40001, failover)। Backoff আর সীমিত চেষ্টা। Commit হয়েছিল কিনা অজানা হলে idempotency key। Email বা payment-এর মতো বাইরের কাজ rollback ফেরায় না, তাই outbox।',
    followUp: 'MongoDB’s withTransaction retries automatically. What must be true about the callback?',
  },
  {
    id: 'base',
    level: 'intermediate',
    question: 'What is BASE, and is it fair to say SQL is ACID and NoSQL is BASE?',
    spokenAnswer:
      'BASE stands for basically available, soft state and eventual consistency. It was used by early NoSQL systems to describe giving up some ACID guarantees in exchange for availability and scale. In practice it mostly means "not ACID", and the exact guarantees differ for every system. The SQL versus NoSQL split is not fair anymore: MongoDB supports multi-document transactions on replica sets and sharded clusters, single-document writes are always atomic, and SQL databases often serve reads from asynchronous replicas that can be stale. In an interview I would rather ask which guarantee this use case needs, and check whether the chosen database provides it.',
    explanation:
      'BASE = Basically Available, Soft state, Eventual consistency; আসল মানে "ACID না"। আজ সীমানা ঝাপসা: MongoDB-তে transaction আছে, SQL-এ replica থেকে পুরোনো data পড়া যায়। তাই প্রশ্ন হলো কাজটার কোন নিশ্চয়তা লাগবে।',
    followUp: 'Give an example in the e-commerce app where eventual consistency is acceptable.',
  },
  {
    id: 'durability',
    level: 'advanced',
    question: 'How does a database make a commit durable, and what can still lose committed data?',
    spokenAnswer:
      'Before acknowledging a commit, the database appends the changes to the write-ahead log and calls fsync so the log is on disk; after a crash it replays the log. To survive losing the whole machine, it also waits for or ships the change to replicas. Databases use group commit so many transactions share one fsync, which keeps throughput high. Data can still be lost: asynchronous replication can lose the last commits on failover, a setting like synchronous_commit off in PostgreSQL trades a small window of recent commits for speed, some disks lie about fsync, data can be silently corrupted, and a whole data center can lose power. That is why we combine disk, replicas in different zones, and backups, and test restoring them.',
    explanation:
      'Commit-এর উত্তরের আগে WAL আর fsync, তারপর replica। Group commit একটা fsync কয়েকজনকে ভাগ করে দেয়। তবু হারাতে পারে: async replication, synchronous_commit off, fsync নিয়ে মিথ্যা বলা disk, নীরব corruption, পুরো data center-এর বিদ্যুৎ। তাই disk + replica + backup, আর restore-এর পরীক্ষা।',
    followUp: 'When would you accept synchronous_commit = off?',
  },
];
