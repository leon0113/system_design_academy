import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l04-query-languages',
  module: 'm05',
  title: 'Declarative Query: SQL আর Aggregation Pipeline',
  summary: 'Imperative (কীভাবে, ধাপে ধাপে) বনাম declarative (কী চাই); declarative কেন জেতে: optimizer plan বাছে, ক্রমের প্রতিশ্রুতি নেই বলে database নিজের ভেতর গোছাতে পারে, কয়েকটা core-এ ভাগ করা যায়, আর কাজ হয় data-র কাছে; CSS আর React-এর সাথে তুলনা; SQL query-র অংশ আর তাদের আসল চলার ক্রম; MapReduce-এর ধারণা (pure map আর reduce, ভাগ করে চালানো) আর MongoDB-তে কেন পুরোনো; aggregation pipeline-এর stage ($match, $group, $sort, $project, $lookup, $unwind), stage-এর ক্রম আর index; কখন code-এ লেখা ঠিক।',
  level: 'intermediate',
  prerequisites: ['m05-l02-data-relationships'],
  recall: [
    { label: 'JOIN-এর দাম আর index', lesson: 'm05-l02-data-relationships', section: '6. JOIN-এর দাম আর foreign key-র index' },
    { label: 'Junction table আর দুই দিকের প্রশ্ন', lesson: 'm05-l02-data-relationships', section: '4. Many-to-many: মাঝে একটা table' },
  ],
  minutes: 15,
  hasVideo: false,
};
