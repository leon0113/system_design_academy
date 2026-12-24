import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'mean-lies',
    question: '10টা request-এর সময় (ms): 120, 130, 140, 150, 160, 170, 180, 190, 200, 3000। গড় 444 ms। এই সংখ্যা নিয়ে কোন কথাটা ঠিক?',
    options: [
      { text: 'কোনো customer-ই 444 ms-এর কাছাকাছি অপেক্ষা করেনি; 9 জন 200 ms-এর কম, 1 জন 3 সেকেন্ড', correct: true, explanation: 'ঠিক। একটা ধীর request গড়কে টেনে তুলেছে। গড় কারও আসল অভিজ্ঞতা বলে না। Median (160 ms) আর সবচেয়ে ধীর (3,000 ms) মিলে আসল ছবি দেয়।' },
      { text: 'সাধারণ customer মোটামুটি 444 ms অপেক্ষা করে', correct: false, explanation: '"সাধারণ" অপেক্ষা জানতে median দেখো: 160 ms। গড় একটা বড় মান দিয়ে বিকৃত।' },
      { text: 'গড় 444 ms মানে অর্ধেক request 444-এর কম', correct: false, explanation: 'এটা median-এর সংজ্ঞা, গড়ের না। এখানে 10টার মধ্যে 9টাই 444-এর কম।' },
      { text: 'ধীর request একটাই, তাই এটা উপেক্ষা করা যায়', correct: false, explanation: '10 জনে 1 জন মানে 10% customer 3 সেকেন্ড অপেক্ষা করছে। দিনে লাখ request হলে এরা হাজার হাজার মানুষ।' },
    ],
  },
  {
    id: 'p95-meaning',
    question: 'Product page-এর p95 = 800 ms। এর মানে কী?',
    options: [
      { text: '100টা request-এর 95টা 800 ms-এর কম সময়ে শেষ হয়, 5টা 800 ms বা বেশি নেয়', correct: true, explanation: 'ঠিক। p95 হলো সেই সীমা, যার নিচে 95% request থাকে।' },
      { text: '95% customer 800 ms অপেক্ষা করে', correct: false, explanation: 'না, 95% request 800 ms-এর কম নেয়। অনেকে হয়তো 100 ms-এই পায়।' },
      { text: 'গড় response time 800 ms-এর 95%', correct: false, explanation: 'p95-এর সাথে গড়ের সরাসরি সম্পর্ক নেই। এটা সাজানো তালিকার একটা জায়গার মান।' },
      { text: 'সবচেয়ে ধীর request 800 ms', correct: false, explanation: 'সবচেয়ে ধীর 5%-এর সময় 800-এর বেশি, কত বেশি তা p95 বলে না। সেটা জানতে p99 বা max দেখো।' },
    ],
  },
  {
    id: 'server-log',
    question: 'Server-এর log বলছে প্রতিটা request 30 ms-এ শেষ। কিন্তু customer-রা বলছে page খুলতে 1 সেকেন্ডের বেশি। সবচেয়ে সম্ভাব্য ব্যাখ্যা কোনটা?',
    options: [
      { text: 'Log শুধু কাজের সময় (service time) মাপে; লাইনে অপেক্ষা আর network-এর সময় তাতে নেই', correct: true, explanation: 'ঠিক। Response time = network + queueing delay + service time + network। Server ব্যস্ত থাকলে অপেক্ষাটাই বড় অংশ, আর server-এর log সেটা দেখে না।' },
      { text: 'Customer-রা ভুল বলছে', correct: false, explanation: 'Customer যা টের পায় সেটাই আসল অভিজ্ঞতা। মাপার জায়গা ভুল হলে log ভুল ছবি দেয়।' },
      { text: 'Database ধীর', correct: false, explanation: 'Database ধীর হলে সেটা service time-এ ধরা পড়ত, log-এ 30 ms দেখাত না।' },
      { text: 'Log-এর ঘড়ি ভুল', correct: false, explanation: 'সম্ভব, কিন্তু সাধারণ কারণ না। মূল সমস্যা হলো log কোন অংশ মাপছে।' },
    ],
  },
  {
    id: 'utilization',
    question: 'একটা server সেকেন্ডে 100টা request সামলাতে পারে। Traffic 50 থেকে 90 req/s হলো। গড় response time-এর কী হবে (একটা worker, এলোমেলো আসা ধরে)?',
    options: [
      { text: 'প্রায় 5 গুণ বাড়বে: 20 ms থেকে 100 ms', correct: true, explanation: 'ঠিক। গড় response time = 1 / (100 − আসা)। 50-এ 1/50 = 20 ms, 90-এ 1/10 = 100 ms। Traffic 1.8 গুণ, অপেক্ষা 5 গুণ।' },
      { text: '1.8 গুণ বাড়বে, traffic যত গুণ', correct: false, explanation: 'অপেক্ষা traffic-এর সাথে সমান হারে বাড়ে না। Capacity-র কাছে গেলে খুব দ্রুত বাড়ে।' },
      { text: 'একই থাকবে, কারণ capacity এখনো পার হয়নি', correct: false, explanation: 'Capacity পার না হলেও ব্যস্ততা বাড়লে লাইন লম্বা হয়। প্রতিটা request-এর অপেক্ষা বাড়ে।' },
      { text: 'অসীম হবে', correct: false, explanation: 'অসীম হয় আসা ≥ 100 হলে। 90-এ লাইন লম্বা, কিন্তু শেষ পর্যন্ত খালি হয়।' },
    ],
  },
  {
    id: 'tail-amplification',
    question: 'Home page বানাতে 10টা backend call একসাথে লাগে। প্রতিটা call 1% সময় ধীর। কত শতাংশ page load ধীর হবে?',
    options: [
      { text: 'প্রায় 9.6%', correct: true, explanation: 'ঠিক। সব call দ্রুত হওয়ার সম্ভাবনা 0.99¹⁰ ≈ 0.904। তাই অন্তত একটা ধীর: 1 − 0.904 ≈ 9.6%। একটা ধীর হলেই page ধীর।' },
      { text: '1%', correct: false, explanation: '1% একটা call-এর জন্য। Page অপেক্ষা করে সবচেয়ে ধীরটার জন্য, তাই 10টা call-এ ধীর হওয়ার সুযোগ 10 বার।' },
      { text: '10% ঠিক', correct: false, explanation: '1% × 10 = 10% কাছাকাছি, কিন্তু ঠিক না। দুটো call একসাথে ধীর হতে পারে, তাই আসল মান 1 − 0.99¹⁰ ≈ 9.56%।' },
      { text: '0.1%', correct: false, explanation: 'Call বেশি হলে ধীর page কমে না, বাড়ে।' },
    ],
  },
  {
    id: 'average-percentiles',
    question: 'দুটো server-এর p99: 2,500 ms আর 50 ms। দুটো মিলিয়ে পুরো service-এর p99 কীভাবে বের করবে?',
    options: [
      { text: 'দুই server-এর histogram (প্রতিটা সময়ের ঘরে কয়টা request) যোগ করে, তারপর সেখান থেকে p99', correct: true, explanation: 'ঠিক। Percentile-এর গড় অর্থহীন। Histogram যোগ করলে আসল বণ্টন পাওয়া যায়, তা থেকে ঠিক p99।' },
      { text: 'গড় নিয়ে: 1,275 ms', correct: false, explanation: 'Percentile গড় করা যায় না। Code উদাহরণে আসল মিলিত p99 ছিল 2,500 ms, গড় বলছিল 1,275।' },
      { text: 'বড়টা নিয়ে: 2,500 ms, সবসময়', correct: false, explanation: 'কখনো মেলে, কখনো না। এটা নির্ভর করে কোন server কত request পায় আর ধীর request কতগুলো।' },
      { text: 'ছোটটা নিয়ে, কারণ বেশিরভাগ request দ্রুত', correct: false, explanation: 'এতে ধীর server-এর customer-রা পুরো হারিয়ে যায়।' },
    ],
  },
  {
    id: 'load-test',
    question: 'Load test script প্রতিটা response আসার পর পরেরটা পাঠায়। Server ধীর হলে কী সমস্যা হবে?',
    options: [
      { text: 'Script নিজেও ধীর হয়ে যাবে, কম request পাঠাবে, লাইন জমবে না, ফলে ফল আসলের চেয়ে অনেক ভালো দেখাবে', correct: true, explanation: 'ঠিক। বাস্তবের customer আগের জনের উত্তরের জন্য অপেক্ষা করে না। ঠিক load test নির্দিষ্ট হারে পাঠায়, উত্তর আসুক বা না আসুক।' },
      { text: 'কোনো সমস্যা নেই, এটাই ঠিক পদ্ধতি', correct: false, explanation: 'এতে test-এর হার server-এর গতির সাথে বাঁধা পড়ে। আসল traffic এমন না।' },
      { text: 'Server crash করবে', correct: false, explanation: 'উল্টো। Script নিজেকে থামিয়ে রাখে, তাই server কখনো আসল চাপ পায় না।' },
      { text: 'Response time বেশি দেখাবে', correct: false, explanation: 'কম দেখাবে, কারণ লাইন কখনো তৈরি হয় না।' },
    ],
  },
];
