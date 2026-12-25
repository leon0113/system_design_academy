import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What is a sticky session and how does a load balancer implement it?',
    spokenAnswer:
      'A sticky session means the load balancer sends all requests from one client to the same backend server. The common way is a cookie: on the first request the balancer picks a server normally and adds its own cookie that identifies that server, and later requests with that cookie go to the same server as long as it is healthy. Other ways are reading the application session cookie, or hashing the client IP or a header such as a user id. If the chosen server goes away, the balancer picks a new one and rewrites the cookie.',
    explanation:
      'একই client-এর সব request একই server-এ। সাধারণত load balancer নিজের cookie বসায়, পরে সেটা দেখে পাঠায়। অন্য উপায়: app-এর cookie, IP hash, header-এর hash। Server বাদ পড়লে নতুন server আর নতুন cookie।',
    followUp: 'What is the difference between a load balancer cookie and an application cookie?',
  },
  {
    id: 'cost',
    level: 'intermediate',
    question: 'Why is relying on sticky sessions for login state considered a weak design?',
    spokenAnswer:
      'Because the state still lives on one server. When that server crashes, is scaled in, or is restarted by a deploy, its users lose their sessions; a rolling deploy logs out everyone unless you drain for the whole session lifetime, which makes deploys take hours. Load becomes uneven because heavy users stay where they are, and a newly added server only gets new sessions, so it relieves the busy servers slowly. It also blocks better balancing like least outstanding requests. Moving sessions to a shared store like Redis, or to signed tokens, removes all of these problems.',
    explanation:
      'State এখনো একটা server-এ: crash, scale in আর deploy-এ session যায়; drain করে বাঁচাতে গেলে deploy ঘণ্টা ধরে। ভার অসমান, নতুন server ধীরে ভাগ পায়। সমাধান shared store বা signed token।',
    followUp: 'How long would a rolling deploy take if you wanted to keep every session?',
  },
  {
    id: 'iphash',
    level: 'intermediate',
    question: 'Why is IP-based stickiness usually worse than cookie-based stickiness?',
    spokenAnswer:
      'Many users can share one public IP behind a NAT, like a mobile operator or an office, so one server gets a big chunk of traffic. A user can also change IP, for example moving from Wi-Fi to mobile data, and lose their server. And with a simple hash modulo the number of servers, removing or adding one server remaps most clients, so a single crash can log out about two thirds of users instead of one third. Cookies identify the browser itself and only the crashed server users are affected. IP stickiness is mainly useful at layer four, where the balancer cannot see cookies.',
    explanation:
      'NAT-এ অনেক user এক IP, তাই অসমান। Wi-Fi থেকে mobile-এ গেলে IP বদলায়। % N-এ একটা server গেলে প্রায় দুই-তৃতীয়াংশ সরে। Cookie browser-কে চেনে। IP hash মূলত L4-এ, যেখানে cookie দেখা যায় না।',
    followUp: 'How would consistent hashing change the crash case?',
  },
  {
    id: 'websocket',
    level: 'intermediate',
    question: 'Do WebSockets need sticky sessions?',
    spokenAnswer:
      'A single WebSocket is one long TCP connection, so all its messages already go to the same server without any stickiness. Stickiness matters when one logical connection is made of several HTTP requests, like Socket.IO with long polling, where the handshake and the later polls must reach the same server. Either enable sticky sessions for that, or use the WebSocket transport only. Either way, when a connection drops the client reconnects to any server, so servers must share state through something like Redis pub/sub rather than depend on stickiness.',
    explanation:
      'একটা WebSocket নিজেই এক TCP connection, তাই একই server-এ থাকে। Stickiness লাগে যখন এক logical connection কয়েকটা HTTP request-এ, যেমন Socket.IO-র long polling। Reconnect যেকোনো server-এ হয়, তাই state Pub/Sub দিয়ে ভাগ করতে হয়।',
    followUp: 'How do you route a message to a user connected to another server?',
  },
  {
    id: 'soft',
    level: 'advanced',
    question: 'What is the difference between hard and soft affinity, and when is soft affinity useful?',
    spokenAnswer:
      'Hard affinity means correctness depends on reaching the same server: if the user lands elsewhere, something breaks, like a lost session. Soft affinity means the same server is preferred only for performance, for example because it has that user or that key in a local cache, but any server can still answer correctly by fetching from the shared source. Soft affinity is useful for local caches, warm connection pools or model caches. I would use consistent hashing on a user id or key so that adding or removing a server moves only a small share, and I would never let correctness depend on it.',
    explanation:
      'কঠিন: অন্য server-এ গেলে কিছু ভাঙে। নরম: একই server শুধু দ্রুততার জন্য, যেকোনো server ঠিক উত্তর দিতে পারে। Local cache-এ কাজের; consistent hashing দিয়ে, আর ঠিক থাকা কখনো এর ওপর নির্ভর করবে না।',
    followUp: 'How would you measure whether soft affinity actually helps?',
  },
  {
    id: 'migrate',
    level: 'advanced',
    question: 'An old app keeps sessions in memory behind sticky sessions. How do you move it to a shared store without logging everyone out?',
    spokenAnswer:
      'I would do it in steps. First deploy a version that writes every session both to memory and to Redis, and reads from memory first, falling back to Redis. Keep stickiness on. After one full session lifetime, every active session exists in Redis too. Then deploy a version that reads only from Redis, and turn stickiness off. A crash or deploy no longer logs anyone out, and I can switch the algorithm to least outstanding requests. Before that, I would size and replicate Redis, set a TTL on sessions, and add timeouts so a slow Redis does not stall every request.',
    explanation:
      'ধাপে ধাপে: প্রথমে memory আর Redis দুই জায়গায় লেখো, পড়ো memory থেকে, না পেলে Redis থেকে; sticky চালু রাখো। এক session-এর পুরো মেয়াদ পরে শুধু Redis থেকে পড়ো, sticky বন্ধ করো। Redis-এর copy, TTL আর timeout আগে ঠিক করো।',
    followUp: 'What new failure mode does the shared store introduce?',
  },
];
