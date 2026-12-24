import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'define',
    question: 'নিচের কোনটা single point of failure?',
    options: [
      { text: 'একটাই load balancer, যার পেছনে 7টা app server', correct: true, explanation: 'ঠিক। Load balancer বন্ধ হলে 7টা server চালু থাকলেও কোনো request তাদের কাছে পৌঁছায় না।' },
      { text: '7টা app server-এর একটা', correct: false, explanation: 'একটা বন্ধ হলে load balancer বাকি 6টায় পাঠায়। দোকান চলে, যদি বাকিদের খালি জায়গা থাকে।' },
      { text: 'একজন customer-এর browser', correct: false, explanation: 'এটা বন্ধ হলে শুধু সেই customer আটকায়, পুরো system না।' },
      { text: 'Product page-এর একটা ছবি', correct: false, explanation: 'ছবি না এলে page একটু খারাপ দেখায়, কিন্তু দোকান চলে।' },
    ],
  },
  {
    id: 'how-to-find',
    question: 'একটা system-এর single point of failure খোঁজার সবচেয়ে কার্যকর পদ্ধতি কোনটা?',
    options: [
      { text: 'Request-এর পথ ধরে প্রতিটা অংশ নিয়ে জিজ্ঞেস করা: "এটা বন্ধ হলে কী হয়?", বাইরের service আর data center সহ', correct: true, explanation: 'ঠিক। Diagram আঁকো, প্রতিটা box-এ এই প্রশ্ন করো। DNS, payment provider, data center-এর মতো চোখের আড়ালের অংশও বাদ দিও না।' },
      { text: 'যে machine সবচেয়ে বেশি CPU খায় সেটা খোঁজা', correct: false, explanation: 'ব্যস্ততা আর একমাত্র হওয়া আলাদা জিনিস। একটা অলস load balancer-ও single point of failure হতে পারে।' },
      { text: 'শুধু database দেখা, কারণ বাকি সব দ্রুত বদলানো যায়', correct: false, explanation: 'Database বড় একটা, কিন্তু load balancer, Redis, DNS, payment-ও একমাত্র হতে পারে।' },
      { text: 'অপেক্ষা করা, কোনটা বন্ধ হয়ে দোকান বসিয়ে দেয়', correct: false, explanation: 'তখন জানবে, কিন্তু customer হারানোর পরে। আগে থেকে খোঁজাই উদ্দেশ্য।' },
    ],
  },
  {
    id: 'headroom',
    question: 'দুটো app server, প্রতিটা peak-এ 70% ব্যস্ত। একটা বন্ধ হলে কী হবে?',
    options: [
      { text: 'বাকিটার ওপর 140% চাপ পড়বে, সেটাও overloaded হবে; copy থাকলেও failure সামলানো গেল না', correct: true, explanation: 'ঠিক। মোট কাজ 2 × 70% = 140% একটা server-এর সমান। একটা বন্ধ হলে বাকিটাকে পুরোটা নিতে হয়। খালি জায়গা ছাড়া copy আসলে copy না।' },
      { text: 'বাকিটা 70%-এ চলবে', correct: false, explanation: 'মোট traffic কমেনি। একটা server-এর ভাগ বাকিটায় যায়, তাই 70 + 70 = 140%।' },
      { text: 'বাকিটা 35%-এ চলবে', correct: false, explanation: 'উল্টো দিকে হিসাব। Server কমলে বাকিদের চাপ বাড়ে।' },
      { text: 'কিছু হবে না, load balancer সামলে নেবে', correct: false, explanation: 'Load balancer শুধু পাঠায়। চালু server-এর ক্ষমতার বেশি কাজ সে বানাতে বা কমাতে পারে না।' },
    ],
  },
  {
    id: 'same-zone',
    question: 'Database-এর primary আর standby দুটোই একই data center-এর একই rack-এ। কেন এটা পুরো সমাধান না?',
    options: [
      { text: 'একই বিদ্যুৎ বা network-এর সমস্যায় দুটো একসাথে বন্ধ হতে পারে; copy-গুলোর নষ্ট হওয়ার কারণ আলাদা হতে হয়', correct: true, explanation: 'ঠিক। একে correlated failure বলে। দুটো copy-র লাভ পেতে তাদের আলাদা zone-এ রাখো, যাতে একই কারণে দুটো না পড়ে।' },
      { text: 'একই rack-এ রাখলে replication ধীর হয়', correct: false, explanation: 'আসলে কাছে থাকলে replication দ্রুত। সমস্যা একসাথে নষ্ট হওয়া।' },
      { text: 'Standby কখনো কাজ নিতে পারে না', correct: false, explanation: 'Primary একা নষ্ট হলে standby পারে। সমস্যা হলো যে কারণে দুটোই একসাথে নষ্ট হয়।' },
      { text: 'এটা পুরো সমাধান, কোনো সমস্যা নেই', correct: false, explanation: 'একটা rack-এর বিদ্যুৎ বা switch নষ্ট হলেই দুটো যায়। Availability-র গুণের হিসাব ধরে নেয় copy-গুলো স্বাধীন, যা এখানে সত্য না।' },
    ],
  },
  {
    id: 'active-passive',
    question: 'Active-passive আর active-active-এর পার্থক্য কোনটা ঠিক?',
    options: [
      { text: 'Active-passive-এ একটা কাজ করে আরেকটা অপেক্ষায়, বদল হতে কিছু সময় লাগে; active-active-এ সবাই একসাথে traffic নেয়', correct: true, explanation: 'ঠিক। App server-এর মতো stateless অংশে active-active স্বাভাবিকভাবে মেলে। Database-এর মতো data লেখার অংশে প্রায়ই active-passive, কারণ দুই জায়গায় একসাথে লেখা জটিল।' },
      { text: 'Active-active মানে একটা machine দুটো কাজ করে', correct: false, explanation: 'Active-active মানে একাধিক copy একসাথে একই কাজ করে।' },
      { text: 'Active-passive-এ বদলের সময় একটুও লাগে না', correct: false, explanation: 'টের পেতে (health check) আর দায়িত্ব নিতে সময় লাগে, কয়েক সেকেন্ড থেকে মিনিট।' },
      { text: 'দুটো একই জিনিস', correct: false, explanation: 'অপেক্ষায় থাকা copy traffic নেয় না, তাই খরচের তুলনায় কাজ কম; কিন্তু data-র নিয়ম কম জটিল থাকে।' },
    ],
  },
  {
    id: 'detection',
    question: 'Load balancer প্রতি 5 সেকেন্ডে health check করে, 2 সেকেন্ড timeout, পরপর 3 বার ব্যর্থ হলে server-কে বন্ধ ধরে। Server crash করার পর মোটামুটি কতক্ষণ সে traffic পেতে থাকবে?',
    options: [
      { text: 'প্রায় 12 থেকে 17 সেকেন্ড, crash কখন হলো তার ওপর নির্ভর করে', correct: true, explanation: 'ঠিক। তিনটা ব্যর্থ check লাগে, প্রতিটা 5 সেকেন্ড পরপর, শেষটার ফল আসে timeout-এর 2 সেকেন্ড পর। Lesson-এর উদাহরণে 12 সেকেন্ডে crash, 27 সেকেন্ডে বাদ: 15 সেকেন্ড। এই সময়ে ওই server-এর ভাগের request ব্যর্থ হয়।' },
      { text: 'সাথে সাথে বন্ধ হয়', correct: false, explanation: 'Load balancer জানে শুধু check থেকে। পরের check আর threshold পর্যন্ত সে কিছু জানে না।' },
      { text: '2 সেকেন্ড', correct: false, explanation: 'এটা একটা check-এর timeout। বাদ দিতে পরপর 3টা ব্যর্থ check লাগে।' },
      { text: 'কয়েক ঘণ্টা', correct: false, explanation: 'এই setting-এ সেকেন্ডের ঘরে। ঘণ্টা লাগে যখন কোনো health check-ই নেই আর মানুষকে টের পেতে হয়।' },
    ],
  },
  {
    id: 'accept',
    question: 'কোন single point of failure মেনে নেওয়া প্রায়ই যুক্তিসঙ্গত?',
    options: [
      { text: 'রাতের report বানানোর একটা worker, যা বন্ধ হলে report কয়েক ঘণ্টা দেরিতে আসে, customer টের পায় না', correct: true, explanation: 'ঠিক। প্রতিটা copy-র খরচ আছে। যার বন্ধ হওয়ায় customer-এর ক্ষতি কম আর সারানো দ্রুত, সেখানে copy না রেখে ভালো monitoring আর runbook রাখাই লাভজনক।' },
      { text: 'Checkout-এর database', correct: false, explanation: 'এটা বন্ধ হলে টাকা আর order দুটোই বন্ধ, আর data হারানোর ঝুঁকি। এটার copy প্রায় সবসময় লাভজনক।' },
      { text: 'একমাত্র load balancer', correct: false, explanation: 'এটা বন্ধ হলে পুরো দোকান বন্ধ। Cloud-এর managed load balancer অল্প খরচেই এটা মেটায়।' },
      { text: 'Session-এর একমাত্র Redis', correct: false, explanation: 'বন্ধ হলে সবাই logout, cart বন্ধ। Sale-এর দিনে এটা বড় ক্ষতি।' },
    ],
  },
];
