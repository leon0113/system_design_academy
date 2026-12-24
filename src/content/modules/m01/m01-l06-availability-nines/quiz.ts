import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'year-downtime',
    question: '99.9% availability মানে বছরে সর্বোচ্চ কতক্ষণ বন্ধ থাকা চলে?',
    options: [
      { text: 'প্রায় 8.76 ঘণ্টা', correct: true, explanation: 'ঠিক। বছরে 5,25,600 মিনিট। 0.1% = 525.6 মিনিট = 8.76 ঘণ্টা।' },
      { text: 'প্রায় 43 মিনিট', correct: false, explanation: '43.2 মিনিট হলো মাসের হিসাব (30 দিন)। বছরে এর প্রায় 12 গুণ।' },
      { text: 'প্রায় 52 মিনিট', correct: false, explanation: 'এটা 99.99%-এর বছরের হিসাব, একটা 9 বেশি।' },
      { text: 'প্রায় 3.65 দিন', correct: false, explanation: 'এটা 99%-এর বছরের হিসাব।' },
    ],
  },
  {
    id: 'series',
    question: 'Checkout-এ App Server (99.9%), Database (99.9%) আর Payment Gateway (99.9%) তিনটাই লাগে। পুরো checkout-এর availability মোটামুটি কত?',
    options: [
      { text: 'প্রায় 99.7%', correct: true, explanation: 'ঠিক। সব একসাথে চালু থাকতে হয়, তাই গুণ: 0.999³ ≈ 0.997। প্রতিটা 99.9% হলেও পুরোটা কম।' },
      { text: '99.9%, কারণ সবগুলোই 99.9%', correct: false, explanation: 'প্রতিটা অংশ আলাদা সময়ে বন্ধ হতে পারে। যেকোনো একটা বন্ধ মানেই checkout বন্ধ, তাই বন্ধের সময় যোগ হয়।' },
      { text: 'প্রায় 99.9999%', correct: false, explanation: 'এটা হতো যদি তিনটার যেকোনো একটা থাকলেই চলত (parallel)। এখানে তিনটাই লাগে (series)।' },
      { text: '299.7%', correct: false, explanation: 'Availability কখনো 100%-এর বেশি না। এখানে গুণ করতে হয়, যোগ না।' },
    ],
  },
  {
    id: 'parallel',
    question: 'দুটো app server, প্রতিটা আলাদাভাবে 99% চালু থাকে, আর যেকোনো একটা চালু থাকলেই চলে। দুটো স্বাধীনভাবে বন্ধ হলে মিলিত availability কত?',
    options: [
      { text: '99.99%', correct: true, explanation: 'ঠিক। দুটোই একসাথে বন্ধ: 0.01 × 0.01 = 0.0001। তাই চালু 1 − 0.0001 = 99.99%।' },
      { text: '99%', correct: false, explanation: 'দ্বিতীয় server-এর কোনো লাভ নেই, এমন হতো যদি দুটো সবসময় একসাথে বন্ধ হতো (যেমন একই bug)।' },
      { text: '98.01%', correct: false, explanation: '0.99 × 0.99 হলো series, যখন দুটোই লাগে। এখানে একটাই যথেষ্ট।' },
      { text: '100%', correct: false, explanation: 'দুটো একসাথে বন্ধ হওয়ার সম্ভাবনা ছোট, কিন্তু শূন্য না।' },
    ],
  },
  {
    id: 'weakest',
    question: 'Checkout lab-এ app server চারটা আর database replica দিলেও পুরো checkout 99.9%-এ পৌঁছাল না। কেন?',
    options: [
      { text: 'একটাই Payment Gateway, যার নিজের availability 99.9%; পুরো পথ তার চেয়ে ভালো হতে পারে না', correct: true, explanation: 'ঠিক। Series-এ পুরোটা কখনো সবচেয়ে দুর্বল অংশের চেয়ে ভালো না। হয় দ্বিতীয় gateway, নয়তো payment-কে পথ থেকে সরানো লাগে।' },
      { text: 'App server আরও বাড়াতে হবে', correct: false, explanation: 'চারটায় app server-এর অংশ প্রায় 100%। আরও বাড়ালে কিছুই বদলায় না। সমস্যা অন্য জায়গায়।' },
      { text: 'Load balancer যোগ হওয়ায় availability কমেছে', correct: false, explanation: 'Load balancer (99.99%) সামান্য কমায়, কিন্তু মূল বাধা payment gateway-এর 99.9%।' },
      { text: '99.9% কখনো পাওয়া যায় না', correct: false, explanation: 'দ্বিতীয় gateway চালু করলে lab-এ 99.977% আসে।' },
    ],
  },
  {
    id: 'mttr',
    question: 'তোমার site মাসে 2 বার বন্ধ হয়, প্রতিবার 30 মিনিট। মাসের availability দ্রুত বাড়ানোর সবচেয়ে বাস্তব উপায় কোনটা?',
    options: [
      { text: 'ভালো alert আর এক command-এ rollback দিয়ে প্রতিবার সারানোর সময় 30 থেকে 5 মিনিটে নামানো', correct: true, explanation: 'ঠিক। মোট বন্ধ 60 থেকে 10 মিনিট। বন্ধ হওয়া শূন্য করা প্রায় অসম্ভব, কিন্তু MTTR কমানো প্রায়ই তোমার হাতে।' },
      { text: 'Bug একদম শূন্য করা', correct: false, explanation: 'Bug, hardware আর মানুষের ভুল কখনো শূন্য হয় না। চেষ্টা ভালো, কিন্তু একমাত্র ভরসা না।' },
      { text: 'বড় machine কেনা', correct: false, explanation: 'বড় machine load সামলায়, কিন্তু ভুল deploy বা নষ্ট disk থেকে বাঁচায় না।' },
      { text: 'Monitoring বন্ধ রাখা, যাতে কম alert আসে', correct: false, explanation: 'তাতে বন্ধ হওয়া টের পেতে দেরি হবে, MTTR বাড়বে।' },
    ],
  },
  {
    id: 'request-based',
    question: 'ডিসেম্বরে checkout-এ 2,01,206টা request, তার 1,187টা 5xx error। Request-ভিত্তিক availability কত?',
    options: [
      { text: 'প্রায় 99.41%', correct: true, explanation: 'ঠিক। 1 − 1,187 / 2,01,206 ≈ 1 − 0.0059 = 99.41%। Checkout তাহলে 99.9% লক্ষ্যের অনেক নিচে।' },
      { text: 'প্রায় 99.94%', correct: false, explanation: 'দশমিকের জায়গা ভুল হয়েছে। 1,187 / 2,01,206 ≈ 0.59%, 0.059% না।' },
      { text: '98.82%', correct: false, explanation: 'এটা 1,187-কে দ্বিগুণ ধরলে হয়। একবারই গুনতে হবে।' },
      { text: 'হিসাব করা যায় না, শুধু সময় দিয়ে availability মাপা যায়', correct: false, explanation: 'সফল request ÷ মোট request-ও availability মাপার প্রচলিত উপায়, আর আংশিক সমস্যা ধরতে প্রায়ই ভালো।' },
    ],
  },
  {
    id: 'error-budget',
    question: '99.9% লক্ষ্যে মাসের error budget 43.2 মিনিট। মাসের 20 তারিখেই 38 মিনিট খরচ হয়ে গেছে। কী করা যুক্তিসঙ্গত?',
    options: [
      { text: 'মাসের বাকি দিনগুলোতে ঝুঁকির deploy বন্ধ রেখে reliability-র কাজে মন দেওয়া', correct: true, explanation: 'ঠিক। Error budget-এর উদ্দেশ্যই এটা: budget থাকলে নতুন feature ছাড়ো, শেষ হয়ে এলে স্থিরতায় মন দাও।' },
      { text: 'কিছু না, মাস শেষে নতুন budget আসবে', correct: false, explanation: 'বাকি 5.2 মিনিট একটা ভুল deploy-তেই যেতে পারে। Budget-এর হিসাব রাখা হয় সিদ্ধান্ত নিতে।' },
      { text: 'Downtime-এর হিসাব রাখা বন্ধ করা', correct: false, explanation: 'তাতে সমস্যা লুকায়, কমে না। Customer-এর অভিজ্ঞতা একই থাকে।' },
      { text: 'লক্ষ্য 99%-এ নামিয়ে দেওয়া', correct: false, explanation: 'লক্ষ্য ঠিক হয় business-এর প্রয়োজনে। এক মাসের খারাপ অবস্থা দেখে নামানো ঠিক না।' },
    ],
  },
];
