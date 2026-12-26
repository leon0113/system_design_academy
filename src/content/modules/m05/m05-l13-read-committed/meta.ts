import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l13-read-committed',
  module: 'm05',
  title: 'Isolation ১: Read Committed',
  summary: 'Isolation level কী আর কেন দুর্বল level; read committed-এর দুই নিশ্চয়তা: dirty read নেই (অসমাপ্ত লেখা আংশিক বা পরে বাতিল হওয়া অবস্থা দেখায়) আর dirty write নেই (দুই transaction-এর কয়েকটা লেখা মিশে যাওয়া); read uncommitted আর PostgreSQL-এ সেটা কেন read committed-এর মতোই; ভেতরে কীভাবে: row-level write lock commit পর্যন্ত, dirty read আটকাতে read lock বনাম পুরোনো commit হওয়া মান রাখা; PostgreSQL-এ প্রতিটা statement নতুন snapshot আর অপেক্ষার পর UPDATE-এর শর্ত আবার দেখা; lock-এ অপেক্ষা, hot row, lock_timeout; deadlock, wait-for graph, deadlock_timeout, একই ক্রমে lock নিয়ে এড়ানো; কোন database-এর default কী আর কীভাবে level বদলাতে হয়; MongoDB-র transaction আর read concern; read committed যা আটকায় না: lost update আর read skew।',
  level: 'intermediate',
  prerequisites: ['m05-l12-transactions-acid'],
  recall: [
    { label: 'Isolation আর lost update', lesson: 'm05-l12-transactions-acid', section: '7. I: Isolation মানে একসাথে চলা transaction একে অপরকে বিরক্ত করে না' },
    { label: 'Atomic UPDATE', lesson: 'm05-l12-transactions-acid', section: '11. এক row-এ atomic লেখা: race-এর সবচেয়ে সস্তা সমাধান' },
  ],
  minutes: 18,
  hasVideo: false,
};
