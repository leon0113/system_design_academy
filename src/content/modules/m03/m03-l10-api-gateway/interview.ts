import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What is an API gateway and what does it usually do?',
    spokenAnswer:
      'An API gateway is a reverse proxy that is the single entry point for all API traffic to a set of backend services. Clients talk only to the gateway, and it routes each request by path or host to the right service. On the way it handles the cross-cutting work every service would otherwise repeat: TLS termination, authentication, rate limiting, timeouts, request IDs, logging and metrics, and sometimes CORS, caching or response shaping. The services behind it can then focus on business logic, and clients do not need to know how the backend is split.',
    explanation:
      'সব API-র একটা দরজা: route আর সব service-এর সাধারণ কাজ। Service নিজের কাজ নিয়ে থাকে, client ভেতরের ভাগ জানে না।',
    followUp: 'How is that different from a load balancer?',
  },
  {
    id: 'vs',
    level: 'intermediate',
    question: 'API gateway, reverse proxy, load balancer and service mesh: how do they differ?',
    spokenAnswer:
      'They overlap, because they are all proxies. A reverse proxy is the general idea: a server in front of servers. A load balancer focuses on spreading traffic over copies of the same service and checking their health. An API gateway focuses on the API as a product for outside clients: routing to different services, authentication, per-client rate limits, keys and usage. A service mesh handles traffic between services inside the system, usually with a sidecar proxy next to each service, giving mutual TLS, retries and metrics for internal calls. A typical setup is a cloud load balancer, then the gateway, then services, with or without a mesh between them.',
    explanation:
      'সবাই proxy। LB: একই service-এর copy-তে ভাগ। Gateway: বাইরের client-এর জন্য API-র দরজা। Mesh: ভেতরে service থেকে service।',
    followUp: 'Would you put authentication in the gateway, in each service, or both?',
  },
  {
    id: 'auth',
    level: 'intermediate',
    question: 'How do you do authentication at the gateway safely?',
    spokenAnswer:
      'The gateway validates the token once, for example the JWT signature and expiry, and rejects bad requests with 401 before they reach any service. Then it passes the identity to the service in a header like X-User-Id. Two things make that safe. First, the gateway must strip any identity headers that came from the client, otherwise anyone can send X-User-Id admin. Second, services must be reachable only through the gateway, on a private network, ideally with mutual TLS or a signed internal token, so nobody can bypass the gateway. Authorization, meaning whether this user may see this order, still belongs in the service, because only it knows the data.',
    explanation:
      'Gateway-তে token একবার; বাইরের identity header মোছা; service শুধু ভেতরে। "এই order কি এই user-এর" সেটা service-এ।',
    followUp: 'What changes if a service is called by another internal service rather than a user?',
  },
  {
    id: 'aggregation',
    level: 'intermediate',
    question: 'When does request aggregation in a gateway or BFF actually help?',
    spokenAnswer:
      'It saves the most time when the client would otherwise make dependent calls over a slow network. For example, the app needs the product first to get variant IDs and then the stock: that is two mobile round trips, maybe 300 milliseconds each, while inside the data center the second round takes a couple of milliseconds. If all calls are independent and the client can make them in parallel over HTTP 2, aggregation saves almost no time. Then the benefits are fewer requests, smaller responses shaped for that client, hiding internal fields, and handling a failed optional part by returning a partial page.',
    explanation:
      'সময় বাঁচে নির্ভরশীল ধাপে। স্বাধীন call-এ লাভ: কম request, ছোট উত্তর, ভেতরের field গোপন, আংশিক page।',
    followUp: 'Who should own the aggregation code, the gateway team or the app team?',
  },
  {
    id: 'risks',
    level: 'advanced',
    question: 'What are the risks of an API gateway and how do you mitigate them?',
    spokenAnswer:
      'First, it is a single point of failure and a bottleneck, so I run several stateless copies behind a load balancer and keep shared state like rate-limit counters in Redis. Second, it adds a network hop and some latency, usually a few milliseconds, which is fine but I measure it. Third, slow services can exhaust the gateway, so every route has a timeout and connection limits, and retries only for idempotent requests. Fourth, it can turn into a monolith of business logic owned by one team; I keep it to cross-cutting concerns and put client-specific shaping in BFFs owned by the client teams. Finally, configuration changes affect everyone, so routes live in version control, go through review and roll out gradually.',
    explanation:
      'SPOF: stateless copy। বাড়তি hop: মাপো। ধীর service: timeout আর সীমা। Business logic: বাইরে রাখো, BFF। Config: version control আর ধীরে rollout।',
    followUp: 'Should the gateway retry failed requests to a service?',
  },
  {
    id: 'canary',
    level: 'advanced',
    question: 'How can a gateway help you release a new version of a service safely?',
    spokenAnswer:
      'The gateway can route a small share of traffic to the new version, a canary. I hash a stable key like the user ID into a bucket from 0 to 99 and send buckets below the percentage to the new version. Hashing keeps each user on the same version across requests, and raising the percentage only moves users from old to new. I compare error rates and latency between the two versions; if the canary is worse, I set the percentage back to zero in the gateway, which is much faster than a redeploy. The same routing can send internal staff or a specific header to the new version first.',
    explanation:
      'User id-র hash দিয়ে ভাগ: একই user একই version। Error আর latency তুলনা; খারাপ হলে gateway-তে 0%, redeploy ছাড়া।',
    followUp: 'Why not just pick a random version per request?',
  },
];
