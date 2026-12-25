import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'why-fast',
    level: 'beginner',
    question: 'Why can Nginx handle so many concurrent connections with little memory?',
    spokenAnswer:
      'Nginx uses an event-driven architecture. A master process reads the configuration and starts a few worker processes, usually one per CPU core. Each worker runs an event loop with non-blocking sockets and asks the operating system, through epoll on Linux, which connections are ready. So one worker handles thousands of connections without a thread per connection. Idle keep-alive connections cost only a small amount of memory. Older designs like a process or thread per connection need much more memory and context switching.',
    explanation:
      'Master + worker, প্রতি core-এ একটা worker, প্রতিটা worker-এ event loop। "প্রতি connection-এ একটা thread না" কথাটা মূল। Node.js-এর event loop-ও একই ধারণা, সেটা পরে M09-এ।',
    followUp: 'How do you calculate how many clients one Nginx server can proxy at once?',
  },
  {
    id: 'location-order',
    level: 'intermediate',
    question: 'How does Nginx choose which location block handles a request?',
    spokenAnswer:
      'First it checks exact matches with the equals modifier; an exact match wins immediately. Then it finds the longest matching prefix and remembers it. If that prefix has the caret-tilde modifier, it wins and regexes are skipped. Otherwise it checks regex locations in the order they appear in the file, and the first match wins. Only if no regex matches does the remembered longest prefix win. A common surprise is a regex for image extensions stealing requests from a longer prefix like slash api slash.',
    explanation:
      'পাঁচ ধাপ মুখস্থ রাখো: = → লম্বা prefix মনে রাখো → ^~ হলে শেষ → regex ক্রমে → না মিললে prefix। একটা উদাহরণ (ছবির regex /api/ চুরি করে) বললে বোঝা যায় তুমি বাস্তবে দেখেছ।',
    followUp: 'What is the difference between proxy_pass http://app and proxy_pass http://app/ ?',
  },
  {
    id: 'node-config',
    level: 'intermediate',
    question: 'What does a production Nginx config for a React frontend and a Node.js API look like?',
    spokenAnswer:
      'Port 80 only redirects to HTTPS and serves the ACME challenge for certificate renewal. Port 443 has TLS with the full chain, HTTP/2, and an HSTS header. The React build is the root: hashed assets get a one-year immutable Cache-Control and try_files with 404, and every other path falls back to index.html for client-side routing. Slash api goes to an upstream block with two or more Node processes, using HTTP/1.1 keep-alive, the Host and X-Forwarded headers, a rate limit, a body size limit and sensible timeouts. Streaming endpoints turn off proxy buffering, and WebSocket paths pass the Upgrade and Connection headers with a long read timeout. Gzip is on for text types.',
    explanation:
      'Port 80 → port 443 → static → API → বিশেষ path (SSE, WebSocket)। এই ক্রমে বললে কিছু বাদ পড়ে না। Lesson-এর পুরো config-টা মনে রাখার মতো।',
    followUp: 'Why do you need proxy_http_version 1.1 and an empty Connection header for upstream keepalive?',
  },
  {
    id: 'debug-502',
    level: 'intermediate',
    question: 'Users report intermittent 502 and 504 errors from Nginx. How do you investigate?',
    spokenAnswer:
      'I start with the Nginx error log, because it says exactly what failed and for which upstream. "Connect failed, connection refused" means the app was not listening: a crash, a restart without a second instance, or a wrong port, which gives 502. "Upstream timed out while reading response header" means the app accepted but was too slow, which gives 504. Then I correlate with the access log, ideally with request time and upstream response time fields, and with the app logs and metrics around the same time: deploys, memory, event loop lag, slow database queries. Fixes include running at least two instances, graceful restarts, and aligning Nginx timeouts with the app\'s own timeouts.',
    explanation:
      'Error log-এর দুই বাক্য চিনে রাখো: "connect() failed … refused" = 502, "upstream timed out … reading response header" = 504। তারপর সময় মিলিয়ে app-এর log আর deploy দেখো।',
    followUp: 'What fields would you add to the access log format, and why?',
  },
  {
    id: 'rate-limit',
    level: 'intermediate',
    question: 'How does rate limiting work in Nginx, and what are its limits?',
    spokenAnswer:
      'You define a shared memory zone keyed by something like the client address, with a rate such as ten requests per second, and apply it in a location with limit_req. Nginx uses a leaky bucket: requests above the rate are delayed or, with a burst and nodelay, allowed up to the burst size and then rejected. I set limit_req_status to 429 because the default is 503. The limits are that the counters are per Nginx server, so with several Nginx machines each counts separately, the key must be the real client IP, so behind a CDN you need the real IP module, and it cannot do per-user or per-API-key business rules easily. For that you use an API gateway or a distributed rate limiter with Redis.',
    explanation:
      'কীভাবে (zone, rate, burst, nodelay, 429) আর সীমা (প্রতি server-এ আলাদা গোনা, আসল IP লাগে, ব্যবসার নিয়ম কঠিন)। Algorithm-এর বিস্তারিত M09-এ।',
    followUp: 'With rate=5r/s and burst=5 nodelay, what happens to 15 simultaneous requests?',
  },
  {
    id: 'zero-downtime',
    level: 'advanced',
    question: 'How do you deploy a new version of a Node.js app behind Nginx without downtime?',
    spokenAnswer:
      'Run at least two app instances in the upstream. Restart them one at a time: take one out or let it fail its connections, Nginx retries idempotent requests on the other instance, start the new version, check its health, then do the next one. The app should handle SIGTERM gracefully by stopping new connections and finishing in-flight requests. Process managers like PM2 in cluster mode or systemd with two services can automate this. For Nginx config changes, use nginx -t and a reload, which starts new workers while old workers finish their requests. Non-idempotent requests like POST are not retried automatically by Nginx, so graceful shutdown matters.',
    explanation:
      'দুই instance, একটা একটা করে restart, app-এর graceful shutdown, আর Nginx-এর নিজের reload। শেষ বাক্য (POST নিজে থেকে আবার পাঠায় না) দেখায় তুমি ঝুঁকিটা বোঝো।',
    followUp: 'How would this change with a cloud load balancer instead of Nginx?',
  },
];
