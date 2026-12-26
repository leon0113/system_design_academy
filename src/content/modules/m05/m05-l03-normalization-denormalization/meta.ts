import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l03-normalization-denormalization',
  module: 'm05',
  title: 'Normalization আর Denormalization',
  summary: 'Copy থাকলে তিনটা anomaly (update, delete, insert); normalization মানে প্রতিটা তথ্য এক জায়গায়, 1NF-2NF-3NF কাজের ভাষায়; normalized design-এর দাম: JOIN আর প্রতিবার হিসাব; denormalization-এর তিন রূপ (copy করা field, আগে থেকে হিসাব রাখা counter, পুরো read model) আর মিলিয়ে রাখার উপায় (একই transaction, worker, পুনর্গণনা); counter-এর ভুল আর atomic increment; order-এর দাম snapshot, copy না; system of record বনাম derived data; কখন denormalize করবে আর কখন না।',
  level: 'beginner',
  prerequisites: ['m05-l02-data-relationships'],
  recall: [
    { label: 'নাম না, id কেন', lesson: 'm05-l02-data-relationships', section: '3. Many-to-one: নাম না, id' },
    { label: 'ভেতরে রাখা নাকি আলাদা', lesson: 'm05-l02-data-relationships', section: '2. One-to-many: ভেতরে, নাকি আলাদা' },
  ],
  minutes: 16,
  hasVideo: false,
};
