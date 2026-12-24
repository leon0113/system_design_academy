import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'fault-vs-failure',
    level: 'beginner',
    question: 'What is the difference between a fault and a failure?',
    spokenAnswer:
      'A fault is when one component stops behaving as it should, like a disk dying or a dependency becoming slow. A failure is when the system as a whole stops giving the user the service they need. We cannot make the chance of faults zero, so the goal of fault-tolerant design is to stop faults from turning into failures. For example, with three app servers behind a load balancer, one dead server is a fault but not a failure.',
    explanation:
      'দুটো সংজ্ঞা আর একটা উদাহরণ যেখানে fault আছে কিন্তু failure নেই। "Fault শূন্য করা যায় না" কথাটা বলো, কারণ এটা দেখায় তুমি fault ঠেকানোর না, সামলানোর কথা ভাবছ।',
    followUp: 'Which kinds of faults would you design your system to tolerate, and which not?',
  },
  {
    id: 'three-kinds',
    level: 'beginner',
    question: 'What are the main sources of faults in a web system?',
    spokenAnswer:
      'Three groups. Hardware faults: disks, memory, power, network cables; they are usually independent, so redundancy works well. Software faults: bugs that hit every instance at once, a runaway process using up a shared resource, a slow or broken dependency, and cascading failures. And human errors, like a bad config change, which studies of large services find to be the most common cause of outages. Each group needs different protections.',
    explanation:
      'তিনটা দল, প্রতিটার একটা-দুটো উদাহরণ, আর প্রতিটার মূল বৈশিষ্ট্য: hardware স্বাধীন, software সম্পর্কিত, মানুষ সবচেয়ে বেশি। শেষ বাক্যটা পরের প্রশ্নের দরজা খোলে: কোনটায় কী সুরক্ষা।',
    followUp: 'Why does adding servers help with hardware faults but not with software bugs?',
  },
  {
    id: 'correlated',
    level: 'intermediate',
    question: 'Why are software faults often worse than hardware faults, even though hardware breaks all the time?',
    spokenAnswer:
      'Because software faults are correlated. Every instance runs the same code, so a bad input or a hidden assumption that stops being true hits all of them at the same moment. Redundancy assumes failures are independent: if each of two servers is down a tenth of a percent of the time independently, both are down only about one in a million. With a shared bug, both are down together, so the second server adds nothing. That is why validation, timeouts, isolation and careful rollouts matter as much as extra machines.',
    explanation:
      'মূল শব্দ: correlated। তারপর সংখ্যা দিয়ে দেখাও: স্বাধীন হলে 0.001 × 0.001, সম্পর্কিত হলে 0.001-ই। শেষে কোন সুরক্ষা সম্পর্কিত fault-এ কাজ করে, তা বলো।',
    followUp: 'Can hardware faults be correlated too? Give an example.',
  },
  {
    id: 'cascading',
    level: 'intermediate',
    question: 'Explain a cascading failure with an example, and how you would prevent it.',
    spokenAnswer:
      'Say checkout calls an SMS provider and that provider slows from a third of a second to thirty seconds. Without a timeout, each checkout request waits and holds a connection and memory. They pile up until the servers run out, so even product pages, which never call the SMS provider, start to hang. Then health checks fail and the load balancer marks every server down. To prevent it: timeouts on every outside call, treating non-critical work like the SMS as something to retry later from a queue, limits on concurrent calls to a dependency, and circuit breakers so we stop calling a service that is clearly unhealthy.',
    explanation:
      'গল্পটা ধাপে বলো: ধীর dependency → অপেক্ষা → resource শেষ → সম্পর্কহীন অংশও বসে → health check ব্যর্থ। তারপর সুরক্ষা: timeout, পরে করা (queue), সীমা, circuit breaker। শেষ দুটো পরে শিখবে (M07, M12), নাম বলতে পারলেই এখন যথেষ্ট।',
    followUp: 'What timeout value would you pick for the SMS call, and how would you decide?',
  },
  {
    id: 'human-errors',
    level: 'intermediate',
    question: 'Most outages come from human mistakes such as configuration changes. How do you design for that?',
    spokenAnswer:
      'I assume people will make mistakes and limit the damage. Make the right action easy and the dangerous one hard, for example confirmations for destructive commands. Give people a staging environment to try things safely. Test automatically before deploying. Roll out changes gradually, one server or a small share of users first, with health checks that stop the rollout. Make rollback one command. And have clear monitoring of error rates and latency so a bad change is noticed in minutes. After an incident, ask what in the system allowed the mistake, not who made it.',
    explanation:
      'একটা তালিকা: ভুল কঠিন করা, staging, test, ধীরে deploy, দ্রুত rollback, monitoring। শেষের "কে না, কী" কথাটা blameless postmortem-এর ভাব, যা interviewer পছন্দ করে।',
    followUp: 'How would you roll out a risky database configuration change?',
  },
  {
    id: 'chaos-engineering',
    level: 'advanced',
    question: 'Why would anyone deliberately inject faults into a production system?',
    spokenAnswer:
      'Because fault-handling code runs rarely, so its bugs stay hidden until the day you need it. By killing processes or servers on purpose, in a controlled way, you keep the failover path exercised and find gaps early, while people are watching and ready. It only makes sense once you have redundancy, monitoring and quick rollback, and you usually start in staging, with a small blast radius, before trying it in production.',
    explanation:
      'যুক্তিটা: যা কদাচিৎ চলে, তার bug লুকিয়ে থাকে। তারপর শর্তগুলো বলো: redundancy, monitoring, rollback আগে থেকে থাকতে হবে, আর ছোট পরিসরে শুরু। শর্ত না বললে উত্তর বেপরোয়া শোনায়।',
    followUp: 'What would a first, safe chaos experiment look like for a small online shop?',
  },
  {
    id: 'cut-corners',
    level: 'advanced',
    question: 'Is it ever acceptable to accept lower reliability on purpose?',
    spokenAnswer:
      'Yes, when the cost is not worth it yet, for example a prototype for an unproven idea, or an internal report that can be rerun. The important part is to make it a conscious decision: write down what is not protected, what the risk is, and when we will revisit it. What I would not cut, even early, are cheap protections like timeouts, input validation and backups that are tested, and anything where a fault cannot be undone, like leaking customer data.',
    explanation:
      'হ্যাঁ, কিন্তু সচেতনভাবে আর লিখে রাখা। তারপর পার্থক্য করো: কোন সুরক্ষা সস্তা আর সবসময় (timeout, validation, backup), আর কোথায় ঘটে গেলে আর ফেরানো যায় না (security)।',
    followUp: 'How would you explain this risk to a non-technical business owner?',
  },
];
