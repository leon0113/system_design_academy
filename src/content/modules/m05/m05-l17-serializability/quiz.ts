import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'meaning',
    question: 'Serializable isolation আসলে কী নিশ্চয়তা দেয়?',
    options: [
      { text: 'একসাথে চললেও ফল এমন হবে যেন transaction-গুলো কোনো এক ক্রমে একটার পর একটা চলেছে', correct: true, explanation: 'ঠিক। তাই প্রতিটা transaction একা ঠিক থাকলে একসাথেও ঠিক থাকে; lost update, write skew, phantom সব বন্ধ।' },
      { text: 'Transaction-গুলো সত্যিই একটার পর একটা চলে', correct: false, explanation: 'Serial execution তা করে, কিন্তু 2PL আর SSI একসাথে চালায়, শুধু ফলটা serial-এর মতো রাখে।' },
      { text: 'যে আগে commit করে তার ফল সবসময় আগে দেখা যায়', correct: false, explanation: 'Serializable বাস্তব সময়ের ক্রমের নিশ্চয়তা দেয় না; সেটা linearizability-র মতো আরও কড়া নিশ্চয়তা।' },
      { text: 'কোনো transaction কখনো abort হয় না', correct: false, explanation: 'উল্টো: 2PL-এ deadlock আর SSI-তে সংঘাতে abort হয়, retry লাগে।' },
    ],
  },
  {
    id: 'stored-proc',
    question: 'Serial execution ব্যবহার করা database (যেমন Redis) interactive multi-statement transaction দেয় না কেন?',
    options: [
      { text: 'প্রতিটা query-র মাঝে network round trip-এ thread বসে থাকত, আর তখন অন্য কেউ চলতে পারত না; তাই পুরো logic আগে পাঠাতে হয় (stored procedure, Lua)', correct: true, explanation: 'ঠিক। 4 × 0.5 ms round trip + 0.05 ms কাজ মানে 488 tx/s; শুধু কাজ হলে 20,000 tx/s।' },
      { text: 'কারণ SQL ছাড়া multi-statement সম্ভব না', correct: false, explanation: 'ভাষার ব্যাপার না; সমস্যা হলো এক thread-এর অপেক্ষার সময়।' },
      { text: 'কারণ interactive transaction-এ lock লাগে, আর serial database-এ lock নেই', correct: false, explanation: 'Lock না থাকাটাই সুবিধা; সমস্যা হলো app-এর পরের query-র জন্য পুরো loop থামিয়ে রাখা।' },
      { text: 'দেয়, শুধু ধীর', correct: false, explanation: 'এই ধরনের system interactive transaction দেয়ই না, ঠিক এই কারণে।' },
    ],
  },
  {
    id: 'cross-partition',
    question: 'Serial execution-এ data 8 ভাগে ভাগ করে প্রতি core-এ একটা loop চালানো হলো। কোন অবস্থায় এটা ভালো বড় হয় না?',
    options: [
      { text: 'যখন অনেক transaction একাধিক ভাগ ছোঁয়; সেগুলো সব ভাগে তালে তাল মিলিয়ে চলে আর machine বাড়ালেও দ্রুত হয় না', correct: true, explanation: 'ঠিক। 10% বহু-ভাগের transaction আর 1,000/s সীমা মানে 1,60,000 থেকে 10,000 tx/s।' },
      { text: 'যখন সব transaction এক ভাগের', correct: false, explanation: 'তখনই সবচেয়ে ভালো: throughput core-এর সংখ্যার সাথে প্রায় সমানুপাতে বাড়ে।' },
      { text: 'যখন data memory-তে আঁটে', correct: false, explanation: 'সেটা serial execution-এর শর্তই, বাধা না।' },
      { text: 'যখন read-only query বেশি', correct: false, explanation: 'Read-only query loop-এর বাইরে snapshot-এ চালানো যায়।' },
    ],
  },
  {
    id: '2pl-rule',
    question: '2PL-এ transaction A একটা row পড়েছে (commit হয়নি)। Transaction B সেই row update করতে চায়। কী হয়?',
    options: [
      { text: 'B অপেক্ষা করে যতক্ষণ না A commit বা abort করে, কারণ A-এর shared lock B-এর exclusive lock আটকায়', correct: true, explanation: 'ঠিক। 2PL-এ পাঠক লেখককে আটকায়, আর লেখক পাঠককে। Snapshot isolation-এ B অপেক্ষা করত না।' },
      { text: 'B সাথে সাথে লেখে, A পুরোনো version দেখতে থাকে', correct: false, explanation: 'এটা snapshot isolation-এর আচরণ, 2PL-এর না।' },
      { text: 'A abort হয়', correct: false, explanation: 'Deadlock না থাকলে কেউ abort হয় না, শুধু অপেক্ষা।' },
      { text: 'A-এর পড়া শেষ হলেই lock ছেড়ে যায়, B এগোয়', correct: false, explanation: '2PL-এ lock transaction শেষ পর্যন্ত ধরে রাখতে হয়; সেটাই "দ্বিতীয় ধাপ"।' },
    ],
  },
  {
    id: 'index-range',
    question: 'Database predicate lock-এর বদলে index-range (next-key) lock কেন ব্যবহার করে, আর এর দাম কী?',
    options: [
      { text: 'অনেক predicate মেলানো ধীর; index-এর একটা অংশ lock করা সস্তা। দাম: দরকারের চেয়ে বেশি জিনিস lock হতে পারে, আর index না থাকলে পুরো table', correct: true, explanation: 'ঠিক। শর্তটা বড় করা নিরাপদ, কারণ মূল শর্তে মেলা যেকোনো লেখা বড় শর্তেও মেলে।' },
      { text: 'Index-range lock বেশি নিখুঁত', correct: false, explanation: 'উল্টো: কম নিখুঁত, কিন্তু অনেক সস্তা।' },
      { text: 'Predicate lock phantom আটকাতে পারে না', correct: false, explanation: 'পারে, ভবিষ্যতের row-ও ঢাকে; সমস্যা শুধু গতি।' },
      { text: 'Index-range lock শুধু read-only query-তে লাগে', correct: false, explanation: 'এটা লেখার সময় যাচাই হয়: যে লেখা ঐ index-অংশ বদলায়, সে lock-এ আটকায়।' },
    ],
  },
  {
    id: 'ssi-delay',
    question: 'SSI-তে B পড়ার সময়েই database দেখল B, A-এর অসমাপ্ত লেখা উপেক্ষা করছে। তখনই B-কে abort না করে commit পর্যন্ত অপেক্ষা কেন?',
    options: [
      { text: 'B হয়তো read-only (তাহলে abort-এর দরকার নেই), আর A হয়তো abort হবে (তাহলে B-এর পড়া ঠিকই ছিল); অপেক্ষা অকারণ abort কমায়', correct: true, explanation: 'ঠিক। এতে লম্বা read-only query-র snapshot-সুবিধাও টিকে থাকে।' },
      { text: 'কারণ পড়ার সময় database জানে না কোন row পড়া হলো', correct: false, explanation: 'জানে, আর টুকেও রাখে; শুধু সিদ্ধান্ত পিছিয়ে দেয়।' },
      { text: 'কারণ abort শুধু commit-এর সময়েই সম্ভব', correct: false, explanation: 'যেকোনো সময় abort করা যায় (deadlock-এ যেমন); এটা ইচ্ছাকৃত নকশা।' },
      { text: 'যাতে B-এর lock আগে ছাড়ানো যায়', correct: false, explanation: 'SSI-এর tripwire কাউকে আটকায় না; ছাড়ানোর মতো blocking lock নেই।' },
    ],
  },
  {
    id: 'choose',
    question: 'একই slot-এ flash sale-এ শত শত checkout একসাথে আসে। PostgreSQL serializable (SSI)-এ কী আশা করবে?',
    options: [
      { text: 'প্রচুর 40001 abort আর retry, database-এর অনেক কাজ নষ্ট; এখানে slot row-এর atomic counter ভালো', correct: true, explanation: 'ঠিক। 10 জন একই slot-এ মানে 55 চেষ্টা, 45 abort। Optimistic পদ্ধতি ভিড়ে দুর্বল।' },
      { text: 'সবাই লাইনে দাঁড়াবে, কোনো abort নেই', correct: false, explanation: 'এটা 2PL বা serial-এর আচরণ। SSI কাউকে আটকায় না, শেষে abort করে।' },
      { text: 'কিছু double booking হবে', correct: false, explanation: 'না, serializable ভুল ফল হতে দেয় না; দাম দেয় abort দিয়ে।' },
      { text: 'Read committed-এর মতোই দ্রুত', correct: false, explanation: 'সংঘাত কম হলে কাছাকাছি; এই ভিড়ে abort-এর কারণে অনেক ধীর।' },
    ],
  },
];
