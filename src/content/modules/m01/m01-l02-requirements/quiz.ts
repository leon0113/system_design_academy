import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'which-functional',
    question: 'নিচের কোনটা functional requirement?',
    options: [
      { text: 'Customer নিজের order-এর অবস্থা দেখতে পারবে', correct: true, explanation: 'ঠিক। এটা একটা কাজ যা user করতে পারবে: system কী করবে।' },
      { text: 'Order page 95% সময় 800 ms-এর মধ্যে খুলবে', correct: false, explanation: 'এটা কতটা দ্রুত, মানে performance: non-functional।' },
      { text: 'মাসে 43 মিনিটের বেশি site বন্ধ থাকবে না', correct: false, explanation: 'এটা availability: কতক্ষণ চালু থাকবে। Non-functional।' },
      { text: 'Server-এ মাসে 100 ডলারের বেশি খরচ হবে না', correct: false, explanation: 'খরচের সীমা একটা constraint বা non-functional দাবি, feature না।' },
    ],
  },
  {
    id: 'vague-to-number',
    question: 'মালিক বললেন "site খুব দ্রুত হতে হবে"। এটাকে কোনটা সবচেয়ে ভালোভাবে requirement বানায়?',
    options: [
      { text: 'Product page, 4G-তে, 95% request 300 ms-এর মধ্যে', correct: true, explanation: 'ঠিক। কী মাপব (product page), কোথায় (4G), কত হলে ঠিক (300 ms), কতগুলো request-এর জন্য (95%), সব আছে।' },
      { text: 'Site-এর গড় latency কম রাখতে হবে', correct: false, explanation: '"কম" কত? আর গড় ধীর request-গুলো ঢেকে দেয়। এখনো পরীক্ষা করা যায় না।' },
      { text: 'Site সবসময় 0 ms-এ খুলবে', correct: false, explanation: 'অসম্ভব সংখ্যা। Network-এ request যেতে-আসতেই সময় লাগে।' },
      { text: 'সবচেয়ে দ্রুত server কিনতে হবে', correct: false, explanation: 'এটা একটা সমাধান, requirement না। আর দ্রুত server কিনলেও কতটা দ্রুত দরকার, সেটা জানা থাকে না।' },
    ],
  },
  {
    id: 'nines-minutes',
    question: '30 দিনের মাসে 99.9% availability মানে সর্বোচ্চ কতক্ষণ বন্ধ থাকা চলে?',
    options: [
      { text: '43.2 মিনিট', correct: true, explanation: 'ঠিক। 30 × 24 × 60 = 43,200 মিনিট। তার 0.1% = 43.2 মিনিট।' },
      { text: '7.2 ঘণ্টা', correct: false, explanation: 'এটা 99%-এর হিসাব: 43,200-এর 1% = 432 মিনিট = 7.2 ঘণ্টা।' },
      { text: '4.3 মিনিট', correct: false, explanation: 'এটা 99.99%-এর হিসাব: 43,200-এর 0.01%।' },
      { text: '0.1 মিনিট', correct: false, explanation: '0.1% মানে 0.1 মিনিট না, মোট সময়ের 0.1 ভাগ। মোট সময় দিয়ে গুণ করতে হয়।' },
    ],
  },
  {
    id: 'drives-architecture',
    question: 'দুটো দোকানে হুবহু একই feature: product, cart, checkout। একটা দিনে 100 জনের, আরেকটা 10 লাখ জনের। Design আলাদা হবে কেন?',
    options: [
      { text: 'Non-functional দাবি (load, availability, latency) আলাদা, আর architecture সেগুলোই ঠিক করে', correct: true, explanation: 'ঠিক। Feature-এর তালিকা একই, কিন্তু কত load, কতক্ষণ চালু: এগুলোই ঠিক করে একটা server না শত server।' },
      { text: 'বড় দোকানের feature বেশি জটিল', correct: false, explanation: 'প্রশ্নে বলা আছে feature হুবহু একই। পার্থক্য feature-এ না।' },
      { text: 'বড় দোকানে আলাদা programming language লাগে', correct: false, explanation: 'Language design-এর মূল কারণ না। একই Node.js বা Python দিয়ে দুটোই বানানো যায়।' },
      { text: 'Design আলাদা হবে না', correct: false, explanation: '10 লাখ user এক server-এ আঁটবে না, আর বন্ধ থাকলে ক্ষতিও অনেক বেশি। Design অবশ্যই আলাদা।' },
    ],
  },
  {
    id: 'per-feature',
    question: 'দোকানের কোন অংশের জন্য stock একদম ঠিক থাকা সবচেয়ে জরুরি, কয়েক সেকেন্ড পুরনো হলেও চলবে না?',
    options: [
      { text: 'Checkout, যেখানে order দিয়ে stock কমানো হয়', correct: true, explanation: 'ঠিক। এখানে ভুল হলে শেষ পিসটা দুজনকে বিক্রি হয়ে যায়। Product দেখার page-এ কয়েক সেকেন্ড পুরনো সংখ্যায় ক্ষতি নেই।' },
      { text: 'Home page-এর "নতুন এসেছে" তালিকা', correct: false, explanation: 'এখানে কয়েক মিনিট পুরনো তালিকা দেখালেও কেউ ক্ষতিগ্রস্ত হয় না।' },
      { text: 'Search-এর ফল', correct: false, explanation: 'Search-এ একটু পুরনো stock দেখালে চলে, কারণ আসল check হয় checkout-এ।' },
      { text: 'সব অংশে সমান জরুরি', correct: false, explanation: 'সব জায়গায় কড়া নিয়ম রাখলে সবচেয়ে দামি উপায়ে সব বানাতে হয়। অংশ ধরে দাবি আলাদা।' },
    ],
  },
  {
    id: 'worth-it',
    question: 'হিসাবে দেখা গেল 99.9% থেকে 99.99%-এ গেলে মাসে 2,700 টাকার ক্ষতি কমে, কিন্তু replica, failover আর আলাদা data center-এ খরচ এর কয়েক গুণ। কী করা উচিত?',
    options: [
      { text: 'এখন 99.9%-এ থাকা, আর ব্যবসা বাড়লে আবার হিসাব করা', correct: true, explanation: 'ঠিক। প্রতিটা "9" আগেরটার চেয়ে অনেক দামি। লাভের চেয়ে খরচ বেশি হলে এখন সেটা না নেওয়াই ঠিক।' },
      { text: 'যেভাবেই হোক 99.99% নেওয়া, কারণ বেশি availability সবসময় ভালো', correct: false, explanation: 'বেশি availability-র দাম আছে: টাকা, জটিলতা, on-call মানুষ। দাম লাভের চেয়ে বেশি হলে খারাপ সিদ্ধান্ত।' },
      { text: '99%-এ নেমে যাওয়া, কারণ খরচ সবচেয়ে কম', correct: false, explanation: 'হিসাবে 99% থেকে 99.9%-এ গেলে 7,200 টাকা খরচে 27,000 টাকা বাঁচে। নামলে লোকসান।' },
      { text: 'Customer-কে বলা site 100% চালু থাকবে', correct: false, explanation: 'এটা রাখা সম্ভব না এমন কথা। ভরসা নষ্ট হয়।' },
    ],
  },
  {
    id: 'constraint',
    question: '"Customer-এর data দেশের ভেতরের server-এ রাখতে হবে, আইনের কারণে।" এটা কী?',
    options: [
      { text: 'Constraint: বদলানো যায় না, design-কে এর ভেতরেই থাকতে হবে', correct: true, explanation: 'ঠিক। এটা আলোচনা করে কমানো বা বাড়ানো যায় না। কোন cloud, কোন region ব্যবহার করা যাবে, তা এটাই ঠিক করে।' },
      { text: 'Functional requirement', correct: false, explanation: 'User কোনো নতুন কাজ করতে পারছে না। এটা system কোথায় থাকবে তার সীমা।' },
      { text: 'Assumption', correct: false, explanation: 'Assumption হলো যা সত্য ধরে নিচ্ছ কিন্তু নিশ্চিত না। আইন নিশ্চিত, তাই এটা constraint।' },
      { text: 'Performance requirement', correct: false, explanation: 'এটা গতি নিয়ে না। যদিও দূরের server বাদ পড়ায় latency-তেও প্রভাব পড়তে পারে।' },
    ],
  },
];
