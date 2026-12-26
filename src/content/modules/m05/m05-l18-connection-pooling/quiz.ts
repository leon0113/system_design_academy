import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'why-pool',
    question: 'প্রতি request-এ নতুন PostgreSQL connection খোলার সবচেয়ে বড় দুটো সমস্যা কী?',
    options: [
      { text: 'প্রতিটা request-এ TCP, TLS আর login-এর দেরি, আর database-এর দিকে প্রতিবার নতুন process জন্মানো-মরা', correct: true, explanation: 'ঠিক। Connect 8 ms আর query 2 ms হলে request 5 গুণ ধীর, আর 500 request/s মানে 500 process/s।' },
      { text: 'Query-র ফল ভুল আসে', correct: false, explanation: 'ফল ঠিকই আসে; সমস্যা দেরি আর database-এর বাড়তি কাজ।' },
      { text: 'Transaction চালানো যায় না', correct: false, explanation: 'একটা connection-এ transaction ঠিকই চলে।' },
      { text: 'কোনো সমস্যা নেই, PostgreSQL connection খুব সস্তা', correct: false, explanation: 'PostgreSQL প্রতিটা connection-এ আলাদা process চালায়; খোলা আর রাখা দুটোই দামি।' },
    ],
  },
  {
    id: 'little',
    question: 'একটা server-এ 300 request/s, প্রতিটা request 40 ms connection ধরে রাখে। গড়ে কয়টা connection ব্যস্ত?',
    options: [
      { text: '12 (300 × 0.040)', correct: true, explanation: "ঠিক, Little's law। Pool তাই 12-এর বেশি লাগবে, ভিড়ের ঢেউয়ের জন্য কিছু জায়গাসহ।" },
      { text: '300', correct: false, explanation: 'প্রতিটা request মাত্র 40 ms ধরে রাখে, পুরো সেকেন্ড না।' },
      { text: '7.5 (300 ÷ 40)', correct: false, explanation: 'ভাগ না, গুণ: হার × সময়, আর সময় সেকেন্ডে (0.040)।' },
      { text: '40', correct: false, explanation: '40 হলো ms-এ সময়, connection সংখ্যা না।' },
    ],
  },
  {
    id: 'bigger',
    question: 'Pool size 10 থেকে 200 করলে 16 core-এর database-এ কী হওয়ার সম্ভাবনা বেশি?',
    options: [
      { text: 'একসাথে অনেক বেশি query CPU-র জন্য কাড়াকাড়ি করে; প্রতিটা ধীর হয়, মোট throughput বাড়ে না', correct: true, explanation: 'ঠিক। Database-এর দিকে সক্রিয় connection core-এর কাছাকাছি রাখো, queue app-এর দিকে থাকুক।' },
      { text: 'সবকিছু 20 গুণ দ্রুত', correct: false, explanation: 'কাজ করে CPU আর disk; connection বাড়ালে তারা বাড়ে না।' },
      { text: 'কোনো পার্থক্য নেই', correct: false, explanation: 'Memory, process আর context switch বাড়ে, আর server বেশি হলে max_connections পার হতে পারে।' },
      { text: 'Database আর কোনো connection নেবে না', correct: false, explanation: 'সীমার নিচে থাকলে নেবে; সমস্যা হলো ধীর হয়ে যাওয়া।' },
    ],
  },
  {
    id: 'total',
    question: '15টা server, প্রতিটায় PM2-এ 4টা process, প্রতি process-এ pool 10। Database-এর max_connections 100। কী হবে?',
    options: [
      { text: 'সব pool ভরলে 600 connection চাওয়া হবে, 100-এর বেশি পেলে "too many clients"; pool কমাও বা PgBouncer বসাও', correct: true, explanation: 'ঠিক। 15 × 4 × 10 = 600। প্রতিটা process-এর নিজের pool।' },
      { text: '10টা connection, কারণ pool size 10', correct: false, explanation: 'Pool প্রতি process-এ; process 60টা।' },
      { text: '150টা', correct: false, explanation: 'PM2-এর 4টা process ভুলে গেছ: 15 × 4 × 10।' },
      { text: 'Database নিজে থেকে বাড়তি connection-কে queue-তে রাখে', correct: false, explanation: 'PostgreSQL সীমার বেশি connection সরাসরি প্রত্যাখ্যান করে; queue করে pooler।' },
    ],
  },
  {
    id: 'leak',
    question: 'App সকালে ঠিক থাকে, বিকেলে সব request timeout হয়, অথচ database প্রায় অলস। Restart দিলে ঠিক। সবচেয়ে সম্ভাব্য কারণ?',
    options: [
      { text: 'Connection leak: কোনো error পথে release হয় না, pool ধীরে ধীরে খালি', correct: true, explanation: 'ঠিক। Fix: connect-এর পরেই try, finally-তে release, আর pool.waitingCount নজরে রাখা।' },
      { text: 'Database-এর disk ভরে গেছে', correct: false, explanation: 'তাহলে লেখায় error আসত, আর restart-এ ঠিক হতো না।' },
      { text: 'Pool size বেশি বড়', correct: false, explanation: 'বড় pool ধীর করতে পারে, কিন্তু সময়ের সাথে বাড়তে থাকা অচলতা leak-এর লক্ষণ।' },
      { text: 'Network ধীর', correct: false, explanation: 'Network ধীর হলে সারা দিন ধীর থাকত, restart-এ ঠিক হতো না।' },
    ],
  },
  {
    id: 'pgbouncer-mode',
    question: 'PgBouncer transaction mode-এ app একটা query-তে `SET statement_timeout = 2000` চালাল, পরের query-তে আশা করল সেটা কাজ করবে। কী হবে?',
    options: [
      { text: 'পরের query হয়তো অন্য আসল connection-এ যাবে, setting সেখানে নেই; দরকার হলে transaction-এর ভেতরে SET LOCAL', correct: true, explanation: 'ঠিক। Transaction mode-এ আসল connection শুধু এক transaction-এর জন্য; session setting টেকে না।' },
      { text: 'PgBouncer error দিয়ে আটকাবে', correct: false, explanation: 'সাধারণত চুপচাপ চলে যায়, সেটাই বিপদ।' },
      { text: 'সব client-এ setting ছড়িয়ে যাবে', correct: false, explanation: 'অন্য কোনো client সেই আসল connection পেলে তার ওপর লাগতে পারে, এটা আরেক বিপদ; কিন্তু নির্ভরযোগ্য কোনো আচরণ না।' },
      { text: 'কাজ করবে, কারণ client-এর connection একটাই', correct: false, explanation: 'Client-PgBouncer connection একটা, কিন্তু পেছনের আসল connection transaction শেষে বদলায়।' },
    ],
  },
  {
    id: 'hold-time',
    question: 'Checkout-এর transaction-এর ভেতরে payment gateway-কে 800 ms-এর HTTP call আছে। Pool-এর দিক থেকে সবচেয়ে ভালো সমাধান?',
    options: [
      { text: 'HTTP call transaction-এর বাইরে নাও; connection আর lock দুটোই অল্প সময় ধরে রাখো', correct: true, explanation: "ঠিক। Little's law: hold time 800 ms থেকে 10 ms-এ নামলে একই pool প্রায় 80 গুণ বেশি checkout সামলায়।" },
      { text: 'Pool size 80 গুণ বাড়াও', correct: false, explanation: 'Database-এর সীমা আর CPU এত connection সামলাবে না, আর lock-ও 800 ms আটকে থাকবে।' },
      { text: 'Acquire timeout বাড়াও', correct: false, explanation: 'অপেক্ষা লম্বা হবে, সমস্যা মিটবে না।' },
      { text: 'কিছু করার নেই', correct: false, explanation: 'বাইরের call-কে transaction-এর আগে বা পরে নেওয়া (দরকারে outbox বা saga) প্রচলিত সমাধান।' },
    ],
  },
];
