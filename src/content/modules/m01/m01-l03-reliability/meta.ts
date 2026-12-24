import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l03-reliability',
  module: 'm01',
  title: 'Reliability: Fault আর Failure',
  summary: 'কোনো না কোনো অংশে গোলমাল হবেই। Reliable system মানে সেই গোলমাল যেন পুরো system বসিয়ে না দেয়: hardware, software আর মানুষের ভুল, তিনটার জন্য আলাদা উপায়।',
  level: 'beginner',
  prerequisites: ['m01-l02-requirements'],
  recall: [
    { label: 'Availability', lesson: 'm01-l02-requirements', section: '2. Non-functional requirement: কতটা ভালোভাবে' },
    { label: 'Durability', lesson: 'm01-l02-requirements', section: '2. Non-functional requirement: কতটা ভালোভাবে' },
  ],
  minutes: 15,
  hasVideo: false,
};
