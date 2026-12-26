import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'orm-save',
    question: 'Mongoose-এ `const p = await Product.findById(7); p.stock -= 1; await p.save();` দুটো request একসাথে চালালে কী হতে পারে?',
    options: [
      { text: 'দুজনেই একই stock পড়ে একই নতুন মান লেখে: lost update, কারণ save() নতুন মান পাঠায়, হিসাবটা না', correct: true, explanation: 'ঠিক। save() `$set: { stock: নতুন মান }` পাঠায়। Atomic রূপ: `updateOne({ _id: 7, stock: { $gt: 0 } }, { $inc: { stock: -1 } })`।' },
      { text: 'কিছু হবে না, MongoDB-তে একটা document-এ লেখা সবসময় atomic', correct: false, explanation: 'লেখাটা atomic, কিন্তু পড়া আর লেখার মাঝের ফাঁকটা না। ভুল মানটা app থেকেই আসছে।' },
      { text: 'দ্বিতীয়টা সবসময় error পাবে', correct: false, explanation: 'Default-এ Mongoose এখানে কোনো version যাচাই করে না (optimisticConcurrency চালু না থাকলে)।' },
      { text: 'Stock দুবার কমবে, ঠিকভাবে', correct: false, explanation: 'দুজনেই পুরোনো মান থেকে 1 কমিয়ে একই সংখ্যা লেখে।' },
    ],
  },
  {
    id: 'for-update',
    question: '`SELECT used FROM coupons WHERE code = $1 FOR UPDATE` কী করে?',
    options: [
      { text: 'ফেরত দেওয়া row-এর write lock এখনই নেয়, commit পর্যন্ত রাখে; একই row FOR UPDATE করতে বা বদলাতে চাওয়া অন্যরা অপেক্ষা করে', correct: true, explanation: 'ঠিক। তাই দ্বিতীয় checkout প্রথমজনের commit-এর পর নতুন মান দেখে।' },
      { text: 'Row-টা সাথে সাথে update করে দেয়', correct: false, explanation: 'এটা শুধু পড়ে আর lock নেয়; update আলাদা statement-এ।' },
      { text: 'পুরো table lock করে', correct: false, explanation: 'শুধু ফেরত দেওয়া row-গুলো (PostgreSQL আর InnoDB-তে row-level)।' },
      { text: 'Autocommit-এও commit পর্যন্ত lock রাখে', correct: false, explanation: 'Autocommit-এ statement-টাই transaction, শেষ হলেই lock ছেড়ে দেয়; তাই BEGIN লাগে।' },
    ],
  },
  {
    id: 'version-zero',
    question: '`UPDATE products SET price = 900, version = version + 1 WHERE id = 7 AND version = 1` চালিয়ে 0 row বদলাল। এর মানে কী, আর app কী করবে?',
    options: [
      { text: 'পড়ার পর কেউ product বদলেছে (version আর 1 নেই); আবার পড়ে চেষ্টা করো বা user-কে conflict দেখাও', correct: true, explanation: 'ঠিক। এটাই optimistic locking। rowCount না দেখলে conflict চুপচাপ হারিয়ে যায়।' },
      { text: 'Product নেই', correct: false, explanation: 'হতে পারে মুছে গেছে, কিন্তু সাধারণ কারণ হলো version বদলে গেছে। দুটোই আবার পড়ে বোঝা যায়।' },
      { text: 'Database-এ error, update আবার পাঠাও একই version দিয়ে', correct: false, explanation: 'একই version দিয়ে আবার পাঠালে আবার 0 row। নতুন করে পড়তে হবে।' },
      { text: 'Update হয়েছে, rowCount ভুল', correct: false, explanation: 'rowCount ঠিকই বলছে কোনো row শর্ত মেলেনি।' },
    ],
  },
  {
    id: 'choose',
    question: 'Admin panel-এ product edit form, admin form খুলে 5-10 মিনিট পর save করে। কোন উপায় ঠিক?',
    options: [
      { text: 'Optimistic locking (version column বা ETag/If-Match)', correct: true, explanation: 'ঠিক। এত লম্বা সময় database lock ধরে রাখা যায় না; সংঘাত বিরল, আর হলে save-এর সময় ধরা পড়ে।' },
      { text: 'Form খোলার সময় SELECT … FOR UPDATE, save-এর সময় COMMIT', correct: false, explanation: '10 মিনিট একটা connection আর row lock আটকে থাকবে; admin tab বন্ধ করলে আরও খারাপ।' },
      { text: 'Atomic operation', correct: false, explanation: 'পুরো form-এর বদল একটা atomic হিসাব না; কে কোন field বদলেছে তা মেলাতে হয়।' },
      { text: 'কিছুই লাগবে না, শেষ save জিতবে', correct: false, explanation: 'তাহলে আগের admin-এর বদল চুপচাপ হারায় (admin lab-এর প্রথম রূপ)।' },
    ],
  },
  {
    id: 'contention',
    question: '200 জন একই row-এ একসাথে লিখছে। Optimistic locking-এ database মোট কত attempt চালায় (প্রতি round-এ একজন জেতে)?',
    options: [
      { text: 'প্রায় 20,100 (200 + 199 + … + 1)', correct: true, explanation: 'ঠিক। N(N+1)/2। এর 19,900টা বাতিল কাজ। এমন ভিড়ে pessimistic বা atomic ভালো।' },
      { text: '200', correct: false, explanation: 'সেটা pessimistic বা atomic-এ, যেখানে কেউ retry করে না।' },
      { text: '400', correct: false, explanation: 'প্রত্যেকে একবার retry করে না; প্রতি round-এ বাকি সবাই আবার চালায়।' },
      { text: '40,000', correct: false, explanation: 'প্রতি round-এ একজন কমে যায়, তাই N² না, প্রায় N²/2।' },
    ],
  },
  {
    id: 'skip-locked',
    question: 'PostgreSQL-এ 10টা worker একটা jobs table থেকে কাজ নেয়। `FOR UPDATE SKIP LOCKED` কেন দরকার?',
    options: [
      { text: 'Lock করা row বাদ দিয়ে পরের row দেয়, তাই প্রত্যেক worker আলাদা job পায় আর কেউ একই job-এর lock-এ লাইনে দাঁড়ায় না', correct: true, explanation: 'ঠিক। শুধু FOR UPDATE-এ সবাই প্রথম job-এ আটকে যেন একটাই worker কাজ করে।' },
      { text: 'যাতে একই job দুজন একসাথে করতে পারে', correct: false, explanation: 'উল্টো: lock করা job কেউ পায় না, তাই একটা job একজনই করে।' },
      { text: 'Lock এড়িয়ে গতি বাড়াতে, lock একেবারেই নেয় না', correct: false, explanation: 'নেয়; শুধু অন্যের lock করা row-এর জন্য অপেক্ষা করে না।' },
      { text: 'Deadlock detection বন্ধ করতে', correct: false, explanation: 'SKIP LOCKED-এর সাথে deadlock detection-এর সম্পর্ক নেই।' },
    ],
  },
  {
    id: 'replication',
    question: 'Leaderless replicated database-এ দুটো client দুটো আলাদা node-এ একই cart একসাথে বদলাল। কেন FOR UPDATE বা version check এখানে যথেষ্ট না?',
    options: [
      { text: 'সর্বশেষ মানের একটাই copy নেই যেখানে lock নেওয়া বা মেলানো যায়; তাই sibling রেখে পরে মেলানো, বা commutative operation লাগে', correct: true, explanation: 'ঠিক। আর default last write wins চুপচাপ একটা লেখা ফেলে দেয়, যা lost update-ই।' },
      { text: 'কারণ এই database transaction দেয় না, নয়তো কাজ করত', correct: false, explanation: 'মূল সমস্যা একাধিক node-এ একসাথে লেখা; একক জায়গা নেই।' },
      { text: 'Last write wins সবসময় ঠিক ফল দেয়, তাই দরকার নেই', correct: false, explanation: 'Last write wins সংজ্ঞা অনুযায়ীই একটা লেখা হারায়।' },
      { text: 'Version check সব node-এ একসাথে কাজ করে', correct: false, explanation: 'প্রতিটা node নিজের copy দেখে; দুই node-এই version 1 মিলে যেতে পারে।' },
    ],
  },
];
