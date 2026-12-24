import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'why-estimate',
    level: 'beginner',
    question: 'Why do we do back-of-the-envelope estimation in a system design interview?',
    spokenAnswer:
      'To find out which parts of the design are actually hard. The numbers tell me whether one database is enough or I need sharding, whether I need a CDN, and roughly how many servers to plan for. I only need the right order of magnitude, not an exact answer, so I round aggressively and keep my assumptions written down where everyone can see them.',
    explanation:
      'মূল কথা: estimation একটা সিদ্ধান্তের জন্য। "কোন সংখ্যা design বদলে দেয়" এই বাক্যটা বললেই interviewer বোঝেন তুমি হিসাবের উদ্দেশ্য জানো।',
    followUp: 'Which numbers would you estimate first for a photo-sharing app?',
  },
  {
    id: 'qps',
    level: 'beginner',
    question: 'We have ten million monthly active users. Estimate the requests per second.',
    spokenAnswer:
      'I will assume thirty percent of them are active on a given day, so three million daily users. If each one makes about forty requests a day, that is a hundred and twenty million requests a day. A day has about a hundred thousand seconds, so the average is around twelve hundred per second; the exact figure is about fourteen hundred. Traffic is not flat, so I will assume the peak is five times the average, around seven thousand per second, and size the system for that.',
    explanation:
      'ধাপগুলো জোরে বলো: MAU → DAU → দিনে মোট → ÷ 10⁵ → peak। প্রতিটা অনুমান ("30%", "40টা", "5 গুণ") আলাদা করে বলো, যাতে interviewer চাইলে যেকোনো একটা বদলাতে পারেন।',
    followUp: 'Where would the peak factor come from in a real system?',
  },
  {
    id: 'peak',
    level: 'intermediate',
    question: 'How do you choose the peak factor, and why not just use the average?',
    spokenAnswer:
      'Users do not spread evenly over the day. Most come in the evening, and a sale or a push notification can multiply traffic within minutes. If I size for the average, the system fails exactly when the most customers are online. In an interview I assume two to five times the average for a normal product and much more for flash sales. In a real system I measure it from access logs, and I measure it per minute, because an hourly average hides short spikes.',
    explanation:
      'দুটো point: গড় দিয়ে plan করলে peak-এ ভাঙে, আর peak-এর মাপ নির্ভর করে কোন সময়ের window ধরছ তার ওপর। Lesson-এর log-এর উদাহরণে ঘণ্টায় 2.2 গুণ কিন্তু মিনিটে 10.7 গুণ।',
    followUp: 'Your peak is twenty times the average for ten minutes a day. Would you keep that many servers running all day?',
  },
  {
    id: 'storage',
    level: 'intermediate',
    question: 'Estimate the storage for a URL shortener that creates one hundred million links per day.',
    spokenAnswer:
      'I will assume each record is about two hundred bytes, including the long URL, the short code, the owner and a timestamp, and that we keep links for five years. That is a hundred million times three hundred sixty-five times five, about a hundred and eighty billion links. At two hundred bytes each, that is about thirty-six terabytes, and with three replicas about a hundred and ten terabytes. That will not fit comfortably on one database server, so I need to plan for partitioning the data. The same count also tells me the short code needs seven characters from a sixty-two letter alphabet, because six gives only about fifty-seven billion combinations.',
    explanation:
      'শুধু সংখ্যায় থেমো না, সংখ্যা থেকে সিদ্ধান্ত বলো: 110 TB মানে sharding, 1,825 কোটি link মানে 7 অক্ষরের code। এটাই ভালো উত্তরের লক্ষণ।',
    followUp: 'How would the estimate change if links expire after one year?',
  },
  {
    id: 'servers',
    level: 'intermediate',
    question: 'How do you go from peak QPS to the number of servers?',
    spokenAnswer:
      'First I need the capacity of one server, which should come from a load test of our real endpoints, not a guess. Then I do not plan to run servers at a hundred percent, because latency grows quickly as utilization gets close to full. I target around sixty to seventy percent. So the count is peak QPS divided by capacity times target utilization, rounded up, plus one extra server so the system still works when one fails. For example, seven thousand requests per second with five hundred per server at sixty percent gives twenty-four, plus one spare, so about twenty-five to twenty-six.',
    explanation:
      'সূত্রটা: ceil(peak ÷ (capacity × utilization)) + 1। কেন 100% না, সেটা queueing-এর কথা দিয়ে বলো (utilization বাড়লে latency দ্রুত বাড়ে)। কেন +1, সেটা availability-র কথা দিয়ে।',
    followUp: 'What would you change if the load test showed the database, not the app server, saturating first?',
  },
  {
    id: 'mistakes',
    level: 'advanced',
    question: 'What are common mistakes people make in capacity estimation?',
    spokenAnswer:
      'Mixing up bits and bytes, which is a factor of eight in bandwidth. Forgetting units, so megabytes and gigabytes get mixed. Planning for the average instead of the peak. Forgetting replication, indexes and backups in storage, which can easily double or triple it. Spending ten minutes on precise arithmetic that does not change any decision. And the biggest one: producing numbers but never saying what they mean for the design.',
    explanation:
      'এক এক করে বলো, প্রতিটার পাশে একটা ছোট উদাহরণ দাও। শেষ point-টা সবচেয়ে জরুরি: সংখ্যা থেকে সিদ্ধান্তে না পৌঁছালে হিসাবটা অর্থহীন।',
    followUp: 'How would you sanity-check an estimate you just made?',
  },
  {
    id: 'validate',
    level: 'advanced',
    question: 'Your estimate says twenty servers, but production runs fine on six. What happened, and what do you do?',
    spokenAnswer:
      'One or more assumptions were wrong, and that is normal; the estimate was a starting point. I would compare each assumption with real data: daily active users and requests per user from analytics, the real peak factor from access logs, the real capacity per server from load tests, and the real cache hit rate, because a cache that answers most reads takes a lot of load off the app servers. Then I update the model with measured numbers and keep using it for the next growth step. Estimation is for decisions before you have data; once you have data, measurement wins.',
    explanation:
      'ভুল estimate দোষের না, অনুমান না যাচাই করা দোষের। কোন অনুমান কোন মাপের সঙ্গে মেলাবে তা বলতে পারলে বোঝায় তুমি production-এ এটা ব্যবহার করতে জানো।',
    followUp: 'Which single assumption is usually the most wrong, in your experience?',
  },
];
