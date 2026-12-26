import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'what-skew',
    question: 'দোকানে দুজন active owner। দুজনেই একসাথে "আমাকে সরাও" চাপল; প্রত্যেকে গুনে দেখল 2 জন, তারপর নিজের row-এ `active = false` লিখল। এটা কোন race?',
    options: [
      { text: 'Write skew: একই data পড়ে আলাদা row লিখেছে, আর দুটো লেখা মিলে নিয়ম ভেঙেছে', correct: true, explanation: 'ঠিক। দুটো লেখাই টিকে আছে, কোনোটাই অন্যটা মোছেনি, তবু active owner 0 জন।' },
      { text: 'Lost update', correct: false, explanation: 'Lost update-এ দুজন একই row লেখে আর একজনের বদল হারায়। এখানে row আলাদা, দুটো বদলই আছে।' },
      { text: 'Dirty read', correct: false, explanation: 'কেউ অন্যের অসমাপ্ত লেখা পড়েনি; দুজনেই commit হওয়া data (2 জন) দেখেছে।' },
      { text: 'Dirty write', correct: false, explanation: 'Dirty write মানে অন্যের অসমাপ্ত লেখার ওপর লেখা। এখানে প্রত্যেকে নিজের row লিখেছে।' },
    ],
  },
  {
    id: 'si-why',
    question: 'PostgreSQL-এর repeatable read (snapshot isolation) lost update ধরে `40001` দেয়, কিন্তু উপরের write skew কেন ধরে না?',
    options: [
      { text: 'Snapshot isolation শুধু দেখে একই row দুজন লিখল কিনা; এখানে লেখার row আলাদা', correct: true, explanation: 'ঠিক। "First committer wins" শুধু write-write সংঘাতে খাটে। কেউ যা পড়েছিল তা অন্যজন বদলাল কিনা, সেটা দেখে না।' },
      { text: 'কারণ snapshot isolation read-only query-তেই শুধু কাজ করে', correct: false, explanation: 'লেখার transaction-এও কাজ করে; lost update ধরে। সমস্যা হলো কোন সংঘাত সে দেখে।' },
      { text: 'কারণ count(*) query snapshot ব্যবহার করে না', correct: false, explanation: 'Count-ও snapshot থেকে পড়ে; সমস্যাটা ঠিক সেখানেই: দুজনেই একই পুরোনো ছবিতে 2 দেখে।' },
      { text: 'ধরে, শুধু error আসে কিছুক্ষণ পরে', correct: false, explanation: 'Repeatable read-এ দুটো commit-ই সফল হয়, কোনো error আসে না।' },
    ],
  },
  {
    id: 'phantom-for-update',
    question: 'Hotel booking-এ app চালায় `SELECT … FROM bookings WHERE room_id = 101 AND তারিখ মিলে যায় FOR UPDATE`, ফল 0 row। PostgreSQL-এ এটা দুটো একসাথে আসা booking আটকাবে?',
    options: [
      { text: 'না: FOR UPDATE শুধু পাওয়া row lock করে, 0 row মানে কিছুই lock হয়নি; দুজনেই insert করবে', correct: true, explanation: 'ঠিক। এটাই phantom: যে row তখনো নেই তাকে lock করা যায় না। Exclusion constraint, room-night row বা serializable লাগবে।' },
      { text: 'হ্যাঁ, FOR UPDATE খোঁজার শর্তটাও lock করে', correct: false, explanation: 'PostgreSQL-এ না। MySQL InnoDB-র repeatable read-এ indexed range-এ gap lock হয়, কিন্তু PostgreSQL-এ gap lock নেই।' },
      { text: 'হ্যাঁ, পুরো bookings table lock হয়', correct: false, explanation: 'FOR UPDATE row-level lock নেয়, table-level না।' },
      { text: 'Query-টা error দেবে, কারণ 0 row-এ FOR UPDATE চলে না', correct: false, explanation: 'চলে, শুধু কিছু lock করে না, আর কোনো warning-ও দেয় না।' },
    ],
  },
  {
    id: 'pick-constraint',
    question: '"একজন user-এর একটাই active cart" নিয়মটা সবচেয়ে ভরসাযোগ্যভাবে কীভাবে রক্ষা করবে?',
    options: [
      { text: '`CREATE UNIQUE INDEX … ON carts (user_id) WHERE status = \'active\'` (partial unique index)', correct: true, explanation: 'ঠিক। Database সব লেখায় নিয়মটা পাহারা দেয়, একসাথে চলা লেখাতেও। পুরোনো cart যত খুশি থাকতে পারে।' },
      { text: 'Insert-এর আগে app-এ `SELECT` করে দেখা active cart আছে কিনা', correct: false, explanation: 'দুটো tab একসাথে দেখলে দুজনেই "নেই" পায়: write skew।' },
      { text: '`user_id`-তে সাধারণ unique constraint', correct: false, explanation: 'তাহলে একজন user-এর পুরোনো (checkout হওয়া) cart-ও একটার বেশি রাখা যাবে না।' },
      { text: 'Trigger-এ count করে দেখা', correct: false, explanation: 'Trigger-ও একই snapshot দেখে; lock ছাড়া একই race।' },
    ],
  },
  {
    id: 'materialize',
    question: '"Delivery slot-এ সর্বোচ্চ 3টা order" নিয়মে `delivery_slots` row-এ `UPDATE … SET booked = booked + 1 WHERE slot = $1 AND booked < capacity` চালানো কেন কাজ করে?',
    options: [
      { text: 'সংঘাতটা এখন একটা row-এ: দুজনেই একই slot row লেখে, তাই দ্বিতীয়জন অপেক্ষা করে আর নতুন মান দেখে 0 row বদলায়', correct: true, explanation: 'ঠিক। Write skew-কে সাধারণ lost update বানানো হলো, যা atomic update সমাধান করে। এর নাম conflict materialize।' },
      { text: 'কারণ UPDATE serializable level-এ চলে', correct: false, explanation: 'Level বদলায়নি। কাজ করছে row-level lock আর শর্তটা UPDATE-এর ভেতরে থাকায়।' },
      { text: 'কারণ orders table lock হয়ে যায়', correct: false, explanation: 'Orders table-এ কিছু lock হয় না; lock শুধু slot row-এ।' },
      { text: 'কাজ করে না, এখানেও phantom আছে', correct: false, explanation: 'Slot row আগে থেকে আছে, তাই lock করার জিনিস আছে। Phantom তখনই, যখন lock করার row নেই।' },
    ],
  },
  {
    id: 'trigger',
    question: 'একজন developer বলল: "slot-এর সীমা আমি BEFORE INSERT trigger-এ count করে যাচাই করি, তাই race নেই।" Default isolation-এ ঠিক?',
    options: [
      { text: 'না: trigger-এর count-ও transaction-এর snapshot দেখে, একসাথে আসা দুটো insert দুজনেই 2 দেখে', correct: true, explanation: 'ঠিক। Trigger app-এর বাইরে চলে বলে নিরাপদ মনে হয়, কিন্তু একই write skew। ভেতরে slot row lock বা advisory lock লাগবে।' },
      { text: 'হ্যাঁ, trigger সবসময় একটার পর একটা চলে', correct: false, explanation: 'Trigger insert-কারী transaction-এর ভেতরেই চলে, আলাদা কোনো ক্রমে না।' },
      { text: 'হ্যাঁ, কারণ trigger database-এর ভেতরে', correct: false, explanation: 'Database-এর ভেতরে হলেই lock হয় না। Constraint আলাদা, কারণ unique বা exclusion index নিজে একসাথে চলা লেখা দেখে।' },
      { text: 'শুধু MySQL-এ race হবে', correct: false, explanation: 'PostgreSQL-এর default (read committed) আর repeatable read দুটোতেই একই race।' },
    ],
  },
  {
    id: 'serializable',
    question: 'Serializable isolation write skew আটকায়। তাহলে সব transaction serializable করে দিলেই কি কাজ শেষ?',
    options: [
      { text: 'না: দ্বিতীয় transaction `40001` পায়, তাই পুরো transaction retry-এর code লাগবে; hot spot-এ abort অনেক বেড়ে যায়', correct: true, explanation: 'ঠিক। 30% abort মানে প্রায় 1.43 গুণ কাজ। Hot slot-এ atomic counter ভালো; serializable বহু জটিল নিয়মে আর কম ভিড়ে।' },
      { text: 'হ্যাঁ, সব database-এ serializable মানে একই জিনিস', correct: false, explanation: 'Oracle-এর "serializable" আসলে snapshot isolation, write skew আটকায় না।' },
      { text: 'হ্যাঁ, আর এতে কোনো খরচ নেই', correct: false, explanation: 'Abort আর retry-এর খরচ আছে, ভিড়ে বেশি।' },
      { text: 'না, serializable phantom আটকায় না', correct: false, explanation: 'আটকায়: PostgreSQL খোঁজার শর্তও নজরে রাখে, তাই পরে আসা মেলানো row-ও সংঘাত হিসেবে ধরে।' },
    ],
  },
];
