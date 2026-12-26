import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'crash-midway',
    question: 'Checkout-এ চারটা লেখা, transaction ছাড়া (autocommit)। দ্বিতীয় লেখার পর Node.js process crash করল। Database-এ কী থাকবে?',
    options: [
      { text: 'প্রথম দুটো লেখা থেকে যাবে, বাকি দুটো হবে না', correct: true, explanation: 'ঠিক। Autocommit-এ প্রতিটা statement নিজেই একটা transaction, চলার সাথে সাথে পাকা। তাই stock কমেছে, order আছে, কিন্তু payment আর counter নেই।' },
      { text: 'কিছুই থাকবে না, database নিজে সব ফেরাবে', correct: false, explanation: 'Database জানে না চারটা লেখা একসাথে ছিল। সেটা জানাতেই BEGIN লাগে।' },
      { text: 'চারটাই হবে, কারণ request database-এ পৌঁছে গেছে', correct: false, explanation: 'বাকি দুটো statement কখনো পাঠানোই হয়নি; process তার আগেই মরেছে।' },
      { text: 'Database corrupt হয়ে যাবে', correct: false, explanation: 'Database নিজে ঠিক থাকে (WAL প্রতিটা statement রক্ষা করে)। ভাঙে তোমার app-এর invariant, database-এর গঠন না।' },
    ],
  },
  {
    id: 'consistency-owner',
    question: '"প্রতিটা order-এর একটা payment থাকবে": ACID-এর C (consistency) অনুযায়ী এই নিয়ম কে নিশ্চিত করে?',
    options: [
      { text: 'মূলত app-এর code; database শুধু constraint (foreign key, CHECK, unique) দিয়ে যতটুকু বলা যায় ততটুকু পাহারা দেয়', correct: true, explanation: 'ঠিক। Database জানে না তোমার business নিয়ম। Transaction-এ payment লিখতে ভুলে গেলে database খুশিমনে commit করবে। Consistency app-এর গুণ, atomicity আর isolation-এর ওপর ভর করে।' },
      { text: 'Database নিজে, কারণ সে ACID compliant', correct: false, explanation: '"ACID compliant" মানে তোমার নিয়ম জানা না। Database শুধু সেই নিয়ম পাহারা দেয় যেটা তুমি constraint হিসেবে লিখেছ।' },
      { text: 'Replication, কারণ সব replica একই data রাখে', correct: false, explanation: 'এটা অন্য "consistency" (replica-গুলো মেলা)। ACID-এর C-র সাথে সম্পর্ক নেই।' },
      { text: 'Durability, কারণ commit হলে হারায় না', correct: false, explanation: 'Durability বলে commit-এর পর হারাবে না; ভুল data commit হলে সেটাও হারাবে না।' },
    ],
  },
  {
    id: 'race-in-tx',
    question: 'PostgreSQL-এ default isolation (read committed)। Code: transaction-এর ভেতরে `SELECT stock`, app-এ `stock - 1` হিসাব, তারপর `UPDATE products SET stock = $1`। দুজন একসাথে কিনলে?',
    options: [
      { text: 'দুজনেই একই stock পড়ে একই মান লিখতে পারে: lost update, transaction থাকা সত্ত্বেও', correct: true, explanation: 'ঠিক। Default level এই ক্রম আটকায় না। সমাধান atomic `SET stock = stock - 1 WHERE stock > 0`, বা lock (পরের lesson-গুলো)।' },
      { text: 'Transaction আছে, তাই অসম্ভব', correct: false, explanation: 'Transaction atomicity দেয়, কিন্তু default isolation দুর্বল। Race lab-এর ক্রম transaction-এর ভেতরেও ঘটতে পারে।' },
      { text: 'দ্বিতীয়জন সবসময় error পাবে', correct: false, explanation: 'Read committed-এ দ্বিতীয়জনের UPDATE প্রথমজনের commit-এর পর চলে আর সফল হয়; কোনো error আসে না, শুধু ভুল মান লেখা হয়।' },
      { text: 'Database দুটো লেখা যোগ করে stock 2 কমাবে', correct: false, explanation: 'দুজনেই একটা নির্দিষ্ট সংখ্যা ($1 = 4) লিখছে। Database জানে না সেটা "1 কমানো" ছিল।' },
    ],
  },
  {
    id: 'atomic-update',
    question: 'Stock 1, দুজন একসাথে `UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0` চালাল। কী হবে?',
    options: [
      { text: 'একজনের UPDATE 1 row বদলাবে, অন্যজনের 0 row; app 0 দেখে "out of stock" বলবে', correct: true, explanation: 'ঠিক। Database row lock করে আসল মান দেখে; দ্বিতীয়জন অপেক্ষা করে নতুন মান 0 দেখে, শর্ত মেলে না। Code sample 3-এ ঠিক এটা।' },
      { text: 'দুজনেই 1 row বদলাবে, stock -1', correct: false, explanation: 'শর্ত `stock > 0` প্রতিবার তখনকার আসল মানের ওপর দেখা হয়। শর্ত না থাকলে তবেই -1 হতো।' },
      { text: 'দুজনেই deadlock-এ আটকে থাকবে', correct: false, explanation: 'একটা row-এ একটাই lock; দ্বিতীয়জন শুধু অপেক্ষা করে। Deadlock লাগে দুজন দুটো আলাদা lock উল্টো ক্রমে চাইলে।' },
      { text: 'এটা কাজ করতে serializable isolation লাগবে', correct: false, explanation: 'এক statement-এর পড়া আর লেখা database নিজেই atomic করে; default read committed-এই এটা কাজ করে। কড়া level-এ (PostgreSQL-এর repeatable read) দ্বিতীয়জন 0 row-এর বদলে serialization error পেতে পারে, তখন retry করতে হয়।' },
    ],
  },
  {
    id: 'lost-ack',
    question: 'Order-এর transaction commit হলো, কিন্তু উত্তর আসার আগে network কেটে গেল। App retry করল। কোন জিনিস দ্বিগুণ order আটকায়?',
    options: [
      { text: 'Idempotency key, orders-এ unique constraint সহ', correct: true, explanation: 'ঠিক। Database-এর চোখে দ্বিতীয় transaction সম্পূর্ণ নতুন আর বৈধ কাজ। একই key দেখে "আগেই আছে" বোঝার উপায় দিতে হয় app-কে।' },
      { text: 'Transaction-এর atomicity', correct: false, explanation: 'প্রথম transaction পুরোটাই সফল হয়েছিল। Atomicity অর্ধেক কাজ আটকায়, দুবার করা পুরো কাজ না।' },
      { text: 'Serializable isolation', correct: false, explanation: 'দুটো transaction একটার পর একটা চলেছে; serializable-এর কাছে এটা পুরোপুরি বৈধ ক্রম।' },
      { text: 'fsync', correct: false, explanation: 'fsync লেখাটা না হারানো নিশ্চিত করে। এখানে লেখা হারায়নি, দুবার হয়েছে।' },
    ],
  },
  {
    id: 'what-to-retry',
    question: 'Transaction abort হলো। কোন error-এ retry করা ঠিক?',
    options: [
      { text: 'Deadlock (40P01) বা serialization failure (40001), backoff দিয়ে, কয়েকবার পর্যন্ত', correct: true, explanation: 'ঠিক। এগুলো অস্থায়ী: অন্য transaction-এর সাথে সংঘাত, আবার চালালে সাধারণত চলে। Backoff ভারী অবস্থায় চাপ বাড়তে দেয় না।' },
      { text: 'CHECK constraint ভাঙা (stock < 0)', correct: false, explanation: 'আবার চালালেও stock 0-ই থাকবে। এটা স্থায়ী error, user-কে জানাতে হবে।' },
      { text: 'যেকোনো error-এ, সাথে সাথে, যতক্ষণ না সফল', correct: false, explanation: 'স্থায়ী error-এ অসীম loop, আর overload-এ সবাই সাথে সাথে retry করলে ভার আরও বাড়ে।' },
      { text: 'কখনো না, abort মানে user-কে error দেখাও', correct: false, explanation: 'Abort-এর পর কিছুই বদলায়নি, তাই retry নিরাপদ। অস্থায়ী error-এ user-কে 500 দেখানো অপ্রয়োজনীয়।' },
    ],
  },
  {
    id: 'pool-begin',
    question: 'Node.js-এ `await pool.query("BEGIN"); await pool.query("UPDATE ..."); await pool.query("COMMIT");` লিখলে কী সমস্যা?',
    options: [
      { text: 'প্রতিটা pool.query আলাদা connection-এ যেতে পারে; transaction connection-এ বাঁধা, তাই এগুলো এক transaction না', correct: true, explanation: 'ঠিক। `pool.connect()` দিয়ে একটা client নিয়ে সব statement তাতে চালাও, শেষে `finally`-তে `release()`।' },
      { text: 'কোনো সমস্যা নেই', correct: false, explanation: 'কোনো error আসে না বলেই ভুলটা বিপজ্জনক: transaction আছে মনে হয়, কিন্তু নেই।' },
      { text: 'pg library BEGIN সমর্থন করে না', correct: false, explanation: 'করে; সমস্যা হলো statement-গুলো কোন connection-এ যাচ্ছে।' },
      { text: 'COMMIT-এর আগে ROLLBACK লিখতে হয়', correct: false, explanation: 'ROLLBACK লেখা হয় error-এর পথে (catch-এ), সফল পথে না।' },
    ],
  },
];
