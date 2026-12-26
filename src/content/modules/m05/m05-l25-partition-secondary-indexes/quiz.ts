import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'why-hard',
    question: 'Products 8টা partition-এ, product_id-এর hash দিয়ে ভাগ করা। "সব লাল product" খোঁজা কেন কঠিন?',
    options: [
      { text: 'রং দিয়ে ভাগ করা হয়নি, তাই লাল product যেকোনো partition-এ থাকতে পারে', correct: true, explanation: 'ঠিক। Data এক key দিয়ে ভাগ, খোঁজা অন্য মান দিয়ে: secondary index-এর মূল সমস্যা।' },
      { text: 'Hash করা data-য় secondary index বানানোই যায় না', correct: false, explanation: 'বানানো যায়, local বা global দুভাবেই।' },
      { text: 'লাল product সব এক partition-এ জমে', correct: false, explanation: 'Id-এর hash রং জানে না, তাই লাল product ছড়ানো।' },
      { text: 'Partition করা database-এ শুধু primary key দিয়ে পড়া যায়', correct: false, explanation: 'অনেক database secondary index দেয়; প্রশ্ন শুধু তার দাম কোথায়।' },
    ],
  },
  {
    id: 'local-scale',
    question: 'Local index, সেকেন্ডে 3,000 রং-ভিত্তিক খোঁজা। Partition 8 থেকে 16 করলে প্রতি partition-এ খোঁজার চাপ?',
    options: [
      { text: 'একই থাকে, 3,000/s, কারণ প্রতিটা খোঁজা সব partition-এ যায়', correct: true, explanation: 'ঠিক। Local index-এ লেখা আর data ভাগ হয়, secondary খোঁজা হয় না; চাপ সামলাতে replica লাগে।' },
      { text: 'অর্ধেক হয়, 1,500/s', correct: false, explanation: 'সেটা হতো global index-এ বা primary key-ভিত্তিক খোঁজায়।' },
      { text: 'দ্বিগুণ হয়', correct: false, explanation: 'প্রতিটা partition প্রতিটা খোঁজা একবারই পায়।' },
      { text: '187.5/s', correct: false, explanation: '3,000 ÷ 16, কিন্তু local index-এ খোঁজা ভাগ হয় না।' },
    ],
  },
  {
    id: 'global-write',
    question: 'Global index-এ একটা product-এ 3টা indexed field (category, color, brand)। একটা লেখা সর্বোচ্চ কয়টা partition ছোঁয়?',
    options: [
      { text: '4টা: document-এর partition আর প্রতিটা term-এর index partition', correct: true, explanation: 'ঠিক। কোনো term document-এর partition-এই পড়লে কম হয়।' },
      { text: '1টা', correct: false, explanation: 'সেটা local index।' },
      { text: '3টা', correct: false, explanation: 'Document নিজেও একটা partition-এ লেখা।' },
      { text: 'সব partition', correct: false, explanation: 'শুধু ওই term-গুলোর partition।' },
    ],
  },
  {
    id: 'async',
    question: 'Seller নতুন product যোগ করেই search page-এ গেল, কিন্তু product নেই। এক মিনিট পরে আছে। সম্ভাব্য কারণ?',
    options: [
      { text: 'Global secondary index async ভাবে হালনাগাদ হয়, তাই কিছুক্ষণ পিছিয়ে ছিল', correct: true, explanation: 'ঠিক। প্রতিকার: seller-এর নিজের লেখা ফলের সাথে জুড়ে দেখানো, বা id দিয়ে product page-এ পাঠানো।' },
      { text: 'Local index-এ লেখা হারিয়ে গেছে', correct: false, explanation: 'Local index document-এর সাথে একই transaction-এ বদলায়।' },
      { text: 'Product-টা ভুল partition-এ লেখা হয়েছে', correct: false, explanation: 'তাহলে এক মিনিট পরেও পাওয়া যেত না।' },
      { text: 'Hash function বদলে গেছে', correct: false, explanation: 'Hash বদলালে সব key-ই গোলমাল হতো।' },
    ],
  },
  {
    id: 'fetch',
    question: 'Global index শুধু id রাখে। খোঁজায় 40টা ফল, 8টা partition। Document আনতে গড়ে কয়টা partition?',
    options: [
      { text: 'প্রায় 8টা (8 × (1 − 0.875⁴⁰) ≈ 7.96)', correct: true, explanation: 'ঠিক। তাই listing-এর দরকারি field index-এ রাখা (projection) জরুরি।' },
      { text: '1টা', correct: false, explanation: 'Index পড়া 1টা partition-এ, কিন্তু document-গুলো ছড়ানো।' },
      { text: '5টা', correct: false, explanation: '40 ফল 8 partition-এ প্রায় সবগুলো ছোঁয়।' },
      { text: '40টা', correct: false, explanation: 'Partition আছেই 8টা; একই partition-এর কয়েকটা ফল একসাথে আনা যায়।' },
    ],
  },
  {
    id: 'unique',
    question: 'Users user_id দিয়ে ভাগ, email-এ local unique index। দুজন একই email দিয়ে একসাথে sign up করল। কী হতে পারে?',
    options: [
      { text: 'দুজনের user_id আলাদা partition-এ পড়লে দুই partition-ই "email নেই" দেখে দুটো account খুলে দেয়', correct: true, explanation: 'ঠিক। প্রতিটা partition শুধু নিজের user দেখে; email দিয়ে ভাগ করা global জায়গা লাগে।' },
      { text: 'Database সবসময় দ্বিতীয়জনকে আটকায়', correct: false, explanation: 'আটকায় শুধু দুজন একই partition-এ পড়লে।' },
      { text: 'দুজনেই error পায়', correct: false, explanation: 'কোনো partition-ই অমিল দেখে না।' },
      { text: 'Email দুটো আপনা থেকে মিলে এক account হয়', correct: false, explanation: 'এমন কিছু হয় না।' },
    ],
  },
  {
    id: 'dual-write',
    question: 'Orders user_id দিয়ে ভাগ; app নিজে orders আর orders_by_seller দুটো table-এ পরপর লেখে। সবচেয়ে নিরাপদ উন্নতি?',
    options: [
      { text: 'মূল লেখার সাথে একই local transaction-এ outbox ঘটনা রাখা (বা CDC), আর worker দিয়ে দ্বিতীয় table হালনাগাদ', correct: true, explanation: 'ঠিক। কিছু হারায় না, ক্রম ঠিক থাকে; দাম শুধু একটু দেরি।' },
      { text: 'দুই লেখার মাঝে retry যোগ করা', correct: false, explanation: 'প্রথম লেখার পর crash হলে retry চালানোর কেউ নেই।' },
      { text: 'দ্বিতীয় table আগে লেখা', correct: false, explanation: 'তাতে উল্টো দিকের অমিল হয়।' },
      { text: 'দুই লেখা সমান্তরালে পাঠানো', correct: false, explanation: 'দ্রুত হয়, কিন্তু একটা ব্যর্থ হলে অমিল থেকেই যায়।' },
    ],
  },
];
