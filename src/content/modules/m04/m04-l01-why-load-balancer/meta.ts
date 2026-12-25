import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm04-l01-why-load-balancer',
  module: 'm04',
  title: 'Load Balancer কেন লাগে',
  summary: 'কয়েকটা server থাকলে client কোনটায় যাবে; DNS round robin আর তার তিন সমস্যা (cache আর TTL, অসমান ভাগ, মরা server টের না পাওয়া); load balancer: একটা public IP, পেছনে private IP-র pool; কী করে (ভাগ, মরা server বাদ, server যোগ-বাদ, TLS); hardware, software আর cloud managed; load balancer নিজেও single point of failure; খালি জায়গা আর N+1; কোথায় কোথায় load balancer বসে।',
  level: 'beginner',
  prerequisites: ['m01-l11-vertical-horizontal-scaling', 'm02-l07-forward-reverse-proxy'],
  recall: [
    { label: 'Horizontal scaling', lesson: 'm01-l11-vertical-horizontal-scaling', section: '3. Horizontal scaling: আরও machine যোগ করো' },
    { label: 'Reverse proxy', lesson: 'm02-l07-forward-reverse-proxy', section: '3. Reverse proxy: server-এর পক্ষে' },
  ],
  minutes: 14,
  hasVideo: false,
};
