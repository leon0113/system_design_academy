import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'compare',
    level: 'beginner',
    question: 'Explain round robin, least connections and IP hash.',
    spokenAnswer:
      'Round robin sends each new request to the next server in a fixed rotation. It is cheap and fair when servers and requests are similar. Least connections sends the request to the server with the fewest requests currently in flight, so it adapts when some requests are slow or some servers are weaker. IP hash hashes the client IP and always maps the same client to the same server, which gives simple stickiness and cache locality, but it can be uneven, for example when many users share one NAT address, and most clients move when the number of servers changes.',
    explanation:
      'Round robin: পালা করে, সমান server আর সমান request-এ ভালো। Least connections: যার কাছে কম কাজ চলছে, আলাদা আকারের request-এ ভালো। IP hash: একই client একই server, তবে NAT-এ অসমান, আর N বদলালে বেশিরভাগ সরে।',
    followUp: 'Which one is the default in Nginx, and how do you change it?',
  },
  {
    id: 'weighted',
    level: 'beginner',
    question: 'Your pool has two new servers and one older server with half the capacity. How do you balance it?',
    spokenAnswer:
      'With plain round robin the old server gets a third of the traffic, which is more than it can handle, and its queue grows. I would either give weights in proportion to capacity, for example 2, 2 and 1, so it gets 20 percent, or use least connections, which naturally sends it less because its requests stay in flight longer. A good weighted round robin uses the smooth method, so the heavier servers do not get bursts of consecutive requests.',
    explanation:
      'পুরনো server-এ round robin মানে 33%, ক্ষমতার বেশি। Weight 2:2:1 দিলে 20%; least connections নিজে থেকেই কম পাঠায়। Smooth পদ্ধতিতে টানা ঢল হয় না।',
    followUp: 'What happens if the weights are wrong after a server is upgraded?',
  },
  {
    id: 'blackhole',
    level: 'intermediate',
    question: 'What can go wrong with least connections?',
    spokenAnswer:
      'Three things. First, a server that fails fast, for example returning 500 in two milliseconds, always looks idle, so least connections sends it most of the traffic and the error rate goes up. You need health checks or outlier detection that removes servers on errors. Second, a new server starts with zero connections and gets flooded while its caches are cold, so you use slow start. Third, with many load balancer instances each counts only its own connections, so the picture is partial; techniques like power of two choices handle that well.',
    explanation:
      'দ্রুত ভাঙা server খালি দেখায় আর বেশি request পায়; health check আর error দেখে বাদ লাগে। নতুন server-এ ঢল; slow start। অনেক load balancer আলাদা হিসাব রাখে।',
    followUp: 'How would you detect the fast-failing server automatically?',
  },
  {
    id: 'p2c',
    level: 'intermediate',
    question: 'What is the power of two choices, and why do proxies like Envoy use it?',
    spokenAnswer:
      'Instead of scanning all servers for the least loaded one, the balancer picks two servers at random and sends the request to the less loaded of the two. In practice this gives load almost as even as full least connections. It avoids the herd effect, where many balancers with slightly stale information all pick the same idle server at the same moment, and it costs constant time per request. Envoy uses it for its least request policy by default.',
    explanation:
      'দুটো random server, তার মধ্যে কম ব্যস্তটা। ভাগ প্রায় least connections-এর মতো, কিন্তু অনেক load balancer একসাথে একই server-এ ঝাঁপায় না।',
    followUp: 'Why not pick three or more servers?',
  },
  {
    id: 'remap',
    level: 'intermediate',
    question: 'You use hash(client IP) mod N. What happens when you add a server, and how do you fix it?',
    spokenAnswer:
      'Changing N changes the result of the modulo for most keys. Going from 3 to 4 servers, only about a quarter of clients keep their server, so about 75 percent move. If the hash was used for stickiness or cache locality, most sessions or cache hits are lost at once. Consistent hashing fixes this: servers and keys are placed on a ring, and each key goes to the next server on the ring, so adding one server moves only about one Nth of the keys. Nginx supports this with the hash directive and the consistent parameter.',
    explanation:
      '% N-এ N বদলালে প্রায় সবার ফল বদলায়: 3 থেকে 4-এ প্রায় 75% সরে। Consistent hashing-এ শুধু প্রায় 1/N সরে; বিস্তারিত M10-এ।',
    followUp: 'Why does consistent hashing use virtual nodes?',
  },
  {
    id: 'choose',
    level: 'advanced',
    question: 'How would you choose a load balancing algorithm for an e-commerce API where checkout and report exports are much slower than product reads?',
    spokenAnswer:
      'Because request durations vary a lot, I would not use plain round robin. I would use least outstanding requests, or power of two choices if there are many balancer instances, so slow exports do not pile up behind each other on one server. I would pair it with health checks and error-based ejection, so a fast-failing server cannot attract traffic, and slow start for new servers. If exports are heavy enough I would move them to a separate pool or a background queue, so they cannot hurt product reads at all. I would avoid IP hash unless I really need locality, and keep the app stateless so any server can serve any request.',
    explanation:
      'আলাদা আকারের request: least outstanding requests বা power of two choices, সাথে health check, error দেখে বাদ, slow start। খুব ভারী কাজ আলাদা pool বা queue-তে। App stateless রাখো, IP hash এড়াও।',
    followUp: 'How would you measure whether the algorithm change helped?',
  },
];
