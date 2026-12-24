import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l01-ip-ports-packets',
  module: 'm02',
  title: 'IP Address, Port আর Packet',
  summary: 'Diagram-এর একটা তীরের ভেতরে কী আছে: IP address দিয়ে machine খোঁজা, port দিয়ে program খোঁজা, data-কে packet-এ ভেঙে router থেকে router-এ পাঠানো, private আর public ঠিকানা, NAT আর /24-এর মানে।',
  level: 'beginner',
  prerequisites: ['m01-l01-one-server-app'],
  recall: [
    { label: 'একটা request-এর যাত্রা', lesson: 'm01-l01-one-server-app', section: '2. একটা request-এর যাত্রা' },
  ],
  minutes: 14,
  hasVideo: false,
};
