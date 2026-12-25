import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'deep',
    question: 'SELECT ... ORDER BY created_at DESC LIMIT 20 OFFSET 40000। Index থাকলেও এটা page 1-এর চেয়ে অনেক ধীর কেন?',
    options: [
      { text: 'Database-কে প্রথম 40,000টা row index-এ এক এক করে পার হয়ে ফেলে দিতে হয়, তারপর 20টা দেয়; offset "এখান থেকে শুরু" বলে লাফাতে পারে না', correct: true, explanation: 'ঠিক। কাজ বাড়ে offset-এর সাথে সমানুপাতে। Cursor (WHERE created_at < শেষ মান) index-এ সরাসরি সেই জায়গায় যায়।' },
      { text: 'Network-এ 40,000টা row যায়', correct: false, explanation: 'Client-এর কাছে শুধু 20টা যায়; বাকি কাজ database-এর ভেতরে।' },
      { text: 'Index offset-এর সাথে কাজ করে না', correct: false, explanation: 'Index ব্যবহার হয় (sort-এর জন্য), কিন্তু skip করা row-গুলো তবুও পার হতে হয়।' },
      { text: 'পেছনের row disk-এর শেষে থাকে', correct: false, explanation: 'Disk-এর অবস্থান কারণ না; কারণ গুনে গুনে বাদ দেওয়া।' },
    ],
  },
  {
    id: 'shift',
    question: 'User page 1 (নতুন 10টা product) দেখছে। এর মধ্যে 2টা নতুন product যোগ হলো। এখন ?page=2 (OFFSET 10) খুললে কী দেখবে?',
    options: [
      { text: 'Page 1-এর শেষ 2টা product আবার দেখবে, কারণ সবাই 2 ঘর নিচে সরে গেছে', correct: true, explanation: 'ঠিক। Offset গোনে অবস্থান, জিনিস না। মুছে গেলে উল্টোটা: একটা product কখনো দেখাই হয় না। Cursor "#21-এর পরে" বলে, তাই এটা হয় না।' },
      { text: 'নতুন 2টা product', correct: false, explanation: 'নতুন product তালিকার শুরুতে, page 1-এ; page 2-তে পুরোনোরা নিচে সরেছে।' },
      { text: 'ঠিক আগের মতো page 2', correct: false, explanation: 'তালিকা বদলেছে, তাই একই offset-এ অন্য জিনিস।' },
      { text: 'Error', correct: false, explanation: 'Database-এর কাছে এটা বৈধ query; ভুলটা user-এর চোখে।' },
    ],
  },
  {
    id: 'tie',
    question: 'Cursor query: WHERE created_at < :last ORDER BY created_at DESC LIMIT 20। একই সেকেন্ডে 3টা product তৈরি হলে কী ঝুঁকি?',
    options: [
      { text: 'Page-এর সীমা যদি ওই তিনটার মাঝে পড়ে, পরের page-এ < :last বাকি দুটো বাদ দেবে। তাই একটা unique tie-breaker লাগে: (created_at, id) < (:c, :id)', correct: true, explanation: 'ঠিক। Sort key unique না হলে cursor জিনিস হারায় বা আটকে যায়। Index-ও (created_at, id) দুটো নিয়েই।' },
      { text: 'কোনো ঝুঁকি নেই', correct: false, explanation: 'একই created_at-এর product-গুলো দুই page-এ ভাগ হলে ঝুঁকি আছে।' },
      { text: '<= দিলেই সমাধান', correct: false, explanation: 'তাহলে শেষ product আবার আসবে, আর একই সেকেন্ডের অনেক product হলে চক্রে পড়তে পারে।' },
      { text: 'Offset-এ ফিরে যেতে হবে', correct: false, explanation: 'Tie-breaker যোগ করলেই cursor ঠিক থাকে।' },
    ],
  },
  {
    id: 'hasmore',
    question: 'Server limit=20 পেয়ে database থেকে 21টা row চায়। কেন?',
    options: [
      { text: '21তম row থাকলে আরও page আছে (hasMore: true), না থাকলে এটাই শেষ; আলাদা COUNT query ছাড়াই জানা যায়। Client-কে শুধু 20টা দেওয়া হয়', correct: true, explanation: 'ঠিক। একটা বাড়তি row-এর দাম প্রায় শূন্য; COUNT(*) বড় table-এ দামি।' },
      { text: 'ভুল করে', correct: false, explanation: 'এটা ইচ্ছাকৃত কৌশল।' },
      { text: 'Client-কে 21টা দিতে', correct: false, explanation: 'Client 20টাই পায়; বাড়তিটা শুধু পরীক্ষার জন্য।' },
      { text: 'Cache-এর জন্য', correct: false, explanation: 'Cache-এর সাথে সম্পর্ক নেই।' },
    ],
  },
  {
    id: 'opaque',
    question: 'Cursor কেন সাধারণত opaque (base64-এর মতো একটা লেখা) রাখা হয়, সরাসরি ?after_created_at=...&after_id=... না দিয়ে?',
    options: [
      { text: 'Client ভেতরের গঠনের ওপর নির্ভর করবে না, তাই server পরে sort key বা গঠন বদলাতে পারে; client শুধু পাওয়া cursor ফেরত পাঠায়। তবু server-কে cursor যাচাই করতে হয়', correct: true, explanation: 'ঠিক। Opaque মানে গোপন না: base64 যে কেউ খুলতে পারে। দরকার হলে sign করা যায়; আর ভুল cursor-এ 400।' },
      { text: 'নিরাপত্তার জন্য, কেউ খুলতে পারে না', correct: false, explanation: 'Base64 encryption না; যে কেউ decode করতে পারে।' },
      { text: 'URL ছোট করতে', correct: false, explanation: 'Base64 আসলে একটু বড় করে।' },
      { text: 'HTTP-র নিয়ম', correct: false, explanation: 'HTTP এরকম কিছু বলে না; এটা API design-এর পছন্দ।' },
    ],
  },
  {
    id: 'jump',
    question: 'Admin panel-এ order-এর table: page নম্বর দেখিয়ে "page 37-এ যাও" লাগবে, মোট page-ও দেখাতে হবে। 8,000 order। কোনটা ঠিক?',
    options: [
      { text: 'Offset pagination ঠিক আছে: data কম, page-এ লাফানো আর মোট সংখ্যা লাগে, আর admin তালিকা বদলানোর ছোট ভুল মেনে নিতে পারে', correct: true, explanation: 'ঠিক। Cursor নির্দিষ্ট page-এ লাফাতে পারে না। ছোট table-এ offset-এর খরচ নগণ্য। লাখ-কোটি row আর infinite scroll হলে cursor।' },
      { text: 'সবসময় cursor, offset পুরোনো', correct: false, explanation: 'Cursor-এ "page 37" নেই। কাজ অনুযায়ী বাছতে হয়।' },
      { text: 'সব 8,000 একসাথে পাঠাও', correct: false, explanation: 'Admin-এর browser আর server দুটোতেই অকারণ চাপ, আর বাড়তে থাকে।' },
      { text: 'Pagination ছাড়া infinite scroll', correct: false, explanation: 'Infinite scroll-এও ভেতরে pagination লাগে, সাধারণত cursor।' },
    ],
  },
  {
    id: 'limit',
    question: 'একজন bot GET /products?limit=1000000 পাঠাল। Server কী করবে?',
    options: [
      { text: 'Limit-এর একটা সর্বোচ্চ (যেমন 100) রাখবে আর তার বেশি চাইলে সেখানেই থামাবে বা 400 দেবে', correct: true, explanation: 'ঠিক। নইলে pagination থাকা আর না থাকা একই: এক request-এ পুরো table, আর memory-তে লাখ row।' },
      { text: 'যা চায় তাই দেবে', correct: false, explanation: 'একটা request-ই server-এর memory আর database বসিয়ে দিতে পারে।' },
      { text: 'Rate limit থাকলে কিছু করতে হবে না', correct: false, explanation: 'Rate limit request গোনে; একটা request-এর আকার তাতে আটকায় না।' },
      { text: 'Cursor থাকলে limit লাগে না', correct: false, explanation: 'Cursor ঠিক করে কোথা থেকে, limit ঠিক করে কতটা; দুটোই লাগে।' },
    ],
  },
];
