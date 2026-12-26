import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l02-data-relationships',
  module: 'm05',
  title: 'Data Modeling: One-to-many, Many-to-many',
  summary: 'তিন রকম সম্পর্ক: one-to-many (মালিকানা, একসাথে পড়া), many-to-one (অনেকে একটা ভাগের জিনিস দেখায়), many-to-many (junction table); কখন document-এর ভেতরে রাখবে আর কখন আলাদা রেখে id দেবে (অল্প আর সীমিত হলে ভেতরে, সীমাহীন হলে আলাদা); নামের বদলে id কেন: এক বানান, দ্ব্যর্থতা নেই, এক জায়গায় বদল, অনুবাদ, ভালো খোঁজ; ছোট তালিকা app-এ রেখে জোড়া; feature বাড়লে data কীভাবে জাল হয়ে যায়; foreign key-তে index; schema-on-write বনাম schema-on-read, migration আর পুরোনো document সামলানো, কখন কোনটা।',
  level: 'beginner',
  prerequisites: ['m05-l01-sql-vs-nosql'],
  recall: [
    { label: 'Table, primary key আর foreign key', lesson: 'm05-l01-sql-vs-nosql', section: '2. Relational model: table, row আর key' },
    { label: 'ভাগের জিনিস copy করলে কী হয়', lesson: 'm05-l01-sql-vs-nosql', section: '7. যেখানে document অসুবিধায় পড়ে: ভাগের জিনিস' },
  ],
  minutes: 18,
  hasVideo: false,
};
