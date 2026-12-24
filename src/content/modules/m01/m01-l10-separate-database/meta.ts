import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l10-separate-database',
  module: 'm01',
  title: 'Database-কে আলাদা Server-এ নেওয়া',
  summary: 'App আর database একই machine-এ থাকলে কী নিয়ে টানাটানি হয়, database-কে নিজের machine-এ সরালে কী পাও, আর বদলে কী দিতে হয়: network round trip, connection, নিরাপত্তা আর একটা বাড়তি machine।',
  level: 'beginner',
  prerequisites: ['m01-l01-one-server-app'],
  recall: [
    { label: 'Machine-এর ভেতরে কী কী চলে', lesson: 'm01-l01-one-server-app', section: '4. Machine-এর ভেতরে কী কী চলে' },
    { label: 'এক machine-এর ব্যবস্থা কোথায় ভাঙে', lesson: 'm01-l01-one-server-app', section: '6. কোথায় ভাঙে' },
  ],
  minutes: 12,
  hasVideo: false,
};
