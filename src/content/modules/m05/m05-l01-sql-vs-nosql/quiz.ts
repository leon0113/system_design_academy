import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'fk',
    question: 'Relational database-এ products table-এ seller-এর নাম না রেখে seller_id রাখা হয়। এর মূল লাভ কী?',
    options: [
      { text: 'Seller-এর নাম থাকে শুধু sellers table-এর এক row-এ; নাম বদলালে একটা row বদলালেই সব product আর order নতুন নাম দেখায়', correct: true, explanation: 'ঠিক। প্রতিটা তথ্য এক জায়গায়, বাকিরা id দিয়ে দেখায়। Explorer-এ "নাম বদলাক" relational-এ মাত্র এক row রং হয়।' },
      { text: 'Id ছোট, তাই product page পড়া সবসময় দ্রুত হয়', correct: false, explanation: 'Page পড়তে বরং sellers table-ও জুড়তে হয় (JOIN), তাই পড়া একটু বেশি কাজ। লাভটা বদলানোর সময়।' },
      { text: 'Foreign key থাকলে JOIN লাগে না', correct: false, explanation: 'উল্টো: নাম পেতে JOIN দিয়েই seller_id মিলিয়ে sellers-এর row আনতে হয়।' },
      { text: 'Seller-এর নাম গোপন রাখার জন্য', correct: false, explanation: 'নাম গোপন না; শুধু এক জায়গায় রাখা হয়।' },
    ],
  },
  {
    id: 'locality',
    question: 'Order page-এর সব তথ্য একটা MongoDB document-এ embed করা। কোন অবস্থায় এই locality-র লাভ সবচেয়ে কমে যায়?',
    options: [
      { text: 'Document বিশাল (ধরো 2 MB), অথচ page-এ তার ছোট একটা অংশ লাগে', correct: true, explanation: 'ঠিক। Database সাধারণত পুরো document পড়ে, আর ছোট বদলেও প্রায়ই পুরোটা নতুন করে লেখে। Locality লাভজনক যখন পুরো, ছোট document একসাথে লাগে।' },
      { text: 'Order-এ 2টা item থাকলে', correct: false, explanation: 'ছোট document, পুরোটা লাগে: এখানেই locality সবচেয়ে কাজের।' },
      { text: 'App server আর database একই data center-এ থাকলে', correct: false, explanation: 'Round trip ছোট হলেও এক lookup বনাম বারো lookup-এর পার্থক্য থাকে; locality-র লাভ যায় না।' },
      { text: 'Page-এ সব item দেখাতে হলে', correct: false, explanation: 'পুরো document লাগলে locality-র পুরো লাভ পাওয়া যায়।' },
    ],
  },
  {
    id: 'rename',
    question: 'প্রতিটা order document-এ seller-এর নাম copy করা আছে। একটা seller নাম বদলাল, তার নাম আছে 3,000টা document-এ। updateMany চলার মাঝে process crash করল। কী অবস্থা হবে?',
    options: [
      { text: 'কিছু document নতুন নাম, কিছু পুরোনো নাম দেখাবে, কারণ প্রতিটা document আলাদাভাবে বদলায়, পুরো কাজটা একসাথে না', correct: true, explanation: 'ঠিক। Code sample 2-এ 1,200টা নতুন, 1,800টা পুরোনো। ঠিক করতে কাজটা আবার চালাতে হবে, আর চালানোর code নিরাপদে বারবার চালানোর মতো হতে হবে।' },
      { text: 'সব 3,000টা পুরোনো নামে ফিরে যাবে', correct: false, explanation: 'Transaction ছাড়া updateMany ইতিমধ্যে বদলানো document ফিরিয়ে নেয় না।' },
      { text: 'Database নিজে বাকিগুলো পরে বদলে দেবে', correct: false, explanation: 'Database জানে না কাজটা শেষ হয়নি; বাকিটা তোমার app-কে আবার চালাতে হবে।' },
      { text: 'কিছুই হবে না, কারণ MongoDB-তে নাম এক জায়গায় থাকে', correct: false, explanation: 'এই design-এ নাম copy করা, তাই 3,000 জায়গায়।' },
    ],
  },
  {
    id: 'mismatch',
    question: 'চারটা table JOIN করে একটা order আনলে 3টা row আসে, প্রতিটায় order-এর id, customer আর তারিখ আবার। এটা কোন সমস্যার উদাহরণ, আর সাধারণত কে সামলায়?',
    options: [
      { text: 'Object-relational mismatch: সমতল row থেকে nested object বানাতে হয়; সাধারণত ORM (Prisma, TypeORM) এই অনুবাদ করে', correct: true, explanation: 'ঠিক। Code sample 1-এর শেষ অংশ ঠিক এই ভাঁজ করার কাজ।' },
      { text: 'Database-এ duplicate data জমে গেছে, normalization ভেঙেছে', correct: false, explanation: 'Table-এ কিছুই duplicate না; পুনরাবৃত্তি শুধু JOIN-এর ফলাফলে।' },
      { text: 'N+1 query সমস্যা', correct: false, explanation: 'এখানে query একটাই। N+1 হয় যখন প্রতিটা item-এর জন্য আলাদা query যায়।' },
      { text: 'JOIN ভুল লেখা হয়েছে, একটাই row আসা উচিত', correct: false, explanation: 'তিনটা item মানে তিনটা row; JOIN ঠিক আছে।' },
    ],
  },
  {
    id: 'nosql-family',
    question: 'একজন বলল: "আমাদের NoSQL লাগবে।" সবচেয়ে কাজের পাল্টা প্রশ্ন কোনটা?',
    options: [
      { text: '"কোন ধরনের? Document, key-value, wide-column, নাকি graph, আর কোন সমস্যার জন্য?"', correct: true, explanation: 'ঠিক। NoSQL একটা ছাতা নাম; Redis আর Neo4j দুটোই NoSQL, কিন্তু সম্পূর্ণ আলাদা কাজের।' },
      { text: '"কোন NoSQL সবচেয়ে দ্রুত?"', correct: false, explanation: 'সমস্যা না জেনে "দ্রুত" মাপা যায় না; একেকটা একেক ধরনের query-তে ভালো।' },
      { text: '"NoSQL কি SQL-এর নতুন version?"', correct: false, explanation: 'না; NoSQL মানে relational না এমন database-এর দল।' },
      { text: '"আমাদের কি transaction লাগবে না?"', correct: false, explanation: 'প্রশ্নটা মন্দ না, কিন্তু অনেক NoSQL database-এ (যেমন MongoDB 4.0 থেকে) transaction আছে; আগে জানা দরকার কোন ধরনের database আর কেন।' },
    ],
  },
  {
    id: 'optimizer',
    question: 'Relational model-এর বড় একটা জয়ের কারণ query optimizer। তার কাজের একটা উদাহরণ কোনটা?',
    options: [
      { text: 'Order table-এ নতুন index যোগ করলে পুরোনো query কোনো বদল ছাড়াই সেটা ব্যবহার শুরু করে', correct: true, explanation: 'ঠিক। কোন পথে খুঁজবে তা database ঠিক করে, তাই code-এ হাত না দিয়েই দ্রুত হয়।' },
      { text: 'SQL query-র বানান ভুল ঠিক করে দেয়', correct: false, explanation: 'Optimizer ভুল syntax ঠিক করে না; সঠিক query কীভাবে চালাবে তা বাছে।' },
      { text: 'Data কম জায়গায় রাখতে compress করে', correct: false, explanation: 'সেটা storage engine-এর কাজ, optimizer-এর না।' },
      { text: 'Developer-কে প্রতিটা query-তে কোন index ব্যবহার হবে লিখে দিতে বাধ্য করে', correct: false, explanation: 'উল্টো: সেই বোঝা সরানোই optimizer-এর কাজ।' },
    ],
  },
  {
    id: 'choose',
    question: 'দোকানের product: নাম, দাম, seller সবার আছে; কিন্তু phone-এ RAM আর storage, পাঞ্জাবিতে size আর কাপড়। Database PostgreSQL। সবচেয়ে ভালো design কোনটা?',
    options: [
      { text: 'সবার যা আছে তা সাধারণ column; category ভেদে আলাদা জিনিস একটা attributes JSONB column-এ', correct: true, explanation: 'ঠিক। মূল তথ্যে schema আর JOIN, বদলানো অংশে নমনীয়তা। Code sample 3।' },
      { text: 'প্রতিটা সম্ভাব্য বৈশিষ্ট্যের জন্য একটা করে column (ram, storage, size, fabric...), যেটা নেই সেটা খালি', correct: false, explanation: 'Category বাড়লে column শত শত, বেশিরভাগ খালি, আর প্রতিটা নতুন বৈশিষ্ট্যে table বদলাতে হয়।' },
      { text: 'পুরো product টাকেই একটা JSON text column-এ রেখে দেওয়া', correct: false, explanation: 'তখন seller_id-র foreign key, দামের type যাচাই আর JOIN-এর সুবিধা সব হারায়।' },
      { text: 'শুধু product-এর জন্য আলাদা একটা MongoDB চালানো', correct: false, explanation: 'সম্ভব, কিন্তু দুটো database চালানো আর মিলিয়ে রাখার দাম; JSONB একই database-এ কাজটা করে দেয়।' },
    ],
  },
];
