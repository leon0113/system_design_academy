import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'directions',
    question: 'Forward compatibility মানে কী?',
    options: [
      { text: 'পুরোনো code নতুন code-এর লেখা data পড়তে পারে, নতুন অংশ বাদ দিয়ে', correct: true, explanation: 'ঠিক। Backward হলো উল্টো: নতুন code পুরোনো data পড়ে। Forward সাধারণত কঠিন, কারণ পুরোনো code লেখার সময় ভবিষ্যতের বদল জানা ছিল না।' },
      { text: 'নতুন code পুরোনো data পড়তে পারে', correct: false, explanation: 'এটা backward compatibility।' },
      { text: 'Data কখনো বদলায় না', correct: false, explanation: 'বদলায়ই; প্রশ্ন হলো বদলের পরেও দুই version একসাথে চলবে কি না।' },
      { text: 'নতুন version-এ সব পুরোনো data নতুন করে লেখা', correct: false, explanation: 'এটা migration। Compatibility থাকলে প্রায়ই এর দরকার হয় না।' },
    ],
  },
  {
    id: 'rolling',
    question: '4টা server-এ rolling deploy চলছে, 2টা নতুন version-এ। সবাই একই database-এ পড়ে-লেখে। কোনটা ঠিক?',
    options: [
      { text: 'Backward আর forward দুটোই লাগে: নতুন server পুরোনোদের লেখা পড়ছে, আর পুরোনো server নতুনদের লেখা পড়ছে। এলোমেলো ভাগে প্রায় 25% পড়া হলো পুরোনো code-এ নতুন data', correct: true, explanation: 'ঠিক। লেখক নতুন হওয়ার সম্ভাবনা 1/2, পাঠক পুরোনো হওয়ার সম্ভাবনা 1/2: 1/2 × 1/2 = 1/4। Deploy শেষ না হওয়া পর্যন্ত এই মিশ্রণ চলে।' },
      { text: 'শুধু backward লাগে, কারণ database-এ পুরোনো data থাকে', correct: false, explanation: 'Deploy-এর মাঝখানে পুরোনো server-ও নতুন data পড়ে, তাই forward-ও লাগে।' },
      { text: 'কিছুই লাগে না, deploy কয়েক মিনিটের ব্যাপার', correct: false, explanation: 'কয়েক মিনিটে হাজার request। আর deploy মাঝপথে থেমে rollback হলে মিশ্রণ আরও লম্বা হয়।' },
      { text: 'Database-এ data একবারে migrate করলেই সমাধান', correct: false, explanation: 'Migration-এর সময়ও পুরোনো server চলছে, আর তারা নতুন আকার বোঝে না।' },
    ],
  },
  {
    id: 'lost',
    question: 'v2 product-এ discount যোগ করেছে। Deploy-এর মাঝে v1-এর একটা server price বদলাতে document পড়ে নিজের class-এ রাখে, তারপর পুরো document আবার লেখে। কী হয়?',
    options: [
      { text: 'v1-এর class-এ discount নেই, তাই আবার লেখার সময় discount মুছে যায়; কোনো error ছাড়া। উপায়: অচেনা field রেখে দেওয়া, বা শুধু price-টা $set করা', correct: true, explanation: 'ঠিক। Format অচেনা field সামলাতে পারলেও application-এর model class-এ গিয়ে হারাতে পারে।' },
      { text: 'Database error দেয়', correct: false, explanation: 'MongoDB-র কাছে এটা একটা বৈধ replace। কেউ টের পায় না।' },
      { text: 'Discount ঠিক থাকে, কারণ MongoDB schema-less', correct: false, explanation: 'Schema-less মানে database আটকায় না; কিন্তু code যা লেখে সেটাই থাকে।' },
      { text: 'v1 নিজে থেকে v2-তে upgrade হয়', correct: false, explanation: 'পুরোনো code নতুন field সম্পর্কে কিছুই জানে না।' },
    ],
  },
  {
    id: 'order',
    question: 'Avro-তে একটা field সরাতে চাও, যার default নেই। পুরোনো consumer-রা এখনো সেটা আশা করে। নিরাপদ ক্রম কোনটা?',
    options: [
      { text: 'আগে সব consumer (reader) এমন version-এ নাও যা field-টা চায় না বা default দেয়; তারপর producer field লেখা বন্ধ করে', correct: true, explanation: 'ঠিক। Default ছাড়া field সরালে forward ভাঙে: পুরোনো reader নতুন data পড়তে পারে না। তাই reader আগে।' },
      { text: 'আগে producer, তারপর consumer', correct: false, explanation: 'তাহলে মাঝের সময় পুরোনো consumer নতুন message পড়তে পারবে না।' },
      { text: 'সবাই একসাথে', correct: false, explanation: 'আলাদা দল, আলাদা deploy; একসাথে হয় না, আর queue-তে পুরোনো message থাকেই।' },
      { text: 'ক্রম কোনো ব্যাপার না', correct: false, explanation: 'এই বদল এক দিকে ভাঙে, তাই ক্রমই নিরাপত্তা।' },
    ],
  },
  {
    id: 'outlives',
    question: '"Data outlives code" কথাটার মানে কী, আর কী করতে হয়?',
    options: [
      { text: 'Code কয়েক মিনিটে পুরো বদলে যায়, কিন্তু database-এ পাঁচ বছর আগের record পুরোনো আকারে থেকে যায়। তাই নতুন code-কে সব পুরোনো আকার পড়তে জানতে হয়, বা দরকারমতো migrate করতে হয়', correct: true, explanation: 'ঠিক। সাধারণ উপায়: schemaVersion field আর পড়ার সময় upgrade, অথবা পেছনে ধীরে ধীরে migration।' },
      { text: 'Data-র backup code-এর চেয়ে বেশিদিন রাখতে হয়', correct: false, explanation: 'Backup আলাদা বিষয়। এখানে কথা হলো একই database-এ পুরোনো আর নতুন আকার একসাথে।' },
      { text: 'পুরোনো data মুছে ফেলতে হয়', correct: false, explanation: 'Order, payment-এর মতো data বছর ধরে রাখতে হয়।' },
      { text: 'Code কখনো বদলানো উচিত না', correct: false, explanation: 'বদলাবেই; প্রশ্ন হলো নিরাপদে কীভাবে।' },
    ],
  },
  {
    id: 'registry',
    question: 'Kafka-র মতো queue-তে Avro message-এর শুরুতে 5 byte: 0, তারপর 4 byte-এ একটা সংখ্যা। ওটা কী, আর কেন?',
    options: [
      { text: 'Schema registry-র schema id। Consumer id দিয়ে writer’s schema খুঁজে নেয়, তাই প্রতিটা message-এ পুরো schema পাঠাতে হয় না', correct: true, explanation: 'ঠিক। Registry নতুন version নেওয়ার আগে compatibility-ও যাচাই করে, তাই ভাঙা বদল production-এ পৌঁছায় না।' },
      { text: 'Message-এর দৈর্ঘ্য', correct: false, explanation: 'দৈর্ঘ্য queue নিজেই রাখে। এটা schema-র পরিচয়।' },
      { text: 'Order id', correct: false, explanation: 'Order id message-এর ভেতরের data-য় থাকে।' },
      { text: 'Encryption key', correct: false, explanation: 'Encoding আর encryption আলাদা বিষয়।' },
    ],
  },
  {
    id: 'rename',
    question: 'একটা public JSON API-তে field "price" থেকে "unitPrice" করতে হবে। পুরোনো mobile app বছরখানেক চলবে। সবচেয়ে নিরাপদ উপায়?',
    options: [
      { text: 'Expand আর contract: কিছুদিন দুটো field-ই পাঠাও, নতুন app unitPrice পড়ে; পুরোনো app-এর ব্যবহার প্রায় শূন্য হলে price সরাও', correct: true, explanation: 'ঠিক। JSON-এ নাম data-র অংশ, তাই সরাসরি নাম বদলালে পুরোনো app ভাঙে। ধাপে ধাপে করলে কোনো সময়েই কেউ ভাঙে না।' },
      { text: 'সরাসরি নাম বদলাও, পুরোনো app update করবে', correct: false, explanation: 'Mobile-এ অনেকে মাসের পর মাস update করে না।' },
      { text: 'Protobuf-এর মতো number দাও', correct: false, explanation: 'JSON-এ number নেই; নাম দিয়েই মেলে।' },
      { text: 'নাম বদলানো সম্ভবই না', correct: false, explanation: 'সম্ভব, শুধু ধাপে ধাপে।' },
    ],
  },
];
