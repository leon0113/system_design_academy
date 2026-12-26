import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l16-write-skew-phantoms',
  module: 'm05',
  title: 'Write Skew আর Phantom',
  summary: 'Write skew: দুটো transaction একই data পড়ে নিয়ম যাচাই করে, তারপর আলাদা row লেখে, আর একসাথে নিয়ম ভাঙে (দোকানের শেষ owner); lost update-এর সাধারণ রূপ হিসেবে; কেন atomic operation আর snapshot isolation-এর automatic detection কাজ করে না (PostgreSQL আর MySQL repeatable read, Oracle serializable, SQL Server snapshot); আরও উদাহরণ: delivery slot-এর সীমা, hotel room-এর রাত মিলে যাওয়া, username দাবি, wallet points দুবার খরচ; সাধারণ ছক: খোঁজো, সিদ্ধান্ত নাও, লেখো, আর লেখা খোঁজার ফল বদলায়; phantom আর কেন FOR UPDATE কিছু না পেলে কিছু lock করে না; সমাধান: পড়া row lock করা, constraint (unique, partial unique index, PostgreSQL exclusion constraint), conflict materialize করা (slot বা রাতের row, atomic counter), advisory lock, MySQL-এর gap lock, আর serializable isolation; trigger দিয়ে বহু-row নিয়মের ফাঁদ।',
  level: 'advanced',
  prerequisites: ['m05-l15-lost-updates-locking', 'm05-l14-snapshot-isolation', 'm05-l12-transactions-acid'],
  recall: [
    { label: 'SELECT … FOR UPDATE', lesson: 'm05-l15-lost-updates-locking', section: '3. উপায় 2: pessimistic locking, SELECT … FOR UPDATE' },
    { label: 'Snapshot isolation-এর সীমা', lesson: 'm05-l14-snapshot-isolation', section: '12. Snapshot isolation যা সমাধান করে না' },
    { label: 'Invariant আর constraint', lesson: 'm05-l12-transactions-acid', section: '6. C: Consistency মানে তোমার app-এর নিয়ম' },
  ],
  minutes: 20,
  hasVideo: true,
};
