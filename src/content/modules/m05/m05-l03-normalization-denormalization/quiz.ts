import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'anomaly',
    question: 'products table-এর প্রতিটা row-এ seller-এর phone লেখা। Rong Fashion-এর একমাত্র product মুছে ফেলা হলো। এখন seller-এর phone আর কোথাও নেই। এটা কোন anomaly?',
    options: [
      { text: 'Delete anomaly: একটা row মুছতে গিয়ে আরেকটা আলাদা তথ্যও (seller-এর phone) হারাল', correct: true, explanation: 'ঠিক। Seller-এর তথ্য product-এর row-এ বন্দী ছিল। Explorer-এ "Product 103 মুছে ফেলো" দেখো।' },
      { text: 'Update anomaly', correct: false, explanation: 'Update anomaly হয় যখন এক copy বদলায় আর আরেকটা পুরোনো থাকে; এখানে কিছু বদলানো হয়নি, মোছা হয়েছে।' },
      { text: 'Insert anomaly', correct: false, explanation: 'Insert anomaly হলো product ছাড়া নতুন seller রাখতে না পারা।' },
      { text: 'কোনো anomaly না, product মুছলে seller-ও মোছা উচিত', correct: false, explanation: 'Seller একটা আলাদা জিনিস; তার সব product শেষ হলেও seller আছে, নতুন product দেবে।' },
    ],
  },
  {
    id: 'nf',
    question: 'products(id, name, seller_id, seller_phone) table-এ seller_phone column কোন নিয়ম ভাঙে?',
    options: [
      { text: '3NF: seller_phone আসলে seller_id-র ওপর নির্ভর করে, যা key না; phone থাকা উচিত sellers table-এ', correct: true, explanation: 'ঠিক। "Key ছাড়া কিছুর ওপর না" নিয়ম। একই seller-এর সব product-এ phone বারবার লেখা হচ্ছে।' },
      { text: '1NF: একটা ঘরে একাধিক মান', correct: false, explanation: 'প্রতিটা ঘরে একটাই phone; 1NF ঠিক আছে।' },
      { text: '2NF: key কয়েকটা column-এর', correct: false, explanation: 'এই table-এর key একটাই column (id), তাই 2NF-এর প্রশ্নই ওঠে না।' },
      { text: 'কোনো নিয়ম ভাঙে না', correct: false, explanation: 'একই মান কয়েক জায়গায় লেখা: normalized না।' },
    ],
  },
  {
    id: 'where',
    question: 'Normalized দোকানে কোন জায়গায় denormalization সবচেয়ে বেশি লাভ দেয়?',
    options: [
      { text: 'জনপ্রিয় product-এর গড় rating, যা প্রতিটা page-এ হাজার হাজার review গুনে বের করতে হয়', correct: true, explanation: 'ঠিক। বারবার করা বড় হিসাব: হিসাব 1-এ 50,000 গুণ কম পড়া।' },
      { text: 'Product-এর তালিকায় seller-এর নাম, JOIN বাদ দিতে', correct: false, explanation: 'Index দিয়ে JOIN সস্তা (হিসাব 2-এ প্রতি page-এ 1 ms); copy-র লাভ সামান্য, দায়িত্ব স্থায়ী।' },
      { text: 'Customer-এর জেলার নাম, যাতে districts table না লাগে', correct: false, explanation: 'ছোট তালিকা app-এ রাখলেই চলে; নাম copy করলে আগের lesson-এর বানানের সমস্যা ফেরে।' },
      { text: 'Order-এর item-এ দাম', correct: false, explanation: 'সেটা denormalization না, snapshot: কেনার মুহূর্তের সত্যি।' },
    ],
  },
  {
    id: 'snapshot',
    question: 'order_items-এ unit_price রাখা হয়, যদিও products table-এও দাম আছে। কেন এটা ঠিক?',
    options: [
      { text: 'কেনার সময়ের দাম একটা আলাদা তথ্য যা কখনো বদলায় না; product-এর দাম পরে বদলালে পুরোনো invoice বদলানো চলবে না', correct: true, explanation: 'ঠিক। এটা snapshot। Code sample 3-এ JOIN করলে invoice 6,200 দেখায়, অথচ customer দিয়েছিল 5,900।' },
      { text: 'JOIN এড়িয়ে order page দ্রুত করতে', correct: false, explanation: 'গতি একটা ছোট বাড়তি লাভ, মূল কারণ না; দাম বদলালেও এটা বদলানো যাবে না, তাই এটা copy না।' },
      { text: 'Products table-এ দাম ভুল থাকতে পারে বলে', correct: false, explanation: 'Product-এর দাম ঠিকই আছে; সেটা আজকের দাম, কেনার দাম না।' },
      { text: 'এটা আসলে ভুল, শুধু product_id রাখা উচিত', correct: false, explanation: 'তাহলে দাম বদলের সাথে পুরোনো order-এর হিসাব বদলে যেত।' },
    ],
  },
  {
    id: 'counter-race',
    question: 'Counter বাড়ানোর code: SELECT review_count, তারপর app-এ +1, তারপর UPDATE ... SET review_count = নতুন মান। দুটো server একসাথে দুটো review নিলে কী হতে পারে?',
    options: [
      { text: 'দুজনেই একই পুরোনো মান পড়ে একই নতুন মান লিখতে পারে; দুটো review, কিন্তু counter বাড়ে একবার', correct: true, explanation: 'ঠিক। Code sample 2-এ: দুজনেই 3 পড়ে 4 লিখল। সমাধান SET review_count = review_count + 1, যা database নিজে একবারে করে।' },
      { text: 'Database নিজে বুঝে দুবার বাড়াবে', correct: false, explanation: 'Database শুধু দেখে দুটো UPDATE, দুটোতেই "4 বসাও"; সে জানে না app কোন মান পড়েছিল।' },
      { text: 'দ্বিতীয় server error পাবে', correct: false, explanation: 'সাধারণ isolation-এ দুটো লেখাই সফল হয়, কোনো error ছাড়া; এটাই বিপদ।' },
      { text: 'Counter দুবার বেড়ে 2 বেশি হবে', correct: false, explanation: 'উল্টো: একটা বৃদ্ধি হারায়।' },
    ],
  },
  {
    id: 'derived',
    question: 'products.review_count আর reviews table-এর আসল সংখ্যা মিলছে না। কোনটাকে ঠিক ধরবে, আর কী করবে?',
    options: [
      { text: 'reviews table system of record, তাই সেটাই সত্যি; সেখান থেকে গুনে counter নতুন করে বসাও, আর ভুলের কারণ খোঁজো', correct: true, explanation: 'ঠিক। Counter derived data: আবার বানানো যায়। Code sample 2-এর শেষ অংশ।' },
      { text: 'Counter-কে ঠিক ধরে কিছু review মুছে দাও', correct: false, explanation: 'Derived data কখনো system of record-কে বদলায় না।' },
      { text: 'দুটোর গড় নাও', correct: false, explanation: 'গড় নিলে দুটোই ভুল হয়; সত্যির উৎস একটাই।' },
      { text: 'কিছুই কোরো না, ছোট গরমিল চলে', correct: false, explanation: 'গরমিল জমতেই থাকে; পুনর্গণনার কাজ রাখাই নিয়ম।' },
    ],
  },
  {
    id: 'async',
    question: 'Rating counter একটা worker প্রতি 60 সেকেন্ডে reviews table গুনে বসায়। এই পদ্ধতির সবচেয়ে বড় দাম কী?',
    options: [
      { text: 'নতুন review দেওয়ার পর সর্বোচ্চ 60 সেকেন্ড পর্যন্ত পুরোনো সংখ্যা দেখা যেতে পারে', correct: true, explanation: 'ঠিক। বিনিময়ে লেখা হালকা থাকে আর crash-এর ভুল পরের গোনায় নিজে ঠিক হয়। Lab-এ worker-এর বিরতি বাড়িয়ে দেখো।' },
      { text: 'Crash হলে counter চিরকাল ভুল থাকে', correct: false, explanation: 'উল্টো: worker প্রতিবার মূল data থেকে গোনে, তাই ভুল নিজে ঠিক হয়।' },
      { text: 'প্রতিটা page-এ সব review পড়তে হয়', correct: false, explanation: 'Page শুধু counter পড়ে; পুরো গোনা শুধু worker করে, 60 সেকেন্ডে একবার।' },
      { text: 'Review লেখা যায় না যতক্ষণ worker চলে', correct: false, explanation: 'Worker শুধু পড়ে আর counter-এর row বদলায়; review লেখা আটকায় না।' },
    ],
  },
];
