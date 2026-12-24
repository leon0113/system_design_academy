import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l13-single-point-of-failure',
  module: 'm01',
  title: 'Single Point of Failure',
  summary: 'যে একটা অংশ বন্ধ হলে পুরো দোকান বন্ধ, তাকে কীভাবে খুঁজবে; active-active আর active-passive copy, আলাদা zone, failover-এর সময় আর খালি জায়গার হিসাব, আর কোনগুলো সরানো লাভজনক আর কোনগুলো মেনে নেওয়া চলে।',
  level: 'beginner',
  prerequisites: ['m01-l11-vertical-horizontal-scaling', 'm01-l06-availability-nines'],
  recall: [
    { label: 'পরপর থাকা অংশের availability', lesson: 'm01-l06-availability-nines', section: '4. পরপর থাকা অংশ: availability গুণ হয়' },
    { label: 'পাশাপাশি copy-র availability', lesson: 'm01-l06-availability-nines', section: '5. পাশাপাশি copy: availability বাড়ে' },
    { label: 'Horizontal scaling আর failover', lesson: 'm01-l11-vertical-horizontal-scaling', section: '3. Horizontal scaling: আরও machine যোগ করো' },
  ],
  minutes: 13,
  hasVideo: false,
};
