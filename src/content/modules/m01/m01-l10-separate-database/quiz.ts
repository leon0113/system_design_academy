import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'main-gain',
    question: 'Database-কে app থেকে আলাদা machine-এ সরানোর সবচেয়ে বড় লাভ কোনটা?',
    options: [
      { text: 'App আর database আর একই CPU, RAM, disk নিয়ে টানাটানি করে না, আর প্রত্যেককে আলাদা করে বড় করা যায়', correct: true, explanation: 'ঠিক। ভারী query আর app-এর CPU খায় না, আর database-এর বেশি RAM লাগলে শুধু database machine বড় করলেই হয়।' },
      { text: 'Query আগের চেয়ে দ্রুত যায়-আসে', correct: false, explanation: 'উল্টো। এখন প্রতিটা query network পার হয়, একই data center-এ প্রায় 0.5 ms বাড়তি। Localhost-এ এটা প্রায় শূন্য ছিল।' },
      { text: 'System আর কখনো বন্ধ হয় না', correct: false, explanation: 'এখনো database machine একটাই, app machine-ও একটা। যেকোনো একটা বন্ধ হলেই দোকান বন্ধ।' },
      { text: 'খরচ কমে যায়', correct: false, explanation: 'সাধারণত বাড়ে: এখন দুটো machine, আর হয়তো network-এর খরচ। লাভটা খরচে না, আলাদা করে সামলানো আর বাড়ানোর সুবিধায়।' },
    ],
  },
  {
    id: 'report',
    question: 'একই machine-এ থাকার সময় মাস শেষের report চললে customer-এর checkout ধীর হতো। আলাদা করার পর report চললে কী হয়?',
    options: [
      { text: 'App server-এর CPU আর ব্যস্ত হয় না, তবে database server ব্যস্ত থাকায় query একটু ধীর হতে পারে', correct: true, explanation: 'ঠিক। চাপ এখন শুধু database machine-এ। Database যথেষ্ট বড় হলে customer প্রায় টেরই পায় না। পুরোপুরি আলাদা করতে পরে report-কে আলাদা copy-তে চালানো শিখবে।' },
      { text: 'Report-এর কোনো প্রভাবই আর থাকে না', correct: false, explanation: 'Report আর customer-এর query এখনো একই database-এ যায়। Database ভরে গেলে দুজনেই ধীর।' },
      { text: 'Report আর চালানো যায় না', correct: false, explanation: 'চালানো যায়, app server থেকে বা অন্য কোনো machine থেকে, একই database-এ।' },
      { text: 'App server-এর CPU আগের চেয়েও বেশি ব্যস্ত হয়', correct: false, explanation: 'Report-এর হিসাব database করে, app server করে না। App-এর CPU এখন report থেকে মুক্ত।' },
    ],
  },
  {
    id: 'n-plus-one',
    question: 'একটা page বানাতে 40টা আলাদা query লাগে। Database আলাদা machine-এ নেওয়ার পর এই page-এর কী হবে?',
    options: [
      { text: 'প্রায় 20 ms বাড়তি সময় যোগ হবে, কারণ প্রতিটা query-তে প্রায় 0.5 ms network round trip', correct: true, explanation: 'ঠিক। 40 × 0.5 ms = 20 ms। Localhost-এ এটা ছিল 40 × 0.05 = 2 ms। সমাধান: query কমানো, অনেক id একসাথে চাওয়া (IN বা $in), বা join।' },
      { text: 'কিছুই বদলাবে না, query তো একই', correct: false, explanation: 'Query একই, কিন্তু প্রতিটা এখন network পার হয়। ছোট খরচ 40 গুণ হয়ে চোখে পড়ার মতো হয়।' },
      { text: 'Page প্রায় 40 গুণ দ্রুত হবে', correct: false, explanation: 'Database-এর CPU আলাদা হওয়ায় query একটু দ্রুত হতে পারে, কিন্তু network-এর খরচ যোগ হয়। 40 গুণ দ্রুত হওয়ার কোনো কারণ নেই।' },
      { text: 'Page প্রায় 40 সেকেন্ড ধীর হবে', correct: false, explanation: 'একই data center-এ round trip ms-এর ভগ্নাংশ, সেকেন্ড না। 40টা মিলে প্রায় 20 ms।' },
    ],
  },
  {
    id: 'public-db',
    question: 'Database server-এর জন্য নিরাপদ setup কোনটা?',
    options: [
      { text: 'Private network-এ রাখা, আর firewall শুধু app server-এর private IP থেকে database port-এ ঢুকতে দেবে', correct: true, explanation: 'ঠিক। Internet থেকে database-এ পৌঁছানোর পথই না থাকলে password ফাঁস হলেও বাইরের কেউ সরাসরি ঢুকতে পারে না।' },
      { text: 'Public IP দিয়ে খোলা রাখা, কিন্তু শক্ত password দেওয়া', correct: false, explanation: 'Internet-এ খোলা database-এ প্রতিনিয়ত স্বয়ংক্রিয় স্ক্যান আর password অনুমানের চেষ্টা চলে। শুধু password-এর ওপর ভরসা ঝুঁকির।' },
      { text: 'Database-এর port বদলে অচেনা কোনো সংখ্যা দেওয়া', correct: false, explanation: 'Port scanner সব port খুঁজে দেখে। Port লুকানো নিরাপত্তা না।' },
      { text: 'Browser থেকে সরাসরি database-এ query পাঠানো, যাতে app server-এর কাজ কমে', correct: false, explanation: 'তাহলে database-এর ঠিকানা আর password সবার browser-এ চলে যায়। Browser শুধু app server-এর সাথে কথা বলবে।' },
    ],
  },
  {
    id: 'env',
    question: 'Database সরানোর সময় app-এর code-এ কী বদলাতে হবে, যদি app ঠিকভাবে লেখা থাকে?',
    options: [
      { text: 'Code কিছুই না; শুধু DATABASE_URL environment variable-এ নতুন ঠিকানা দিয়ে app restart', correct: true, explanation: 'ঠিক। Database-এর ঠিকানা code-এ লেখা থাকলে প্রতিটা বদলে নতুন deploy লাগত, আর password-ও code-এ ঢুকে যেত।' },
      { text: 'সব query নতুন করে লিখতে হবে', correct: false, explanation: 'Database একই software, একই data। শুধু ঠিকানা বদলেছে, query না।' },
      { text: 'Database driver বদলাতে হবে', correct: false, explanation: 'একই PostgreSQL বা MongoDB, একই driver। Driver শুধু নতুন host-এ connect করবে।' },
      { text: 'Code-এ নতুন IP address hard-code করতে হবে', correct: false, explanation: 'এটাই এড়ানোর জিনিস। IP বদলালে আবার code বদলাতে হবে, আর development আর production-এ আলাদা ঠিকানা দেওয়া যাবে না।' },
    ],
  },
  {
    id: 'connection-reuse',
    question: 'প্রতিটা query-র জন্য নতুন database connection খোলা কেন খারাপ, বিশেষ করে database আলাদা machine-এ গেলে?',
    options: [
      { text: 'নতুন connection খুলতে কয়েকটা network round trip লাগে (TCP, login, অনেক সময় TLS), যা প্রতিটা query-র খরচ কয়েক গুণ করে', correct: true, explanation: 'ঠিক। Lesson-এর পরীক্ষায় localhost-এই নতুন connection প্রায় 10 গুণ ধীর ছিল। আলাদা machine-এ প্রতিটা round trip 0.5 ms হলে পার্থক্য আরও বড়। তাই connection খুলে রেখে বারবার ব্যবহার (pool)।' },
      { text: 'Database একটার বেশি connection নিতে পারে না', correct: false, explanation: 'Database অনেক connection নিতে পারে, তবে সীমা আছে। সমস্যা হলো প্রতিবার খোলার খরচ আর অসংখ্য connection-এর memory।' },
      { text: 'নতুন connection-এ data হারিয়ে যায়', correct: false, explanation: 'Data database-এ থাকে, connection শুধু কথা বলার পথ। পথ নতুন হলে data হারায় না।' },
      { text: 'কোনো সমস্যা নেই, আধুনিক database-এ connection খোলা বিনা খরচে', correct: false, explanation: 'খরচ আছে: network round trip, login যাচাই, আর database-এর দিকে প্রতিটা connection-এর জন্য memory।' },
    ],
  },
  {
    id: 'still-spof',
    question: 'আলাদা করার পর system-এ এখন দুটো machine। Availability-র কী হলো?',
    options: [
      { text: 'দুটোই চালু থাকতে হবে, তাই দুটোর availability গুণ হয়; একটা বাড়তি অংশ যোগ হলো যা বন্ধ হলে দোকান বন্ধ', correct: true, explanation: 'ঠিক। দুটো 99.9% machine পরপর থাকলে 99.9% × 99.9% ≈ 99.8%। আলাদা করা availability বাড়ায় না; বাড়াতে লাগে copy (replica আর একাধিক app server)।' },
      { text: 'দ্বিগুণ হলো, কারণ machine দুটো', correct: false, explanation: 'দুটো machine পাশাপাশি copy হলে availability বাড়ত। এখানে দুটো আলাদা কাজ করে, দুটোই লাগে।' },
      { text: 'কিছু বদলায়নি', correct: false, explanation: 'একটা machine-এর বদলে এখন দুটো machine-এর যেকোনো একটা বন্ধ হলেই সমস্যা, তাই একটু কমেছে।' },
      { text: 'App server বন্ধ হলে data হারায়', correct: false, explanation: 'উল্টো, এখন data অন্য machine-এ, তাই app machine নষ্ট হলেও data নিরাপদ। এটা আলাদা করার একটা ভালো দিক।' },
    ],
  },
];
