import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l20-replication-lag',
  module: 'm05',
  title: 'Replication Lag-এর সমস্যা',
  summary: 'কেন read ভাগ করার নকশা কার্যত async replication-এই চলে; replication lag আর eventual consistency, "eventually" কেন অস্পষ্ট (lag সেকেন্ড বা মিনিটেও যায়); তিনটা অদ্ভুত আচরণ আর তাদের নিশ্চয়তা: read-your-writes (নিজের data leader থেকে, শেষ লেখার পরের সময়-জানালা, lag দেখে replica বাদ, client-এর মনে রাখা LSN বা timestamp, বহু data center, এক user-এর কয়েকটা device), monotonic reads (user-কে এক replica-য় বাঁধা, replica নষ্ট হলে কী), consistent prefix reads (partition-ভেদে ক্রম উল্টে যাওয়া, সম্পর্কিত লেখা এক partition-এ, causality-র ইঙ্গিত); lag মাপা (PostgreSQL, MySQL, MongoDB) আর lag বেড়ে গেলে কী করবে; MongoDB-র causal consistency session; app-এ এসব সামলানো কেন কঠিন আর কেন database-এর শক্ত নিশ্চয়তা কাজের।',
  level: 'intermediate',
  prerequisites: ['m05-l19-leader-follower-replication'],
  recall: [
    { label: 'Async replication', lesson: 'm05-l19-leader-follower-replication', section: '3. Sync বনাম async' },
    { label: 'LSN', lesson: 'm05-l19-leader-follower-replication', section: '4. নতুন follower যোগ করা' },
  ],
  minutes: 18,
  hasVideo: true,
};
