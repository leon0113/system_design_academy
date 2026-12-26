import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l01-sql-vs-nosql',
  module: 'm05',
  title: 'SQL vs NoSQL',
  summary: 'Data model কেন গুরুত্বপূর্ণ; relational model (table, row, primary key, foreign key, SQL, JOIN) আর document model (collection, JSON document, embed); object আর table-এর অমিল আর ORM; locality: এক জায়গায় পড়ার লাভ আর বড় document-এর দাম; ভাগের জিনিস copy করলে নাম বদলের দাম; tree আর network model থেকে relational কেন জিতল (query optimizer); NoSQL-এর জন্ম, NoSQL পরিবার আর polyglot persistence; প্রচলিত ভুল ধারণা আর দুই দিকের কাছাকাছি আসা (JSONB, MongoDB transaction); দোকানের জন্য বাছাই।',
  level: 'beginner',
  prerequisites: ['m01-l10-separate-database'],
  recall: [
    { label: 'Request আর data-র দুটো tier', lesson: 'm01-l10-separate-database', section: '2. দুটো tier: request আর data' },
    { label: 'প্রতিটা query-তে network আর N+1', lesson: 'm01-l10-separate-database', section: '5. নতুন খরচ 1: প্রতিটা query-তে network' },
  ],
  minutes: 16,
  hasVideo: false,
};
