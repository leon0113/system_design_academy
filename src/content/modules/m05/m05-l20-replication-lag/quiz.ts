import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'eventual',
    question: '"Eventual consistency" আসলে কী নিশ্চয়তা দেয়?',
    options: [
      { text: 'লেখা থামিয়ে অপেক্ষা করলে একসময় সব copy মিলবে; কিন্তু কতক্ষণে, আর মাঝে কী দেখা যাবে, তা বলে না', correct: true, explanation: 'ঠিক। "Eventually" ইচ্ছা করেই অস্পষ্ট; lag-এর কোনো উপরের সীমা নেই।' },
      { text: 'সব copy 1 সেকেন্ডের মধ্যে মিলবে', correct: false, explanation: 'কোনো সময়সীমার প্রতিশ্রুতি নেই। ভিড়ে বা follower ফেরার পর lag মিনিটে যেতে পারে।' },
      { text: 'এটা শুধু NoSQL database-এ হয়', correct: false, explanation: 'Async replica-ওয়ালা PostgreSQL বা MySQL-ও ঠিক একই রকম।' },
      { text: 'User সবসময় নিজের লেখা দেখবে', correct: false, explanation: 'সেটা read-your-writes, eventual consistency-র চেয়ে শক্ত নিশ্চয়তা।' },
    ],
  },
  {
    id: 'ryw-what',
    question: 'User review দিল, product page-এ নিজের review দেখল না, তাই আবার দিল। কোন নিশ্চয়তা ভেঙেছে?',
    options: [
      { text: 'Read-your-writes: নিজের লেখা পরে পড়লে দেখার নিশ্চয়তা', correct: true, explanation: 'ঠিক। লেখা গেছে leader-এ, পড়া হয়েছে এমন replica থেকে যে তখনো পায়নি।' },
      { text: 'Monotonic reads', correct: false, explanation: 'Monotonic reads ভাঙে যখন একবার দেখা data পরে উধাও হয়। এখানে প্রথমবারই দেখা যায়নি।' },
      { text: 'Consistent prefix', correct: false, explanation: 'সেটা কয়েকটা লেখার ক্রম উল্টে দেখার ব্যাপার।' },
      { text: 'Durability', correct: false, explanation: 'Review হারায়নি, leader-এ আছে; শুধু replica পিছিয়ে।' },
    ],
  },
  {
    id: 'window-cost',
    question: '300 user/s লেখে, প্রত্যেকে পরের 60 s-এ 10টা read করে, মোট read 7,200/s। "শেষ লেখার পর 60 s সব read leader থেকে" নিয়মে leader-এ কত read যায়?',
    options: [
      { text: '3,000/s, মোট read-এর প্রায় 42%', correct: true, explanation: 'ঠিক: 300 × 10 = 3,000, আর 3,000 ÷ 7,200 ≈ 0.42। Replica-র প্রায় অর্ধেক লাভ চলে যায়।' },
      { text: '300/s', correct: false, explanation: 'সেটা লেখার সংখ্যা; প্রত্যেকে জানালায় 10টা read করে।' },
      { text: '10/s', correct: false, explanation: 'সেটা LSN মিলিয়ে পড়লে, যখন শুধু সত্যিই পিছিয়ে থাকা read leader-এ যায় (lag 0.2 s ধরে)।' },
      { text: '7,200/s, সব read', correct: false, explanation: 'যারা গত 60 s-এ কিছু লেখেনি তাদের read replica-তেই যায়।' },
    ],
  },
  {
    id: 'monotonic',
    question: 'Order history-তে নতুন order দেখা গেল, refresh দিতেই উধাও। সবচেয়ে সস্তা প্রতিকার কোনটা?',
    options: [
      { text: 'User-কে hash(userId) দিয়ে সবসময় একই replica-তে পাঠানো', correct: true, explanation: 'ঠিক। এক replica-র log শুধু সামনে যায়, তাই সময় আর পিছিয়ে যায় না (monotonic reads)।' },
      { text: 'Replica আরও বাড়ানো', correct: false, explanation: 'Replica বেশি মানে এলোমেলো পাঠালে আলাদা lag-এর replica-তে যাওয়ার সুযোগ আরও বেশি।' },
      { text: 'Load balancer-এ round robin চালু করা', correct: false, explanation: 'Round robin-ই সমস্যার কারণ: পরপর read আলাদা replica-তে।' },
      { text: 'Index যোগ করা', correct: false, explanation: 'Query-র গতির সাথে এর সম্পর্ক নেই।' },
    ],
  },
  {
    id: 'sticky-not-ryw',
    question: 'User-কে এক replica-য় বাঁধা হয়েছে। সেই replica 3 s পিছিয়ে। User review দিয়ে সাথে সাথে page খুলল। কী দেখবে?',
    options: [
      { text: 'নিজের review দেখবে না; তবে একবার দেখার পর আর হারাবে না', correct: true, explanation: 'ঠিক। বাঁধা monotonic reads দেয়, read-your-writes দেয় না। দুটো আলাদা নিশ্চয়তা।' },
      { text: 'নিজের review দেখবে, কারণ replica বাঁধা', correct: false, explanation: 'বাঁধা replica-টাই পিছিয়ে; লেখা গেছে leader-এ।' },
      { text: 'Error দেখবে', correct: false, explanation: 'Replica পুরোনো data দেয়, error না।' },
      { text: 'পুরো page ফাঁকা', correct: false, explanation: 'Replica-তে পুরোনো সব data আছে, শুধু নতুনটা নেই।' },
    ],
  },
  {
    id: 'prefix',
    question: 'প্রশ্নোত্তর message id দিয়ে partition-এ ভাগ করা। পাঠক seller-এর উত্তর দেখছে কিন্তু প্রশ্ন নেই। ঠিক করার উপায়?',
    options: [
      { text: 'Thread (প্রশ্নের) id দিয়ে partition বাছা, যাতে প্রশ্ন আর উত্তর এক partition-এ এক ক্রমে থাকে', correct: true, explanation: 'ঠিক। এক partition-এর replica log-এর একটা শুরুর অংশ দেখায়, তাই উত্তর থাকলে প্রশ্নও আছে (consistent prefix)।' },
      { text: 'User-কে এক replica-য় বাঁধা', correct: false, explanation: 'এখানে দুই partition-এর আলাদা replica; একটায় বাঁধলে অন্য partition-এর data পাওয়া যায় না।' },
      { text: 'Timestamp দিয়ে sort করে দেখানো', correct: false, explanation: 'প্রশ্নটা replica-তে এখনো আসেইনি; sort করলেও দেখা যাবে না।' },
      { text: 'Lag-এর alert বসানো', correct: false, explanation: 'Alert জানায়, সমস্যা আটকায় না।' },
    ],
  },
  {
    id: 'lag-grow',
    question: 'Replica সর্বোচ্চ 1,000 change/s বসাতে পারে। 10 মিনিট ধরে leader-এ 1,200 change/s। শেষে lag মোটামুটি কত?',
    options: [
      { text: 'প্রায় 120 s', correct: true, explanation: 'ঠিক: (1,200 − 1,000) × 600 = 1,20,000 change জমা; 1,20,000 ÷ 1,000 = 120 s।' },
      { text: 'প্রায় 0.2 s', correct: false, explanation: 'সেটা স্বাভাবিক দিনের lag; এখানে প্রতি সেকেন্ডে কাজ জমছে।' },
      { text: 'প্রায় 12 s', correct: false, explanation: 'জমা 1,20,000 change, 1,000/s হারে বসাতে 120 s।' },
      { text: 'Lag বাড়বে না, replica নিজে দ্রুত হবে', correct: false, explanation: 'Replica-র ক্ষমতা নির্দিষ্ট; লেখা বেশি হলে জমা বাড়তেই থাকে।' },
    ],
  },
];
