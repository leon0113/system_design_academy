import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'why-separate',
    level: 'beginner',
    question: 'Your app and database run on one server. Why would you move the database to its own server?',
    spokenAnswer:
      'Because they compete for the same CPU, memory and disk. A heavy query slows down every API request, and if I want more memory for the database I have to resize the whole machine. On separate servers, the web tier and the data tier can be sized and scaled independently: the app server gets CPU for requests, and the database server gets lots of RAM and fast disks. It is also the first step toward running several app servers, because they can all share one database.',
    explanation:
      'তিনটা কথা: resource-এর টানাটানি বন্ধ, আলাদা করে বড় করা, আর একাধিক app server-এর পথ খোলা। Web tier আর data tier শব্দ দুটো ব্যবহার করো।',
    followUp: 'What does this change cost you?',
  },
  {
    id: 'costs',
    level: 'beginner',
    question: 'What are the downsides of moving the database to a separate machine?',
    spokenAnswer:
      'Every query now crosses the network, which adds roughly half a millisecond in the same data center, so pages that run many small queries get noticeably slower. Opening connections is more expensive, so I need connection pooling. There is one more machine to pay for, secure, monitor and back up. And availability does not improve by itself: now either machine failing takes the shop down.',
    explanation:
      'Network round trip, connection-এর খরচ, বাড়তি machine-এর খরচ আর দেখাশোনা, আর availability না বাড়া। শেষেরটা বললে বোঝায় তুমি পরের ধাপ (replica) জানো।',
    followUp: 'How would you reduce the network cost of a page with forty queries?',
  },
  {
    id: 'sizing',
    level: 'intermediate',
    question: 'How would you choose the hardware for the app server and the database server?',
    spokenAnswer:
      'They need different things. A Node.js app server is mostly CPU and a modest amount of memory, and it should hold no important state, so I can replace it any time. The database wants enough RAM to keep its working set, the frequently read data and indexes, in memory, plus fast disks with steady throughput, because a query that goes to disk is far slower than one served from memory. So I would usually give the database the larger machine and the better storage, then confirm with real metrics like cache hit ratio and disk wait.',
    explanation:
      'মূল শব্দ working set: যে data সবচেয়ে বেশি পড়া হয় তা RAM-এ আঁটা দরকার। App server-এর CPU, database-এর RAM আর disk।',
    followUp: 'What metric tells you the database needs more memory?',
  },
  {
    id: 'security',
    level: 'intermediate',
    question: 'How do you secure the connection between the app server and a separate database server?',
    spokenAnswer:
      'I keep the database in a private network with no public address, and a firewall rule that only allows the app servers to reach the database port. The credentials come from environment variables or a secrets manager, never from the code. The database user for the app gets only the permissions it needs. And if traffic leaves a fully trusted network, I turn on TLS for the database connection.',
    explanation:
      'স্তরে স্তরে: network-এ পৌঁছানোই বন্ধ, তারপর firewall, তারপর password code-এর বাইরে, তারপর কম অধিকার, তারপর TLS। একটার ওপর ভরসা না করে কয়েকটা।',
    followUp: 'How would a developer connect to that database for debugging?',
  },
  {
    id: 'managed',
    level: 'intermediate',
    question: 'Would you run the database yourself on a virtual machine or use a managed database service?',
    spokenAnswer:
      'For a small team I would usually start with a managed service such as a managed PostgreSQL or MongoDB offering from a cloud provider. It handles backups, minor version updates, failover options and monitoring, which are easy to get wrong and take time. It costs more per unit of hardware and gives less control over configuration and versions. Running it myself makes sense when I have the operations skills, need settings the service does not allow, or the cost difference at large scale justifies the work.',
    explanation:
      'দুই দিকই বলো: managed-এ সময় বাঁচে আর ভুলের সুযোগ কমে, কিন্তু দাম বেশি আর নিয়ন্ত্রণ কম। Provider-এর নির্দিষ্ট feature বা দামের দাবি না করে নীতিটা বলো।',
    followUp: 'What would you check before trusting the managed service’s backups?',
  },
  {
    id: 'failure-modes',
    level: 'advanced',
    question: 'The app suddenly cannot reach the database. How do you tell what is wrong?',
    spokenAnswer:
      'The error itself tells me a lot. Connection refused comes back fast and means the machine answered but nothing is listening on that port, so the database process is probably down or on another port. A timeout means nothing answered at all, which points to the network: a firewall rule, a wrong IP, a routing problem, or a machine that is completely down. An authentication error means the network is fine but the credentials or permissions are wrong. I would also set short connect timeouts and a readiness check, so the app reports the problem instead of hanging every request.',
    explanation:
      'Refused, timeout আর auth error তিনটা আলাদা সমস্যা দেখায়। Lesson-এর code-এ দেখেছ refused কয়েক ms-এ আসে, timeout পুরো সময় অপেক্ষা করায়। এই পার্থক্য বলতে পারা production অভিজ্ঞতার লক্ষণ।',
    followUp: 'Why is a long connect timeout dangerous for the whole app, not just for one request?',
  },
];
