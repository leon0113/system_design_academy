import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-lost-update',
    level: 'beginner',
    question: 'What is a lost update, and where does it show up in a typical web app?',
    spokenAnswer:
      'A lost update happens in a read-modify-write cycle: two requests read the same value, each computes a new value in the application, and each writes it back, so the second write overwrites the first change. It shows up in counters and balances, like stock or coupon usage, in documents where the app reads a JSON document, adds an item to an array and writes the whole document back, and in forms where the whole row is saved even though the user changed one field. It is easy to miss because each request is correct on its own and it rarely shows up in testing.',
    explanation:
      'দুজন একই মান পড়ে, app-এ হিসাব করে লেখে, পরের লেখা আগেরটা মুছে দেয়। Stock, balance, coupon; JSON document-এর array; পুরো form save। Testing-এ প্রায় ধরা পড়ে না।',
    followUp: 'Does read committed prevent it?',
  },
  {
    id: 'solutions',
    level: 'intermediate',
    question: 'What are the ways to prevent lost updates, and how do you choose?',
    spokenAnswer:
      'First choice is an atomic operation, like update set stock = stock minus one where stock > 0, or MongoDB $inc and $push, or Redis INCR, because there is no gap between read and write. If the logic cannot be expressed in one statement, I use pessimistic locking with SELECT FOR UPDATE inside a transaction, so others wait. A third option is to let the database detect it: PostgreSQL repeatable read aborts the second writer with a serialization error and I retry; MySQL does not do this. The fourth is optimistic locking: a version column, update where version equals the one I read, and treat zero affected rows as a conflict. I choose atomic when possible, pessimistic for high contention with complex logic, and optimistic for low contention or long user edits.',
    explanation:
      'Atomic (প্রথম পছন্দ), pessimistic (FOR UPDATE), automatic detection (PostgreSQL repeatable read, MySQL-এ নেই), optimistic (version, 0 row = conflict)। বাছাই: সম্ভব হলে atomic, ভিড় আর জটিল logic-এ pessimistic, কম ভিড় আর লম্বা edit-এ optimistic।',
    followUp: 'What can go wrong with ORMs here?',
  },
  {
    id: 'optimistic-vs-pessimistic',
    level: 'intermediate',
    question: 'Compare optimistic and pessimistic locking under contention.',
    spokenAnswer:
      'With pessimistic locking, transactions queue on the lock: nobody wastes work, but the last of N waits about N times the lock hold time, and you risk deadlocks and long waits if the lock is held during slow work. With optimistic locking nobody waits up front, but on conflict the work is thrown away and redone. If N clients hit the same row at once and one wins per round, the database runs about N squared over two attempts, so with 200 clients that is around 20,000 attempts for 200 successes. So optimistic is great when conflicts are rare, and pessimistic or atomic is better on hot rows like a flash sale item.',
    explanation:
      'Pessimistic: কাজ নষ্ট হয় না, কিন্তু লাইন (শেষজন ≈ N × lock সময়), deadlock-এর ঝুঁকি। Optimistic: অপেক্ষা নেই, কিন্তু conflict-এ কাজ বাতিল; ভিড়ে প্রায় N²/2 attempt (200 জনে ≈ 20,000)। বিরল সংঘাতে optimistic, hot row-এ pessimistic বা atomic।',
    followUp: 'How would you handle a flash sale where thousands buy one item?',
  },
  {
    id: 'edit-form',
    level: 'intermediate',
    question: 'Two admins edit the same product at the same time. How do you design the API so neither change is silently lost?',
    spokenAnswer:
      'I add a version column to the product. The GET response includes the version, for example as an ETag header. The client sends it back on update, either in an If-Match header or in the body. The server runs update set the fields and version = version + 1 where id = the product and version = the one the client had. If no row changed, someone else edited it first, so I return 412 Precondition Failed or 409 Conflict with the latest data, and the UI can show the differences and let the admin re-apply. I would also send only the changed fields rather than the whole object, which reduces overwrites.',
    explanation:
      'Version column; GET-এ ETag, update-এ If-Match বা body-তে version; WHERE version = পুরোনোটা; 0 row হলে 412 বা 409, সাথে সর্বশেষ data, UI পার্থক্য দেখায়। পুরো object না, শুধু বদলানো field পাঠাও।',
    followUp: 'Why not lock the row while the form is open?',
  },
  {
    id: 'skip-locked',
    level: 'advanced',
    question: 'How would you build a reliable job queue on PostgreSQL with several workers?',
    spokenAnswer:
      'Each worker runs a transaction that selects one pending job ordered by id with FOR UPDATE SKIP LOCKED and LIMIT 1. The lock means no other worker can take the same job, and SKIP LOCKED means other workers skip it and take the next one instead of waiting. The worker then marks the job as running, or processes it and marks it done, and commits. If the worker crashes before commit, the transaction rolls back and the job becomes available again. I would keep the transaction short, or mark the job with a lease time and commit first so a long job does not hold a lock and a connection for minutes, and use a reaper for expired leases. Work must be idempotent because a job can run twice after a crash.',
    explanation:
      'FOR UPDATE SKIP LOCKED LIMIT 1: একই job দুজন পায় না, কেউ অপেক্ষাও করে না। Crash হলে rollback, job আবার পাওয়া যায়। লম্বা job-এ lease দিয়ে আগে commit; job idempotent হতে হবে কারণ দুবার চলতে পারে।',
    followUp: 'When would you move from a PostgreSQL queue to a dedicated queue system?',
  },
  {
    id: 'replication',
    level: 'advanced',
    question: 'Why do locks and compare-and-set not prevent lost updates in multi-leader or leaderless databases, and what do those systems do instead?',
    spokenAnswer:
      'Locks and compare-and-set assume a single up-to-date copy where everyone coordinates. In multi-leader or leaderless replication, two nodes can accept writes to the same key at the same time and only exchange them later, so each node’s check passes locally. Instead, these systems keep concurrent writes as siblings and let the application or a merge function combine them, or they use commutative operations such as counters and set additions that give the same result in any order, which is the idea behind CRDT data types. The dangerous default is last write wins, which picks one write by timestamp and silently drops the other, so it loses updates by design.',
    explanation:
      'Lock আর CAS একটা সর্বশেষ copy ধরে নেয়; একাধিক node-এ একসাথে লেখা হলে প্রত্যেক node-এর যাচাই নিজের কাছে মেলে। তাই sibling রেখে পরে মেলানো, বা commutative operation (counter, set-এ যোগ)। Last write wins চুপচাপ একটা লেখা ফেলে দেয়।',
    followUp: 'Which data in an e-commerce app could tolerate last write wins?',
  },
];
