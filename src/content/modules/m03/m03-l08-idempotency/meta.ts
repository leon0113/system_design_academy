import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l08-idempotency',
  module: 'm03',
  title: 'Idempotency',
  summary: 'একই request কেন বারবার আসে (timeout-এর retry, double click, proxy, queue, webhook); স্বভাবতই idempotent কাজ (PUT, মান বসানো, শর্তসহ UPDATE, unique constraint); Idempotency-Key header: client key বানায়, server user অনুযায়ী রাখে, body-র fingerprint মেলায়; পড়ে-তারপর-লেখার race আর atomic claim; 400, 409, 422 আর replay; key কোথায় আর কতক্ষণ রাখবে; crash-এর পর processing আটকে থাকা; gateway-কেও key পাঠানো।',
  level: 'intermediate',
  prerequisites: ['m03-l01-rest-api'],
  recall: [
    { label: 'Method আর status-এর জোড়া', lesson: 'm03-l01-rest-api', section: '7. Method আর status: প্রতিটা কাজের নিয়মিত জোড়া' },
    { label: 'CRUD-এ পড়ে না এমন কাজ', lesson: 'm03-l01-rest-api', section: '8. CRUD-এ পড়ে না এমন কাজ' },
  ],
  minutes: 15,
  hasVideo: false,
};
