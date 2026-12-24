import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'difference',
    level: 'beginner',
    question: 'What is the difference between vertical and horizontal scaling?',
    spokenAnswer:
      'Vertical scaling, or scaling up, means giving one machine more CPU, memory or faster disks. Horizontal scaling, or scaling out, means adding more machines and spreading the load across them, usually with a load balancer in front. Vertical is simpler because nothing in the code changes, but it has a ceiling and one machine is a single point of failure. Horizontal has almost no ceiling and survives a machine failure, but the app has to be stateless and there are more machines to run.',
    explanation:
      'চারটা কথা বললেই উত্তর পূর্ণ: দুটোর সংজ্ঞা, vertical-এর সুবিধা (code বদলায় না), vertical-এর দুটো সীমা (ceiling আর single point of failure), আর horizontal-এর দাম (stateless হতে হয়, বেশি machine চালাতে হয়)। Interviewer শুধু সংজ্ঞা শুনতে চায় না, trade-off শুনতে চায়।',
    followUp: 'Which one would you pick for a new product with 1,000 users, and why?',
  },
  {
    id: 'when-vertical',
    level: 'beginner',
    question: 'When is vertical scaling the right choice?',
    spokenAnswer:
      'When the load still fits on one machine with some headroom, scaling up is usually the best first step. It needs no code change and keeps operations small. It is also the common first choice for stateful parts like the main database, because distributing data is much harder than adding app servers. I would still keep a second machine or a replica if downtime is not acceptable.',
    explanation:
      'মূল কথা: শুরুতে আর stateful অংশে (database) scale up। শেষের বাক্যটা গুরুত্বপূর্ণ: vertical বেছে নিলেও availability-র জন্য একটা backup ভাবতে হয়, নইলে interviewer single point of failure ধরবে।',
    followUp: 'How do you know that you are close to the limit of one machine?',
  },
  {
    id: 'vertical-limits',
    level: 'intermediate',
    question: 'What are the limits of vertical scaling?',
    spokenAnswer:
      'First, there is a hard ceiling: you cannot buy a bigger machine than the biggest one. Second, performance does not grow in a straight line with cores, because shared parts like locks and memory bandwidth become the bottleneck, so cost per request goes up near the top. Third, one machine is a single point of failure, and resizing it often needs a restart, which means downtime. Finally, the software has to be able to use the extra cores at all; a single Node.js process mostly uses one core.',
    explanation:
      'চারটা সীমা মনে রাখো: ceiling, খরচ বনাম লাভ কমে যাওয়া, single point of failure আর resize-এর downtime, আর software বাড়তি core ব্যবহার করতে পারে কিনা। শেষ পয়েন্টে Node.js-এর উদাহরণ দিলে বোঝা যায় তুমি বাস্তবে কাজ করেছ।',
    followUp: 'How would you use all 16 cores of a machine with a Node.js API?',
  },
  {
    id: 'before-scale-out',
    level: 'intermediate',
    question: 'What must change in an application before you can scale it horizontally?',
    spokenAnswer:
      'Any server must be able to handle any request, so the servers have to be stateless. Sessions move from server memory to a shared store like Redis or the database, uploaded files go to object storage instead of the local disk, and scheduled jobs must not run on every copy at once. Each server also needs a health check endpoint so the load balancer can stop sending traffic to a broken one. Configuration comes from environment variables, so every copy is identical.',
    explanation:
      'এক কথায়: server-এর নিজের কাছে কিছু রাখা যাবে না। তারপর উদাহরণ দাও: session, uploaded file, cron job, health check, config। Stateless-এর পুরো ব্যাখ্যা পরের lesson-এ আছে; interview-এ এই তালিকাটা বললেই বোঝা যায় তুমি সমস্যাটা জানো।',
    followUp: 'What breaks if sessions stay in server memory and you add a second server?',
  },
  {
    id: 'how-many-servers',
    level: 'intermediate',
    question: 'How do you decide how many app servers you need for a sale event?',
    spokenAnswer:
      'I start with the expected peak requests per second and the measured capacity of one server from a load test at an acceptable p95 latency. I do not plan to run servers at 100 percent, so I divide by capacity times a target utilization, for example 70 percent, and round up. Then I add at least one spare server so the system survives a failure. For 2,000 requests per second and 500 per server, that is 2,000 divided by 350, which is about 5.7, so 6, plus 1 spare, so 7 servers. Then I check that the database can handle the extra connections.',
    explanation:
      'ধাপগুলো বলো: peak অনুমান, এক server-এর মাপা capacity, 70% target, ceil, তারপর N+1। একটা সংখ্যা দিয়ে হিসাব করে দেখালে উত্তর অনেক শক্ত হয়। শেষে database connection-এর কথা তুললে বোঝায় তুমি পরের bottleneck দেখতে পাও।',
    followUp: 'Seven servers each open a pool of 10 database connections. What could go wrong at 15 servers?',
  },
  {
    id: 'node-at-100',
    level: 'advanced',
    question: 'Your Node.js API runs on one 4-core VM and hits 100% CPU at peak. Walk me through how you would scale it.',
    spokenAnswer:
      'First I would check what is actually at 100 percent: if it is one core, the single Node process is the limit, so I would run one process per core with the cluster module or PM2. That is a cheap win on the same machine. If all cores are busy, I would profile for hot code paths and add caching where it is safe. Then I would put two or more identical instances behind a load balancer, which also removes the single point of failure. Before that, I would make the app stateless and add a health check. Finally, I would watch the database, because more app servers mean more queries and more connections.',
    explanation:
      'ভালো উত্তরের ক্রম: আগে মাপো (একটা core নাকি সব), তারপর একই machine-এ সব core ব্যবহার, তারপর code বা cache, তারপর horizontal আর stateless। শেষে database-এর কথা। Interviewer দেখতে চায় তুমি অন্ধভাবে machine কেনো না, আগে কারণ খোঁজো।',
    followUp: 'How would you know whether the database or the app server is the bottleneck?',
  },
  {
    id: 'database-scale-up',
    level: 'advanced',
    question: 'Many systems scale out the app tier but keep the database on one big machine. Why?',
    spokenAnswer:
      'App servers are stateless, so adding copies is cheap. A database holds state: if you split it across machines, you have to keep copies in sync, decide what happens when the network fails between them, and handle queries that touch data on several machines. That is a lot of extra complexity. So the usual path is to scale the database up first, then add read replicas, and only shard when one machine cannot hold the writes or the data. Managed and distributed databases make this easier today, but the trade-off still exists.',
    explanation:
      'মূল কারণ: state। Data কয়েক machine-এ গেলে sync, failure আর query কয়েক machine জুড়ে চালানোর সমস্যা আসে, যেগুলো M05 আর M10-এ বিস্তারিত আছে। ক্রমটা বলো: scale up → read replica → sharding। শেষ বাক্যে বর্তমান tools-এর কথা বললে উত্তরটা আধুনিক শোনায়।',
    followUp: 'What is the first sign that you need to shard instead of buying a bigger database machine?',
  },
];
