import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm04-l02-l4-vs-l7',
  module: 'm04',
  title: 'L4 vs L7 Load Balancer',
  summary: 'Layer মানে কী; L4: শুধু IP আর port, connection-প্রতি একবার সিদ্ধান্ত, তারপর byte পার (NAT, DSR, client IP আর PROXY protocol); L7: TCP আর TLS শেষ করে প্রতিটা HTTP request পড়ে, path আর header দেখে route, request ধরে ভাগ, 500-এ আবার চেষ্টা; লম্বা connection আর HTTP/2-তে L4-এর অসমান ভাগ; TLS: L7-এ খোলা, passthrough আর আবার encrypt; খরচ আর গতি; দুটো একসাথে; cloud-এ NLB আর ALB।',
  level: 'intermediate',
  prerequisites: ['m04-l01-why-load-balancer', 'm02-l03-tcp-udp'],
  recall: [
    { label: 'Load balancer কী করে', lesson: 'm04-l01-why-load-balancer', section: '5. Load balancer কী কী করে' },
    { label: 'Connection একটা দামি জিনিস', lesson: 'm02-l03-tcp-udp', section: '9. বাস্তবে: connection একটা দামি জিনিস' },
  ],
  minutes: 15,
  hasVideo: false,
};
