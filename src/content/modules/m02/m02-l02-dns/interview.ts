import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-is-dns',
    level: 'beginner',
    question: 'What happens, DNS-wise, when you type a URL into the browser?',
    spokenAnswer:
      'The browser first checks its own cache, then the operating system cache and hosts file. If the name is not there, the OS asks a recursive resolver, usually the ISP one or a public one like 1.1.1.1. If the resolver has no cached answer, it walks the hierarchy: it asks a root server, which points to the .com servers, which point to the domain\'s authoritative server, which returns the IP and a TTL. The resolver caches it for that TTL and hands it back, and only then does the browser open a connection to that IP.',
    explanation:
      'ক্রমটা মুখস্থ রাখো: browser cache → OS → resolver → root → TLD → authoritative। শেষে বলো, DNS-এর পরে আসল connection খোলে; DNS server request-এর পথে থাকে না।',
    followUp: 'Which of these steps usually take time on a real visit, and which are almost always skipped?',
  },
  {
    id: 'recursive-authoritative',
    level: 'beginner',
    question: 'What is the difference between a recursive resolver and an authoritative name server?',
    spokenAnswer:
      'A recursive resolver works for the client. It takes the question, does the whole search, and caches answers so many users share them. An authoritative server works for the domain owner. It holds the real records for a zone, like the A record I set in my DNS provider, and only answers for that zone. The resolver asks the authoritative server; the authoritative server never searches anywhere else.',
    explanation:
      'একটা customer-এর পক্ষে খোঁজে, আরেকটা domain-এর মালিকের পক্ষে উত্তর দেয়। নিজের project-এর উদাহরণ দাও: "Cloudflare বা Route 53 আমার authoritative server"।',
    followUp: 'Why does a resolver cache answers, and who decides for how long?',
  },
  {
    id: 'ttl-choice',
    level: 'intermediate',
    question: 'How do you choose a TTL for a DNS record?',
    spokenAnswer:
      'TTL is a trade-off between how fast a change spreads and how often resolvers have to ask again. A long TTL, like an hour or a day, means faster lookups and very little load on the authoritative servers, but a change can take that long to reach everyone. A short TTL, like 60 seconds, lets me move traffic quickly, but more lookups miss the cache. For stable records I use an hour or more; for records I may need to fail over, a few minutes. Before a planned change I lower the TTL at least one old TTL in advance.',
    explanation:
      'দুই দিকের দাম বলো, তারপর একটা নিয়ম: স্থির জিনিসে লম্বা, failover লাগতে পারে এমন জিনিসে ছোট। Lab-এর সংখ্যাগুলো মনে রাখলে উদাহরণ দিতে পারবে।',
    followUp: 'Some resolvers keep answers longer than the TTL. How does that change your migration plan?',
  },
  {
    id: 'migration',
    level: 'intermediate',
    question: 'You need to move a website to a new server IP with minimal disruption. Walk me through the DNS side.',
    spokenAnswer:
      'First I check the current TTL, say one day. I lower it to around 60 seconds and then wait at least one day, so every cached copy with the old long TTL expires. Then I bring up the new server, test it directly by IP or with a hosts file entry, and change the A record. Most users move within a minute or two. I keep the old server running and watch its traffic, because some resolvers and clients ignore short TTLs. When traffic on the old server drops to nearly zero, I shut it down and raise the TTL again.',
    explanation:
      'তিনটা কথা যেন বাদ না যায়: আগেভাগে TTL কমানো, পুরোনো server চালু রাখা, শেষে TTL আবার বাড়ানো। "Propagation" শব্দ বললে বুঝিয়ে দাও আসলে এটা cache শেষ হওয়া।',
    followUp: 'How would you know when it is safe to turn off the old server?',
  },
  {
    id: 'dns-load-balancing',
    level: 'intermediate',
    question: 'Can DNS be used for load balancing? What are its limits?',
    spokenAnswer:
      'Yes, in a coarse way. You can return several A records so clients spread across servers, or use geo or latency based DNS to send users to the nearest region. But DNS has no view of real load, plain records know nothing about server health, and answers are cached for the TTL, so a dead server keeps getting traffic for a while. Clients also pick differently, and one resolver may serve thousands of users. So DNS is good for choosing a region, and a real load balancer does the fine-grained, health-checked distribution inside it.',
    explanation:
      'হ্যাঁ বলো, তারপর সীমা: health জানে না, cache, অসমান ভাগ। শেষে দুই স্তরের নকশা: DNS region বাছে, load balancer server বাছে।',
    followUp: 'How do health-checked DNS records work, and why do they still not fail over instantly?',
  },
  {
    id: 'dns-spof',
    level: 'advanced',
    question: 'DNS is often called a single point of failure. How would you make it more resilient?',
    spokenAnswer:
      'If the authoritative DNS is down, new visitors cannot find the site even though the servers are fine. To reduce that risk I use a managed DNS provider that runs many anycast servers, I list several name servers, and for critical domains I can use two independent providers serving the same zone. I keep a reasonable TTL, so cached answers carry users through a short outage. On the client side, the app sets short DNS timeouts, has more than one resolver configured, and reuses connections so it does not need a lookup for every request.',
    explanation:
      'দুই দিকেই বলো: domain-এর মালিক হিসেবে (একাধিক provider, anycast, যুক্তিসঙ্গত TTL) আর client হিসেবে (timeout, দুটো resolver, connection reuse)। M01-এর SPOF lesson-এর সাথে জুড়ে দাও।',
    followUp: 'What is the trade-off of a long TTL during a DNS provider outage versus during a server failover?',
  },
  {
    id: 'udp-tcp',
    level: 'advanced',
    question: 'Why does DNS mostly use UDP, and when does it use TCP?',
    spokenAnswer:
      'A DNS query and answer usually fit in one small packet each, so UDP avoids the extra round trip of opening a TCP connection. The client simply resends if no answer comes. When an answer is too big for the allowed UDP size, the server sets a truncated flag and the client retries over TCP. TCP is also used for zone transfers between servers. And there are encrypted options, DNS over TLS and DNS over HTTPS, which run over TCP or QUIC for privacy.',
    explanation:
      'মূল কথা: এক প্রশ্ন, এক উত্তর, এক packet; connection খোলার খরচ নেয় না। বড় উত্তরে TCP। TCP আর UDP-র পার্থক্য পরের lesson-এ বিস্তারিত।',
    followUp: 'What can go wrong if a firewall blocks TCP port 53?',
  },
];
