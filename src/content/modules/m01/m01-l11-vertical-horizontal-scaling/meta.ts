import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l11-vertical-horizontal-scaling',
  module: 'm01',
  title: 'Vertical vs Horizontal Scaling',
  summary: 'Traffic বাড়লে দুটো রাস্তা: একটা machine-কে বড় করা, নাকি আরও machine যোগ করা। কোনটা কখন, আর কোনটার দাম কোথায়।',
  level: 'beginner',
  prerequisites: ['m01-l05-latency-throughput-percentiles', 'm01-l10-separate-database'],
  recall: [
    { label: 'Latency', lesson: 'm01-l05-latency-throughput-percentiles', section: 'Latency' },
    { label: 'Throughput', lesson: 'm01-l05-latency-throughput-percentiles', section: 'Throughput' },
    { label: 'p95/p99', lesson: 'm01-l05-latency-throughput-percentiles', section: 'p95 আর p99' },
    { label: 'Database-কে আলাদা server-এ নেওয়া', lesson: 'm01-l10-separate-database' },
  ],
  minutes: 18,
  hasVideo: true,
};
