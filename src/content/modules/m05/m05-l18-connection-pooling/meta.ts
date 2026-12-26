import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l18-connection-pooling',
  module: 'm05',
  title: 'Connection Pooling',
  summary: 'Database connection আসলে কী (TCP, TLS, auth, PostgreSQL-এ প্রতিটার জন্য আলাদা process) আর প্রতি request-এ নতুন খুললে কী খরচ; pool কীভাবে কাজ করে (ধার নেওয়া, ফেরত দেওয়া, FIFO queue, idle timeout, acquire timeout); node-postgres, MongoDB driver, Prisma আর SQLAlchemy-র default; Little\'s law দিয়ে pool size, বড় pool কেন দ্রুত না (database-এর core), সব server মিলে মোট connection আর max_connections, autoscaling আর rolling deploy-এ গুণ হয়ে যাওয়া; connection ধরে রাখার সময় কমানো, transaction-এর ভেতরে বাইরের call না, leak আর try/finally, idle in transaction; বাইরের pooler PgBouncer (session, transaction, statement mode আর কী ভাঙে), serverless-এ connection সমস্যা; timeout আর monitoring।',
  level: 'intermediate',
  prerequisites: ['m05-l12-transactions-acid', 'm05-l17-serializability'],
  recall: [
    { label: 'একটা transaction, একটা connection', lesson: 'm05-l12-transactions-acid', section: '3. Node.js-এ: একটা connection, একটা transaction' },
    { label: 'Lock-এর অপেক্ষায় connection আটকে থাকা', lesson: 'm05-l17-serializability', section: '8. 2PL-এর দাম: অপেক্ষা আর অস্থির latency' },
  ],
  minutes: 16,
  hasVideo: false,
};
