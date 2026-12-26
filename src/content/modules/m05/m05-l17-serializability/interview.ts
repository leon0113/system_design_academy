import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-serializable',
    level: 'beginner',
    question: 'What does serializable isolation guarantee, and why is it not the default everywhere?',
    spokenAnswer:
      'Serializable isolation guarantees that even if transactions run concurrently, the result is the same as if they had run one at a time in some order. So if each transaction is correct on its own, it stays correct under concurrency, and races like lost updates, write skew and phantoms cannot happen. It is not the default because it costs performance: depending on the implementation you get waiting and deadlocks, or aborts that the application must retry, or a limit of one CPU core.',
    explanation:
      'ফল এমন যেন একটার পর একটা চলেছে; একা ঠিক মানে একসাথেও ঠিক। Default না, কারণ অপেক্ষা, abort-retry বা এক core-এর সীমা।',
    followUp: 'Name the three main ways databases implement it.',
  },
  {
    id: 'serial',
    level: 'intermediate',
    question: 'How can a database get serializability by running on a single thread, and what are the limits?',
    spokenAnswer:
      'It simply executes one transaction at a time on one thread, so there is no concurrency to control. This became practical because RAM is cheap enough to keep the active data in memory and OLTP transactions are short. The catch is that interactive transactions would leave the thread idle during network round trips, so the whole transaction must be sent as a stored procedure, like a Lua script in Redis. Limits: throughput is one CPU core, one slow transaction stalls everything, data must fit in memory, and partitioning helps only if almost all transactions stay in one partition.',
    explanation:
      'এক thread, এক loop। Memory-তে data আর ছোট transaction-এ সম্ভব। Stored procedure বা Lua লাগে। সীমা: এক core, ধীর transaction সব থামায়, বহু-ভাগের transaction ধীর।',
    followUp: 'Why is MULTI/EXEC in Redis not enough for a check-then-write?',
  },
  {
    id: '2pl',
    level: 'intermediate',
    question: 'Explain two-phase locking. How is it different from snapshot isolation?',
    spokenAnswer:
      'In two-phase locking, a transaction takes a shared lock to read and an exclusive lock to write, and holds every lock until it commits or aborts. Many readers can share a lock, but a writer needs exclusive access, so readers block writers and writers block readers. The two phases are acquiring locks while running and releasing them all at the end. Snapshot isolation is the opposite: readers never block writers and writers never block readers, because readers see an old version. 2PL is serializable, but it causes waiting, frequent deadlocks and unstable tail latency.',
    explanation:
      'পড়তে shared, লিখতে exclusive, commit পর্যন্ত ধরে রাখা। পাঠক-লেখক একে অপরকে আটকায়। Snapshot isolation-এ কেউ কাউকে আটকায় না।',
    followUp: 'Is two-phase locking related to two-phase commit?',
  },
  {
    id: 'predicate',
    level: 'advanced',
    question: 'How does a 2PL database prevent phantoms?',
    spokenAnswer:
      'Row locks cannot protect rows that do not exist yet, so it needs locks on search conditions. Conceptually that is a predicate lock: a shared lock on all rows matching a condition, including future rows, and any insert, update or delete that matches a held predicate must wait. Checking many predicates is slow, so real databases use index-range or next-key locks: they lock a part of an index that covers the condition, possibly a larger range than needed, which is safe. Any write that matches has to touch that index range and gets blocked. Without a suitable index the database falls back to locking the whole table.',
    explanation:
      'Predicate lock ভবিষ্যতের row-ও ঢাকে, কিন্তু ধীর। বাস্তবে index-range (next-key) lock: একটু বড় পরিসর, সস্তা। Index না থাকলে পুরো table।',
    followUp: 'Why does a missing index hurt concurrency, not just speed, here?',
  },
  {
    id: 'ssi',
    level: 'advanced',
    question: 'How does serializable snapshot isolation work, for example in PostgreSQL?',
    spokenAnswer:
      'SSI runs every transaction on a snapshot like snapshot isolation, and nobody blocks anyone. On top, the database tracks reads and checks whether a transaction acted on an outdated premise. Two cases: the transaction ignored another transaction’s uncommitted write because of MVCC, and that write has since committed; or another transaction wrote data after this one read it, which the database detects with non-blocking markers on the index entries that were read. At commit, if such a conflict has committed, the transaction is aborted with error 40001 and must be retried. Read-only transactions never need to abort for write skew, so long reads stay cheap.',
    explanation:
      'Snapshot থেকে পড়ে, কেউ কাউকে আটকায় না। দুটো ঘটনা ধরে: উপেক্ষা করা অসমাপ্ত লেখা পরে commit হলো, আর পড়ার পরে অন্যের লেখা (tripwire)। Commit-এ সংঘাত থাকলে 40001।',
    followUp: 'Why does it wait until commit instead of aborting at the stale read?',
  },
  {
    id: 'choose-technique',
    level: 'advanced',
    question: 'When would you prefer 2PL, SSI or serial execution? What changes in the application code?',
    spokenAnswer:
      'Serial execution fits small, fast, in-memory operations, like counters and rate limiters in Redis with Lua scripts. SSI fits read-heavy workloads with low contention and many complex rules, because it never blocks and read-only queries are free, but under heavy contention it aborts a lot and wastes work. 2PL wastes no work under contention, but readers and writers block each other, so long reads or long transactions hurt everyone and tail latency is unstable. In all cases the application must keep transactions short, avoid external side effects inside them, and wrap them in a retry loop for serialization failures and deadlocks, error codes 40001 and 40P01 in PostgreSQL, with backoff and jitter.',
    explanation:
      'Serial: ছোট in-memory কাজ। SSI: পড়া বেশি, সংঘাত কম। 2PL: ভিড়ে কাজ নষ্ট হয় না কিন্তু অপেক্ষা। App-এ: ছোট transaction, ভেতরে বাইরের কাজ না, 40001/40P01-এ retry।',
    followUp: 'How would you handle a hot slot that causes many serialization failures?',
  },
];
