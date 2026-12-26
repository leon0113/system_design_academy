import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-pool',
    level: 'beginner',
    question: 'What is a connection pool and why do we need it?',
    spokenAnswer:
      'Opening a database connection is expensive: a TCP handshake, a TLS handshake, authentication, and in PostgreSQL a new server process per connection. Databases also accept only a limited number of connections, by default about one hundred in PostgreSQL. A pool keeps a few connections open, lends one to each request and takes it back afterwards. When all are busy, new requests wait in a queue. So requests skip the connection setup, and the database sees a small, stable number of connections.',
    explanation:
      'Connection খোলা দামি আর database-এর সীমা আছে। Pool কয়েকটা খুলে রাখে, ধার দেয়, ফেরত নেয়; সব ব্যস্ত হলে queue।',
    followUp: 'What happens when the pool is exhausted?',
  },
  {
    id: 'sizing',
    level: 'intermediate',
    question: 'How do you size a connection pool?',
    spokenAnswer:
      'I start with Little’s law: busy connections equal requests per second times how long each request holds a connection. For 400 requests per second at 20 milliseconds that is 8, so a pool of 10 to 12 leaves room for bursts. Then I check the total: processes times pool size, including autoscaling, rolling deploys and background jobs, must stay below the database limit. And I keep active connections on the database side close to what its cores can run, a common starting point being about twice the core count, then I confirm with a load test. A bigger pool does not make the database faster.',
    explanation:
      "Little's law: হার × hold time। মোট = process × pool, deploy আর autoscaling সহ, সীমার নিচে। Database-এ সক্রিয় connection core-এর কাছাকাছি; load test দিয়ে নিশ্চিত।",
    followUp: 'Why can adding connections make latency worse?',
  },
  {
    id: 'autoscale',
    level: 'intermediate',
    question: 'After autoscaling from 4 to 15 servers, the app starts failing with "too many clients". What happened and how do you fix it?',
    spokenAnswer:
      'Each server process has its own pool, so total connections grow with the number of servers. Four servers with pools of ten used forty connections; fifteen use a hundred and fifty, which is above PostgreSQL’s default limit of one hundred, and a rolling deploy can double it again. Short term, I would size the per-process pool from the maximum number of processes. The better fix is an external pooler like PgBouncer in transaction mode, so thousands of client connections share a few dozen real database connections. I would also make sure the pool has an acquire timeout so requests fail fast instead of piling up.',
    explanation:
      'প্রতি process-এর নিজের pool, তাই মোট server-এর সাথে বাড়ে। সর্বোচ্চ process দিয়ে pool ভাগ, অথবা PgBouncer transaction mode; সাথে acquire timeout।',
    followUp: 'What breaks when you switch to transaction pooling?',
  },
  {
    id: 'leak',
    level: 'intermediate',
    question: 'How would you detect and prevent a connection leak in a Node.js service?',
    spokenAnswer:
      'The symptom is a service that gets slower over hours and then times out everything while the database is nearly idle, and a restart fixes it. I would watch pool metrics such as total, idle and waiting counts, and on the database side look at pg_stat_activity for idle or idle in transaction sessions. To prevent it, every manual checkout is followed immediately by try and a release in finally, or better, I use pool.query for single statements and one shared transaction helper so nobody writes the checkout logic by hand. Timeouts like idle_in_transaction_session_timeout limit the damage.',
    explanation:
      'লক্ষণ: ধীরে ধীরে অচল, database অলস, restart-এ ঠিক। Pool metrics আর pg_stat_activity দেখো। Fix: finally-তে release, pool.query, একটা transaction helper, timeout।',
    followUp: 'Why is idle in transaction worse than an idle connection?',
  },
  {
    id: 'pgbouncer',
    level: 'advanced',
    question: 'Explain PgBouncer’s pool modes and the trade-offs of transaction mode.',
    spokenAnswer:
      'In session mode a real connection belongs to a client for as long as it stays connected, which is safest but saves little. In transaction mode a real connection is assigned only for the duration of one transaction, so many clients share a few connections, which is what most web apps want. Statement mode returns the connection after every statement and forbids multi-statement transactions. The cost of transaction mode is that session state does not survive between transactions: SET, LISTEN, session-level advisory locks, SQL-level PREPARE, WITH HOLD cursors and session temp tables do not work. Use SET LOCAL and transaction-level advisory locks instead, and enable protocol-level prepared statement support if the driver relies on it.',
    explanation:
      'Session: client যতক্ষণ, ততক্ষণ। Transaction: শুধু এক transaction। Statement: প্রতি statement। Transaction mode-এ session state টেকে না; SET LOCAL আর xact advisory lock ব্যবহার করো।',
    followUp: 'How would you handle LISTEN/NOTIFY if you use transaction pooling?',
  },
  {
    id: 'serverless',
    level: 'advanced',
    question: 'Why are database connections a problem in serverless functions, and what would you do?',
    spokenAnswer:
      'Every concurrent function instance is a separate process with its own connections, and the platform may run hundreds of instances during a spike, so even a pool of one per instance can exceed the database limit. Frozen instances can also leave connections open. I would create the client outside the handler so warm invocations reuse it, keep the per-instance pool at one or two, and put an external pooler or a managed proxy in front of the database, or use a provider’s HTTP-based driver. I would also set short timeouts so stuck connections are cleaned up.',
    explanation:
      'প্রতি instance আলাদা process; ভিড়ে শত শত instance। Handler-এর বাইরে client, ছোট pool, বাইরের pooler বা HTTP driver, ছোট timeout।',
    followUp: 'How does this change the way you would design a write-heavy endpoint?',
  },
];
