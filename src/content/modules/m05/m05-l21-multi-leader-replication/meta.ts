import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l21-multi-leader-replication',
  module: 'm05',
  title: 'Multi-Leader Replication আর Write Conflict',
  summary: 'এক leader-এর সীমা (দূরের region-এ ধীর লেখা, leader-এর data center বিচ্ছিন্ন হলে লেখা বন্ধ); multi-leader মানে প্রতিটা leader অন্যদের follower; কোথায় মানায়: কয়েকটা data center, offline-এ চলা app, একসাথে editing; single বনাম multi-leader তুলনা (latency, data center নষ্ট, network সমস্যা); কেন একটা data center-এর ভেতরে প্রায় কখনো না, আর auto-increment, trigger, constraint-এর ফাঁদ; write conflict কী, কেন দেরিতে ধরা পড়ে আর sync detection কেন অর্থহীন; conflict এড়ানো (home region) আর কোথায় এড়ানো ভেঙে পড়ে; converge করতেই হবে: LWW, replica অগ্রাধিকার, মান মেলানো, দুটোই রেখে পরে সমাধান; on-write আর on-read custom logic, row-স্তরে সমাধান; সূক্ষ্ম conflict (একই room দুই leader-এ book); topology: circular, star, all-to-all, loop ঠেকানো, node নষ্ট হলে কী, আর লেখা আগে-পরে পৌঁছানোর সমস্যা।',
  level: 'advanced',
  prerequisites: ['m05-l20-replication-lag', 'm05-l19-leader-follower-replication', 'm05-l15-lost-updates-locking'],
  recall: [
    { label: 'Eventual consistency', lesson: 'm05-l20-replication-lag', section: '2. Replication lag আর eventual consistency' },
    { label: 'Consistent prefix', lesson: 'm05-l20-replication-lag', section: '7. সমস্যা 3: উত্তর আগে, প্রশ্ন পরে' },
    { label: 'Failover', lesson: 'm05-l19-leader-follower-replication', section: '6. Leader নষ্ট হলে: failover' },
    { label: 'Replication-এ lock কেন খাটে না', lesson: 'm05-l15-lost-updates-locking', section: '7. Replication থাকলে: lock আর compare-and-set কাজ করে না' },
  ],
  minutes: 18,
  hasVideo: false,
};
