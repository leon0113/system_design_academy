import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l10-request-journey',
  module: 'm02',
  title: 'Browser থেকে Response: একটা Request-এর পুরো যাত্রা',
  summary: 'M02-এর সব টুকরো এক ক্রমে: Enter চাপার পর browser-এর নিজের cache আর HSTS, DNS থেকে CDN-এর CNAME আর edge-এর IP, edge-এর সাথে TCP আর TLS 1.3 (SNI, certificate, ALPN), HTML-এর জন্য origin-এ যাওয়া, একই HTTP/2 connection-এ CSS আর JavaScript, API-র জন্য Nginx, Node.js আর database, কোন ধাপে কত ms যায়, দ্বিতীয় visit-এ কী বাদ যায়, আর ধীর page-এর কারণ ধাপ ধরে খোঁজা।',
  level: 'beginner',
  prerequisites: ['m02-l02-dns', 'm02-l06-tls-https', 'm02-l09-cdn'],
  recall: [
    { label: 'একটা DNS lookup-এর পথ', lesson: 'm02-l02-dns', section: '3. একটা lookup-এর পুরো পথ' },
    { label: 'TLS 1.3 handshake', lesson: 'm02-l06-tls-https', section: '7. TLS 1.3 handshake: এক round trip' },
    { label: 'Cache-Control', lesson: 'm02-l09-cdn', section: '4. Cache-Control: কে কতক্ষণ রাখবে' },
  ],
  minutes: 14,
  hasVideo: true,
};
