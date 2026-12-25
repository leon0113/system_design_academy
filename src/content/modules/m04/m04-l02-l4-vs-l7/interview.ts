import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'diff',
    level: 'beginner',
    question: 'What is the difference between an L4 and an L7 load balancer?',
    spokenAnswer:
      'An L4 load balancer works at the transport layer. It sees IP addresses, ports and whether it is TCP or UDP, picks a backend once per connection, and then just forwards the bytes. It is fast and works for any protocol. An L7 load balancer works at the application layer, usually HTTP. It terminates the client connection and TLS, reads each request, and can route by path, host or headers, balance each request separately, add headers like X-Forwarded-For, and retry on errors. The cost is more CPU per request and a second connection to the backend.',
    explanation:
      'L4: IP আর port, connection-প্রতি সিদ্ধান্ত, byte পার, যেকোনো protocol। L7: TLS শেষ করে request পড়ে, path দেখে route, request-প্রতি ভাগ, বেশি CPU।',
    followUp: 'Which one would you put in front of a database?',
  },
  {
    id: 'longconn',
    level: 'intermediate',
    question: 'Why can an L4 load balancer give uneven load with HTTP/2 or gRPC clients?',
    spokenAnswer:
      'Because those clients open one long-lived connection and send many requests over it. An L4 balancer only decides when the connection opens, so all requests from that client land on one server, however busy it is. A few heavy clients can overload one server while others idle, and new servers get nothing until clients reconnect. Fixes are an L7 balancer that understands HTTP/2 and balances per request, client-side load balancing, or making servers close connections after a maximum age so clients reconnect and spread out.',
    explanation:
      'এক connection-এ অনেক request; L4 শুধু শুরুতে বাছে। ভারী client একটা server-এ, নতুন server ফাঁকা। সমাধান: L7, client-side, connection-এর সর্বোচ্চ বয়স।',
    followUp: 'What is the downside of a short maximum connection age?',
  },
  {
    id: 'tls',
    level: 'intermediate',
    question: 'Where should TLS be terminated: at the load balancer or at the servers?',
    spokenAnswer:
      'If the load balancer needs to route by path or headers, TLS has to end there, because the request is encrypted otherwise. That also centralizes certificates and offloads crypto from the servers. If traffic inside the network must stay encrypted, for compliance or zero-trust, the load balancer can re-encrypt to the backends with internal certificates. If the load balancer should never see the plaintext, use TLS passthrough at L4: it forwards the encrypted bytes and the servers terminate TLS, but then you lose all L7 features, apart from routing by the SNI host name.',
    explanation:
      'L7 সুবিধা চাইলে load balancer-এ শেষ, দরকারে ভেতরে আবার encrypt। Plaintext দেখানো না চাইলে L4 passthrough, তখন L7 সুবিধা নেই, শুধু SNI।',
    followUp: 'How do backends learn the client IP in each case?',
  },
  {
    id: 'clientip',
    level: 'intermediate',
    question: 'How does a backend learn the real client IP behind an L4 or L7 load balancer?',
    spokenAnswer:
      'With L7, the load balancer adds an X-Forwarded-For header, or the standard Forwarded header, and the application must trust it only from its own proxies. With L4 it depends: some L4 balancers preserve the client source IP, so the server sees it directly, but the return path must then also go through the load balancer or use direct server return. Otherwise the L4 balancer can prepend the PROXY protocol header to the TCP stream, which carries the original address, and the server, for example Nginx, must be configured to read it.',
    explanation:
      'L7: X-Forwarded-For (শুধু নিজের proxy থেকে বিশ্বাস)। L4: হয় IP অক্ষত রাখে, নয় PROXY protocol।',
    followUp: 'What goes wrong if the app trusts X-Forwarded-For from anyone?',
  },
  {
    id: 'both',
    level: 'advanced',
    question: 'Why do large systems often use both L4 and L7 load balancers?',
    spokenAnswer:
      'They solve different problems. An L4 layer at the edge is cheap per connection, handles huge connection counts and floods well, gives stable IP addresses and can spread traffic across a fleet of L7 proxies. The L7 layer behind it does the expensive work: TLS, HTTP parsing, routing to services, retries and observability. Scaling the L7 proxies is then just adding more of them behind the L4 layer. Cloud designs look the same: a network load balancer in front of a fleet of proxies, or managed layers that hide both.',
    explanation:
      'সামনে L4: সস্তা, অনেক connection, স্থির IP, L7 proxy-র দলে ভাগ। পেছনে L7: TLS, route, retry, log।',
    followUp: 'How does the L4 layer know which L7 proxies are healthy?',
  },
  {
    id: 'cloud',
    level: 'advanced',
    question: 'On AWS, when would you choose a Network Load Balancer over an Application Load Balancer?',
    spokenAnswer:
      'An Application Load Balancer is L7: HTTP and HTTPS, host and path routing, gRPC, redirects, authentication hooks and per-request balancing. A Network Load Balancer is L4: TCP, UDP and TLS, very high connection rates, static IP addresses per zone, and it can preserve the client IP. I would choose NLB for non-HTTP protocols, for clients that need fixed IPs to allow-list, for very high connection counts, or for TLS passthrough. For a normal web API with several services behind paths, ALB, or ALB behind an NLB when fixed IPs are also needed.',
    explanation:
      'ALB: L7, path আর host route, gRPC। NLB: L4, TCP আর UDP, স্থির IP, client IP অক্ষত, passthrough। সাধারণ web API-তে ALB।',
    followUp: 'How would you route WebSocket traffic with each?',
  },
];
