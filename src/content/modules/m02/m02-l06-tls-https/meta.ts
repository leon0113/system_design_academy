import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l06-tls-https',
  module: 'm02',
  title: 'TLS আর HTTPS',
  summary: 'খোলা Wi-Fi-তে HTTP কেন বিপজ্জনক; TLS কীভাবে তিনটা কাজ করে (গোপন রাখা, বদলানো ধরা, পরিচয় প্রমাণ); symmetric encryption, public/private key আর key exchange কেন একসাথে লাগে; certificate, CA chain আর browser-এর তিন যাচাই; TLS 1.3 handshake এক round trip-এ; SNI, HSTS, পথের লোক কী দেখে আর কী দেখে না; আর load balancer-এ TLS termination করলে Express বা FastAPI-কে কী জানাতে হয়।',
  level: 'intermediate',
  prerequisites: ['m02-l04-http-basics'],
  recall: [
    { label: 'Wire-এ HTTP request খোলা লেখা', lesson: 'm02-l04-http-basics', section: '1. Wire-এ একটা request দেখতে কেমন' },
    { label: 'Cookie, Authorization আর Location header', lesson: 'm02-l04-http-basics', section: '4. যে header-গুলো রোজ লাগে' },
  ],
  minutes: 16,
  hasVideo: false,
};
