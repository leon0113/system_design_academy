import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l04-describing-load',
  module: 'm01',
  title: 'Scalability: Load কীভাবে মাপি',
  summary: '"আমাদের system কি scalable?" প্রশ্নের কোনো উত্তর নেই, যতক্ষণ না বলছ কোন load, কীভাবে বাড়বে। Load parameter বেছে নেওয়া আর fan-out বোঝা।',
  level: 'beginner',
  prerequisites: ['m01-l03-reliability'],
  recall: [
    { label: 'Fault আর failure', lesson: 'm01-l03-reliability', section: '2. Fault আর failure আলাদা' },
    { label: 'Software fault: ভাগের resource শেষ হওয়া', lesson: 'm01-l03-reliability', section: '4. Software fault: সব জায়গায় একসাথে আসে' },
  ],
  minutes: 14,
  hasVideo: false,
};
