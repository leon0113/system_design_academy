import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-tls',
    level: 'beginner',
    question: 'What does HTTPS protect against, and what does it not protect against?',
    spokenAnswer:
      'HTTPS is HTTP inside TLS, and TLS gives three things. Confidentiality: someone on the network cannot read the URL path, headers, cookies or body. Integrity: any change on the way is detected and the connection is dropped. Authentication: the certificate proves the client is talking to the real owner of the domain, which stops man-in-the-middle attacks. It does not hide the IP address, the timing and size of traffic, and usually the domain name through SNI and DNS. It also does not protect data once it reaches the server, and it does not mean the site itself is honest.',
    explanation:
      'তিনটা কাজ (গোপন, বদলানো ধরা, পরিচয়) আর তিনটা সীমা (IP আর size দেখা যায়, domain সাধারণত দেখা যায়, server-এ পৌঁছানোর পরের নিরাপত্তা না) একসাথে বলো। শেষ বাক্যটা অনেকে ভুলে যায়: তালা চিহ্ন মানে সৎ site না।',
    followUp: 'How could you also hide the domain name from the network?',
  },
  {
    id: 'handshake',
    level: 'intermediate',
    question: 'Walk me through a TLS 1.3 handshake.',
    spokenAnswer:
      'After the TCP connection, the client sends ClientHello with the supported cipher suites, a fresh key share, the server name in SNI, and ALPN, for example h2. The server replies with ServerHello and its own key share. Now both sides compute the same secret through an elliptic-curve Diffie-Hellman exchange, so everything after this is encrypted. In the same flight the server sends its certificate, a signature over the handshake made with its private key, and Finished. The client verifies the chain up to a trusted root, the name, the dates and the signature, then sends Finished together with its first HTTP request. That is one round trip, compared with two in TLS 1.2.',
    explanation:
      'ধাপগুলো ক্রমে বলো: ClientHello (key share, SNI, ALPN) → ServerHello (key share) → encrypted certificate + sign + Finished → client-এর যাচাই → Finished + request। শেষে "1 RTT বনাম TLS 1.2-এর 2" যোগ করো।',
    followUp: 'What changes on a resumed connection, and what is the risk of 0-RTT?',
  },
  {
    id: 'symmetric-asymmetric',
    level: 'beginner',
    question: 'Why does TLS use both asymmetric and symmetric cryptography?',
    spokenAnswer:
      'They solve different problems. Asymmetric cryptography lets two strangers agree on a secret over an open network and lets the server prove its identity with a signature that only its private key can make. But it is slow. Symmetric encryption, like AES-GCM or ChaCha20-Poly1305, is very fast and also gives integrity, but both sides need the same key first. So the handshake uses key exchange and signatures to set up a shared key, and then all the application data is encrypted with that symmetric key.',
    explanation:
      'একটা বাক্যে: key pair দিয়ে পরিচয় আর key ঠিক করা, symmetric key দিয়ে data। কেন দুটো লাগে, সেটা গতি আর key ভাগাভাগির সমস্যা দিয়ে ব্যাখ্যা করো।',
    followUp: 'What is forward secrecy and how does TLS 1.3 guarantee it?',
  },
  {
    id: 'cert-chain',
    level: 'intermediate',
    question: 'How does a browser decide to trust a certificate? What happens if the server forgets the intermediate certificate?',
    spokenAnswer:
      'The browser has a trust store of root certificate authorities from the operating system or the browser vendor. The server sends its leaf certificate and the intermediate certificates. The browser checks that each certificate is signed by the next one up to a trusted root, that the requested hostname is in the subject alternative names, and that the current date is within the validity period. It may also check revocation. If the intermediate is missing, some browsers can fetch it themselves, so the site seems fine in testing, but Node.js, Python, curl and many mobile apps fail with an error like unable to verify the first certificate. The fix is to serve the full chain, for example fullchain.pem in Nginx.',
    explanation:
      'Chain, নাম, মেয়াদ: তিন যাচাই। Missing intermediate-এর গল্পটা বাস্তব আর interviewer পছন্দ করে, কারণ browser-এ ঠিক দেখায় কিন্তু server-to-server call ভাঙে।',
    followUp: 'Why are certificate lifetimes getting shorter, and what does that mean for operations?',
  },
  {
    id: 'termination',
    level: 'intermediate',
    question: 'Where would you terminate TLS in a typical web architecture, and what do you need to configure in the app behind it?',
    spokenAnswer:
      'Usually at the edge: the CDN or the load balancer, or Nginx in a small setup. That keeps certificates and renewal in one place and saves the app servers from TLS work. The proxy then talks to the app over plain HTTP inside a private network, or re-encrypts if the internal network is not trusted or compliance requires it. Because the app now sees every request as HTTP from the proxy IP, the proxy adds X-Forwarded-Proto and X-Forwarded-For, and the app must be told to trust those headers only from the proxy, for example trust proxy in Express or ProxyHeadersMiddleware in Uvicorn. Otherwise you get redirect loops, wrong secure cookies and wrong client IPs in logs and rate limiting.',
    explanation:
      'তিন অংশ: কোথায় (edge), ভেতরে কী (HTTP বা আবার TLS), আর app-এ কী লাগে (forwarded header, শুধু নিজের proxy-কে বিশ্বাস)। শেষে ভুল হলে কী ভাঙে, সেটা বললে উত্তর বাস্তব শোনায়।',
    followUp: 'When would you use mutual TLS between internal services?',
  },
  {
    id: 'hsts',
    level: 'intermediate',
    question: 'What is HSTS and why is a redirect from HTTP to HTTPS not enough?',
    spokenAnswer:
      'With only a redirect, the very first request when a user types the domain or follows an old http link goes out in plain text. An attacker on the network can intercept it and keep the user on HTTP, which is called SSL stripping. HSTS is a response header, Strict-Transport-Security, that tells the browser to use only HTTPS for this domain for a given max-age. After the first HTTPS visit, the browser upgrades every request itself, before anything leaves the device. To protect even the first visit, the domain can be added to the browser preload list. The cost is that you must keep HTTPS working on every subdomain, because users cannot click through certificate errors anymore.',
    explanation:
      'সমস্যা (প্রথম request খোলা, SSL stripping), সমাধান (HSTS header, max-age), প্রথম visit-এর জন্য preload, আর ঝুঁকি (সব subdomain-এ HTTPS বাধ্যতামূলক)। চারটা অংশ।',
    followUp: 'What is mixed content and how does the browser handle it?',
  },
  {
    id: 'cost',
    level: 'advanced',
    question: 'A teammate says HTTPS is too slow for our internal API calls. How do you respond?',
    spokenAnswer:
      'The main cost of TLS is the handshake, not the encryption. With TLS 1.3 a new connection needs one extra round trip and some CPU for the key exchange and signature. Bulk encryption with AES-GCM is hardware accelerated and adds very little. So the fix is to avoid new connections: use keep-alive and connection pooling, so one handshake serves thousands of requests, and use session resumption. For example, 600 calls per minute to a service 40 milliseconds away, each with a new TCP and TLS connection, add 48 seconds of total waiting per minute; with a pool of 10 connections it is a one-time cost of under a second. I would measure first, then decide, and keep encryption on for anything that crosses an untrusted network.',
    explanation:
      'মূল কথা: খরচ handshake-এ, encryption-এ না। তাই সমাধান connection বারবার ব্যবহার করা, TLS বন্ধ করা না। একটা হিসাব বললে উত্তর জোরালো হয়।',
    followUp: 'How would you configure connection reuse for outgoing HTTPS calls in Node.js?',
  },
];
