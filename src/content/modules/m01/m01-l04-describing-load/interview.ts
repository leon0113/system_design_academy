import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-is-scalability',
    level: 'beginner',
    question: 'What does scalability mean?',
    spokenAnswer:
      'Scalability is the ability of a system to keep working well when its load grows. It is not a yes-or-no label. Saying "this system is scalable" means little until you say which load is growing and how: more requests per second, more data, more followers per user. The useful question is: if the load grows in this particular way, what are our options to handle it, and how do we add capacity?',
    explanation:
      'মূল কথা: scalability একটা প্রশ্ন, label না। "কোন load, কীভাবে বাড়ছে" বললে interviewer বুঝবে তুমি সংখ্যা দিয়ে ভাবো।',
    followUp: 'How would you find out which load parameter matters most for a system you just joined?',
  },
  {
    id: 'load-parameters',
    level: 'beginner',
    question: 'What load parameters would you track for an e-commerce site?',
    spokenAnswer:
      'Requests per second, at peak and not just on average, split by endpoint, because a product page and a checkout cost very different amounts. The read to write ratio, which for a shop is often tens of reads per write. The number of concurrent users and open connections. The amount of data, like number of products and orders. And the cache hit rate, because it decides how much of the load actually reaches the database. Which one matters most depends on the architecture.',
    explanation:
      'একটা তালিকা দাও, কিন্তু প্রতিটার সাথে "কেন" বলো। শেষ বাক্যটা জরুরি: কোন parameter গুরুত্বপূর্ণ তা design-এর ওপর নির্ভর করে।',
    followUp: 'Why is the average requests per second a poor number to size servers with?',
  },
  {
    id: 'peak-vs-average',
    level: 'beginner',
    question: 'Why should you design for peak load instead of average load?',
    spokenAnswer:
      'Because systems fail at their busiest moment, not on average. If a shop gets one and a half million requests a day, the average is about 17 per second, but if 12 percent of them come in the busiest hour, that hour runs at 50 per second, three times the average. Inside that hour, single seconds can be higher still. On a sale day the whole curve moves up. Sizing for the average means the site is overloaded exactly when it matters most.',
    explanation:
      'একটা হিসাব মুখে করে দেখাও: 15 লাখ ÷ 86,400 ≈ 17; 1.8 লাখ ÷ 3,600 = 50। সংখ্যা দিয়ে বললে উত্তর অনেক শক্ত শোনায়।',
    followUp: 'How would you estimate the peak if you have no historical data?',
  },
  {
    id: 'fanout-push-pull',
    level: 'intermediate',
    question: 'You are building a home feed that shows new posts from accounts a user follows. Would you build it on read or on write?',
    spokenAnswer:
      'It depends on the load. On read, or pull, a post is stored once and each feed open queries all followed accounts and merges them; writes are cheap but every read does many lookups. On write, or push, each post is copied into a precomputed feed list for every follower; reads become a single lookup but one post creates as many writes as the author has followers. Feeds are usually read far more than posts are written, so push is often the better default. For example, with 3,000 feed opens and 2 posts a second, pull needs 150,000 lookups a second, while push needs 10,000 writes and 3,000 reads.',
    explanation:
      'দুটো পদ্ধতি এক বাক্যে করে, তারপর কোনটা কোন load-এ ভালো, শেষে সংখ্যা। "It depends" বলে থেমে যেও না, কিসের ওপর নির্ভর করে সেটা বলো।',
    followUp: 'What happens with push when an account with millions of followers posts?',
  },
  {
    id: 'celebrity',
    level: 'intermediate',
    question: 'How do you handle accounts with a huge number of followers in a push-based feed?',
    spokenAnswer:
      'A post from such an account creates hundreds of thousands of writes at once, which can delay everyone else\'s posts. The common fix is a hybrid: push posts from normal accounts, but do not fan out posts from accounts above a follower threshold. When a user opens the feed, read their precomputed list and merge in the latest posts from the few big accounts they follow. That keeps reads cheap, because a user follows only a few big accounts, and removes the write spikes.',
    explanation:
      'সমস্যা, সমাধান, আর কেন সমাধানটা সস্তা: একজন customer অল্প কয়েকজন বড় seller follow করে। Threshold-এর কথা বলো, যেটা মেপে ঠিক করা হয়।',
    followUp: 'How would you choose the follower threshold, and what if an account crosses it?',
  },
  {
    id: 'key-parameter',
    level: 'advanced',
    question: 'In a push-based feed, what single load parameter best predicts the write load?',
    spokenAnswer:
      'Not the number of users, and not the average follower count alone. It is the distribution of followers per author, weighted by how often each author posts. An author with 300 followers posting 20 times a day creates 6,000 feed writes; a brand with 400,000 followers posting 5 times a day creates 2 million. The total and the spikes both come from the tail of that distribution, so you need to look at the heavy accounts separately, not just at the average.',
    explanation:
      'গড় এখানে লুকায়, distribution-এর লেজ (খুব বড় অল্প কয়েকজন) চাপ ঠিক করে। দুটো সংখ্যার তুলনাটা মনে রাখো: 6,000 বনাম 20 লাখ।',
    followUp: 'Where else in system design does a skewed distribution matter more than the average?',
  },
];
