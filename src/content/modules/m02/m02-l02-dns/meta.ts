import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l02-dns',
  module: 'm02',
  title: 'DNS: নাম থেকে IP',
  summary: 'shop.example.com লিখলে 203.0.113.10 কীভাবে আসে: resolver, root, TLD আর authoritative server-এর খোঁজ, A, CNAME, MX-এর মতো record, TTL আর cache, server বদলের সময় TTL কমানো, DNS দিয়ে traffic ভাগ, আর DNS নষ্ট হলে কী হয়।',
  level: 'beginner',
  prerequisites: ['m02-l01-ip-ports-packets'],
  recall: [
    { label: 'IP address', lesson: 'm02-l01-ip-ports-packets', section: '1. IP address: machine-এর ঠিকানা' },
    { label: 'Port', lesson: 'm02-l01-ip-ports-packets', section: '4. Port: machine-এর ভেতরে কোন program' },
  ],
  minutes: 15,
  hasVideo: false,
};
