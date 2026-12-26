import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l12-transactions-acid',
  module: 'm05',
  title: 'Transaction, ACID আর BASE',
  summary: 'Checkout-এ কয়েকটা লেখা মাঝপথে ভাঙলে কী হয়; transaction কী আর BEGIN, COMMIT, ROLLBACK; Node.js-এ pg pool থেকে একটা client নিয়ে transaction আর MongoDB-র withTransaction; ACID-এর চার অক্ষর: atomicity মানে abort করা যায়, consistency মানে app-এর invariant (database constraint সাহায্য করে), isolation মানে একসাথে চলা transaction একে অপরকে বিরক্ত করে না (serializable বনাম দুর্বল level), durability মানে WAL, fsync আর replication, তবে নিখুঁত না; BASE আর "ACID না" মানে কী; একটা object বনাম কয়েকটা object-এর transaction; একটা row-এ atomic লেখা, atomic increment ($inc, stock = stock - 1), শর্তসহ UPDATE আর compare-and-set; lost update আর oversell; MongoDB-তে এক document-এর atomicity আর multi-document transaction; abort হলে retry: শুধু অস্থায়ী error (deadlock, serialization failure), backoff, commit হয়েছে কিনা না জানা আর idempotency key, transaction-এর বাইরের side effect।',
  level: 'intermediate',
  prerequisites: ['m05-l03-normalization-denormalization', 'm05-l09-btree-index', 'm03-l08-idempotency'],
  recall: [
    { label: 'Denormalized counter-এর race', lesson: 'm05-l03-normalization-denormalization', section: '6. Counter-এর একটা ফাঁদ: একসাথে দুই লেখা' },
    { label: 'Crash আর WAL', lesson: 'm05-l09-btree-index', section: '7. জায়গায় লেখার ঝুঁকি: crash আর WAL' },
    { label: 'Idempotency key', lesson: 'm03-l08-idempotency', section: '3. Idempotency key: client নাম দেয়' },
  ],
  minutes: 20,
  hasVideo: false,
};
