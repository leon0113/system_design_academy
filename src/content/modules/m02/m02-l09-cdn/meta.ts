import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l09-cdn',
  module: 'm02',
  title: 'CDN: User-এর কাছাকাছি Content',
  summary: 'দূরের server-এ আলোর গতির সীমা; CDN কী, edge আর origin; DNS বা anycast দিয়ে কাছের edge-এ পাঠানো; pull CDN-এ miss, hit আর TTL; Cache-Control দিয়ে কে কতক্ষণ রাখবে; cache key, private response-এর বিপদ; TTL কত রাখবে; purge আর নতুন নামে version; CDN বন্ধ হলে fallback আর origin বন্ধ হলে stale copy; খরচ আর কম-দেখা file; edge-এ TLS আর DDoS থেকে রক্ষা।',
  level: 'beginner',
  prerequisites: ['m02-l07-forward-reverse-proxy', 'm02-l02-dns'],
  recall: [
    { label: 'অবস্থান দেখে DNS-এর উত্তর', lesson: 'm02-l02-dns', section: '7. DNS দিয়ে traffic ভাগ' },
    { label: 'Reverse proxy কী কী করে', lesson: 'm02-l07-forward-reverse-proxy', section: '3. Reverse proxy: server-এর পক্ষে' },
  ],
  minutes: 15,
  hasVideo: false,
};
