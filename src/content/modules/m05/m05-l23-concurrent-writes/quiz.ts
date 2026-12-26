import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'concurrent-def',
    question: 'দুটো লেখা কখন "concurrent"?',
    options: [
      { text: 'যখন কোনোটাই অন্যটার কথা জেনে বা তার ওপর দাঁড়িয়ে লেখা হয়নি, সময়ের ব্যবধান যা-ই হোক', correct: true, explanation: 'ঠিক। Network বিচ্ছিন্ন থাকলে 3 সেকেন্ড ব্যবধানের লেখাও concurrent হতে পারে।' },
      { text: 'যখন দুটোর timestamp ঠিক এক', correct: false, explanation: 'ঘড়ির সময় দিয়ে concurrency ঠিক হয় না; প্রশ্ন জানা-না-জানার।' },
      { text: 'যখন দুটো একই replica-তে লেখা হয়', correct: false, explanation: 'একই replica-তেও একজন আরেকজনকে না জেনে লিখতে পারে, আবার জেনেও।' },
      { text: 'যখন দুটো 1 সেকেন্ডের মধ্যে হয়', correct: false, explanation: 'কোনো নির্দিষ্ট সময়সীমা নেই।' },
    ],
  },
  {
    id: 'lww-cost',
    question: 'দুটো concurrent লেখা দুটোই w-টা replica-তে বসল, client দুজনেই "সফল" পেল। LWW-এ কী হয়?',
    options: [
      { text: 'বড় timestamp-এরটা টেকে, অন্যটা কোনো error ছাড়াই হারায়', correct: true, explanation: 'ঠিক। LWW convergence দেয়, দাম durability।' },
      { text: 'দুটোই sibling হিসেবে থাকে', correct: false, explanation: 'সেটা version-ভিত্তিক পদ্ধতি; LWW একটাই রাখে।' },
      { text: 'দ্বিতীয় client error পায়', correct: false, explanation: 'দুজনেই আগে "সফল" পেয়েছে; পরে চুপচাপ একটা বাদ।' },
      { text: 'Database দুটো মিলিয়ে নেয়', correct: false, explanation: 'LWW মেলায় না, বাদ দেয়।' },
    ],
  },
  {
    id: 'lww-safe',
    question: 'Cassandra-য় (শুধু LWW) cart-এর item হারানো এড়াতে কোন নকশা নিরাপদ?',
    options: [
      { text: 'প্রতিটা "item যোগ" একটা নতুন row, UUID key দিয়ে, যাতে একই key-তে concurrent লেখা না হয়', correct: true, explanation: 'ঠিক। প্রতিটা key একবার লেখা হলে LWW-এর ফেলে দেওয়ার কিছু থাকে না।' },
      { text: 'পুরো cart একটা cell-এ রাখা, আর consistency ALL', correct: false, explanation: 'ALL দিলেও দুই device-এর concurrent লেখায় LWW একটা ফেলে দেয়।' },
      { text: 'Server-এর ঘড়ি NTP দিয়ে মেলানো', correct: false, explanation: 'ঘড়ি নিখুঁত হলেও concurrent লেখার একটা হারায়।' },
      { text: 'Replica সংখ্যা বাড়ানো', correct: false, explanation: 'Replica সংখ্যার সাথে conflict নিয়মের সম্পর্ক নেই।' },
    ],
  },
  {
    id: 'version-rule',
    question: 'এক replica-য় server-এ v2 [cable] আর v3 [charger, case] আছে। Client base v2 দিয়ে [charger, cable, earbuds] লিখল। এখন কী থাকবে?',
    options: [
      { text: 'v3 [charger, case] আর নতুন v4 [charger, cable, earbuds]', correct: true, explanation: 'ঠিক। v2 পর্যন্ত মান client দেখে মিলিয়েছে, তাই overwrite; v3 বড়, তাই concurrent, রয়ে গেল।' },
      { text: 'শুধু v4', correct: false, explanation: 'v3 client দেখেনি; ফেলে দিলে case হারাত।' },
      { text: 'v2, v3 আর v4 তিনটাই', correct: false, explanation: 'v2 client পড়েছিল, তাই নিরাপদে overwrite।' },
      { text: 'Server error দেবে, কারণ v2 পুরোনো', correct: false, explanation: 'পুরোনো base-এ লেখা বৈধ; শুধু বড় version-গুলো sibling হয়ে থাকে।' },
    ],
  },
  {
    id: 'tombstone',
    question: 'Sibling union দিয়ে মেলানো হয়। এক device-এ case মোছা হলো, অন্য device-এর sibling-এ case আছে। Tombstone ছাড়া কী হবে?',
    options: [
      { text: 'Union-এ case ফিরে আসবে', correct: true, explanation: 'ঠিক। মোছা মানে "নেই", আর union "নেই" আর "আছে" মিলিয়ে "আছে" বানায়। মোছার চিহ্ন (tombstone) বা CRDT লাগে।' },
      { text: 'Case দুই জায়গা থেকেই মুছে যাবে', correct: false, explanation: 'Union সেটা জানে না; মোছার কোনো তথ্য রাখা হয়নি।' },
      { text: 'Database error দেবে', correct: false, explanation: 'কোনো error নেই, শুধু ভুল ফল।' },
      { text: 'Cart পুরো খালি হবে', correct: false, explanation: 'Union বাকি item রেখে দেয়।' },
    ],
  },
  {
    id: 'vector-compare',
    question: 'A = {r1:2, r2:1, r3:0}, B = {r1:2, r2:0, r3:1}। সম্পর্ক কী?',
    options: [
      { text: 'Concurrent: r2-তে A বড়, r3-তে B বড়; দুটোই রাখতে হবে', correct: true, explanation: 'ঠিক। কোনোটা অন্যটার সব ঘরে বড় বা সমান না।' },
      { text: 'A নতুন, কারণ মোট যোগফল সমান হলে প্রথমটা জেতে', correct: false, explanation: 'যোগফল দিয়ে তুলনা হয় না; ঘর ধরে ধরে।' },
      { text: 'B নতুন', correct: false, explanation: 'r2-তে B ছোট, তাই B, A-কে জানে না।' },
      { text: 'দুটো একই', correct: false, explanation: 'r2 আর r3 আলাদা।' },
    ],
  },
  {
    id: 'crdt',
    question: 'দুই region-এ একসাথে একটা product-এ like দেওয়া হলো। কোন নকশায় দুটো like-ই গোনা হবে?',
    options: [
      { text: 'CRDT counter: প্রতিটা replica নিজের যোগফল রাখে, মেলানোর সময় প্রতি replica-র সর্বোচ্চ নিয়ে যোগ', correct: true, explanation: 'ঠিক। প্রতিটা replica-র ঘর আলাদা, তাই কোনো যোগ হারায় না, আর যেকোনো ক্রমে মেলালে একই ফল।' },
      { text: 'Like সংখ্যা একটা cell-এ, LWW দিয়ে', correct: false, explanation: 'দুজনেই 100 পড়ে 101 লিখবে; LWW একটা রাখবে, ফল 101, হওয়া উচিত 102।' },
      { text: 'Like সংখ্যা একটা cell-এ, timestamp নিখুঁত হলে', correct: false, explanation: 'ঘড়ি নিখুঁত হলেও read-modify-write-এ একটা যোগ হারায়।' },
      { text: 'Replica সংখ্যা এক করা', correct: false, explanation: 'তাতে কয়েক region-এ লেখার সুবিধাই থাকে না।' },
    ],
  },
];
