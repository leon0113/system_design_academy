import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l07-forward-reverse-proxy',
  module: 'm02',
  title: 'Forward Proxy আর Reverse Proxy',
  summary: 'মাঝখানে বসা server: forward proxy client-দের হয়ে কাজ করে (অফিসের filter, বাইরে যাওয়ার একটা নির্দিষ্ট IP, HTTPS-এ CONNECT tunnel), আর reverse proxy server-দের সামনে বসে (TLS termination, path দেখে routing, static file, ভেতরের server লুকানো, ধীর client-এর buffering); X-Forwarded-For আর কাকে বিশ্বাস করবে; 502 আর 504-এর পার্থক্য; আর proxy নিজেই কখন single point of failure।',
  level: 'beginner',
  prerequisites: ['m02-l04-http-basics'],
  recall: [
    { label: 'Host header আর অন্য রোজকার header', lesson: 'm02-l04-http-basics', section: '4. যে header-গুলো রোজ লাগে' },
    { label: 'Status code-এর পাঁচ দল', lesson: 'm02-l04-http-basics', section: '3. Status code: কী হলো' },
  ],
  minutes: 12,
  hasVideo: false,
};
