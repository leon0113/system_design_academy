import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'define',
    level: 'beginner',
    question: 'What is a single point of failure, and how do you find one?',
    spokenAnswer:
      'It is any component whose failure takes the whole system down. To find them, I draw the request path end to end and ask the same question at every box: if this stops, does the product still work? I include the parts people forget: DNS, the load balancer, the session store, third-party providers like payments, and the data center or zone everything runs in.',
    explanation:
      'সংজ্ঞা আর পদ্ধতি দুটোই বলো। চোখের আড়ালের অংশগুলোর নাম বললে বোঝায় তুমি পুরো পথ ভেবেছ।',
    followUp: 'Which single points of failure do you see in our current design?',
  },
  {
    id: 'remove',
    level: 'beginner',
    question: 'How do you remove a single point of failure?',
    spokenAnswer:
      'With redundancy plus a way to switch to it. Stateless parts like app servers run active-active behind a load balancer, and health checks take a dead one out. Stateful parts like the database usually run active-passive: a standby copy is kept up to date and promoted when the primary fails. The copies must fail independently, so I spread them across availability zones. And there must be enough spare capacity for the remaining copies to carry the load.',
    explanation:
      'চারটা অংশ: copy, বদলের পথ (health check, failover), স্বাধীনভাবে নষ্ট হওয়া (আলাদা zone), আর খালি জায়গা।',
    followUp: 'Why is the database harder than the app servers?',
  },
  {
    id: 'capacity',
    level: 'intermediate',
    question: 'We run two app servers for redundancy. Is that enough?',
    spokenAnswer:
      'Only if one server can carry the whole peak load. If each runs at seventy percent at peak, losing one puts a hundred and forty percent on the other, and it falls over too, so the redundancy was not real. The rule is N plus one: enough servers for peak, plus one spare, which means each server should run below roughly fifty percent when there are two, or I add a third. With more servers, the extra capacity needed per server gets smaller.',
    explanation:
      'হিসাবটা মুখে করো: 2 × 70% = 140%। তারপর N+1 নিয়ম। বেশি server হলে প্রতিটার খালি জায়গা কম লাগে, এটা বললে বাড়তি নম্বর।',
    followUp: 'What changes if we spread the servers over two zones and a whole zone fails?',
  },
  {
    id: 'failover-time',
    level: 'intermediate',
    question: 'Failover is automatic. Does that mean users never see errors?',
    spokenAnswer:
      'No. Failover takes time: the health checks need several failed attempts to avoid false alarms, so detection alone can take ten to twenty seconds with common settings, and promoting a database standby can take longer. During that window some requests fail. Clients should retry safe requests with backoff, and the thresholds are a trade-off: faster detection means more false failovers, slower means longer outages. And failover must be tested regularly, because an untested standby often fails exactly when needed.',
    explanation:
      'Failover-এর সময় আছে, এটা মেনে নিয়ে বলো কীভাবে প্রভাব কমাবে: retry, ঠিক threshold, আর নিয়মিত পরীক্ষা। Lesson-এর উদাহরণে 15 সেকেন্ড।',
    followUp: 'What can go wrong if the standby database is promoted while the old primary is still alive?',
  },
  {
    id: 'accept',
    level: 'advanced',
    question: 'Should every single point of failure be removed?',
    spokenAnswer:
      'Not necessarily. Each copy costs money and adds complexity, and failover machinery has its own bugs. I compare the cost with the impact: how many users are affected, for how long, and what it costs the business. A nightly report worker can stay single if it alerts and restarts quickly. Some dependencies can degrade gracefully instead, like showing a page without recommendations or offering cash on delivery when the payment provider is down. The checkout path, the database and the load balancer are usually worth making redundant.',
    explanation:
      'Interviewer "সব কিছুর দুটো" শুনতে চান না। খরচ বনাম প্রভাব, আর graceful degradation, এই দুটো ধারণা বলো।',
    followUp: 'How would you decide using an availability target or error budget?',
  },
  {
    id: 'hidden',
    level: 'advanced',
    question: 'Besides servers, what single points of failure have you seen in real systems?',
    spokenAnswer:
      'A TLS certificate or domain that expires because one person was supposed to renew it. A single cloud account or region. One shared configuration service or secrets store that every service needs at startup. A deploy pipeline that pushes a bad config to every server at once. And people: if only one engineer knows how to restore the database, that person is a single point of failure. The fixes are automation, monitoring of expiry dates, staged rollouts, runbooks and spreading knowledge.',
    explanation:
      'Machine-এর বাইরের উদাহরণ বললে অভিজ্ঞতা বোঝা যায়: certificate, domain, config, deploy, মানুষ। প্রতিটার সাথে সমাধান বলো।',
    followUp: 'How would you protect against a bad configuration reaching every server at once?',
  },
];
