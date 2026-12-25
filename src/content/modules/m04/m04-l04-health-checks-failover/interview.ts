import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'How does a load balancer know that a backend server is down?',
    spokenAnswer:
      'Two ways. Active health checks: every few seconds it sends a small request, usually GET /health, and if a server fails a number of checks in a row, it stops sending traffic there; after some successful checks in a row it comes back. Passive checks: it watches real traffic, and if requests to a server keep failing or timing out, it ejects that server for a while. Active checks also find servers that get no traffic, and passive checks react much faster to fast failures. Most setups use both.',
    explanation:
      'Active: নিয়মিত /health, পরপর কয়েকবার ব্যর্থ হলে বাদ, পরপর কয়েকবার সফল হলে ফেরত। Passive: আসল request-এর ব্যর্থতা দেখে বাদ, অনেক দ্রুত। সাধারণত দুটোই।',
    followUp: 'Why not remove a server after a single failed check?',
  },
  {
    id: 'tuning',
    level: 'intermediate',
    question: 'How do you choose the interval and thresholds of a health check?',
    spokenAnswer:
      'Detection time is roughly the unhealthy threshold times the interval, plus the timeout for hung servers. With a 10 second interval and three failures, that is 20 to 30 seconds, and every second of that sends a share of traffic to a dead server. Shorter values detect faster, but they cost more check traffic and cause flapping, where a healthy server with a short pause is removed and added again. I pick the threshold so that threshold times interval is longer than normal pauses like garbage collection, use a healthy threshold of two or more, and rely on passive checks and retries to cover the detection gap.',
    explanation:
      'টের পাওয়ার সময় ≈ পরপর ব্যর্থ × interval (+ timeout)। ছোট করলে দ্রুত, কিন্তু flapping আর বেশি check। সংখ্যা × interval একটা স্বাভাবিক থমকে যাওয়ার চেয়ে লম্বা রাখো; ফাঁক ঢাকে passive check আর retry।',
    followUp: 'What does a check cost when there are many load balancer nodes?',
  },
  {
    id: 'deep',
    level: 'intermediate',
    question: 'Should the health check endpoint check the database?',
    spokenAnswer:
      'Usually not for the load balancer readiness check. The database is shared, so if it is slow, every server fails its check at the same moment, the load balancer removes all of them, and a partial problem becomes a full outage. The readiness check should answer whether this instance can serve: the process is responsive, it has finished starting, it is not shutting down, its own resources are fine. Database problems are better handled with timeouts, circuit breakers and graceful degradation, and reported through monitoring. Many load balancers also fail open when all targets are unhealthy, as a safety net.',
    explanation:
      'সাধারণত না। Database সবার ভাগের; ধীর হলে সবার check একসাথে ব্যর্থ, সবাই বাদ, পুরো outage। Readiness-এ শুধু এই instance-এর অবস্থা; database-এর সমস্যা timeout, circuit breaker আর monitoring দিয়ে।',
    followUp: 'What is the difference between liveness and readiness in Kubernetes?',
  },
  {
    id: 'graceful',
    level: 'intermediate',
    question: 'How do you deploy a new version without dropping in-flight requests?',
    spokenAnswer:
      'I make the server shut down gracefully. On SIGTERM it starts failing its readiness check, waits long enough for the load balancer to stop sending new requests, stops accepting new connections, lets the requests in flight finish up to a deadline, closes idle keep-alive connections and then exits. On the load balancer side, deregistration with connection draining gives in-flight requests time to finish. Very long work like a ten minute export should not run inside an HTTP request at all; it belongs in a background job, otherwise either deploys become very slow or those requests get cut.',
    explanation:
      'SIGTERM-এ readiness বন্ধ, load balancer-এর টের পাওয়ার অপেক্ষা, নতুন connection বন্ধ, চলমান কাজ শেষ, তারপর exit। Load balancer-এ draining। খুব লম্বা কাজ background job-এ।',
    followUp: 'What happens if the process does not exit before the grace period ends?',
  },
  {
    id: 'cascade',
    level: 'advanced',
    question: 'How can health checks turn one server failure into a full outage, and how do you prevent it?',
    spokenAnswer:
      'If the remaining servers do not have spare capacity, removing one pushes its traffic onto the others. They slow down, their own health checks start timing out, the load balancer removes them too, and the last servers get crushed. To prevent it: keep N plus one capacity with headroom, make health checks cheap and independent of shared dependencies, use reasonable thresholds, cap how many servers can be ejected at once, rely on fail open or a panic threshold when most of the pool looks unhealthy, and add load shedding so overloaded servers reject some requests quickly instead of failing everything slowly.',
    explanation:
      'বাকিদের খালি জায়গা না থাকলে তারা ধীর, তাদের check-ও ব্যর্থ, একে একে সবাই বাদ। প্রতিকার: N+1 আর headroom, হালকা check, একসাথে কতজন বাদ যাবে তার সীমা, fail open বা panic threshold, load shedding।',
    followUp: 'How would you test this before it happens in production?',
  },
  {
    id: 'lbfailover',
    level: 'advanced',
    question: 'The load balancer itself is a single point of failure. How is that handled?',
    spokenAnswer:
      'In your own data center you run two load balancers as an active and standby pair. They exchange heartbeats, for example with VRRP through keepalived, and share a floating IP address. If the standby stops hearing the active one, it takes over the IP within a few seconds. You must guard against split brain, where both think the other is dead and both claim the IP. In the cloud the managed load balancer is already a distributed service across many machines and zones, so the provider handles it. Across regions, DNS with health checks moves users to another region, but that is slower because of DNS caching.',
    explanation:
      'নিজের data center-এ জোড়া load balancer, heartbeat (VRRP, keepalived), ভাসমান IP; চালুটা থামলে অপেক্ষারটা কয়েক সেকেন্ডে IP নেয়। Split brain ঠেকাতে হয়। Cloud-এ managed সেবা। Region-এর মধ্যে DNS failover, TTL-এর কারণে ধীর।',
    followUp: 'What is split brain and how does VRRP avoid it?',
  },
];
