import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l09-webhooks',
  module: 'm03',
  title: 'Webhooks',
  summary: 'Polling বনাম webhook; একটা event-এর আকার; HMAC signature, raw body আর timestamp দিয়ে নকল আর replay ঠেকানো; আগে save করে দ্রুত 200, কাজ worker-এ; at-least-once delivery, event id দিয়ে duplicate বাদ; ক্রম না মানা event; হারানো event আর reconciliation; নিজে webhook পাঠালে: retry আর backoff, কোন উত্তরে থামবে, SSRF, endpoint বন্ধ করা আর delivery log।',
  level: 'intermediate',
  prerequisites: ['m03-l08-idempotency'],
  recall: [
    { label: 'স্বাভাবিক idempotency', lesson: 'm03-l08-idempotency', section: '2. আগে দেখো: কাজটাকেই idempotent করা যায় কি না' },
    { label: 'Queue আর webhook-এ duplicate', lesson: 'm03-l08-idempotency', section: '10. Queue আর webhook-এও একই ধারণা' },
  ],
  minutes: 14,
  hasVideo: false,
};
