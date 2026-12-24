import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l07-maintainability',
  module: 'm01',
  title: 'Maintainability: Operability, Simplicity, Evolvability',
  summary: 'Software-এর বেশিরভাগ খরচ launch-এর পরে। চালাতে, বুঝতে আর বদলাতে কম কষ্টের system কীভাবে বানায়, আর জটিলতা কোথা থেকে আসে।',
  level: 'beginner',
  prerequisites: ['m01-l03-reliability'],
  recall: [
    { label: 'মানুষের ভুল', lesson: 'm01-l03-reliability', section: '5. মানুষের ভুল: সবচেয়ে বড় কারণ' },
    { label: 'Fault আর failure', lesson: 'm01-l03-reliability', section: '2. Fault আর failure আলাদা' },
  ],
  minutes: 16,
  hasVideo: false,
};
