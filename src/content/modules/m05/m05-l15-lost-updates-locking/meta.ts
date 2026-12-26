import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l15-lost-updates-locking',
  module: 'm05',
  title: 'Lost Update, Optimistic আর Pessimistic Locking',
  summary: 'Read-modify-write চক্র আর lost update কোথায় আসে: counter আর balance, JSON document-এর array-তে যোগ, পুরো form save; সমাধান 1: atomic operation (SQL-এ x = x + 1, MongoDB $inc/$push/$addToSet, Redis INCR), ভেতরে exclusive lock বা single thread, ORM-এর ফাঁদ (doc.save, Prisma decrement); সমাধান 2: pessimistic locking, SELECT … FOR UPDATE, FOR SHARE, NOWAIT, SKIP LOCKED দিয়ে job queue, ঝুঁকি; সমাধান 3: automatic detection (PostgreSQL repeatable read, Oracle serializable, SQL Server snapshot; MySQL-এ নেই); সমাধান 4: compare-and-set আর optimistic locking, version column, rowCount 0 মানে conflict, HTTP ETag আর If-Match থেকে 412, Mongoose optimisticConcurrency, পুরোনো snapshot-এ WHERE-এর সাবধানতা; optimistic বনাম pessimistic: contention, লম্বা user edit, retry বনাম অপেক্ষা; replication-এ lost update: lock আর CAS কাজ করে না, sibling আর merge, commutative operation, last write wins-এর বিপদ।',
  level: 'advanced',
  prerequisites: ['m05-l14-snapshot-isolation', 'm05-l12-transactions-acid', 'm05-l13-read-committed'],
  recall: [
    { label: 'PostgreSQL বনাম MySQL repeatable read', lesson: 'm05-l14-snapshot-isolation', section: '10. নামের গোলমাল: "repeatable read" মানে কী?' },
    { label: 'Atomic UPDATE আর compare-and-set', lesson: 'm05-l12-transactions-acid', section: '11. এক row-এ atomic লেখা: race-এর সবচেয়ে সস্তা সমাধান' },
    { label: 'Deadlock', lesson: 'm05-l13-read-committed', section: '8. Deadlock: দুজন দুজনের জন্য অপেক্ষা' },
  ],
  minutes: 20,
  hasVideo: false,
};
