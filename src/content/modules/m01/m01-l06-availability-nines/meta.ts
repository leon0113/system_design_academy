import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l06-availability-nines',
  module: 'm01',
  title: 'Availability আর Nines-এর হিসাব',
  summary: '99.9% মানে বছরে কত ঘণ্টা বন্ধ? অংশগুলো পরপর থাকলে availability কেন গুণ হয়ে কমে, copy রাখলে কীভাবে বাড়ে, আর দ্রুত সারানো কেন কম ভাঙার মতোই দামি।',
  level: 'beginner',
  prerequisites: ['m01-l05-latency-throughput-percentiles'],
  recall: [
    { label: 'Requirement-এ percentile আর SLO', lesson: 'm01-l05-latency-throughput-percentiles', section: 'Requirement-এ percentile' },
    { label: 'অনেক call মানে বেশি ধীর', lesson: 'm01-l05-latency-throughput-percentiles', section: 'Tail latency amplification' },
  ],
  minutes: 14,
  hasVideo: false,
};
