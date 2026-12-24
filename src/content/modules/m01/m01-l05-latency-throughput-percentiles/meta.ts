import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l05-latency-throughput-percentiles',
  module: 'm01',
  title: 'Latency, Throughput আর p95/p99',
  summary: 'গড় response time প্রায়ই মিথ্যা বলে। Response time-কে বণ্টন হিসেবে দেখা, p50/p95/p99 দিয়ে বলা, throughput আর queue-এর সম্পর্ক, আর ঠিকভাবে মাপার নিয়ম।',
  level: 'beginner',
  prerequisites: ['m01-l04-describing-load'],
  recall: [
    { label: 'Load parameter', lesson: 'm01-l04-describing-load', section: '2. Load parameter: চাপ মাপার সংখ্যা' },
    { label: 'গড় বনাম peak', lesson: 'm01-l04-describing-load', section: '3. গড় দিয়ে ভাবলে ঠকবে' },
  ],
  minutes: 18,
  hasVideo: false,
};
