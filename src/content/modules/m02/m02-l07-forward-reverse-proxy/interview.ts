import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'difference',
    level: 'beginner',
    question: 'What is the difference between a forward proxy and a reverse proxy?',
    spokenAnswer:
      'Both sit in the middle and forward requests, but on different sides. A forward proxy sits next to the clients and acts for them: the client is configured to use it, and the server only sees the proxy. Companies use it to filter and log outgoing traffic or to give servers one fixed outgoing IP. A reverse proxy sits in front of the servers and acts for them: clients think it is the website and do not know what is behind it. It terminates TLS, routes by path, serves static files, hides internal servers and can balance load.',
    explanation:
      'মূল বাক্য: "forward proxy client-কে লুকায়, reverse proxy server-কে লুকায়"। তারপর প্রতিটার দুই-তিনটা ব্যবহার বলো।',
    followUp: 'Is a load balancer a reverse proxy?',
  },
  {
    id: 'why-reverse',
    level: 'beginner',
    question: 'Why would you put Nginx in front of a Node.js app instead of exposing Node directly?',
    spokenAnswer:
      'Several reasons. It terminates TLS and handles certificates in one place. It serves static files and compresses responses much more efficiently than Node, so the Node process only handles API logic. It buffers slow clients, so a slow mobile upload does not hold an app connection. It hides the app on a private port and lets me route different paths to different services, add rate limits and set timeouts. And it lets me run several app instances behind one public address and restart them one by one without downtime.',
    explanation:
      'TLS, static, buffering, লুকানো আর routing, একাধিক instance। ছোট app-এও এগুলোর বেশিরভাগ কাজে লাগে, তাই এটা প্রায় সবসময়ের নকশা।',
    followUp: 'What new failure mode does the proxy introduce, and how do you handle it?',
  },
  {
    id: '502-504',
    level: 'intermediate',
    question: 'What is the difference between a 502 and a 504, and how would you debug each?',
    spokenAnswer:
      'Both come from the proxy, not the app. 502 Bad Gateway means the proxy could not get a valid response: usually the connection was refused because the app crashed or is listening on a different port, or the app closed the connection mid-response. I check whether the process is running, the port and the app logs for crashes. 504 Gateway Timeout means the proxy connected but did not get an answer within its timeout, so the app is alive but slow. I look at slow queries, external calls and the app\'s latency percentiles, and compare the proxy timeout with the app\'s own timeouts. One important detail: after a 504 the app may still finish the work, so non-idempotent requests can end up done even though the user saw an error.',
    explanation:
      '502 = পৌঁছাতে পারেনি বা ভাঙা উত্তর; 504 = পৌঁছেছে কিন্তু দেরি। শেষ বাক্যটা (504-এর পরেও কাজ শেষ হতে পারে) idempotency-র দিকে নিয়ে যায়, interviewer পছন্দ করে।',
    followUp: 'How should the proxy timeout relate to the app\'s database timeout?',
  },
  {
    id: 'client-ip',
    level: 'intermediate',
    question: 'Behind a reverse proxy, how does the application find the real client IP, and what can go wrong?',
    spokenAnswer:
      'The TCP connection the app sees comes from the proxy, so the proxy adds the client address it saw to X-Forwarded-For, or the standard Forwarded header. Each proxy appends to the right. The app must only trust entries added by its own proxies: walk the list from the right, skip known proxy addresses, and take the first one that is not yours. In Express this is the trust proxy setting, in Uvicorn the forwarded-allow-ips setting. If you trust nothing, every user looks like the proxy and rate limiting blocks everyone together. If you trust everything, a client can write any IP in the header and bypass rate limits or IP allowlists.',
    explanation:
      'দুই ভুলের দুই ফল মনে রাখো: কাউকে বিশ্বাস না করলে সবাই এক IP; সবাইকে বিশ্বাস করলে client নিজের IP বানায়। সঠিক পথ: ডান দিক থেকে, শুধু নিজের proxy বাদ দিয়ে।',
    followUp: 'How does this change when you have both a CDN and a load balancer in front of the app?',
  },
  {
    id: 'forward-uses',
    level: 'intermediate',
    question: 'Give a backend use case for a forward proxy.',
    spokenAnswer:
      'Egress control. Our servers call a payment gateway that only accepts requests from allowlisted IP addresses. Instead of giving every app server a public IP, we send outgoing traffic through a forward proxy or NAT gateway with one fixed IP that the provider allowlists. The proxy can also restrict which external domains our servers may call, which limits damage if a server is compromised, and it gives one place to log outgoing calls. For HTTPS the proxy uses CONNECT, so it sees the destination host but not the content.',
    explanation:
      'কিছু payment আর SMS gateway IP allowlist চায়, তাই এটা বাস্তব উদাহরণ। একটা নির্দিষ্ট বাইরের IP, কোথায় যাওয়া যাবে তার নিয়ম, আর log: তিনটা লাভ।',
    followUp: 'What can the proxy see for HTTPS traffic, and when could it see more?',
  },
  {
    id: 'family',
    level: 'advanced',
    question: 'How do a reverse proxy, a load balancer, an API gateway and a CDN relate to each other?',
    spokenAnswer:
      'They are all reverse proxies with different focus. A plain reverse proxy like Nginx terminates TLS, routes and serves static files. A load balancer is a reverse proxy focused on spreading traffic over many healthy servers, either at layer 4 on TCP or layer 7 on HTTP. An API gateway adds API concerns such as authentication, per-client rate limits, request transformation and usage metrics. A CDN is a globally distributed reverse proxy with a cache, placed close to users. In a real system they are often stacked: CDN, then a cloud load balancer, then sometimes Nginx or a gateway, then the app. Each layer adds a hop and must forward client information correctly.',
    explanation:
      'এক বাক্যে: সবাই reverse proxy, কাজের ঝোঁক আলাদা। তারপর একটা সাধারণ stack (CDN → LB → app) বলো আর মনে করিয়ে দাও প্রতিটা স্তর X-Forwarded-For ঠিকভাবে পাঠাতে হবে।',
    followUp: 'When would you not need all of these layers?',
  },
];
