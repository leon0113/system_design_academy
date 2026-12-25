import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'pickle',
    question: 'একটা Python worker queue থেকে pickle করা job পড়ে। এতে সবচেয়ে বড় বিপদ কী?',
    options: [
      { text: 'Queue-তে কেউ বানানো byte রাখতে পারলে pickle.loads পড়ার সময়ই তার বেছে নেওয়া function চালাবে: পুরো server তার হাতে', correct: true, explanation: 'ঠিক। ভাষার নিজস্ব format object বানাতে যেকোনো class বা function ডাকতে পারে। বাইরে থেকে আসা byte-এ কখনো না। অন্য দুটো সমস্যা (শুধু Python পড়তে পারে, version-এর ভাবনা নেই) থাকলেও এটা সবচেয়ে গুরুতর।' },
      { text: 'Pickle JSON-এর চেয়ে বড়', correct: false, explanation: 'আকার আসল সমস্যা না। সমস্যা নিরাপত্তা আর অন্য ভাষায় পড়তে না পারা।' },
      { text: 'Pickle date রাখতে পারে না', correct: false, explanation: 'পারে, Python-এর প্রায় সব object রাখতে পারে। সেই ক্ষমতাই বিপদের কারণ।' },
      { text: 'কোনো বিপদ নেই, যদি দুই পাশেই Python হয়', correct: false, explanation: 'একই ভাষা হলেও বাইরের byte থেকে object বানানো বিপজ্জনক, আর কাল Node.js-এর কোনো service সেই job পড়তে পারবে না।' },
    ],
  },
  {
    id: 'bigint',
    question: 'Server JSON-এ পাঠাল {"orderId": 9007199254740993}। React app JSON.parse করে কী পায়?',
    options: [
      { text: '9007199254740992: শেষ অঙ্ক বদলে গেছে, কোনো error ছাড়া। JavaScript-এর number 2^53-এর বেশি পূর্ণসংখ্যা হুবহু রাখতে পারে না; তাই বড় id string হিসেবে পাঠাও', correct: true, explanation: 'ঠিক। JSON নিজে সংখ্যার সীমা বলে না, কিন্তু পড়ার ভাষা বলে। নীরবে ভুল id দিয়ে ভুল order খোলা সবচেয়ে বিপজ্জনক।' },
      { text: 'একটা error', correct: false, explanation: 'Error হলে তো ভালো হতো। JSON.parse চুপচাপ সবচেয়ে কাছের double দেয়।' },
      { text: 'ঠিক 9007199254740993', correct: false, explanation: 'Python-এর json তা দেয়, JavaScript না।' },
      { text: 'একটা string', correct: false, explanation: 'JSON-এ quote ছাড়া লেখা তাই number হিসেবে পড়া হয়।' },
    ],
  },
  {
    id: 'base64',
    question: '300 KB-এর একটা ছবি JSON-এর ভেতরে পাঠাতে হলে কী হয়?',
    options: [
      { text: 'JSON raw byte রাখতে পারে না, তাই Base64 লেখায় বদলাতে হয়: প্রতি 3 byte 4টা অক্ষর, মোট প্রায় 400 KB (+33%)', correct: true, explanation: 'ঠিক। তাই বড় file সাধারণত JSON-এ না পাঠিয়ে আলাদা upload বা object storage-এ রেখে শুধু URL পাঠানো হয়।' },
      { text: 'কিছু বদলায় না, JSON সব byte রাখে', correct: false, explanation: 'JSON-এর string Unicode লেখার জন্য। যেকোনো byte সেখানে বৈধ না।' },
      { text: 'ছবি ছোট হয়ে যায়', correct: false, explanation: 'উল্টো, প্রায় এক-তৃতীয়াংশ বড় হয়।' },
      { text: 'Protobuf-এও একই 33% বাড়ে', correct: false, explanation: 'Protobuf-এর bytes field raw byte রাখে, শুধু সামনে দৈর্ঘ্য।' },
    ],
  },
  {
    id: 'tags',
    question: 'Protobuf-এ message Product { string name = 2; }। Field-টার নাম name থেকে title করলে কী হয়?',
    options: [
      { text: 'কিছু ভাঙে না: wire-এ নাম যায় না, শুধু number 2। পুরোনো আর নতুন code একই byte পড়তে পারে', correct: true, explanation: 'ঠিক। Code sample 3-এ পুরোনো reader field 2-কে title নামে পড়েছে। কিন্তু number 2 বদলালে সব পুরোনো data ভুল পড়া হবে।' },
      { text: 'পুরোনো client সব data হারাবে', correct: false, explanation: 'পুরোনো client নিজের .proto-র নামে পড়বে, number একই, তাই মান ঠিক আছে।' },
      { text: 'নতুন number দিতে হবে', correct: false, explanation: 'নাম বদলালে number বদলানোর দরকার নেই। Number বদলানোই বরং ভাঙে।' },
      { text: 'JSON-এর মতো সব data নতুন করে লিখতে হবে', correct: false, explanation: 'JSON-এ নাম byte-এর অংশ, তাই সেখানে নাম বদলানো ভাঙে। Protobuf-এ না।' },
    ],
  },
  {
    id: 'unknown',
    question: 'নতুন code Product-এ field 4 (tags) যোগ করল। পুরোনো code, যে field 4 চেনে না, নতুন byte পেল। কী হয়?',
    options: [
      { text: 'Key-এর ভেতরের wire type দেখে বোঝে কত byte, সেটুকু বাদ দিয়ে বাকি field পড়ে: forward compatibility', correct: true, explanation: 'ঠিক। প্রতিটা key-তে number আর ধরন থাকে; length-delimited হলে পরের দৈর্ঘ্য দেখে কত byte বাদ দিতে হবে জানে।' },
      { text: 'Decode করতে গিয়ে crash', correct: false, explanation: 'Protobuf-এর নকশাই এমন যাতে এটা না হয়, যতক্ষণ number নতুন।' },
      { text: 'Field 4-কে field 3 ধরে পড়ে', correct: false, explanation: 'Number byte-এর ভেতরেই আছে, তাই গুলিয়ে যায় না।' },
      { text: 'পুরোনো code-কে আগে update করতে হবে', correct: false, explanation: 'এর দরকার নেই, এটাই forward compatibility-র লাভ।' },
    ],
  },
  {
    id: 'avro',
    question: 'Avro-র byte-এ field-এর নাম বা number কিছুই নেই। তাহলে পড়া যায় কীভাবে?',
    options: [
      { text: 'Reader-কে writer’s schema (যেটা দিয়ে লেখা হয়েছিল) জানতে হয়; সে writer’s আর নিজের reader’s schema পাশাপাশি রেখে নাম মিলিয়ে পড়ে, নেই এমন field-এ default বসায়', correct: true, explanation: 'ঠিক। দুটো schema এক হতে হবে না, শুধু compatible হতে হবে। নতুন field-এর default থাকলে দুই দিকেই চলে।' },
      { text: 'Avro প্রতিটা record-এর সাথে পুরো schema পাঠায়', correct: false, explanation: 'তাহলে schema data-র চেয়ে বড় হতো। বড় file-এ schema একবার শুরুতে থাকে; অন্য জায়গায় version number দিয়ে খুঁজে নেওয়া হয়।' },
      { text: 'Field-এর ক্রম দেখে আন্দাজ করে', correct: false, explanation: 'আন্দাজ না, writer’s schema ঠিক করে দেয় কোন ক্রমে কী আছে। Schema ছাড়া byte অর্থহীন।' },
      { text: 'পড়া যায় না, Avro শুধু লেখার জন্য', correct: false, explanation: 'Hadoop, Kafka-র মতো system-এ Avro ব্যাপকভাবে পড়া-লেখা হয়।' },
    ],
  },
  {
    id: 'choose',
    question: 'দোকানের কোন কাজে কোন format বেশি মানায়?',
    options: [
      { text: 'Browser আর partner-এর API-তে JSON; ভেতরের gRPC call-এ Protobuf; database থেকে বানানো বড় analytics file-এ Avro', correct: true, explanation: 'ঠিক। JSON সবাই পড়ে; Protobuf typed চুক্তি আর ছোট message দেয়; Avro schema নিজে থেকে বানানো আর বড় file-এর জন্য ভালো।' },
      { text: 'সবখানে Protobuf, কারণ সবচেয়ে ছোট', correct: false, explanation: 'Browser আর বাইরের developer-এর জন্য JSON-এর সুবিধা (পড়া যায়, tool ছাড়াই) আকারের চেয়ে বেশি দামি।' },
      { text: 'সবখানে pickle বা v8.serialize, কারণ লেখা সবচেয়ে কম', correct: false, explanation: 'ভাষায় বাঁধা, বিপজ্জনক, version-এর ভাবনা নেই। শুধু একই process-এর ক্ষণস্থায়ী কাজে।' },
      { text: 'সবখানে MessagePack', correct: false, explanation: 'JSON-এর চেয়ে কিছুটা ছোট, কিন্তু field-এর নাম থাকেই, আর schema নেই। পড়ার সুবিধাও হারায়।' },
    ],
  },
];
