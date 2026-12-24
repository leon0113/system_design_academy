import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l02-requirements',
  module: 'm01',
  title: 'Functional আর Non-functional Requirements',
  summary: '"Site যেন কখনো বন্ধ না হয়" দিয়ে design করা যায় না। System কী করবে আর কতটা ভালোভাবে করবে, দুটোকে আলাদা করে সংখ্যায় লেখা শেখো।',
  level: 'beginner',
  prerequisites: ['m01-l01-one-server-app'],
  recall: [
    { label: 'Request-এর যাত্রা', lesson: 'm01-l01-one-server-app', section: '2. একটা request-এর যাত্রা' },
    { label: 'এক server কোথায় ভাঙে', lesson: 'm01-l01-one-server-app', section: '6. কোথায় ভাঙে' },
  ],
  minutes: 12,
  hasVideo: false,
};
