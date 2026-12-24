import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'define',
    level: 'beginner',
    question: 'What is the difference between a stateful and a stateless service?',
    spokenAnswer:
      'A stateful server remembers client data from one request to the next, for example a login session in its own memory, so that client has to keep coming back to the same server. A stateless server keeps nothing about the client between requests. Everything it needs comes with the request or from a shared store such as Redis or a database. That means any copy of the server can handle any request.',
    explanation:
      'মূল বাক্য: "any copy can handle any request"। আর বলো stateless মানে system-এ state নেই এমন না; state শুধু app server থেকে সরে shared store-এ গেছে।',
    followUp: 'Where does the state go in a stateless design?',
  },
  {
    id: 'why',
    level: 'beginner',
    question: 'Why do we want a stateless web tier?',
    spokenAnswer:
      'Because it makes horizontal scaling and failure handling straightforward. The load balancer can send a request to any server. I can add servers during a traffic spike or remove them later without logging anyone out. A crashed server or a rolling deploy loses nothing important. And auto scaling becomes possible, because new servers are useful the moment they start.',
    explanation:
      'চারটা লাভ: যেকোনো server-এ request, server যোগ-বাদ, crash বা deploy-এ কিছু হারায় না, আর auto scaling।',
    followUp: 'What new component does this introduce, and what are its risks?',
  },
  {
    id: 'sticky',
    level: 'intermediate',
    question: 'Why not just use sticky sessions?',
    spokenAnswer:
      'Sticky sessions are a quick fix, but they keep the server stateful. If that server crashes or restarts for a deploy, all its users lose their sessions. Load can become uneven, because some busy users stay pinned to one server. When I add servers, existing users do not move to them, and removing a server logs people out. They are acceptable as a temporary step or for connections that are stateful by nature, like WebSockets, but I would not rely on them for sessions.',
    explanation:
      'Sticky session-কে খারাপ না বলে "অর্ধেক সমাধান" বলো, আর কোথায় চলে (অস্থায়ী, বা WebSocket-এর মতো স্বভাবতই stateful connection) সেটাও বলো।',
    followUp: 'How does a load balancer implement stickiness?',
  },
  {
    id: 'session-store',
    level: 'intermediate',
    question: 'How would you implement shared sessions for a Node.js app running on several servers?',
    spokenAnswer:
      'After login I generate a long random session id and send it in an HTTP-only, secure cookie. The session data, the user id and anything small I need, goes into Redis under that id with a time to live, for example a few hours, which I extend on activity. Every server reads the cookie, fetches the session from Redis, and that lookup is well under a millisecond inside the data center. On logout I delete the key, so the session ends immediately. Larger data like the cart can live in Redis or the database, keyed by user.',
    explanation:
      'ধাপগুলো বলো: random id → HttpOnly cookie → Redis-এ TTL সহ → প্রতিটা server পড়ে → logout-এ মুছে ফেলা। Express-এ express-session আর একটা Redis store এই কাজ করে।',
    followUp: 'What happens to logged-in users if Redis goes down?',
  },
  {
    id: 'jwt',
    level: 'intermediate',
    question: 'Would you use JWTs instead of a session store?',
    spokenAnswer:
      'It depends. A JWT puts the state in the client as a signed token, so any server can verify it with the secret or public key and there is no lookup. That works well across many services. The trade-off is revocation: a stolen or outdated token stays valid until it expires, unless I keep a deny list, which is shared state again. Tokens also get bigger as you add claims, and the content is readable, so nothing secret goes inside. For a typical web shop with logout and role changes, I would use server-side sessions in Redis, or short-lived JWTs with refresh tokens if several services need to verify users.',
    explanation:
      'এক কথায় "JWT ভালো" বা "খারাপ" না বলে trade-off বলো: lookup নেই বনাম বাতিল করা কঠিন। পুরো আলোচনা M14-এ।',
    followUp: 'How do short-lived access tokens and refresh tokens help with revocation?',
  },
  {
    id: 'hidden-state',
    level: 'advanced',
    question: 'Besides sessions, what other state hides in a typical web server?',
    spokenAnswer:
      'Uploaded files on the local disk, which should go to object storage. In-memory counters, like rate limits, which become wrong when each server counts separately; they belong in Redis. Scheduled jobs inside the app, which run once per server and send duplicate emails, so I use a lock or a separate scheduler. In-memory caches are fine as long as they are only a cache and short-lived, because each server may have a slightly different copy. And WebSocket connections are stateful by nature, so messaging between users on different servers needs a pub-sub layer.',
    explanation:
      'তালিকাটা বলতে পারলে বোঝায় তুমি production-এ এটা দেখেছ: file, counter, scheduled job, local cache, WebSocket। প্রতিটার পাশে সমাধানটা বলো।',
    followUp: 'How would you make sure a nightly job runs exactly once across ten servers?',
  },
];
