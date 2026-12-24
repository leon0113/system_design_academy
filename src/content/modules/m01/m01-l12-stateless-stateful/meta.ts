import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l12-stateless-stateful',
  module: 'm01',
  title: 'Stateless আর Stateful Service',
  summary: 'কয়েকটা app server হলেই cart খালি আর বারবার login কেন হয়; state কী, sticky session কেন অর্ধেক সমাধান, আর session, file, counter আর scheduled job সবার ভাগের জায়গায় সরিয়ে server-কে stateless করা।',
  level: 'beginner',
  prerequisites: ['m01-l11-vertical-horizontal-scaling'],
  recall: [
    { label: 'Horizontal scaling আর load balancer', lesson: 'm01-l11-vertical-horizontal-scaling', section: '3. Horizontal scaling: আরও machine যোগ করো' },
  ],
  minutes: 15,
  hasVideo: false,
};
