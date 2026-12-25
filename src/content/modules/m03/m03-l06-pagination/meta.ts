import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l06-pagination',
  module: 'm03',
  title: 'Offset আর Cursor Pagination',
  summary: 'সব product একসাথে কেন না; limit আর offset (page নম্বর), আর তার দুই সমস্যা: পেছনের page-এ database-কে সব বাদ দেওয়া row পড়তে হয়, আর দুই page-এর মাঝে তালিকা বদলালে item দুবার আসে বা হারায়; cursor (keyset) pagination: শেষ দেখা row-এর sort key থেকে শুরু, unique tie-breaker, index, opaque cursor, limit + 1 দিয়ে hasMore; মোট সংখ্যা (COUNT) কেন দামি; সর্বোচ্চ limit; response-এর আকার, Link header, GraphQL connection; কখন কোনটা।',
  level: 'beginner',
  prerequisites: ['m03-l01-rest-api'],
  recall: [
    { label: 'Filter, sort আর query parameter', lesson: 'm03-l01-rest-api', section: '6. Filter, sort আর query parameter' },
    { label: 'Response-এর আকার', lesson: 'm03-l01-rest-api', section: '10. Response: database row না, বেছে নেওয়া আকার' },
  ],
  minutes: 14,
  hasVideo: false,
};
