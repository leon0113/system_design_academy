import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'two-guarantees',
    question: 'Read committed কোন দুটো জিনিস নিশ্চিত করে?',
    options: [
      { text: 'শুধু commit হওয়া data পড়া যায় (dirty read নেই), আর অসমাপ্ত লেখার ওপর লেখা যায় না (dirty write নেই)', correct: true, explanation: 'ঠিক। এই দুটোই read committed-এর পুরো সংজ্ঞা।' },
      { text: 'Dirty read নেই আর lost update নেই', correct: false, explanation: 'Lost update read committed আটকায় না; lab-এ stock 5 থেকে দুটো order-এর পর 4 হয়।' },
      { text: 'একই transaction-এ একটা row দুবার পড়লে একই মান', correct: false, explanation: 'এটা read committed দেয় না; প্রতিটা statement নতুন করে commit হওয়া data দেখে।' },
      { text: 'Transaction-গুলো একটার পর একটা চলার মতো ফল', correct: false, explanation: 'এটা serializable-এর নিশ্চয়তা, সবচেয়ে কড়া level।' },
    ],
  },
  {
    id: 'dirty-read-harm',
    question: 'Admin দাম 1,000 থেকে 900 করল, commit-এর আগে বাতিল করল। মাঝে একটা checkout 900 দেখে order বানাল। এটা কী, আর কোন level-এ ঘটতে পারে?',
    options: [
      { text: 'Dirty read; read uncommitted-এ (যেমন MySQL-এ) ঘটতে পারে, read committed-এ না', correct: true, explanation: 'ঠিক। Read committed-এ checkout পুরোনো commit হওয়া দাম 1,000 দেখত। PostgreSQL-এ read uncommitted চাইলেও read committed-এর মতো চলে।' },
      { text: 'Dirty write; শুধু lock না থাকলে', correct: false, explanation: 'Checkout দাম লেখেনি, পড়েছে। অসমাপ্ত লেখা পড়া হলো dirty read।' },
      { text: 'Lost update; read committed-এও ঘটে', correct: false, explanation: 'Lost update মানে একটা লেখা আরেকটাকে মুছে দেওয়া; এখানে সমস্যা অসমাপ্ত মান পড়া।' },
      { text: 'এটা কোনো সমস্যা না, কারণ শেষে দাম 1,000-ই আছে', correct: false, explanation: 'Order-এ এমন দাম লেখা হয়ে গেছে যা কোনোদিন commit হয়নি। সেটাই সমস্যা।' },
    ],
  },
  {
    id: 'dirty-write-lock',
    question: 'Read committed dirty write কীভাবে আটকায়?',
    options: [
      { text: 'Row বদলাতে write lock নিতে হয়, যা commit বা abort পর্যন্ত থাকে; অন্যজন অপেক্ষা করে', correct: true, explanation: 'ঠিক। Lock statement শেষে না, transaction শেষে ছাড়ে। Lab-এর dirty write-এ Bob প্রথম row-এই আটকে থাকে।' },
      { text: 'দ্বিতীয় লেখককে সাথে সাথে error দেয়', correct: false, explanation: 'সাধারণত অপেক্ষা করায়, error না। (SQLite-এ busy timeout 0 দিলে তবেই সাথে সাথে error, যেমন code sample 1-এ।)' },
      { text: 'দুটো লেখাই রাখে, পড়ার সময় মিলিয়ে নেয়', correct: false, explanation: 'এটা multi-leader বা leaderless replication-এর সংঘাত মেটানোর ধারণা, read committed-এর না।' },
      { text: 'Lock statement শেষ হলেই ছেড়ে দেয়', correct: false, explanation: 'তাহলে Alice-এর প্রথম লেখার পর Bob লিখতে পারত, আর লেখা মিশে যেত।' },
    ],
  },
  {
    id: 'old-value',
    question: 'PostgreSQL-এ একটা লম্বা bulk update চলছে। একই row-গুলো পড়তে আসা product page কি অপেক্ষা করবে?',
    options: [
      { text: 'না; database পুরোনো commit হওয়া মান রাখে আর পাঠকদের সেটাই দেয়', correct: true, explanation: 'ঠিক। পড়া লেখার জন্য অপেক্ষা করে না। তবে ওই row-গুলোতে অন্য কেউ লিখতে চাইলে সে অপেক্ষা করবে।' },
      { text: 'হ্যাঁ, update শেষ না হওয়া পর্যন্ত', correct: false, explanation: 'এটা read lock পদ্ধতি (SQL Server-এর default)। PostgreSQL পুরোনো মান দেখায়।' },
      { text: 'না, পাঠক নতুন অসমাপ্ত মান দেখবে', correct: false, explanation: 'তাহলে dirty read হতো। PostgreSQL কোনো level-এ dirty read দেয় না।' },
      { text: 'পাঠক error পাবে', correct: false, explanation: 'পড়ায় কোনো error নেই; শুধু পুরোনো commit হওয়া মান।' },
    ],
  },
  {
    id: 'lost-update-rc',
    question: 'Read committed-এ দুজন stock পড়ল (5), প্রথমজন 4 লিখে commit করল, তারপর দ্বিতীয়জন 4 লিখল। Database কেন আটকাল না?',
    options: [
      { text: 'দ্বিতীয় লেখার সময় প্রথম transaction commit হয়ে গেছে, তাই এটা dirty write না; lock ফাঁকা, কোনো নিয়ম ভাঙেনি', correct: true, explanation: 'ঠিক। Read committed শুধু অসমাপ্ত লেখার ওপর লেখা আটকায়। সমাধান atomic `stock = stock - 1` বা lock।' },
      { text: 'Database-এর bug', correct: false, explanation: 'এটা read committed-এর সংজ্ঞা অনুযায়ীই ঠিক আচরণ।' },
      { text: 'Read lock ছিল না বলে', correct: false, explanation: 'Read lock থাকলেও প্রথমজন commit-এর পর lock ছাড়ত, দ্বিতীয়জন পুরোনো 5 থেকে হিসাব করে 4 লিখত।' },
      { text: 'দ্বিতীয়জন dirty read করেছিল', correct: false, explanation: 'দুজনেই commit হওয়া 5 পড়েছে। সমস্যা পুরোনো মান app-এর memory-তে রাখা।' },
    ],
  },
  {
    id: 'deadlock-fix',
    question: 'Checkout-এ cart-এর product-গুলোর stock cart-এর ক্রমে কমানো হয়, আর মাঝে মাঝে 40P01 error আসে। সবচেয়ে ভালো সমাধান কী?',
    options: [
      { text: 'Update-এর আগে product id সাজিয়ে নাও যাতে সবাই একই ক্রমে lock নেয়, আর 40P01-এ retry রাখো', correct: true, explanation: 'ঠিক। একই ক্রমে lock নিলে চক্র তৈরি হয় না, শুধু অপেক্ষা। তবু বাকি ক্ষেত্রের জন্য retry রাখা দরকার।' },
      { text: 'Read uncommitted-এ নামিয়ে দাও', correct: false, explanation: 'Read uncommitted-ও write lock নেয়; deadlock থাকবেই, সাথে dirty read যোগ হবে।' },
      { text: 'deadlock_timeout বাড়িয়ে দাও', correct: false, explanation: 'তাতে শুধু deadlock ধরা পড়তে বেশি সময় লাগবে, user বেশি অপেক্ষা করবে।' },
      { text: 'প্রতিটা product আলাদা transaction-এ কমাও', correct: false, explanation: 'Deadlock যাবে, কিন্তু atomicity-ও যাবে: মাঝে ভাঙলে অর্ধেক cart-এর stock কমে থাকবে।' },
    ],
  },
  {
    id: 'read-skew-preview',
    question: 'দুটো wallet-এ 500 করে। Read committed-এ একটা report দুটো আলাদা SELECT-এ দুটো wallet পড়ল, মাঝে 100 টাকার transfer commit হলো। Report কী দেখতে পারে?',
    options: [
      { text: 'মোট 900 বা 1,100, যদিও প্রতিটা মান commit হওয়া; read committed এটা আটকায় না', correct: true, explanation: 'ঠিক। প্রতিটা statement নতুন commit হওয়া data দেখে, তাই একটা পুরোনো আর একটা নতুন মান মিশে যেতে পারে। এর নাম read skew, পরের lesson।' },
      { text: 'সবসময় 1,000, কারণ dirty read নেই', correct: false, explanation: 'দুটো মানই commit হওয়া, কিন্তু দুটো আলাদা মুহূর্তের। Dirty read না থাকা এটা আটকায় না।' },
      { text: 'Report transfer শেষ না হওয়া পর্যন্ত অপেক্ষা করবে', correct: false, explanation: 'পড়া লেখার জন্য অপেক্ষা করে না।' },
      { text: 'Report error পাবে', correct: false, explanation: 'Read committed-এ পড়ায় কোনো সংঘাত-error নেই।' },
    ],
  },
];
