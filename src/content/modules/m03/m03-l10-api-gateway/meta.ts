import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l10-api-gateway',
  module: 'm03',
  title: 'API Gateway',
  summary: 'অনেক service, একটা দরজা: route, TLS, token একবার যাচাই, identity header বসানো আর বাইরের মোছা, rate limit, timeout আর retry, request id, log আর metric; aggregation কখন সময় বাঁচায় আর কখন না; protocol বদল (REST থেকে gRPC); canary আর version-এ route; reverse proxy, load balancer আর service mesh-এর সাথে পার্থক্য; BFF; single point of failure, বাড়তি hop আর gateway-তে business logic ঢোকার বিপদ; কখন দরকার নেই।',
  level: 'intermediate',
  prerequisites: ['m03-l01-rest-api', 'm02-l07-forward-reverse-proxy'],
  recall: [
    { label: 'Proxy-র পরিবার: LB, gateway, CDN', lesson: 'm02-l07-forward-reverse-proxy', section: '8. এক পরিবার: LB, API gateway, CDN' },
    { label: '502 আর 504', lesson: 'm02-l07-forward-reverse-proxy', section: '6. Proxy-র দুই error: 502 আর 504' },
  ],
  minutes: 14,
  hasVideo: false,
};
