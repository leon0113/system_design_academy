import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'units',
    level: 'beginner',
    question: 'Quickly convert: how many bytes are 1 KB, 1 MB, 1 GB, 1 TB, 1 PB?',
    spokenAnswer:
      'In powers of two they are 2 to the 10, 20, 30, 40 and 50 bytes. For estimation I round them to powers of ten: a thousand, a million, a billion, a trillion and a quadrillion bytes. The rounding error is under ten percent even at terabytes, which does not matter for a back-of-the-envelope estimate.',
    explanation:
      '2-এর ঘাত আর 10-এর ঘাত দুটোই বলো, আর বলো কেন গোল করা চলে। বাংলায় মনে রাখার জন্য: MB ≈ 10 লাখ, GB ≈ 100 কোটি, TB ≈ 1 লাখ কোটি byte।',
    followUp: 'How much space do one million records of one kilobyte each take?',
  },
  {
    id: 'latency-ladder',
    level: 'beginner',
    question: 'Rank these by latency: reading from RAM, reading from SSD, a round trip in the same data center, and a round trip to another continent.',
    spokenAnswer:
      'RAM is fastest, around a hundred nanoseconds for a single read. A random read from an SSD is around a hundred microseconds, about a thousand times slower. A round trip inside a data center is in the hundreds of microseconds to half a millisecond. A round trip to another continent is tens to hundreds of milliseconds, limited by the speed of light. The exact numbers change with hardware, but each step is roughly an order of magnitude or more.',
    explanation:
      'সঠিক সংখ্যার চেয়ে ক্রম আর গুণের পার্থক্য জরুরি: ns → µs → ms। শেষে বলো সংখ্যা hardware-এ বদলায়, এতে বোঝা যায় তুমি মুখস্থের বাইরে বোঝো।',
    followUp: 'What design decisions follow from this ladder?',
  },
  {
    id: 'speed-of-light',
    level: 'intermediate',
    question: 'Our users are in Bangladesh and our servers are in the US. Can we fix the slow page loads with faster servers?',
    spokenAnswer:
      'Not fully. Light in fiber travels about two hundred thousand kilometers per second, so a twelve and a half thousand kilometer distance means at least about a hundred and twenty five milliseconds per round trip, and real routes are longer. Opening a connection, the TLS handshake and the first request take several round trips, so we lose hundreds of milliseconds before the server does any work. The fix is to move closer: a region nearby, a CDN for static files, and fewer round trips through connection reuse.',
    explanation:
      'পদার্থবিদ্যার সীমা হিসাব করে দেখাও: 2 × 12,500 ÷ 2,00,000 = 0.125 s। তারপর কয়েকটা round trip-এর কথা, শেষে সমাধান: কাছে যাও, CDN, connection reuse।',
    followUp: 'Which parts of an e-commerce site can be served from a CDN?',
  },
  {
    id: 'bangla-utf8',
    level: 'intermediate',
    question: 'Our product catalogue is mostly in Bangla. Does that change storage or bandwidth estimates?',
    spokenAnswer:
      'Yes. In UTF-8, ASCII characters take one byte but Bengali characters take three. So a three hundred character Bangla description is about nine hundred bytes instead of three hundred. That triples text storage, index size and response size for text fields. Also, if JSON is serialized with ASCII escaping, each Bengali character becomes a six byte escape sequence, so we should send raw UTF-8 and compress responses.',
    explanation:
      'এটা অনেকে জানে না, তাই বললে আলাদা করে চোখে পড়ে। 1 বনাম 3 byte, আর JSON-এ escape করলে 6 byte। সমাধান: raw UTF-8 আর compression।',
    followUp: 'Does gzip help more for Bangla text or for English text?',
  },
  {
    id: 'n-plus-one',
    level: 'intermediate',
    question: 'A page makes fifty database queries in a loop. Each takes two milliseconds. What would you do?',
    spokenAnswer:
      'That is the N plus one query problem. Each query is cheap, but they run one after another and most of each one is network round trip, so the page spends a hundred milliseconds just waiting. I would fetch everything in one query, for example with an IN list or a join in SQL, or a dollar-in query or lookup in MongoDB, which brings it down to a few milliseconds. Running the fifty in parallel would hide the latency but still put fifty times the load on the database.',
    explanation:
      'সমস্যার নাম (N+1), কেন ধীর (যাওয়া-আসা একটার পর একটা), সমাধান (একটা query), আর parallel কেন পুরো সমাধান না।',
    followUp: 'How would you detect N plus one queries in a running application?',
  },
  {
    id: 'derive',
    level: 'advanced',
    question: 'How do you estimate a number you do not remember, for example how long it takes to send a 5 MB file between two servers in the same data center?',
    spokenAnswer:
      'From bandwidth and round trips. Five megabytes is forty megabits. On a ten gigabit link that is four milliseconds of transfer at full speed, plus about half a millisecond of round trip, and TCP needs some round trips to ramp up its sending rate, so I would say roughly five to ten milliseconds. On one gigabit it would be about forty milliseconds. Saying the assumptions out loud matters more than the exact answer.',
    explanation:
      'মূল কথা: মুখস্থ না থাকলে byte → bit, bandwidth দিয়ে ভাগ, round trip যোগ। আর assumption জোরে বলো। Interviewer সঠিক সংখ্যা না, পদ্ধতি দেখতে চায়।',
    followUp: 'How would compression change this estimate?',
  },
];
