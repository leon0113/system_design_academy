import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-is-maintainability',
    level: 'beginner',
    question: 'What does maintainability mean for a software system?',
    spokenAnswer:
      'Most of the cost of software comes after the first release: fixing bugs, keeping it running, investigating failures, adapting to new requirements and paying down technical debt. Maintainability means many people can keep working on the system productively over years. I think of it in three parts: operability, so the team can run it smoothly; simplicity, so new engineers can understand it; and evolvability, so we can change it safely when requirements change.',
    explanation:
      'শুরুতে খরচের কথা (বেশিরভাগ খরচ launch-এর পরে), তারপর তিনটা অংশ এক লাইনে করে। এই কাঠামোটা মনে রাখলে যেকোনো follow-up-এ ফিরে আসতে পারবে।',
    followUp: 'Which of the three would you invest in first for a two-person startup?',
  },
  {
    id: 'operability',
    level: 'beginner',
    question: 'What makes a system easy to operate?',
    spokenAnswer:
      'Good visibility: metrics, dashboards and structured logs with request ids, so we can see what is happening. Automation and standard tools for deploys and rollbacks. No dependence on a single machine, so any machine can be taken down for maintenance. Clear documentation and runbooks, and a predictable model: if I do X, Y happens. Sensible defaults that can be overridden, and self-healing such as automatic restarts, while still letting a human take manual control.',
    explanation:
      'তালিকাটা লম্বা, তাই দলে ভাগ করে বলো: দেখা (visibility), স্বয়ংক্রিয়তা, একটা machine-এর ওপর নির্ভর না করা, লেখা জ্ঞান, আর নিয়ন্ত্রণ মানুষের হাতে ফেরার পথ।',
    followUp: 'How would you measure whether operability is improving?',
  },
  {
    id: 'accidental-complexity',
    level: 'intermediate',
    question: 'What is accidental complexity, and how do you reduce it?',
    spokenAnswer:
      'Essential complexity comes from the problem itself, like tax rules or the many states of an order. Accidental complexity comes only from how we built it: duplicated state that can disagree, special cases around old bugs, inconsistent naming, tangled dependencies between modules. The main tool against it is good abstraction, which hides details behind a small clear interface, like SQL hiding storage engines. Making a system simpler does not mean removing features, it means removing the complexity users never asked for.',
    explanation:
      'দুই ধরনের জটিলতা, প্রতিটার উদাহরণ, তারপর সমাধান: abstraction, আর একটা পরিচিত উদাহরণ (SQL)। শেষ বাক্যটা সাধারণ ভুল ধারণা ভাঙে।',
    followUp: 'Can an abstraction add complexity? Give an example.',
  },
  {
    id: 'abstraction-example',
    level: 'intermediate',
    question: 'Describe an abstraction you would introduce in an e-commerce backend and when.',
    spokenAnswer:
      'A payment provider interface with charge, refund and webhook parsing, and one adapter per provider. Without it, every feature that touches payment has if-else branches per provider, so the work grows as features times providers; with seven features and four providers that is twenty-eight places to change and test. With the interface it grows as features plus providers, eleven. But I would introduce it when the second provider is actually coming, not on day one, because with one provider it is just an extra layer.',
    explanation:
      'একটা নির্দিষ্ট উদাহরণ, গুণ বনাম যোগের হিসাব (28 বনাম 11), আর "কখন না" অংশটা। শেষ অংশটাই তোমাকে অভিজ্ঞ শোনায়।',
    followUp: 'How do you test the adapters without calling the real payment providers?',
  },
  {
    id: 'evolvability',
    level: 'intermediate',
    question: 'How do you change a core part of a running system with low risk?',
    spokenAnswer:
      'In small steps that can be reversed. Put the new path behind a feature flag and roll it out by percentage: one percent, then ten, then half, then everyone, watching error rates and latency at each step. Keep the old path working until the new one is proven, and make turning it off a config change rather than a deploy. Good tests, clear module boundaries and refactoring before the change make each step smaller. This is evolvability: the system is built to be changed.',
    explanation:
      'মূল শব্দ: ছোট ধাপ, ফেরার পথ, প্রতিটা ধাপে মাপা। Feature flag-এর percentage rollout একটা নির্দিষ্ট কৌশল যা interviewer শুনতে চায়।',
    followUp: 'How would you migrate data when the new path needs a different schema?',
  },
  {
    id: 'technical-debt',
    level: 'advanced',
    question: 'How do you decide when to pay down technical debt?',
    spokenAnswer:
      'I look at where the debt costs us repeatedly. If a messy module is touched every week and each change there takes twice as long or causes incidents, paying it down has a clear return, so I fold refactoring into the features that touch it. If a messy part is stable and rarely changed, I usually leave it. Signals I track are lead time for changes, how often a deploy causes a failure, and time to recover. I avoid big rewrites and prefer steady, small refactors with tests around them.',
    explanation:
      'সব debt সমান না: যেখানে বারবার হাত দিতে হয়, সেখানকার debt আগে। কয়েকটা মাপার সংখ্যা বলো (change-এর সময়, deploy-এ failure-এর হার, সারানোর সময়)। বড় rewrite এড়ানোর কথা বলো।',
    followUp: 'How would you convince a product manager to give time for refactoring?',
  },
];
