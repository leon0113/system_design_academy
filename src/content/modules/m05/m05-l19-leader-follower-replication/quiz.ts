import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'writes',
    question: 'Leader আর 3টা follower। প্রতি সেকেন্ডে লেখা এক machine-এর সীমা ছাড়িয়ে গেছে। আরও 3টা follower যোগ করলে কী হবে?',
    options: [
      { text: 'লেখার সমস্যা মিটবে না: প্রতিটা লেখা leader-এ যায় আর প্রতিটা follower-কেও বসাতে হয়; লেখা বাড়াতে লাগে partitioning', correct: true, explanation: 'ঠিক। Follower read ভাগ করে, লেখা না। প্রতিটা নতুন follower-ও সব লেখা বসায়।' },
      { text: 'লেখা 6 ভাগে ভাগ হবে', correct: false, explanation: 'Leader-based-এ লেখা নেয় শুধু leader।' },
      { text: 'লেখা দ্রুত হবে কারণ follower-রা সাহায্য করবে', correct: false, explanation: 'Follower-রা leader-এর কাজ কমায় না, বরং leader-কে আরও জায়গায় log পাঠাতে হয়।' },
      { text: 'Database নিজে থেকে multi-leader হয়ে যাবে', correct: false, explanation: 'Multi-leader আলাদা নকশা, নিজে থেকে হয় না।' },
    ],
  },
  {
    id: 'async-loss',
    question: 'Async replication-এ client order-এর জন্য "সফল" পেল, তার 50 ms পরে leader-এর disk পুড়ে গেল, follower তখনো order পায়নি। Failover-এর পর কী?',
    options: [
      { text: 'Order-টা হারিয়ে গেছে, যদিও client "সফল" শুনেছিল', correct: true, explanation: 'ঠিক। Async-এ durability এক machine-এর বাইরে যায় না। টাকার জায়গায় semi-sync বা majority write concern।' },
      { text: 'Follower নিজে থেকে leader-এর disk থেকে পড়ে নেবে', correct: false, explanation: 'Disk পুড়ে গেছে; আর follower পায় শুধু log-এ পাঠানো change।' },
      { text: 'Client-কে আসলে কখনো "সফল" বলা হয়নি', correct: false, explanation: 'Async-এ leader নিজে লিখেই "সফল" বলে, follower-এর অপেক্ষা না করে।' },
      { text: 'নতুন leader order-টা আবার তৈরি করবে', correct: false, explanation: 'তার কাছে order-এর কোনো তথ্যই নেই।' },
    ],
  },
  {
    id: 'sync-all',
    question: 'সব follower sync রাখা বাস্তবে কেন প্রায় কেউ করে না?',
    options: [
      { text: 'যেকোনো একটা follower নষ্ট বা ধীর হলেই leader কোনো লেখা শেষ করতে পারে না, পুরো system থামে', correct: true, explanation: 'ঠিক। তাই semi-sync: একটা sync, বাকিরা async, আর sync-টা নষ্ট হলে অন্যজন তার জায়গা নেয়।' },
      { text: 'Sync replication-এ data হারায়', correct: false, explanation: 'উল্টো: sync-এর সুবিধাই হলো "সফল" লেখা অন্তত দুটো জায়গায় থাকে।' },
      { text: 'Sync শুধু MongoDB-তে আছে', correct: false, explanation: 'PostgreSQL, MySQL সবাই কোনো না কোনো রূপে দেয়।' },
      { text: 'Sync-এ read চলে না', correct: false, explanation: 'Read-এর সাথে এর সম্পর্ক নেই।' },
    ],
  },
  {
    id: 'new-follower',
    question: 'নতুন follower বানাতে চলমান leader-এর data file সরাসরি copy করলে কী সমস্যা?',
    options: [
      { text: 'Copy চলাকালীন লেখা চলছে, তাই file-এর একেক অংশ একেক মুহূর্তের; দরকার consistent snapshot আর log-এর অবস্থান, তারপর replay', correct: true, explanation: 'ঠিক। কোডের উদাহরণে এলোমেলো copy-তে মোট 210, snapshot + LSN-এ ঠিক 200।' },
      { text: 'কোনো সমস্যা নেই', correct: false, explanation: 'লেখা চলতে থাকায় copy অর্থহীন মিশ্রণ হয়।' },
      { text: 'File copy-তে index বাদ পড়ে', correct: false, explanation: 'সমস্যা সময়ের অমিল, index না।' },
      { text: 'Database পুরো lock না করে কখনো follower বানানো যায় না', correct: false, explanation: 'Consistent snapshot lock ছাড়াই নেওয়া যায় (MVCC), তাই downtime লাগে না।' },
    ],
  },
  {
    id: 'split-brain',
    question: 'Network ভাগ হয়ে পুরোনো leader বেঁচে আছে কিন্তু বাকিরা নতুন leader বানিয়েছে। দুজনেই লেখা নিচ্ছে। এর নাম আর বিপদ কী?',
    options: [
      { text: 'Split brain: দুই leader দুই রকম লেখা নেয়, মেলানোর ব্যবস্থা না থাকলে data হারায় বা নষ্ট হয়; fencing দিয়ে একজনকে থামাতে হয়', correct: true, explanation: 'ঠিক। STONITH বা fencing token, কিন্তু নকশা ভুল হলে দুজনই বন্ধ হতে পারে।' },
      { text: 'Replication lag, শুধু কিছুটা দেরি', correct: false, explanation: 'Lag মানে follower পিছিয়ে; এখানে দুজনেই leader, তা আরও বিপজ্জনক।' },
      { text: 'Semi-sync replication', correct: false, explanation: 'Semi-sync একটা ইচ্ছাকৃত সেটিং, দুর্ঘটনা না।' },
      { text: 'কোনো সমস্যা না, network ফিরলে দুজনের লেখা নিজে থেকে মিলে যাবে', correct: false, explanation: 'Single-leader system-এ সাংঘর্ষিক লেখা মেলানোর ব্যবস্থা সাধারণত নেই; একজনের লেখা ফেলে দেওয়া হয়।' },
    ],
  },
  {
    id: 'timeout',
    question: 'Failover-এর timeout 30 s থেকে 2 s করলে কোন নতুন ঝুঁকি আসে?',
    options: [
      { text: 'একটা load spike বা GC pause-এ leader একটু দেরি করলেই অকারণ failover, যা চাপে থাকা system-কে আরও খারাপ করে', correct: true, explanation: 'ঠিক। লম্বা timeout মানে সত্যি মরলে বেশিক্ষণ লেখা বন্ধ; ছোট timeout মানে মিথ্যা সতর্কবার্তায় failover।' },
      { text: 'কোনো ঝুঁকি নেই, যত ছোট তত ভালো', correct: false, explanation: 'Network আর process-এর দেরি স্বাভাবিক; ছোট timeout সেগুলোকে মৃত্যু ভাবে।' },
      { text: 'Replication sync হয়ে যায়', correct: false, explanation: 'Timeout replication mode বদলায় না।' },
      { text: 'Follower-রা আর catch up করতে পারে না', correct: false, explanation: 'Catch-up-এর সাথে failover timeout-এর সম্পর্ক নেই।' },
    ],
  },
  {
    id: 'log-type',
    question: 'PostgreSQL major version 15 থেকে 17-এ প্রায় downtime ছাড়া upgrade করতে চাও। কোন replication পদ্ধতি এখানে কাজে আসে, আর কেন?',
    options: [
      { text: 'Logical replication: row-স্তরের change storage format থেকে আলাদা, তাই ভিন্ন version-এর মাঝে চলে; নতুন version-এর follower ধরে তারপর switch', correct: true, explanation: 'ঠিক। WAL shipping storage-এর byte-এর সাথে বাঁধা, তাই সাধারণত একই major version লাগে।' },
      { text: 'WAL shipping, কারণ এটা সবচেয়ে নিখুঁত copy', correct: false, explanation: 'নিখুঁত কিন্তু version-এর সাথে বাঁধা; major version আলাদা হলে চলে না।' },
      { text: 'Statement-based', correct: false, explanation: 'PostgreSQL built-in statement-based replication দেয় না, আর NOW()/RANDOM()-এর সমস্যা আছে।' },
      { text: 'কোনো replication দিয়েই সম্ভব না', correct: false, explanation: 'Logical replication দিয়ে এটা প্রচলিত কৌশল।' },
    ],
  },
];
