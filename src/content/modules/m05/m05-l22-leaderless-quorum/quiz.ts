import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'no-failover',
    question: 'n = 3, w = 2। একটা replica restart হচ্ছে। Leaderless database-এ লেখার কী হয়?',
    options: [
      { text: 'বাকি দুটো ack দেয়, লেখা সফল; কোনো failover লাগে না', correct: true, explanation: 'ঠিক। Leader নেই, তাই failover-ও নেই। বন্ধ replica পরে read repair বা anti-entropy-তে ধরবে।' },
      { text: 'নতুন leader নির্বাচন শেষ হওয়া পর্যন্ত লেখা থামে', correct: false, explanation: 'Leaderless-এ কোনো leader নির্বাচন নেই।' },
      { text: 'লেখা ব্যর্থ, কারণ সব replica-তে যায়নি', correct: false, explanation: 'w = 2 মানে দুটো ack যথেষ্ট।' },
      { text: 'লেখা শুধু একটা replica-তে যায়', correct: false, explanation: 'লেখা চালু সব replica-তে যায়; এখানে দুটোতে।' },
    ],
  },
  {
    id: 'overlap',
    question: 'w + r > n হলে পড়া সাধারণত নতুন মান পায় কেন?',
    options: [
      { text: 'লেখা যে w-টা replica-তে গেছে আর পড়া যে r-টা থেকে, দুই দল অন্তত একটা replica-তে মেলে', correct: true, explanation: 'ঠিক। n-এর মধ্যে w আর r মিলিয়ে n-এর বেশি হলে দুই দল আলাদা থাকতে পারে না।' },
      { text: 'Leader সবসময় নতুন মান দেয়', correct: false, explanation: 'এখানে কোনো leader নেই।' },
      { text: 'সব replica সবসময় একই মান রাখে', correct: false, explanation: 'রাখে না; সেজন্যই একাধিক replica থেকে পড়া হয়।' },
      { text: 'পড়া সবসময় সবচেয়ে দ্রুত replica থেকে হয়', correct: false, explanation: 'দ্রুততম replica পুরোনো হতে পারে; overlap-ই নিশ্চিত করে অন্তত একটা নতুন।' },
    ],
  },
  {
    id: 'stale-chance',
    question: 'n = 5, w = 2, r = 2। লেখা ঠিক দুটো replica-তে পৌঁছেছে, পড়া এলোমেলো দুটো replica বাছে। পুরোনো পাওয়ার সম্ভাবনা কত?',
    options: [
      { text: '30%: C(3,2) ÷ C(5,2) = 3 ÷ 10', correct: true, explanation: 'ঠিক। পুরোনো তিনটা থেকে দুটো বাছার 3 উপায়, মোট 10 উপায়।' },
      { text: '0%, কারণ quorum আছে', correct: false, explanation: 'w + r = 4, যা n = 5-এর বেশি না, তাই overlap-এর নিশ্চয়তা নেই।' },
      { text: '60%', correct: false, explanation: 'সেটা একটা replica বাছলে পুরোনো পাওয়ার সম্ভাবনা (3 ÷ 5)।' },
      { text: '50%', correct: false, explanation: 'হিসাবটা C(n − w, r) ÷ C(n, r) = 3 ÷ 10।' },
    ],
  },
  {
    id: 'latency',
    question: 'তিনটা replica-র উত্তর 4, 6 আর 150 ms-এ আসে। w = 2 আর w = 3-এ লেখার অপেক্ষা কত?',
    options: [
      { text: '6 ms আর 150 ms', correct: true, explanation: 'ঠিক। w-টা ack মানে w-তম দ্রুত replica-র অপেক্ষা।' },
      { text: '4 ms আর 6 ms', correct: false, explanation: 'w = 2-এ দ্বিতীয় দ্রুত (6 ms), w = 3-এ সবচেয়ে ধীর (150 ms)।' },
      { text: '53 ms দুটোতেই (গড়)', correct: false, explanation: 'গড় না, অপেক্ষা থামে w-তম উত্তরে।' },
      { text: '150 ms দুটোতেই', correct: false, explanation: 'w = 2 ধীর replica-কে উপেক্ষা করে।' },
    ],
  },
  {
    id: 'failed-write',
    question: 'w = 2, কিন্তু লেখা শুধু একটা replica-তে বসল। Client "ব্যর্থ" পেল। পরে কী হতে পারে?',
    options: [
      { text: 'সেই replica-তে মানটা রয়ে যায়, rollback হয় না; পরের পড়া সেটা দেখাতেও পারে', correct: true, explanation: 'ঠিক। এটা quorum-এর একটা সীমা; তাই retry idempotent রাখা জরুরি।' },
      { text: 'Database নিজে থেকে সেই replica থেকে মান মুছে দেয়', correct: false, explanation: 'Leaderless-এ এমন rollback সাধারণত নেই।' },
      { text: 'মানটা কখনো কোথাও দেখা যাবে না', correct: false, explanation: 'Read repair বা anti-entropy সেটা অন্যদেরও ছড়িয়ে দিতে পারে।' },
      { text: 'পুরো cluster বন্ধ হয়ে যায়', correct: false, explanation: 'একটা ব্যর্থ লেখা cluster বন্ধ করে না।' },
    ],
  },
  {
    id: 'sloppy',
    question: 'Sloppy quorum চালু, w + r > n। Network সমস্যায় লেখা গেছে নিজের replica-দের বাইরের node-এ। এখন পড়লে কী?',
    options: [
      { text: 'নতুন মান না-ও পেতে পারো, যতক্ষণ hinted handoff শেষ না হয়', correct: true, explanation: 'ঠিক। লেখা আর পড়ার দল এখন একই n-এর মধ্যে না, তাই overlap-এর নিশ্চয়তা নেই। শুধু durability আছে।' },
      { text: 'সবসময় নতুন মান, কারণ w + r > n', correct: false, explanation: 'Overlap-এর যুক্তি খাটে শুধু একই n-টা node-এর মধ্যে।' },
      { text: 'লেখাটা হারিয়ে গেছে', correct: false, explanation: 'লেখা w-টা node-এ আছে, পরে আসল replica-তে যাবে।' },
      { text: 'পড়া error দেবে', correct: false, explanation: 'r-টা উত্তর পেলে পড়া সফল, শুধু মান পুরোনো হতে পারে।' },
    ],
  },
  {
    id: 'merkle',
    question: 'Anti-entropy-তে Merkle tree কেন ব্যবহার হয়?',
    options: [
      { text: 'Root থেকে hash মিলিয়ে নিচে নেমে শুধু আলাদা bucket খুঁজে পাওয়া যায়, তাই পাঠানো data পার্থক্যের সমান', correct: true, explanation: 'ঠিক। 10 কোটি key-এর মধ্যে 10টা bucket আলাদা হলে পাঠাতে হয় প্রায় 15,260টা key।' },
      { text: 'Data encrypt করতে', correct: false, explanation: 'Hash এখানে তুলনার জন্য, গোপনীয়তার জন্য না।' },
      { text: 'লেখার ক্রম ঠিক করতে', correct: false, explanation: 'Anti-entropy কোনো ক্রম মানে না; Merkle tree শুধু পার্থক্য খোঁজে।' },
      { text: 'Quorum-এর w বাড়াতে', correct: false, explanation: 'Merkle tree-র সাথে w-এর সম্পর্ক নেই।' },
    ],
  },
];
