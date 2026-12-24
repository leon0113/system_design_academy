import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'nines',
    level: 'beginner',
    question: 'What does "three nines" or "four nines" of availability mean in practice?',
    spokenAnswer:
      'Three nines is 99.9 percent uptime, which allows about 43 minutes of downtime a month, or about 8.8 hours a year. Four nines, 99.99 percent, allows about 4.3 minutes a month, or 53 minutes a year. Each extra nine cuts the allowed downtime by ten times. At four nines, a human being woken up at night cannot even open a laptop within the budget, so detection and recovery must be automatic.',
    explanation:
      'দুটো সংখ্যা মুখস্থ রাখো: 99.9% = মাসে 43 মিনিট, 99.99% = মাসে 4.3 মিনিট। তারপর "প্রতি 9-এ 10 গুণ কম" আর মানুষের সাড়া দেওয়ার সময়ের তুলনা।',
    followUp: 'How do you decide which availability target a service needs?',
  },
  {
    id: 'series-parallel',
    level: 'beginner',
    question: 'How do you calculate the availability of a system made of several components?',
    spokenAnswer:
      'If every component is needed, they are in series and you multiply: three parts at 99.9 percent give about 99.7 percent, so the whole is worse than any part. If you have redundant copies and any one is enough, they are in parallel: the system is down only when all copies are down, so availability is one minus the product of the failure probabilities. Two independent copies at 99 percent give 99.99 percent. The big caveat is independence: copies that share a bug, a power supply or a data center fail together.',
    explanation:
      'দুটো সূত্র, প্রতিটার একটা সংখ্যার উদাহরণ, আর শেষে স্বাধীনতার শর্ত। শেষ বাক্যটা দেখায় তুমি reliability lesson-এর correlated fault মনে রেখেছ।',
    followUp: 'Your checkout calls five services in series. How would you raise its availability?',
  },
  {
    id: 'weakest-dependency',
    level: 'intermediate',
    question: 'Your checkout depends on a payment provider with a 99.9 percent SLA, and you want 99.95 percent for checkout. What can you do?',
    spokenAnswer:
      'In series, checkout can never be better than 99.9 percent, so adding my own servers does not help. I need to change the structure: add a second payment provider and fail over to it, which puts the providers in parallel; or take payment off the critical path, for example by accepting the order, keeping it as pending, and charging when the provider is back, or offering cash on delivery. Non-critical calls like SMS should also leave the path through a queue.',
    explanation:
      'মূল কথা: series-এ সবচেয়ে দুর্বলের চেয়ে ভালো হয় না। দুটো পথ: parallel করো (দ্বিতীয় provider), অথবা পথ থেকে সরাও (pending order, পরে charge)। দুটোরই খরচ আছে, interviewer জিজ্ঞেস করলে বলো।',
    followUp: 'What new problems does a second payment provider introduce?',
  },
  {
    id: 'mtbf-mttr',
    level: 'intermediate',
    question: 'What are MTBF and MTTR, and why does MTTR matter so much?',
    spokenAnswer:
      'MTBF is the mean time between failures, MTTR is the mean time to recover. Availability is roughly MTBF divided by MTBF plus MTTR. If a system fails once a month and takes an hour to recover, availability is about 99.86 percent; recover in six minutes and it is about 99.99 percent. Failures never go to zero, but recovery time is largely in our control: good alerts, fast rollback, automatic failover, and practiced runbooks.',
    explanation:
      'সূত্রটা বলো, তারপর একই MTBF-এ দুটো MTTR-এর তুলনা। শেষে MTTR কমানোর বাস্তব উপায়।',
    followUp: 'Which parts make up recovery time, and which is usually the longest?',
  },
  {
    id: 'measure',
    level: 'intermediate',
    question: 'How would you actually measure the availability of a web service?',
    spokenAnswer:
      'Two common ways. Time-based: an external monitor calls a health endpoint every few seconds from outside, and we count the minutes when it fails. Request-based: successful requests divided by all requests, counting server errors as failures but not client errors like bad input. Request-based catches partial outages, for example when checkout fails but browsing works, so I would track it per important endpoint. The health check should test real dependencies, like a database ping, with a short timeout.',
    explanation:
      'দুই পদ্ধতি আর প্রতিটা কী ধরে। 5xx গোনো, 4xx না: এই খুঁটিনাটি বললে বোঝায় তুমি বাস্তবে করেছ। Route ধরে আলাদা মাপার কথা বলো।',
    followUp: 'What is the difference between a liveness check and a readiness check?',
  },
  {
    id: 'error-budget',
    level: 'advanced',
    question: 'What is an error budget and how does a team use it?',
    spokenAnswer:
      'If the target is 99.9 percent, then 0.1 percent of the month, about 43 minutes, is allowed to fail. That allowance is the error budget. While budget is left, the team can ship features and take reasonable risks. When most of it is spent, they slow down: freeze risky deploys and work on reliability until the budget recovers. It turns the argument between moving fast and staying stable into a number both product and engineering agree on in advance.',
    explanation:
      'সংজ্ঞা, একটা সংখ্যা (43 মিনিট), আর এটা দিয়ে কী সিদ্ধান্ত হয়। শেষ বাক্যটা আসল মূল্য: দুই team-এর ঝগড়া একটা সংখ্যায় মেটে।',
    followUp: 'Should planned maintenance count against the error budget?',
  },
];
