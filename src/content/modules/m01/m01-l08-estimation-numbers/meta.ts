import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l08-estimation-numbers',
  module: 'm01',
  title: 'Estimation-এর আগে যে সংখ্যাগুলো জানতে হয়',
  summary: 'KB, MB, GB আসলে কত; বাংলা text কেন তিন গুণ জায়গা নেয়; memory, SSD, network আর অন্য দেশের server-এ একটা কাজ কত সময় নেয়, আর কোন সংখ্যাগুলো নিজে হিসাব করে বের করা যায়।',
  level: 'beginner',
  prerequisites: ['m01-l05-latency-throughput-percentiles'],
  recall: [
    { label: 'Latency', lesson: 'm01-l05-latency-throughput-percentiles', section: 'Latency' },
    { label: 'Request-এর সময় কোথায় যায়', lesson: 'm01-l05-latency-throughput-percentiles', section: 'একটা request-এর সময় কোথায় যায়' },
  ],
  minutes: 15,
  hasVideo: false,
};
