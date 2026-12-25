import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l07-api-versioning',
  module: 'm03',
  title: 'API Versioning',
  summary: 'কখন version লাগে: বাইরের client-কে বাধ্য করা যায় না; কোন বদল breaking আর কোনটা না (field যোগ বনাম নাম বদল, default আর validation বদল, নতুন enum মান); version বোঝানোর উপায়: URL, header বা media type, query, আর API key-তে বাঁধা তারিখের version; Vary আর cache; একটা core আর version অনুযায়ী ফেরানো ধাপ; deprecation, Sunset header, usage মাপা আর 410; GraphQL আর gRPC-তে কী হয়; কয়টা version চালু রাখবে।',
  level: 'beginner',
  prerequisites: ['m03-l05-schema-evolution'],
  recall: [
    { label: 'কোন বদল কোন দিকে ভাঙে', lesson: 'm03-l05-schema-evolution', section: '3. কোন বদল কোন দিকে ভাঙে, আর কে আগে যাবে' },
    { label: 'Expand আর contract', lesson: 'm03-l05-schema-evolution', section: '6. দুই দিকে ভাঙা বদল: expand আর contract' },
  ],
  minutes: 12,
  hasVideo: false,
};
