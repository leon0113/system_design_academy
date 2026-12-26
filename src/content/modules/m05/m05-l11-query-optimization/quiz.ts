import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'which-first',
    question: 'Query A: 1 সেকেন্ড, দিনে 200 বার। Query B: 3 ms, দিনে 18,000 বার। Database-এর মোট সময় বাঁচাতে কীভাবে ভাববে?',
    options: [
      { text: 'Calls × গড় সময় দিয়ে মোট সময় তুলনা করো (A ≈ 200 s, B ≈ 54 s), আর একবারের সময় user-এর অপেক্ষা হিসেবে আলাদা দেখো', correct: true, explanation: 'ঠিক। মোট সময় বলে database-কে কোনটা ব্যস্ত রাখে, একবারের সময় বলে user কোথায় অপেক্ষা করে। দুটোই দরকার।' },
      { text: 'সবসময় সবচেয়ে ধীর query আগে', correct: false, explanation: 'খুব ঘন ঘন চলা দ্রুত query মোট সময়ে প্রথম হতে পারে।' },
      { text: 'সবসময় সবচেয়ে বেশি চলা query আগে', correct: false, explanation: 'Calls একা যথেষ্ট না; সময়ের সাথে গুণ করতে হয়।' },
      { text: '3 ms-এর query কখনো সমস্যা না', correct: false, explanation: 'লাখবার চললে 3 ms-ও বড় মোট সময়, আর প্রতিটা page-এ সেটা থাকে।' },
    ],
  },
  {
    id: 'estimate',
    question: 'EXPLAIN ANALYZE-এ একটা node-এ `rows=5000` (অনুমান) আর `actual rows=1`। এর মানে কী?',
    options: [
      { text: 'Planner-এর অনুমান অনেক ভুল, তাই হয়তো ভুল plan বেছেছে; প্রথম সন্দেহ পুরোনো statistics, ANALYZE চালাও', correct: true, explanation: 'ঠিক। দশ গুণের বেশি ফারাক মানে ভুল তথ্যে সিদ্ধান্ত। Planner lab-এ এমন অবস্থায় hash join বেছে প্রায় 79 গুণ ধীর হয়েছে।' },
      { text: 'Query-তে bug, ভুল ফল দিচ্ছে', correct: false, explanation: 'ফল ঠিকই আছে; শুধু planner-এর অনুমান ভুল ছিল।' },
      { text: 'Index ঠিকমতো কাজ করছে', correct: false, explanation: 'এটা index-এর না, অনুমানের কথা বলে।' },
      { text: '5000 বার loop হয়েছে', correct: false, explanation: 'Loop-এর সংখ্যা আলাদা দেখায় (loops=...)।' },
    ],
  },
  {
    id: 'seqscan',
    question: '10 লাখ row-এর table-এ শর্তটা 3 লাখ row মেলায়। Index থাকা সত্ত্বেও planner Seq Scan বেছে নিল। কেন?',
    options: [
      { text: 'এত row এলোমেলো page থেকে আনার চেয়ে পুরো table পরপর পড়া সস্তা; planner সঠিক সিদ্ধান্তই নিয়েছে', correct: true, explanation: 'ঠিক। হিসাব 4: PostgreSQL-এর default খরচে প্রায় 0.87%-এর বেশি row মিললেই Seq Scan সস্তা।' },
      { text: 'Index নষ্ট হয়ে গেছে', correct: false, explanation: 'Index ঠিক আছে; এত row-এর জন্য কাজে লাগে না।' },
      { text: 'Planner সবসময় Seq Scan পছন্দ করে', correct: false, explanation: 'অল্প row মিললে Index Scan বাছে।' },
      { text: 'Statistics নেই বলে', correct: false, explanation: 'Statistics ঠিক থাকলেও এই অবস্থায় Seq Scan-ই সস্তা।' },
    ],
  },
  {
    id: 'function',
    question: '`email`-এ index আছে, কিন্তু `WHERE LOWER(email) = ?` query-টা পুরো table পড়ছে। কী করবে?',
    options: [
      { text: '`LOWER(email)`-এর ওপর expression index বানাও, অথবা email আগে থেকেই lowercase-এ রেখে query থেকে function সরাও', correct: true, explanation: 'ঠিক। Index-এ সাজানো আছে email, query খুঁজছে LOWER(email): দুটো আলাদা জিনিস। Code sample 1-এর ধাপ 4।' },
      { text: 'ANALYZE চালাও', correct: false, explanation: 'Statistics এখানে সমস্যা না; index-টা এই expression-এর জন্য বানানোই না।' },
      { text: 'email-এ আরেকটা একই index বানাও', correct: false, explanation: 'একই index দুবার কোনো লাভ দেয় না।' },
      { text: 'LIMIT 1 যোগ করো', correct: false, explanation: 'তাতে মিলে গেলে আগে থামতে পারে, কিন্তু খোঁজা এখনো পুরো table-এ।' },
    ],
  },
  {
    id: 'analyze-delete',
    question: 'একটা ধীর `DELETE`-এর plan দেখতে চাও, EXPLAIN ANALYZE দিয়ে। নিরাপদ উপায় কোনটা?',
    options: [
      { text: '`BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;`', correct: true, explanation: 'ঠিক। EXPLAIN ANALYZE query সত্যিই চালায়; transaction-এর ভেতরে রেখে শেষে ROLLBACK করলে কিছু মোছে না।' },
      { text: 'সরাসরি `EXPLAIN ANALYZE DELETE ...`; এটা শুধু plan দেখায়', correct: false, explanation: 'শুধু plan দেখায় সাধারণ EXPLAIN। ANALYZE সত্যিই চালায়, data মুছে যাবে।' },
      { text: '`ANALYZE DELETE ...`', correct: false, explanation: 'ANALYZE statistics সংগ্রহের command, plan দেখায় না।' },
      { text: 'DELETE-এর plan দেখা যায় না', correct: false, explanation: 'যায়; EXPLAIN সব ধরনের statement-এ চলে।' },
    ],
  },
  {
    id: 'join-choice',
    question: 'বাইরের দিকে মাত্র 1টা user, আর orders-এ `user_id`-এ index আছে। কোন join পদ্ধতি সাধারণত সবচেয়ে ভালো?',
    options: [
      { text: 'Nested loop: সেই একজন user-এর জন্য orders-এর index-এ একবার নামা', correct: true, explanation: 'ঠিক। অল্প বাইরের row আর ভেতরে index থাকলে nested loop সবচেয়ে কম কাজ করে।' },
      { text: 'Hash join: পুরো orders পড়ে hash table-এ মেলানো', correct: false, explanation: 'একজন user-এর জন্য 10 লাখ order পড়া অপ্রয়োজনীয়। Hash join ভালো যখন দুই দিকেই অনেক row।' },
      { text: 'Merge join: দুই table সাজিয়ে মেলানো', correct: false, explanation: 'সাজাতে হলে অনেক বেশি কাজ; এখানে দরকার নেই।' },
      { text: 'সবগুলো সমান', correct: false, explanation: 'Row-এর সংখ্যার ওপর খরচ অনেক আলাদা।' },
    ],
  },
  {
    id: 'nplusone',
    question: 'একটা order তালিকা page-এ 50টা order দেখাতে 51টা query চলছে। প্রতিটা query 0.3 ms। Page তবু ধীর কেন, আর সমাধান কী?',
    options: [
      { text: 'প্রতিটা query-তে app থেকে database-এ যাওয়া-আসার অপেক্ষা জমে (N+1); JOIN বা একটা IN query দিয়ে সম্পর্কিত data একসাথে আনো', correct: true, explanation: 'ঠিক। 51 বার × প্রায় 1 ms round trip। Code sample 2-এ একই ফল 1 বা 2টা query-তে।' },
      { text: 'প্রতিটা query-তে index লাগবে', correct: false, explanation: 'প্রতিটা query ইতিমধ্যে দ্রুত; সমস্যা query-র সংখ্যা।' },
      { text: 'Database server বড় করতে হবে', correct: false, explanation: 'অপেক্ষার বেশিরভাগ network-এ; বড় server তা কমায় না।' },
      { text: '51টা query কোনো সমস্যা না', correct: false, explanation: 'Page প্রতি 51টা, 100 জন user-এ 5,100টা: database আর connection দুটোতেই চাপ।' },
    ],
  },
];
