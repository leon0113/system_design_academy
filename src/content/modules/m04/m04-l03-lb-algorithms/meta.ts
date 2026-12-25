import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm04-l03-lb-algorithms',
  module: 'm04',
  title: 'Round Robin, Least Connections, IP Hash',
  summary: 'Load balancer কোন নিয়মে server বাছে: round robin, weighted round robin (smooth পদ্ধতি), random; request আর server আকারে আলাদা হলে কোথায় ভাঙে; least connections আর তার ফাঁদ (দ্রুত ভাঙা server, নতুন server-এ ঢল, অনেক load balancer); power of two choices; IP hash, NAT-এর সমস্যা আর server বদলালে কত client সরে; consistent hashing এক ঝলক; কোনটা কখন।',
  level: 'beginner',
  prerequisites: ['m04-l01-why-load-balancer'],
  recall: [
    { label: 'Load balancer কী কী করে', lesson: 'm04-l01-why-load-balancer', section: '5. Load balancer কী কী করে' },
    { label: 'Headroom আর N+1', lesson: 'm04-l01-why-load-balancer', section: '8. ভাগ মানে বাড়তি ক্ষমতা না: headroom' },
  ],
  minutes: 16,
  hasVideo: false,
};
