import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'difference',
    level: 'beginner',
    question: 'What is the difference between functional and non-functional requirements?',
    spokenAnswer:
      'Functional requirements say what the system does: the actions a user can take, like browsing products or paying with a mobile wallet. Non-functional requirements say how well it does them: how fast, how available, how much load, how durable and how secure. You can test a functional requirement with yes or no. A non-functional one needs a number, like ninety-five percent of product page loads under three hundred milliseconds.',
    explanation:
      'দুটো সংজ্ঞা, প্রতিটার একটা উদাহরণ, আর মূল পার্থক্য: functional হ্যাঁ/না দিয়ে পরীক্ষা হয়, non-functional-এ সংখ্যা লাগে। শেষ বাক্যটা interviewer-কে দেখায় তুমি জানো requirement অস্পষ্ট রাখলে চলে না।',
    followUp: 'Which of the two usually decides the architecture, and why?',
  },
  {
    id: 'which-drives',
    level: 'beginner',
    question: 'Why do non-functional requirements matter more for architecture than the feature list?',
    spokenAnswer:
      'Because the same features can be built for a hundred users or ten million, and the designs are completely different. What changes the design is the load, the latency target, the availability target and the consistency needs. For example, ninety-nine point nine percent availability means at most about forty-three minutes of downtime a month, which already forces a second server behind a load balancer, even if the traffic is tiny.',
    explanation:
      'একই feature, আলাদা scale: এই উদাহরণটাই মূল যুক্তি। তারপর একটা সংখ্যা থেকে সরাসরি একটা design সিদ্ধান্তে যাও (99.9% → দ্বিতীয় server)। সংখ্যা থেকে design-এ যাওয়ার এই অভ্যাসটাই interviewer দেখতে চায়।',
    followUp: 'What would change if the target were ninety-nine point nine nine percent?',
  },
  {
    id: 'clarify-fast',
    level: 'beginner',
    question: 'The product owner says the site must be “fast”. How do you turn that into a requirement?',
    spokenAnswer:
      'I would ask which pages or actions matter most, on what kind of network, and how fast is fast enough for users. Then I write it as a percentile with a number, for example: product page, on 4G, ninety-five percent of requests within three hundred milliseconds; checkout within eight hundred. I avoid averages because they hide the slow requests. Once it is a number, we can load test it and alert on it.',
    explanation:
      'প্রশ্ন দিয়ে শুরু করো: কোন page, কোন network, কত। তারপর percentile-এ সংখ্যা। গড় কেন না, এক লাইনে বলো। শেষে দেখাও সংখ্যাটা কাজে লাগে: test আর alert।',
    followUp: 'Why is the average a bad way to state a latency target?',
  },
  {
    id: 'nines',
    level: 'intermediate',
    question: 'How much downtime does ninety-nine point nine percent availability allow, and how would you decide whether it is the right target?',
    spokenAnswer:
      'In a thirty-day month there are forty-three thousand two hundred minutes, so zero point one percent is about forty-three minutes a month, or roughly eight point eight hours a year. To choose a target, I would compare the cost of downtime with the cost of the extra design. If a minute of downtime loses about seventy taka in sales, going from ninety-nine to ninety-nine point nine percent saves up to twenty-seven thousand taka a month for a few thousand taka of extra servers, so it is worth it. The next nine saves much less but needs replicas, automatic failover and another data center, so it usually waits.',
    explanation:
      'আগে হিসাবটা মুখে করে দেখাও: 43,200 × 0.001। তারপর সিদ্ধান্তের পদ্ধতি: downtime-এর ক্ষতি বনাম বাড়তি design-এর খরচ। প্রতিটা "9" যে আগেরটার চেয়ে দামি, এটা বলতে পারলে উত্তর পূর্ণ।',
    followUp: 'Is a minute of downtime at 3 a.m. as bad as a minute during a sale? How would you reflect that?',
  },
  {
    id: 'per-component',
    level: 'intermediate',
    question: 'Should one availability and consistency target apply to the whole system?',
    spokenAnswer:
      'Usually not. Different parts have different needs. In an online shop, checkout and payments need exact stock and must never lose a paid order, while product browsing can show stock that is a few seconds old and search can lag by minutes. The admin panel can live with lower availability. Setting targets per component lets us spend money and complexity only where it matters, and it also tells us which side wins when two requirements conflict.',
    explanation:
      'দোকানের উদাহরণ দিয়ে অংশ ধরে দাবি দেখাও: checkout কড়া, browse আর search ঢিলা, admin আরও ঢিলা। "খরচ শুধু যেখানে দরকার" কথাটা বলো। এটা পরে consistency আর CAP-এর আলোচনার ভিত্তি।',
    followUp: 'Give an example where availability and consistency conflict in this shop.',
  },
  {
    id: 'interview-start',
    level: 'intermediate',
    question: 'In a system design interview, what do you do in the first few minutes before drawing anything?',
    spokenAnswer:
      'I clarify the requirements. First the functional ones: the main features in scope and what is explicitly out of scope. Then the non-functional ones: number of users and peak traffic, read to write ratio, latency targets, availability, how consistent the data must be, and how much data we store. I also ask about constraints like budget, regions or required technologies, and I state my assumptions out loud. Then I summarise them in two or three lines so the interviewer can correct me before I design.',
    explanation:
      'একটা ক্রম মুখস্থ রাখো: functional (in/out of scope) → non-functional (scale, latency, availability, consistency, data) → constraint → assumption বলে দেওয়া → সারাংশ। এই অভ্যাস না থাকলে ভুল সমস্যার সমাধান design করে ফেলার ঝুঁকি থাকে।',
    followUp: 'What would you do if the interviewer says “you decide” for the traffic numbers?',
  },
];
