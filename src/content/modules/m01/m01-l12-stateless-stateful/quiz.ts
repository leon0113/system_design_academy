import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'what-is-state',
    question: 'নিচের কোনটা app server-এর "state", যা server-এর memory-তে থাকলে horizontal scaling-এ সমস্যা করবে?',
    options: [
      { text: 'Login করা user-এর session আর তার cart', correct: true, explanation: 'ঠিক। এটা এক request থেকে পরের request পর্যন্ত মনে রাখতে হয়। অন্য server-এ request গেলে সেখানে এটা নেই।' },
      { text: 'একটা request-এর ভেতরে বানানো local variable', correct: false, explanation: 'এটা request শেষ হলেই দরকার ফুরায়। পরের request-এর এর দরকার নেই, তাই কোন server-এ গেল তাতে কিছু যায় আসে না।' },
      { text: 'App-এর code আর তার dependency', correct: false, explanation: 'Code সব server-এ হুবহু একই। এটা user-এর data না, তাই state না।' },
      { text: 'Environment variable-এ রাখা DATABASE_URL', correct: false, explanation: 'এটা configuration, সব server-এ একই। User ভেদে বদলায় না।' },
    ],
  },
  {
    id: 'round-robin',
    question: '7টা server, load balancer পালা করে পাঠায়, session server-এর memory-তে। একজন user-এর দ্বিতীয় request প্রথমটার server-এ যাওয়ার সম্ভাবনা মোটামুটি কত?',
    options: [
      { text: 'প্রায় 14% (7 ভাগের 1 ভাগ)', correct: true, explanation: 'ঠিক। বাকি 86% ক্ষেত্রে অন্য server, যে এই session চেনে না। পাঁচটা request সবগুলো একই server-এ যাওয়ার সম্ভাবনা (1/7)⁴, প্রায় 2,400 ভাগের 1 ভাগ।' },
      { text: 'প্রায় 100%, browser তো একই', correct: false, explanation: 'Browser load balancer-এর ঠিকানাই জানে, পেছনের server না। কোন server পাবে সেটা load balancer ঠিক করে।' },
      { text: 'প্রায় 50%', correct: false, explanation: 'এটা 2টা server হলে হতো। 7টায় 1/7।' },
      { text: '0%, round robin কখনো একই server-এ পাঠায় না', correct: false, explanation: 'অন্য user-দের request মাঝে আসতে থাকে, তাই ঘুরে আবার একই server-এ আসতেই পারে।' },
    ],
  },
  {
    id: 'sticky-problem',
    question: 'Sticky session দিয়ে cart-এর সমস্যা মেটালে কোন সমস্যা থেকে যায়?',
    options: [
      { text: 'সেই server বন্ধ বা restart হলে তার সব user-এর session হারায়, আর load সমান ভাগ হয় না', correct: true, explanation: 'ঠিক। প্রতিটা deploy-এ সবাই logout, আর কিছু ব্যস্ত user একটা server-এ জমে গেলে সেটা ভারী হয়ে যায়। নতুন server যোগ করলেও পুরনো user সেখানে যায় না।' },
      { text: 'কোনো সমস্যা থাকে না', correct: false, explanation: 'Server কখনো বন্ধ হবে না, এটা ধরে নেওয়া যায় না। Deploy-ও একটা restart।' },
      { text: 'Database-এ বেশি query যায়', correct: false, explanation: 'Sticky session database-এর query বদলায় না। সমস্যা session হারানো আর load-এর অসমতা।' },
      { text: 'Browser cookie রাখতে পারে না', correct: false, explanation: 'Cookie ঠিকই কাজ করে; অনেক load balancer sticky করতে cookie-ই ব্যবহার করে।' },
    ],
  },
  {
    id: 'shared-store',
    question: 'Session Redis-এ রাখলে প্রতিটা request-এ কী বাড়তি কাজ হয়?',
    options: [
      { text: 'Cookie-র session id দিয়ে Redis-এ একটা lookup, একই data center-এ এক millisecond-এর কম', correct: true, explanation: 'ঠিক। এই ছোট খরচের বদলে যেকোনো server যেকোনো request নিতে পারে। Redis-এর key-তে TTL দিলে পুরনো session নিজে থেকে মুছে যায়।' },
      { text: 'প্রতিটা request-এ user-কে আবার password দিতে হয়', correct: false, explanation: 'Password শুধু login-এ। তারপর session id দিয়েই চেনা হয়, শুধু session এখন সবার ভাগের জায়গায়।' },
      { text: 'Load balancer-কে session পড়তে হয়', correct: false, explanation: 'Load balancer শুধু request পাঠায়। Session পড়ে app server।' },
      { text: 'কিছুই না, Redis session server-এর memory-তে কপি করে দেয়', correct: false, explanation: 'Server প্রতিবার Redis থেকে পড়ে। Server-এর memory-তে কপি রাখলে আবার stateful হয়ে যেত।' },
    ],
  },
  {
    id: 'uploads',
    question: 'Seller-এর upload করা product-এর ছবি app server-এর disk-এ save হচ্ছে। 3টা server হলে কী হবে?',
    options: [
      { text: 'ছবি শুধু যে server-এ upload হয়েছে সেখানে থাকবে; অন্য server-এ গেলে ছবি পাওয়া যাবে না। ছবি object storage-এ রাখতে হবে', correct: true, explanation: 'ঠিক। File-ও state। সবার ভাগের object storage-এ (যেমন S3-এর মতো service) রাখলে যেকোনো server, বা সরাসরি CDN, ছবি দিতে পারে।' },
      { text: 'কিছু হবে না, disk তো সব server-এ একই', correct: false, explanation: 'প্রতিটা server-এর নিজের disk (shared-nothing)। একটায় save করলে অন্যটায় থাকে না।' },
      { text: 'Load balancer ছবিগুলো নিজে থেকে সব server-এ কপি করবে', correct: false, explanation: 'Load balancer শুধু request ভাগ করে, file কপি করে না।' },
      { text: 'ছবি database-এ রাখলেই সবচেয়ে ভালো', correct: false, explanation: 'সব server পাবে ঠিকই, কিন্তু database বড় আর ধীর হবে, backup ভারী হবে। বড় file-এর জন্য object storage-ই উপযুক্ত।' },
    ],
  },
  {
    id: 'cron',
    question: 'App-এর ভেতরে একটা job আছে যা রোজ রাত 12টায় সব seller-কে report email পাঠায়। App 3টা server-এ চললে কী হবে?',
    options: [
      { text: 'প্রতিটা server job চালাবে, seller-রা 3টা করে email পাবে। একটা server-এ চালাতে হবে বা shared store-এ lock নিতে হবে', correct: true, explanation: 'ঠিক। এটা লুকানো state: "আজকের job হয়ে গেছে কি না" এক জায়গায় জানা দরকার। Redis-এ SET NX দিয়ে lock নিলে একটাই server চালায়।' },
      { text: 'Load balancer ঠিক করবে কোন server চালাবে', correct: false, explanation: 'Job কোনো request থেকে আসে না, প্রতিটা server-এর ভেতরের timer থেকে আসে। Load balancer এখানে নেই।' },
      { text: 'একটা email-ই যাবে, কারণ email service duplicate ধরে ফেলে', correct: false, explanation: 'Email service তিনটা আলাদা অনুরোধকে তিনটা email হিসেবেই পাঠাবে।' },
      { text: 'কোনো email যাবে না', correct: false, explanation: 'প্রতিটা server নিজের timer-এ job চালায়, তাই উল্টো, বেশি যাবে।' },
    ],
  },
  {
    id: 'jwt-tradeoff',
    question: 'Session store-এর বদলে signed token (JWT) ব্যবহার করলে কোনটা ঠিক?',
    options: [
      { text: 'Server কোথাও খোঁজা ছাড়াই secret দিয়ে token যাচাই করতে পারে, কিন্তু মেয়াদের আগে একটা token বাতিল করা কঠিন', correct: true, explanation: 'ঠিক। State এখানে client-এর কাছে, তাই lookup লাগে না। কিন্তু চুরি হওয়া token মেয়াদ শেষ না হওয়া পর্যন্ত চলে, যদি না আলাদা বাতিলের তালিকা রাখো, যা আবার একটা shared state।' },
      { text: 'Token-এর ভেতরে password রাখা নিরাপদ, কারণ sign করা', correct: false, explanation: 'Sign মানে বদলানো যায় না, লুকানো না। Token-এর ভেতরের লেখা যে-কেউ পড়তে পারে। গোপন কিছু রাখা যাবে না।' },
      { text: 'JWT হলে আর কোনো secret দরকার নেই', correct: false, explanation: 'সব server-এর কাছে sign যাচাইয়ের secret (বা public key) লাগে, আর সেটা গোপন রাখতে হয়।' },
      { text: 'JWT সবসময় session store-এর চেয়ে ভালো', correct: false, explanation: 'দুটোরই সুবিধা-অসুবিধা আছে। Logout বা অধিকার সাথে সাথে বদলানো জরুরি হলে session store প্রায়ই বেশি উপযুক্ত।' },
    ],
  },
];
