import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'property-graph',
    question: 'Property graph model-এ একটা edge-এর কাছে কী কী থাকে?',
    options: [
      { text: 'একটা id, শুরুর vertex (tail), শেষের vertex (head), একটা label আর নিজের properties', correct: true, explanation: 'ঠিক। যেমন (rahim)-[:BOUGHT {day: 3, price: 2500}]->(bat): সম্পর্কটার নিজেরও তথ্য আছে।' },
      { text: 'শুধু দুটো vertex-এর id', correct: false, explanation: 'তাহলে সম্পর্কের ধরন (BOUGHT না FRIEND_OF) আর তার তথ্য (কবে, কত দামে) রাখা যেত না।' },
      { text: 'একটা নির্দিষ্ট schema, যা বলে কোন ধরনের vertex কোন ধরনের সাথে যুক্ত হতে পারবে', correct: false, explanation: 'উল্টো: property graph-এ যেকোনো vertex যেকোনো vertex-এর সাথে যুক্ত হতে পারে। এটাই তার নমনীয়তা।' },
      { text: 'Edge-এর property থাকে না, শুধু vertex-এর থাকে', correct: false, explanation: 'Edge-এরও property থাকে; "কবে কিনেছে" তথ্যটা customer বা product-এর না, কেনার সম্পর্কের।' },
    ],
  },
  {
    id: 'two-indexes',
    question: 'edges table-এ tail আর head দুটো column-এই আলাদা index কেন দেওয়া হয়?',
    options: [
      { text: 'যাতে বেরোনো edge (Rahim কী কিনেছে) আর ঢোকা edge (কে এটা কিনেছে) দুটোই পুরো table না পড়ে পাওয়া যায়', correct: true, explanation: 'ঠিক। একটা না থাকলে সেই দিকের প্রতিটা hop-এ পুরো edges table scan।' },
      { text: 'দুটো index থাকলে edge লেখা দ্রুত হয়', correct: false, explanation: 'উল্টো: প্রতিটা index লেখার সময় আলাদা করে update হয়, তাই লেখা একটু ধীর হয়। লাভটা পড়ায়।' },
      { text: 'Primary key-র জন্য দুটো column লাগে', correct: false, explanation: 'এখানে primary key id; tail আর head-এর index খোঁজার জন্য।' },
      { text: 'Cycle আটকাতে', correct: false, explanation: 'Index cycle আটকায় না; cycle আটকায় depth-এর সীমা আর আগে দেখা vertex বাদ দেওয়া।' },
    ],
  },
  {
    id: 'fixed-join',
    question: 'Category গাছে কিছু শাখা 2 স্তর, কিছু 4 স্তর গভীর। দুটো JOIN দিয়ে লেখা query "Electronics-এর সব product" চাইলে কী হবে?',
    options: [
      { text: 'দুই স্তরের বেশি নিচের category-র product বাদ পড়বে, কোনো error ছাড়াই', correct: true, explanation: 'ঠিক। Code sample 2-এ দুই স্তরের JOIN পেয়েছে 4টা, আসলে 5টা; Gamer X তিন স্তর নিচে। ভুলটা চুপচাপ হয়, তাই বিপজ্জনক।' },
      { text: 'Database নিজে বুঝে বাকি স্তরগুলোও খুঁজবে', correct: false, explanation: 'সাধারণ JOIN ঠিক যতগুলো লেখা ততগুলো ধাপই যায়। যত ধাপ লাগে তত যেতে WITH RECURSIVE লাগে।' },
      { text: 'Query error দেবে', correct: false, explanation: 'Query বৈধ, শুধু অসম্পূর্ণ উত্তর দেয়।' },
      { text: 'Query চিরকাল চলতে থাকবে', correct: false, explanation: 'চিরকাল চলার ভয় recursive query-তে, cycle থাকলে। Fixed JOIN নির্দিষ্ট ধাপে থামে।' },
    ],
  },
  {
    id: 'recursive-stop',
    question: 'WITH RECURSIVE query কখন থামে?',
    options: [
      { text: 'যখন recursive অংশের কোনো পাকে আর নতুন row আসে না', correct: true, explanation: 'ঠিক। Category উদাহরণে চতুর্থ পাকে Gaming phone-এর নিচে কিছু নেই, তাই শেষ। Graph-এ cycle থাকলে নতুন row আসতেই থাকে, তাই depth-এর সীমা আর আগে দেখা vertex বাদ দেওয়া লাগে।' },
      { text: 'ঠিক 10 পাক পরে', correct: false, explanation: 'কোনো নির্দিষ্ট সংখ্যা নেই; সীমা চাইলে WHERE depth < n নিজে লিখতে হয়।' },
      { text: 'Anchor অংশ শেষ হলেই', correct: false, explanation: 'Anchor শুধু শুরুর row দেয়; তারপর recursive অংশ বারবার চলে।' },
      { text: 'যখন table-এর সব row একবার পড়া হয়', correct: false, explanation: 'Recursive query শুধু আগের পাকের নতুন row থেকে পরের ধাপ খোঁজে; সব row পড়ার দরকার নেই, যদি index থাকে।' },
    ],
  },
  {
    id: 'fanout',
    question: 'প্রতি user-এর গড়ে 50 জন বন্ধু। "বন্ধুদের বন্ধুদের বন্ধু" (3 hop) থেকে 4 hop করলে কাজ মোটামুটি কত বাড়ে?',
    options: [
      { text: 'প্রায় 50 গুণ', correct: true, explanation: 'ঠিক। প্রতিটা hop আগেরটার degree গুণ; হিসাব 2-এ 178.57 ms থেকে 8,928.57 ms।' },
      { text: 'এক-তৃতীয়াংশ বেশি (3 থেকে 4)', correct: false, explanation: 'কাজ hop-এর সংখ্যার সাথে যোগ হয় না, গুণ হয়: 50, 2,500, 1,25,000, 62,50,000...' },
      { text: 'দ্বিগুণ', correct: false, explanation: 'দ্বিগুণ হতো যদি প্রতি জনের 2 জন বন্ধু থাকত।' },
      { text: 'Graph database-এ কিছুই বাড়ে না', correct: false, explanation: 'Graph database প্রতি hop-এর খরচ কমায়, কিন্তু hop-এর সংখ্যা আর পড়তে হওয়া edge কমে না।' },
    ],
  },
  {
    id: 'supernode',
    question: 'Fraud traversal 3 link-এ হঠাৎ 20,000 account "সন্দেহজনক" দেখাচ্ছে। সবচেয়ে সম্ভাব্য কারণ আর সমাধান কী?',
    options: [
      { text: 'পথে একটা supernode, যেমন public Wi-Fi, যা হাজারো মানুষ ব্যবহার করে; অনেক বেশি account-এর identifier দিয়ে হাঁটা বন্ধ রাখা', correct: true, explanation: 'ঠিক। Explorer-এ Wi-Fi চালু করলে এটাই দেখা যায়; একটা vertex পুরো উত্তর অর্থহীন করে দেয়।' },
      { text: 'Fraud ring সত্যিই 20,000 জনের', correct: false, explanation: 'সম্ভব কিন্তু অস্বাভাবিক; হঠাৎ এক link-এ বিশাল লাফ সাধারণত একটা খুব জনপ্রিয় vertex-এর চিহ্ন।' },
      { text: 'Index নেই', correct: false, explanation: 'Index না থাকলে query ধীর হয়, উত্তর বদলায় না।' },
      { text: 'WITH RECURSIVE-এর বদলে Cypher ব্যবহার করলে ঠিক হয়ে যাবে', correct: false, explanation: 'Language বদলালে graph একই থাকে; supernode Cypher-এও একই সমস্যা।' },
    ],
  },
  {
    id: 'when-graph',
    question: 'তোমার দোকানে category গাছ আর "Rahim-এর বন্ধুরা কী কিনেছে" (দুই ধাপ) দরকার। বাকি সব সাধারণ order আর report। কী করবে?',
    options: [
      { text: 'PostgreSQL-ই রাখো: category-র জন্য WITH RECURSIVE, বন্ধুদের কেনার জন্য দুটো JOIN আর ঠিক index', correct: true, explanation: 'ঠিক। আলাদা graph database-এর চালানো আর sync-এর খরচ এখানে লাভের চেয়ে বেশি; অনেক ধাপের traversal মূল কাজ হলে তখন ভাবো।' },
      { text: 'সব data Neo4j-তে সরিয়ে নাও', correct: false, explanation: 'মাসের বিক্রির report আর transaction-ভারী order graph database-এর শক্তি না; আর দুই ধাপে লাভ সামান্য।' },
      { text: 'Triple-store ব্যবহার করো', correct: false, explanation: 'Triple-store মূলত knowledge graph আর বিভিন্ন উৎসের data মেলাতে; দোকানের এই চাহিদায় দরকার নেই।' },
      { text: 'Category-কে level1, level2, level3 column-এ রাখো', correct: false, explanation: 'গভীরতা সব শাখায় এক না; চার স্তরের শাখা আসলেই schema বদলাতে হবে।' },
    ],
  },
];
