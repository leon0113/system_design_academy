import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'wa-meaning',
    question: '100 byte-এর একটা row লেখায় disk-এ সব মিলিয়ে 2,000 byte লেখা হলো। এর মানে কী?',
    options: [
      { text: 'Write amplification 20x: WAL, পুরো page লেখা বা compaction মিলে আসল লেখার 20 গুণ disk-এ গেছে', correct: true, explanation: 'ঠিক। এই অনুপাত disk-এর গতি ভাগ করে আর SSD-র ক্ষয় বাড়ায়।' },
      { text: 'Database-এ bug আছে, data 20 বার duplicate হয়েছে', correct: false, explanation: 'এটা স্বাভাবিক আচরণ; WAL আর page বা compaction-এর কারণে একই data কয়েকবার লেখা হয়।' },
      { text: 'Row-টা compress হয়নি', correct: false, explanation: 'Compression byte কমায়, কিন্তু 20 গুণ বাড়ার কারণ data কয়েক জায়গায় আর কয়েকবার লেখা।' },
      { text: 'Disk 20 গুণ ধীর', correct: false, explanation: 'Amplification disk-এর গতি না, লেখার পরিমাণ মাপে।' },
    ],
  },
  {
    id: 'btree-small-writes',
    question: 'ছোট, এলোমেলো key-র update-এ B-tree কেন অনেক বেশি byte লেখে?',
    options: [
      { text: 'প্রতিটা ছোট বদলের জন্য পুরো page (যেমন 8 KB) লিখতে হয়, আর এলোমেলো key-তে বদলগুলো আলাদা আলাদা page-এ পড়ে', correct: true, explanation: 'ঠিক। Code sample 1-এ প্রতিটা লেখার পরে page লিখলে 82.9x; অনেক বদল জমিয়ে লিখলে 6.1x।' },
      { text: 'B-tree WAL ব্যবহার করে না', correct: false, explanation: 'ব্যবহার করে; WAL-ও amplification-এর অংশ।' },
      { text: 'B-tree প্রতিটা লেখায় compaction চালায়', correct: false, explanation: 'Compaction LSM-এর ব্যাপার।' },
      { text: 'B-tree data compress করতে পারে না', correct: false, explanation: 'মূল কারণ পুরো page লেখা, compression না।' },
    ],
  },
  {
    id: 'lsm-p99',
    question: 'একটা LSM database-এ গড় latency ঠিক আছে, কিন্তু p99 মাঝে মাঝে অনেক বেড়ে যায়। সবচেয়ে সম্ভাব্য কারণ?',
    options: [
      { text: 'Background compaction disk ব্যস্ত রাখছে, তাই সেই মুহূর্তের কিছু request-কে অপেক্ষা করতে হচ্ছে', correct: true, explanation: 'ঠিক। Compaction গড়ে প্রায় চোখে পড়ে না, কিন্তু সবচেয়ে ধীর অংশে দেখা দেয়।' },
      { text: 'Bloom filter কাজ করছে না', correct: false, explanation: 'তাহলে না-থাকা key-র সব খোঁজাই ধীর হতো, শুধু মাঝে মাঝে না।' },
      { text: 'Page split হচ্ছে', correct: false, explanation: 'Page split B-tree-র ব্যাপার।' },
      { text: 'WAL বন্ধ', correct: false, explanation: 'WAL বন্ধ করলে লেখা বরং দ্রুত হয় (আর ঝুঁকিপূর্ণ)।' },
    ],
  },
  {
    id: 'clustered-secondary',
    question: 'MySQL InnoDB-তে `WHERE email = ?` (email-এ secondary index) চালালে কী হয়?',
    options: [
      { text: 'Email index-এ নেমে primary key পাওয়া যায়, তারপর primary key-র clustered B-tree-তে আবার নেমে পুরো row', correct: true, explanation: 'ঠিক। InnoDB-র secondary index heap-এর ঠিকানা না, primary key রাখে। তাই দুটো tree-তে নামা।' },
      { text: 'Email index-এর leaf-এই পুরো row থাকে', correct: false, explanation: 'পুরো row থাকে শুধু clustered (primary key) index-এ।' },
      { text: 'Heap file থেকে ঠিকানা ধরে row আনা হয়', correct: false, explanation: 'এটা PostgreSQL-এর নকশা; InnoDB-তে আলাদা heap নেই।' },
      { text: 'সবসময় full table scan', correct: false, explanation: 'Index থাকলে সেটা ব্যবহার হয়।' },
    ],
  },
  {
    id: 'covering',
    question: '`CREATE INDEX ON orders (user_id, created_at) INCLUDE (total)`-এর পর `SELECT created_at, total FROM orders WHERE user_id = 42` চালালে কী বিশেষ হয়?',
    options: [
      { text: 'দরকারি সব column index-এ আছে, তাই database table-এ না গিয়ে শুধু index থেকে উত্তর দেয় (index-only scan)', correct: true, explanation: 'ঠিক। Index টা এই query-কে cover করে।' },
      { text: 'Query দ্রুত হয় না, কারণ total-এ খোঁজা হচ্ছে না', correct: false, explanation: 'Total খোঁজার জন্য না, উত্তরে দেখানোর জন্য index-এ রাখা; তাতে table-এ যাওয়া বাঁচে।' },
      { text: 'Index টা total ধরেও সাজানো', correct: false, explanation: 'INCLUDE-এর column সাজানো ক্রমে অংশ নেয় না, শুধু সাথে রাখা থাকে।' },
      { text: 'লেখায় কোনো বাড়তি খরচ নেই', correct: false, explanation: 'বাড়তি column মানে বড় index আর প্রতিটা লেখায় বেশি কাজ।' },
    ],
  },
  {
    id: 'leftmost',
    question: '`(user_id, created_at)` index-টা কোন query-তে খোঁজায় কাজে লাগে না?',
    options: [
      { text: '`WHERE created_at >= ?` (user_id ছাড়া)', correct: true, explanation: 'ঠিক। প্রথম column ছাড়া index-এর ক্রম কাজে লাগে না; code sample 2-এ এটা পুরো 1,00,000 row পড়েছে।' },
      { text: '`WHERE user_id = ?`', correct: false, explanation: 'প্রথম column দিয়ে খোঁজা: পুরোপুরি কাজে লাগে।' },
      { text: '`WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`', correct: false, explanation: 'এটাই এই index-এর সবচেয়ে ভালো ব্যবহার: খোঁজা আর sort দুটোই index থেকে।' },
      { text: '`WHERE user_id = ? AND created_at >= ?`', correct: false, explanation: 'দুই column-ই ক্রমে ব্যবহার হয়: equality তারপর range।' },
    ],
  },
  {
    id: 'selectivity',
    question: '10 লাখ order, `status`-এ মাত্র 4টা মান। `status`-এ একা index দেওয়া নিয়ে কোনটা সঠিক?',
    options: [
      { text: 'একটা status-এ প্রায় 2.5 লাখ row; সেগুলো এলোমেলো জায়গা থেকে আনা পুরো table একটানা পড়ার চেয়েও ধীর হতে পারে, তাই planner হয়তো index ব্যবহারই করবে না', correct: true, explanation: 'ঠিক। হিসাব 5: index দিয়ে প্রায় 25 সেকেন্ড, পুরো table 0.2 সেকেন্ড। কম selectivity-র column composite index-এর দ্বিতীয় column হিসেবে বেশি কাজের।' },
      { text: 'Index সবসময় full scan-এর চেয়ে দ্রুত', correct: false, explanation: 'অনেক row মিললে এলোমেলো read-এর খরচ একটানা পড়ার চেয়ে বেশি হয়ে যায়।' },
      { text: 'চার মানের column-এ index বানানোই যায় না', correct: false, explanation: 'বানানো যায়; প্রশ্ন হলো কাজে লাগে কি না।' },
      { text: 'Index ছোট বলে লেখায় খরচ নেই', correct: false, explanation: 'যেকোনো index প্রতিটা লেখায় বাড়তি কাজ।' },
    ],
  },
];
