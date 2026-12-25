import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm04-l05-sticky-sessions',
  module: 'm04',
  title: 'Sticky Session',
  summary: 'Load balancer কীভাবে একজন user-কে একই server-এ ফেরায়: নিজের cookie বসানো, app-এর cookie পড়া, IP hash, header বা user id-র hash; cookie-র মেয়াদ, sign করা আর server বাদ পড়লে নতুন করে বাঁধা; দাম: crash, rolling deploy আর scale in-এ session হারানো, scale out-এ নতুন server-এর ধীরে ভাগ পাওয়া, অসমান ভার; কখন সত্যিই লাগে (WebSocket, Socket.IO polling, cache-এর কাছাকাছি থাকা, পুরোনো app) আর নরম বনাম কঠিন stickiness; sticky থেকে shared store-এ যাওয়ার পথ; M04-এর শেষে দোকানের architecture।',
  level: 'intermediate',
  prerequisites: ['m04-l04-health-checks-failover', 'm01-l12-stateless-stateful'],
  recall: [
    { label: 'প্রথম পথ: sticky session', lesson: 'm01-l12-stateless-stateful', section: '4. প্রথম পথ: sticky session' },
    { label: 'চলমান request-এর কী হয়', lesson: 'm04-l04-health-checks-failover', section: '6. চলমান request-এর কী হয়' },
  ],
  minutes: 13,
  hasVideo: false,
};
