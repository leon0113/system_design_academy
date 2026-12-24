import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'fault-or-failure',
    question: 'তিনটা app server-এর একটার disk নষ্ট হলো। Load balancer তাকে বাদ দিল, customer কিছুই টের পেল না। এটা কী?',
    options: [
      { text: 'একটা fault, কিন্তু failure না', correct: true, explanation: 'ঠিক। একটা অংশ গোলমাল করেছে (fault), কিন্তু পুরো system customer-কে সেবা দিয়ে গেছে, তাই failure হয়নি।' },
      { text: 'একটা failure', correct: false, explanation: 'Failure মানে customer-এর কাছে system বসে যাওয়া। এখানে customer কিছুই টের পায়নি।' },
      { text: 'কিছুই না, কারণ disk নষ্ট হওয়া স্বাভাবিক', correct: false, explanation: 'স্বাভাবিক হলেও এটা একটা fault। নষ্ট disk বদলাতে হবে, নইলে পরের fault-এ বাড়তি server থাকবে না।' },
      { text: 'Cascading failure', correct: false, explanation: 'Fault অন্য অংশে ছড়ায়নি, বরং সেখানেই আটকে গেছে। এটা ঠিক উল্টো।' },
    ],
  },
  {
    id: 'redundancy-bug',
    question: 'তোমার তিনটা server-ই একটা বিশেষ product page খুললে crash করে। বাড়তি আরও তিনটা server যোগ করলে কী হবে?',
    options: [
      { text: 'কোনো লাভ নেই, নতুনগুলোতেও একই code, তাই একই request-এ সেগুলোও crash করবে', correct: true, explanation: 'ঠিক। Software fault সব copy-তে একসাথে থাকে (correlated)। সমাধান bug ঠিক করা বা input validation, server যোগ না।' },
      { text: 'সমস্যা মিটবে, কারণ বেশি server মানে বেশি reliability', correct: false, explanation: 'বেশি server শুধু স্বাধীন fault-এ কাজ করে, যেমন একটা disk নষ্ট। একই bug সবগুলোতে আছে।' },
      { text: 'অর্ধেক request চলবে', correct: false, explanation: 'Load balancer যেকোনো server-এ পাঠাক, সেই page-এর request প্রতিটাকেই crash করাবে।' },
      { text: 'নতুন server-গুলো পুরনোগুলোর bug ঠিক করে দেবে', correct: false, explanation: 'Server একে অপরের code ঠিক করে না। সবাই একই code চালায়।' },
    ],
  },
  {
    id: 'cascade-cause',
    question: 'SMS provider ধীর হওয়ায় শেষে product দেখার page-ও বন্ধ হয়ে গেল, যদিও product page SMS পাঠায় না। মূল কারণ কী?',
    options: [
      { text: 'SMS call-এ timeout ছিল না, তাই অপেক্ষারত checkout request connection আর memory আটকে রাখল', correct: true, explanation: 'ঠিক। প্রতিটা আটকে থাকা request ভাগের resource ধরে রাখে। Resource শেষ হলে সবার request আটকায়। এটাই cascading failure।' },
      { text: 'SMS provider আমাদের database মুছে দিল', correct: false, explanation: 'SMS provider আমাদের database ছোঁয় না। সমস্যা আমাদের অপেক্ষায়।' },
      { text: 'Product page-ও গোপনে SMS পাঠাচ্ছিল', correct: false, explanation: 'প্রশ্নে বলা আছে পাঠায় না। এটাই মজার জায়গা: সম্পর্কহীন অংশও ভাগের resource-এর কারণে বসে যায়।' },
      { text: 'Load balancer ভুল server-এ পাঠাচ্ছিল', correct: false, explanation: 'সব server-ই একই কারণে ভরা ছিল। Load balancer যেখানেই পাঠাক, একই অবস্থা।' },
    ],
  },
  {
    id: 'disks-per-day',
    question: 'একটা disk-এর MTTF 30 বছর। 10,000 disk-এর data center-এ দিনে গড়ে কয়টা disk নষ্ট হবে?',
    options: [
      { text: 'প্রায় 1টা', correct: true, explanation: 'ঠিক। 30 বছর = 10,950 দিন। 10,000 / 10,950 ≈ 0.91, মানে প্রায় প্রতিদিন একটা।' },
      { text: 'প্রায় শূন্য, কারণ 30 বছর অনেক সময়', correct: false, explanation: 'একটা disk-এর জন্য 30 বছর অনেক, কিন্তু 10,000টা disk একসাথে থাকলে কোনো না কোনোটা প্রায় রোজই যায়।' },
      { text: 'প্রায় 333টা', correct: false, explanation: '10,000 / 30 = 333 হলো বছরে কতটা, দিনে না। দিনে পেতে আবার 365 দিয়ে ভাগ করতে হবে।' },
      { text: 'ঠিক 10,000 / 30টা, সবগুলো একই দিনে', correct: false, explanation: 'MTTF গড়, সব disk একই দিনে নষ্ট হয় না। Hardware fault সাধারণত স্বাধীন, ছড়িয়ে ছিটিয়ে ঘটে।' },
    ],
  },
  {
    id: 'human-error',
    question: 'একজন developer ভুল config দিয়ে deploy করলেন, সব বন্ধ। Reliability-র দিক থেকে সবচেয়ে কাজের পরবর্তী পদক্ষেপ কোনটা?',
    options: [
      { text: 'আগে একটা server-এ deploy, health check পাস করলে তবে বাকিগুলোতে, আর এক command-এ rollback', correct: true, explanation: 'ঠিক। ভুল আবার হবে, কিন্তু তখন একটা server-এই আটকাবে, আর ফেরত যেতে 2 মিনিট লাগবে।' },
      { text: 'সেই developer-কে আর deploy করতে না দেওয়া', correct: false, explanation: 'পরের বার আরেকজন একই ভুল করবে। প্রশ্ন হলো system এই ভুল করতে দিল কেন।' },
      { text: 'আরও বেশি server যোগ করা', correct: false, explanation: 'Config সব server-এ একসাথে গেলে server যত বেশি, তত বেশি ভাঙে। সমস্যা একসাথে deploy করায়।' },
      { text: 'Deploy করা পুরোপুরি বন্ধ করা', correct: false, explanation: 'তাহলে bug fix আর নতুন feature-ও বন্ধ। ঝুঁকি কমানো দরকার, কাজ বন্ধ করা না।' },
    ],
  },
  {
    id: 'chaos',
    question: 'Production-এ ইচ্ছা করে মাঝে মাঝে একটা server বন্ধ করে দেওয়ার যুক্তি কী?',
    options: [
      { text: 'Failover-এর ব্যবস্থা সত্যিই কাজ করে কি না, নিয়মিত পরীক্ষা হয়, আর error সামলানোর code-এর bug আগেই ধরা পড়ে', correct: true, explanation: 'ঠিক। যে code কদাচিৎ চলে, তার bug লুকিয়ে থাকে। নিয়মিত fault ঘটালে সেটা চর্চায় থাকে।' },
      { text: 'Server-এর খরচ কমানো', correct: false, explanation: 'বন্ধ করা server আবার চালু হয় বা বদলানো হয়। উদ্দেশ্য পরীক্ষা, খরচ না।' },
      { text: 'Developer-দের শাস্তি দেওয়া', correct: false, explanation: 'উদ্দেশ্য system-এর দুর্বলতা খোঁজা, কাউকে দোষ দেওয়া না।' },
      { text: 'এটা শুধু বড় কোম্পানির শখ, কোনো যুক্তি নেই', correct: false, explanation: 'ছোট রূপেও কাজের: staging-এ একটা server বন্ধ করে বা backup ফিরিয়ে দেখা।' },
    ],
  },
  {
    id: 'independent-correlated',
    question: 'দুটো server, প্রতিটা যেকোনো মুহূর্তে 0.001 সম্ভাবনায় বন্ধ। দুটো একসাথে বন্ধ থাকার সম্ভাবনা 0.000001 ধরা কখন ঠিক?',
    options: [
      { text: 'শুধু যখন দুটোর fault একে অপরের থেকে স্বাধীন, যেমন আলাদা disk নষ্ট', correct: true, explanation: 'ঠিক। সম্ভাবনা গুণ করা যায় শুধু স্বাধীন ঘটনায়। একই bug বা একই config হলে দুটো একসাথে বন্ধ, সম্ভাবনা 0.001-ই থাকে।' },
      { text: 'সবসময়', correct: false, explanation: 'একই bug দুটো server-কে একসাথে বন্ধ করলে গুণ করা ভুল। তখন redundancy-র লাভ শূন্য।' },
      { text: 'কখনো না, সম্ভাবনা যোগ করতে হয়', correct: false, explanation: 'যোগ করলে পাওয়া যায় "অন্তত একটা বন্ধ" (প্রায়), "দুটোই বন্ধ" না।' },
      { text: 'যখন দুটো একই data center-এর একই rack-এ', correct: false, explanation: 'একই rack-এ বিদ্যুৎ বা গরম ভাগ হয়, তাই fault আরও সম্পর্কিত হয়। স্বাধীনতা কমে, বাড়ে না।' },
    ],
  },
];
