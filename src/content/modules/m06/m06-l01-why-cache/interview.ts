import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What is a cache and why does it make a system faster?',
    spokenAnswer:
      'A cache keeps the result of expensive work in a faster place, usually memory, so the next request can reuse it. The app looks in the cache first; on a hit it returns right away, on a miss it reads the database, returns the result and stores it for next time. It helps for three reasons: memory is much faster than a database query, a small set of items gets most of the reads, and those items change rarely. Besides latency, every hit is a query the database never has to run, so it also protects the database.',
    explanation:
      'দামি কাজের ফল memory-তে রাখা। Hit হলে সাথে সাথে উত্তর, miss হলে database থেকে এনে রাখা। কেন কাজ করে: memory দ্রুত, অল্প কয়েকটা জিনিসই বেশি পড়া হয়, বদলায় কম। Database-এর চাপও কমে।',
    followUp: 'What kind of data would you not cache?',
  },
  {
    id: 'layers',
    level: 'beginner',
    question: 'Where can caching happen in a typical web application?',
    spokenAnswer:
      'At almost every layer. The browser caches static files and some responses, a CDN caches content near the user, a reverse proxy like Nginx can cache whole HTTP responses, the application can cache objects in its own process memory or in a shared cache like Redis or Memcached, and the database has its own buffer pool on top of the operating system page cache. The closer the layer is to the user, the faster it is, but the less control you have over it once the data is there.',
    explanation:
      'Browser, CDN, reverse proxy, app-এর memory, Redis বা Memcached, database-এর buffer pool আর OS page cache। যত কাছে তত দ্রুত, তত কম নিয়ন্ত্রণ।',
    followUp: 'If the database already caches pages in memory, why add Redis?',
  },
  {
    id: 'hit-ratio',
    level: 'intermediate',
    question: 'Your cache hit ratio goes from 90% to 99%. How much does that help the database?',
    spokenAnswer:
      'It cuts database load by ten times, because the database only sees misses. At 8,000 queries per second, 90% hit means 800 queries reach the database, 99% means 80. So I prefer to talk about miss ratio: going from 10% to 1% is the real change. Latency improves too, but average latency can never drop below the cache lookup itself, because every request pays that even on a hit.',
    explanation:
      'Database শুধু miss দেখে। 10% miss থেকে 1%: চাপ 10 গুণ কম, 800 থেকে 80। গড় সময় cache-এর নিজের সময়ের নিচে নামে না।',
    followUp: 'Can a cache with a low hit ratio make things worse?',
  },
  {
    id: 'local-vs-shared',
    level: 'intermediate',
    question: 'Would you use an in-process cache or a shared cache like Redis?',
    spokenAnswer:
      'It depends on how many servers there are and how much stale or inconsistent data I can accept. An in-process cache is the fastest because there is no network hop, but each server keeps its own copy, so memory is multiplied, each server misses separately, and after an update different servers can return different values until their copies expire. It is also lost on every deploy. A shared cache keeps one copy that all servers see, survives app restarts and can be invalidated in one place, at the cost of a network round trip and another system to run. A common setup is a shared Redis as the main cache, plus a tiny in-process cache with a very short TTL for a few extremely hot, rarely changing keys.',
    explanation:
      'In-process: সবচেয়ে দ্রুত, কিন্তু প্রতি server-এ আলাদা copy, আলাদা মান, deploy-এ খালি। Shared: এক copy, এক জায়গায় মোছা, দামে network round trip। প্রায়ই দুটোই: Redis মূল, খুব গরম জিনিস ছোট মেয়াদে memory-তে।',
    followUp: 'How would you keep in-process caches on several servers in sync after an update?',
  },
  {
    id: 'what-not',
    level: 'intermediate',
    question: 'How do you decide what to cache?',
    spokenAnswer:
      'I look for data that is read often, changes rarely, is expensive to produce, and can be slightly stale without harm. Product details, category lists, computed aggregates and slow third party API responses are good candidates. I avoid caching things that must be exact at decision time, like stock at checkout or account balances; those I read from the database inside a transaction. I also skip data that is rarely read twice, because it only wastes memory and lowers the hit ratio. And before adding a cache I measure, because a slow query might really need an index.',
    explanation:
      'বারবার পড়া, কম বদলানো, বানাতে দামি, একটু পুরোনো চলে: cache করো। Checkout-এ stock বা balance না। একবার পড়া জিনিস না। আগে মাপো, হয়তো index-ই সমাধান।',
    followUp: 'Where would you put the stock count shown on a product page?',
  },
  {
    id: 'costs',
    level: 'advanced',
    question: 'What are the risks of relying heavily on a cache?',
    spokenAnswer:
      'The first is stale data: the cache does not see database changes by itself, so I need expiry and invalidation and an agreed limit on how stale each kind of data may be. The second is limited memory, so I need an eviction policy. The biggest operational risk is a cold or failed cache: if the cache restarts or a deploy empties it, every request becomes a miss, and if the database was sized assuming a high hit ratio it can be overloaded. For example 8,000 queries per second on replicas that handle 5,000 is 160% load. So I keep the database able to survive a cold cache, or warm the cache and limit how many misses reach the database at once. Finally, a shared cache is one more system that can fail and must be monitored.',
    explanation:
      'পুরোনো data: মেয়াদ আর invalidation। সীমিত memory: eviction। সবচেয়ে বড় বিপদ খালি cache: সব miss, database-এ 160% চাপ। তাই database-কে খালি cache-এ টিকে থাকার মতো রাখো, বা আগে cache ভরো আর একসাথে কয়টা miss যাবে তা সীমিত করো।',
    followUp: 'What happens when a very popular key expires while thousands of users request it?',
  },
];
