import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'read-skew',
    question: 'Read committed-এ একটা report দুটো SELECT-এ দুটো wallet পড়ল, মাঝে একটা transfer commit হলো, report মোট 900 দেখল (আসলে সবসময় 1,000)। এর নাম কী?',
    options: [
      { text: 'Read skew (nonrepeatable read)', correct: true, explanation: 'ঠিক। দুটো ভিন্ন মুহূর্তের commit হওয়া data মিশে এমন অবস্থা, যা কখনো ছিল না।' },
      { text: 'Dirty read', correct: false, explanation: 'Report কোনো অসমাপ্ত লেখা পড়েনি; দুটো মানই commit হওয়া ছিল।' },
      { text: 'Lost update', correct: false, explanation: 'Report কিছু লেখেইনি। Lost update লেখার সমস্যা।' },
      { text: 'Dirty write', correct: false, explanation: 'এখানে কারো লেখা কারো অসমাপ্ত লেখার ওপর পড়েনি।' },
    ],
  },
  {
    id: 'visibility',
    question: 'Report txid 11, snapshot নিল যখন txid 12 তখনো শুরু হয়নি। পরে txid 12 একটা row update করে commit করল। Report কোন version দেখবে?',
    options: [
      { text: 'পুরোনো version (xmax = 12): txid 12 snapshot-এর পরে শুরু, তাই তার মোছা আর বানানো দুটোই অদৃশ্য', correct: true, explanation: 'ঠিক। নিয়ম 3: snapshot-এর পরে শুরু হওয়া transaction-এর লেখা উপেক্ষা, commit হোক বা না হোক।' },
      { text: 'নতুন version (xmin = 12), কারণ সেটা commit হয়ে গেছে', correct: false, explanation: 'Commit হওয়াই যথেষ্ট না; snapshot নেওয়ার আগে commit হতে হবে।' },
      { text: 'দুটোই', correct: false, explanation: 'Visibility নিয়মে একটা row-এর ঠিক একটা version দৃশ্যমান থাকে।' },
      { text: 'কোনোটাই না, row অদৃশ্য', correct: false, explanation: 'পুরোনো version-এর মোছা (xmax 12) report-এর চোখে হয়নি, তাই সেটা দৃশ্যমান।' },
    ],
  },
  {
    id: 'update-is',
    question: 'PostgreSQL-এ একটা UPDATE ভেতরে আসলে কী করে?',
    options: [
      { text: 'পুরোনো version-এ xmax বসায় আর নতুন মান দিয়ে একটা নতুন version বানায়', correct: true, explanation: 'ঠিক। Update = delete + insert। পুরোনো version VACUUM না করা পর্যন্ত থাকে, যাতে পুরোনো snapshot সেটা দেখতে পারে।' },
      { text: 'Row-এর মান জায়গাতেই বদলায়', correct: false, explanation: 'এটা InnoDB-র ধরন (সাথে undo log)। PostgreSQL কখনো জায়গায় লেখে না।' },
      { text: 'পুরোনো row সাথে সাথে মুছে দেয়', correct: false, explanation: 'তাহলে চলমান snapshot পুরোনো মান দেখতে পারত না।' },
      { text: 'শুধু WAL-এ লেখে, table-এ না', correct: false, explanation: 'WAL-এও লেখে, কিন্তু table-এ নতুন version-ও বানায়।' },
    ],
  },
  {
    id: 'idle-tx',
    question: 'PostgreSQL-এ একটা connection 3 ঘণ্টা "idle in transaction"। এর সবচেয়ে বড় ক্ষতি কী?',
    options: [
      { text: 'পুরো database-এ ওই transaction শুরুর পরের কোনো dead version VACUUM মুছতে পারে না: bloat, ধীর query, আর freeze আটকে wraparound-এর ঝুঁকি', correct: true, explanation: 'ঠিক। সবচেয়ে পুরোনো খোলা transaction-ই মোছার সীমা ঠিক করে। idle_in_transaction_session_timeout দিয়ে এমন session বন্ধ করাও।' },
      { text: 'শুধু একটা connection নষ্ট, আর কিছু না', correct: false, explanation: 'Connection তো আছেই, কিন্তু বড় ক্ষতি VACUUM আটকে যাওয়া।' },
      { text: 'অন্য সব transaction-এর পড়া আটকে যায়', correct: false, explanation: 'MVCC-তে পড়া কারো জন্য অপেক্ষা করে না। (তবে সে কোনো row lock ধরে থাকলে সেই row-এর লেখা আটকায়।)' },
      { text: 'Transaction-টা নিজে থেকে commit হয়ে যায়', correct: false, explanation: 'Default-এ কিছুই হয় না, চিরকাল খোলা থাকে।' },
    ],
  },
  {
    id: 'rc-vs-si',
    question: 'একই MVCC-তে read committed আর snapshot isolation-এর আসল পার্থক্য কী?',
    options: [
      { text: 'Read committed প্রতিটা statement-এ নতুন snapshot নেয়, snapshot isolation পুরো transaction-এ একটা', correct: true, explanation: 'ঠিক। Version রাখার পদ্ধতি একই, শুধু snapshot কখন নেওয়া হয় আলাদা।' },
      { text: 'Read committed MVCC ব্যবহার করে না', correct: false, explanation: 'PostgreSQL, MySQL, Oracle তিনটাই read committed-ও MVCC দিয়ে চালায়।' },
      { text: 'Snapshot isolation পড়ার সময় lock নেয়', correct: false, explanation: 'উল্টো: পড়ায় কোনো lock নেই, সেটাই এর মূল সুবিধা।' },
      { text: 'Snapshot isolation dirty read দেয়', correct: false, explanation: 'কোনোটাই dirty read দেয় না।' },
    ],
  },
  {
    id: 'naming',
    question: 'PostgreSQL-এ REPEATABLE READ-এ দুটো transaction একই row update করল। দ্বিতীয়জনের কী হবে, আর MySQL-এ?',
    options: [
      { text: 'PostgreSQL-এ প্রথমজনের commit-এর পর দ্বিতীয়জন 40001 error পায় (retry লাগে); MySQL-এ দ্বিতীয়জনের UPDATE সর্বশেষ মানে চলে, error ছাড়া', correct: true, explanation: 'ঠিক। একই নাম, আলাদা আচরণ। MySQL-এ তাই পড়ো-হিসাব-লেখোতে lost update থেকে যায়।' },
      { text: 'দুটো database-এই একই, কারণ দুটোই standard মানে', correct: false, explanation: 'Standard-এর সংজ্ঞা অস্পষ্ট; implementation অনেক আলাদা।' },
      { text: 'দুটোতেই দ্বিতীয়জন চুপচাপ প্রথমজনের লেখা মুছে দেয়', correct: false, explanation: 'PostgreSQL এটা ধরে error দেয়।' },
      { text: 'দুটোতেই deadlock', correct: false, explanation: 'একটা row-এ একজন শুধু অপেক্ষা করে; deadlock-এ দুটো lock উল্টো ক্রমে লাগে।' },
    ],
  },
  {
    id: 'hot',
    question: 'Products table-এ 5টা index। শুধু view_count (কোনো index-এ নেই) বদলায় এমন update কীভাবে সস্তা হতে পারে?',
    options: [
      { text: 'HOT update: indexed column না বদলালে আর একই page-এ জায়গা থাকলে কোনো index-এ নতুন entry লাগে না', correct: true, explanation: 'ঠিক। 6টা লেখার বদলে 1টা। fillfactor কমিয়ে page-এ জায়গা রাখলে HOT-এর সুযোগ বাড়ে; view_count-এ index দিলে সুযোগ যায়।' },
      { text: 'PostgreSQL কখনো index update করে না', correct: false, explanation: 'সাধারণ update-এ নতুন version নতুন ঠিকানায়, তাই প্রতিটা index-এ নতুন entry লাগে।' },
      { text: 'view_count-এও index দিলে', correct: false, explanation: 'উল্টো: তখন HOT আর সম্ভব না।' },
      { text: 'VACUUM বন্ধ রাখলে', correct: false, explanation: 'VACUUM বন্ধ করলে page-এ জায়গা খালি হয় না, HOT আরও কম হয়, আর bloat বাড়ে।' },
    ],
  },
];
