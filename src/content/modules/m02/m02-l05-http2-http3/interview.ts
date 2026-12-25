import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'h2-vs-h11',
    level: 'beginner',
    question: 'What are the main improvements of HTTP/2 over HTTP/1.1?',
    spokenAnswer:
      'Three main ones. First, binary framing and multiplexing: many requests and responses run at the same time on one connection as separate streams, so nothing waits in line at the HTTP level and the browser needs one connection instead of six. Second, header compression with HPACK: repeated headers like cookies are sent as small table references after the first time. Third, prioritization hints so the browser can say which resources matter most. The meaning of methods, status codes and headers is unchanged, so applications do not need rewriting.',
    explanation:
      'তিনটা শব্দ মনে রাখো: multiplexing, HPACK, priority। শেষের বাক্যটা জরুরি: semantics একই, শুধু wire-এর রূপ বদলেছে।',
    followUp: 'Which HTTP/1.1 performance tricks become unnecessary or even harmful with HTTP/2?',
  },
  {
    id: 'tcp-hol',
    level: 'intermediate',
    question: 'HTTP/2 removed head-of-line blocking. Is that fully true?',
    spokenAnswer:
      'Only at the HTTP layer. Streams are independent inside HTTP/2, but they all share one TCP connection, and TCP delivers bytes strictly in order. If one packet is lost, TCP holds back every byte after it until the retransmission arrives, so all streams stall together. On lossy networks this can make HTTP/2 slower than six HTTP/1.1 connections, where a loss affects only one connection. HTTP/3 fixes this by running over QUIC, which tracks loss and ordering per stream.',
    explanation:
      'দুই স্তরের HOL আলাদা করে বলো: HTTP-র স্তরে সমাধান, TCP-র স্তরে বাকি। এটা বললে interviewer বোঝে তুমি layer-গুলোর সম্পর্ক বোঝো।',
    followUp: 'How does QUIC avoid this while still being reliable?',
  },
  {
    id: 'quic',
    level: 'intermediate',
    question: 'What is QUIC and why is HTTP/3 built on it?',
    spokenAnswer:
      'QUIC is a transport protocol that runs over UDP and implements reliability, ordering and congestion control itself, per stream. It builds TLS 1.3 into its handshake, so a new connection needs one round trip instead of two for TCP plus TLS, and a returning client can even send data in the first flight with 0-RTT. Connections are identified by a connection ID, so they survive a change of IP address, like moving from Wi-Fi to mobile data. It is built on UDP because changing TCP would require updating operating systems and network devices everywhere, while QUIC can live in user space and evolve quickly.',
    explanation:
      'চারটা সুবিধা: stream-ভিত্তিক loss, কম handshake, connection migration, দ্রুত বদলানো যায়। UDP কেন, তার কারণ বললে উত্তর সম্পূর্ণ হয়।',
    followUp: 'What is the risk of 0-RTT and how is it limited?',
  },
  {
    id: 'zero-rtt',
    level: 'advanced',
    question: 'What is 0-RTT and what is the risk?',
    spokenAnswer:
      'With 0-RTT, a client that connected before reuses saved keys and sends its first request together with the handshake, so the request reaches the server with no extra round trip. The risk is replay: an attacker who captures that first flight can send it again, and the server cannot easily tell it is a copy. So 0-RTT should only carry safe, idempotent requests like a GET for a product page, never a payment or an order. Servers and CDNs usually restrict it to such requests or let the app check a header that marks early data.',
    explanation:
      'সুবিধা এক বাক্যে, ঝুঁকি এক বাক্যে, তারপর নিয়ম: শুধু idempotent request। HTTP lesson-এর safe আর idempotent-এর ধারণার সাথে জুড়ে দাও।',
    followUp: 'How could an idempotency key help if a non-idempotent request were replayed?',
  },
  {
    id: 'deploy',
    level: 'intermediate',
    question: 'How would you enable HTTP/2 and HTTP/3 for a Node.js application?',
    spokenAnswer:
      'Usually not in Node itself. I would terminate client connections at a reverse proxy, CDN or cloud load balancer that supports HTTP/2 and HTTP/3, and keep the Node app behind it speaking HTTP/1.1 with keep-alive over the private network. Browsers only use HTTP/2 over TLS, negotiated with ALPN during the TLS handshake. For HTTP/3, the edge advertises it with an Alt-Svc header or a DNS HTTPS record, and the browser falls back to TCP if UDP is blocked. Node has an http2 module, but it is rarely the edge in production.',
    explanation:
      'মূল কথা: version-এর কাজ সামনের server-এ। ALPN আর Alt-Svc শব্দ দুটো বললে বোঝা যায় তুমি browser কীভাবে version বাছে তা জানো।',
    followUp: 'Why is HTTP/1.1 acceptable between the proxy and the application?',
  },
  {
    id: 'old-tricks',
    level: 'advanced',
    question: 'With HTTP/2 and HTTP/3, should you still bundle JavaScript and shard assets across domains?',
    spokenAnswer:
      'Domain sharding should be removed: it forces extra DNS lookups, handshakes and slow starts, and it splits traffic that one multiplexed connection would handle better. Image sprites are mostly unnecessary. Bundling is a trade-off: many tiny files are now cheap to request, but bundles still compress better and reduce per-request work, while very large bundles hurt caching because one change invalidates everything. The common answer today is moderate code splitting: a few reasonably sized chunks, split by route, with long cache lifetimes.',
    explanation:
      'তিন কৌশল আলাদা করে বিচার করো: sharding বাদ, sprite প্রায় অপ্রয়োজনীয়, bundling-এ মাঝামাঝি। "নির্ভর করে" বলার পর কেন নির্ভর করে, সেটা বলো।',
    followUp: 'How does caching influence the choice of chunk size?',
  },
];
