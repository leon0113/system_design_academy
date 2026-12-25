import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-cdn',
    level: 'beginner',
    question: 'What is a CDN and how does it work?',
    spokenAnswer:
      'A CDN is a network of servers in many cities that caches content close to users. DNS or anycast sends each user to a nearby edge server. On the first request for a file the edge has a cache miss, fetches it from the origin, which is our server or object storage, stores it for as long as the Cache-Control header allows, and returns it. Later requests from that area are cache hits served directly from the edge. This cuts latency because the round trips are short, reduces load and bandwidth on the origin, and the edge also terminates TLS and absorbs attack traffic.',
    explanation:
      'চারটা অংশ: কাছের edge-এ পাঠানো (DNS বা anycast), miss → origin → রাখা, hit, আর লাভ (latency, origin-এর চাপ, TLS, DDoS)। Interview-তে প্রায় সবসময় এটা আসে।',
    followUp: 'What is the difference between a pull CDN and a push CDN?',
  },
  {
    id: 'invalidation',
    level: 'intermediate',
    question: 'You deployed a new version of your JavaScript, but users still get the old one from the CDN. How do you handle cache invalidation?',
    spokenAnswer:
      'Two ways. Purging through the CDN API removes the file from all edges before its TTL ends, but it takes time to propagate, does not clear browser caches, and causes a burst of origin traffic. The better long-term approach is versioned file names: the build puts a content hash in the name, like app.3f9a1c.js, so a new version is a new URL and a new cache key. Those files get a one-year immutable TTL. Only the small HTML entry file keeps a short TTL or revalidation, so users pick up the new names quickly. Old files stay available for users who still have the old HTML.',
    explanation:
      'Purge বনাম versioning, আর কেন versioning ভালো। "HTML-এ ছোট cache, hash করা asset-এ লম্বা" এই জোড়াটা বলতেই হবে।',
    followUp: 'Why is a query string like ?v=2 weaker than a hash in the file name?',
  },
  {
    id: 'ttl',
    level: 'intermediate',
    question: 'How do you choose a TTL for content on a CDN?',
    spokenAnswer:
      'TTL is a trade-off between freshness and origin load. It must be shorter than how stale the content is allowed to be, and as long as possible beyond that. Hashed static assets can be cached for a year because they never change. Product images can be cached for days and purged or renamed when changed. Public API responses like a product list or a flash sale price can use a few seconds, which already removes most origin traffic: with 200 requests per second at an edge, a five second TTL sends one request per five seconds to the origin. Personal responses must not be cached at the CDN at all.',
    explanation:
      'নিয়ম: "যতটা পুরোনো চলবে তার চেয়ে কম, তার মধ্যে যত লম্বা সম্ভব"। তারপর তিন ধরনের উদাহরণ আর একটা ছোট হিসাব।',
    followUp: 'What do stale-while-revalidate and stale-if-error do?',
  },
  {
    id: 'dynamic',
    level: 'intermediate',
    question: 'Can a CDN help with dynamic or personalized content?',
    spokenAnswer:
      'Partly. Public dynamic responses, such as a product page that is the same for everyone, can be cached for a short time with the right cache key, which includes the path, the relevant query parameters and sometimes headers like Accept-Language. Personalized responses should not be cached, and the origin must mark them private. Even without caching, a CDN helps: the user connects to a nearby edge, so TCP and TLS handshakes are short, and the edge keeps warm, long-lived connections to the origin. Edge compute can also run small logic close to users, like redirects or A/B tests.',
    explanation:
      'তিন স্তর: public dynamic → ছোট TTL আর সঠিক cache key; personal → cache না; cache ছাড়াও লাভ → কাছে handshake আর origin-এর সাথে খোলা connection।',
    followUp: 'What can go wrong with the cache key, and how would you detect it?',
  },
  {
    id: 'cdn-down',
    level: 'advanced',
    question: 'What happens if the CDN fails, and how do you design for that?',
    spokenAnswer:
      'If the CDN serves our JavaScript and CSS, a CDN outage can take the whole frontend down even though our servers are fine. Options depend on scale. At minimum, make sure the origin can serve everything directly and keep DNS TTLs short so we can point traffic to the origin or another CDN quickly. Clients can retry critical assets from the origin after a short timeout. Large sites use multiple CDNs with DNS-based traffic steering and health checks. We also have to size the origin, or put an origin shield in front of it, because when the CDN is bypassed all traffic suddenly hits the origin.',
    explanation:
      'CDN-ও একটা single point of failure হতে পারে। প্রস্তুতি: origin সরাসরি চলে, DNS-এর TTL ছোট, client-এ fallback, বড় হলে একাধিক CDN। আর মনে রাখো CDN সরালে origin-এ পুরো চাপ।',
    followUp: 'If the origin goes down instead, how can the CDN keep the site partly working?',
  },
  {
    id: 'estimate',
    level: 'advanced',
    question: 'Your shop serves 100,000 page views a day, each with 2 MB of static files. Estimate the effect of a CDN with a 95 percent hit ratio.',
    spokenAnswer:
      'Total static traffic is 100,000 times 2 MB, which is 200 GB per day. With a 95 percent hit ratio only 5 percent comes from the origin, so 10 GB per day, twenty times less, and the origin handles a twentieth of the static requests. For latency, a user in London with the origin in Singapore pays about three round trips of 170 milliseconds on a new connection, roughly half a second before the first byte. A cache hit at a London edge with a 10 millisecond round trip is about 30 milliseconds; a miss adds one trip to the origin, about 200 milliseconds. The CDN bills for the traffic it serves, so the saving is mostly in origin capacity and user experience rather than total transfer.',
    explanation:
      'আগে মোট (200 GB), তারপর miss-এর ভাগ (10 GB), তারপর latency-র হিসাব। শেষ বাক্যটা সৎ: CDN-ও traffic-এর টাকা নেয়।',
    followUp: 'How would the numbers change if most traffic is for rarely viewed product images?',
  },
];
