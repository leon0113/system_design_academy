import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'truth',
    question: 'Redis cache-এ product 42-এর দাম 1,200, database-এ 999। কোনটা ঠিক ধরা হবে, আর কেন?',
    options: [
      { text: 'Database-এর 999: cache শুধু একটা copy, আসল সত্য database-এ; cache-এর মান পুরোনো (stale)', correct: true, explanation: 'ঠিক। Cache derived data; অমিল হলে system of record জেতে, আর cache-এর copy ঠিক বা মুছে ফেলতে হয়।' },
      { text: 'Redis-এর 1,200, কারণ সেটা দ্রুত', correct: false, explanation: 'দ্রুত হওয়া মানে ঠিক হওয়া না। Cache-এর copy database-এর বদল নিজে থেকে পায় না।' },
      { text: 'যেটা পরে লেখা হয়েছে', correct: false, explanation: 'Cache-এ পরে লেখা হলেও সেটা হয়তো database-এর আরও পুরোনো একটা পড়া থেকে এসেছে। সত্য ঠিক হয় database দিয়ে।' },
      { text: 'দুটোই সমান ঠিক, customer যেটা দেখে', correct: false, explanation: 'Order-এর দাম একটাই হতে হবে; সেটা database-এর।' },
    ],
  },
  {
    id: 'skew',
    question: '10,000 product-এর মধ্যে মাত্র 200টা (2%) cache-এ রেখে প্রায় 60% request hit হলো। এটা সম্ভব হলো কেন?',
    options: [
      { text: 'জনপ্রিয়তা অসমান: অল্প কয়েকটা product-ই বেশিরভাগ বার খোলা হয়, আর cache-এ ঠিক সেগুলোই আছে', correct: true, explanation: 'ঠিক। সবাই সমান জনপ্রিয় হলে 2% রেখে 2%-ই ধরা পড়ত। Zipf ধাঁচের ঝোঁকে প্রথম কয়েক শতাংশই সবচেয়ে বেশি কাজ দেয়।' },
      { text: 'Redis data compress করে, তাই 200টার জায়গায় আসলে বেশি রাখা হয়েছে', correct: false, explanation: 'Item-এর সংখ্যা 200-ই। Hit ratio আসে কোন item কত বার চাওয়া হয়, তা থেকে।' },
      { text: 'Database-এর buffer pool বাকিটা ধরেছে', correct: false, explanation: 'Buffer pool database-এর ভেতরে; app-এর cache-এর hit ratio-তে তার কোনো ভূমিকা নেই।' },
      { text: 'যেকোনো 2% রাখলেই 60% hit হয়', correct: false, explanation: 'এলোমেলো 2% রাখলে গড়ে মাত্র 2% ধরা পড়ে। কাজ দেয় সবচেয়ে জনপ্রিয় 2%।' },
    ],
  },
  {
    id: 'miss',
    question: 'Hit ratio 90% থেকে বেড়ে 99% হলো। প্রতি সেকেন্ডে 8,000 query। Database-এর চাপের কী হলো?',
    options: [
      { text: '800 থেকে 80 query/s: 10 গুণ কম, কারণ database দেখে শুধু miss, আর miss 10% থেকে 1%-এ নামল', correct: true, explanation: 'ঠিক। Database-এর চাপ = মোট × miss ratio। Hit-এর 9 ঘর মানে miss-এর 10 গুণ।' },
      { text: 'প্রায় 10% কমল, কারণ hit ratio 9 ঘর বেড়েছে', correct: false, explanation: 'Hit ratio-র পরিবর্তন দেখলে ভুল হয়। Database টের পায় miss ratio।' },
      { text: 'কিছু বদলায়নি, hit ratio শুধু latency-র ব্যাপার', correct: false, explanation: 'প্রতিটা hit মানে একটা query database-এ না যাওয়া।' },
      { text: '8,000 থেকে 7,200', correct: false, explanation: 'Hit 90%-এই database-এ যায় 800, 8,000 না।' },
    ],
  },
  {
    id: 'latency',
    question: 'Redis 0.5 ms, database 6 ms। Hit ratio 99%। গড়ে একটা query কত সময় নেয়?',
    options: [
      { text: '0.99 × 0.5 + 0.01 × (0.5 + 6) = 0.56 ms', correct: true, explanation: 'ঠিক। Miss-এও আগে cache-এ খোঁজা হয়, তাই miss-এর সময় 0.5 + 6।' },
      { text: '0.99 × 0.5 + 0.01 × 6 = 0.555 ms', correct: false, explanation: 'কাছাকাছি, কিন্তু miss-এর সময় থেকে cache-এ খোঁজার 0.5 ms বাদ পড়েছে।' },
      { text: '0.5 ms, কারণ প্রায় সবই hit', correct: false, explanation: '1% miss-ও গড় বাড়ায়: 0.065 ms।' },
      { text: '0.06 ms', correct: false, explanation: 'গড় কখনো cache-এর নিজের সময় (0.5 ms)-এর নিচে নামতে পারে না।' },
    ],
  },
  {
    id: 'buffer',
    question: 'PostgreSQL-এর buffer pool-এ দরকারি সব page আছে। তবু app-এ Redis cache বসিয়ে product page দ্রুত হলো। কেন?',
    options: [
      { text: 'Buffer pool শুধু disk-এ যাওয়া বাঁচায়; network round trip, parse, plan, join আর উত্তর বানানো তখনো থাকে। App-এর cache পুরো query-টাই বাদ দেয়', correct: true, explanation: 'ঠিক। দুই স্তর দুই রকম খরচ বাঁচায়।' },
      { text: 'Buffer pool আসলে কাজ করে না', correct: false, explanation: 'করে; disk read অনেক কমায়। কিন্তু query-র বাকি খরচ থাকে।' },
      { text: 'Redis disk-এ PostgreSQL-এর চেয়ে দ্রুত লেখে', correct: false, explanation: 'এখানে প্রশ্ন পড়ার; আর Redis memory থেকে উত্তর দেয়।' },
      { text: 'Redis থাকলে PostgreSQL-এর buffer pool বন্ধ হয়ে যায়', correct: false, explanation: 'দুটো আলাদা system, একটা আরেকটাকে বন্ধ করে না।' },
    ],
  },
  {
    id: 'local',
    question: '4টা app server, প্রতিটায় নিজের in-process cache, মেয়াদ 1 ঘণ্টা। Seller দাম বদলাল, request গেল app-1-এ, যে নিজের copy মুছল। কী হবে?',
    options: [
      { text: 'App-2, 3, 4 সর্বোচ্চ এক ঘণ্টা পুরোনো দাম দেখাবে; customer কোন server-এ পড়ল তার ওপর দাম নির্ভর করবে', correct: true, explanation: 'ঠিক। প্রতিটা server-এর আলাদা copy। Shared cache হলে একটা delete-এ সবাই নতুন দাম দেখত।' },
      { text: 'সব server সাথে সাথে নতুন দাম দেখাবে', correct: false, explanation: 'অন্য server-গুলো জানেই না দাম বদলেছে; তাদের memory আলাদা।' },
      { text: 'App-1 পুরোনো দাম দেখাবে', correct: false, explanation: 'App-1 নিজের copy মুছেছে, তাই সে database থেকে নতুন দাম আনবে।' },
      { text: 'Database নিজে সব server-এর cache মুছে দেবে', correct: false, explanation: 'Database app-এর memory-র কথা জানে না।' },
    ],
  },
  {
    id: 'what',
    question: 'নিচের কোনটা cache থেকে পড়ে সিদ্ধান্ত নেওয়া সবচেয়ে বিপজ্জনক?',
    options: [
      { text: 'Checkout-এর মুহূর্তে stock আছে কিনা, order নেওয়ার আগে', correct: true, explanation: 'ঠিক। পুরোনো stock দেখে order নিলে নেই এমন জিনিস বিক্রি হয়। এখানে database-এ transaction বা atomic update দিয়ে দেখতে হয়।' },
      { text: 'Category-র তালিকা', correct: false, explanation: 'খুব কম বদলায়, বারবার পড়া হয়: cache-এর আদর্শ প্রার্থী।' },
      { text: 'Product-এর বর্ণনা আর ছবির link', correct: false, explanation: 'কয়েক মিনিট পুরোনো হলেও ক্ষতি সামান্য।' },
      { text: 'ডলারের বিনিময় হার, প্রতি ঘণ্টায় একবার বদলায়', correct: false, explanation: 'বাইরের ধীর API, কম বদলায়: মেয়াদ দিয়ে cache করার ভালো প্রার্থী।' },
    ],
  },
];
