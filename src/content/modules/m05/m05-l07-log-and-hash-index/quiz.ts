import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'append-get',
    question: 'সবচেয়ে সরল database-এ dbSet file-এর শেষে লাইন যোগ করে। একই key তিনবার লেখা হলে dbGet কী করে?',
    options: [
      { text: 'পুরো file পড়ে ওই key-র শেষ লাইনের মান দেয়; আগের দুটো লাইন file-এ থেকেই যায়', correct: true, explanation: 'ঠিক। Append-only মানে পুরোনো লাইন বদলায় না; সবচেয়ে নতুন মানটাই আসল।' },
      { text: 'প্রথম লাইনের মান দেয়', correct: false, explanation: 'প্রথমটা সবচেয়ে পুরোনো মান; শেষটাই বর্তমান।' },
      { text: 'dbSet পুরোনো লাইন মুছে দেয়, তাই একটাই লাইন থাকে', correct: false, explanation: 'dbSet শুধু যোগ করে, কিছু মোছে না। Code sample 1-এ product:7-এর দুটো লাইনই আছে।' },
      { text: 'Error দেয়, কারণ key একাধিকবার আছে', correct: false, explanation: 'একাধিকবার থাকা স্বাভাবিক; নিয়ম হলো শেষটা নাও।' },
    ],
  },
  {
    id: 'index-tradeoff',
    question: 'Database কেন নিজে থেকে প্রতিটা column-এ index বানিয়ে দেয় না?',
    options: [
      { text: 'প্রতিটা index প্রতিটা লেখায় বাড়তি কাজ আর জায়গা নেয়; তাই app কোন প্রশ্ন বেশি করে জেনে developer বাছে', correct: true, explanation: 'ঠিক। Index পড়া দ্রুত করে কিন্তু লেখা ধীর করে; অপ্রয়োজনীয় index শুধু দাম।' },
      { text: 'Index বানালে query-র উত্তর বদলে যায়', correct: false, explanation: 'Index উত্তর বদলায় না, শুধু গতি।' },
      { text: 'একটা table-এ একটার বেশি index রাখা যায় না', correct: false, explanation: 'অনেক index রাখা যায়; প্রশ্ন হলো দাম আর লাভ।' },
      { text: 'Index শুধু memory-তে থাকে, তাই crash-এ হারায়', correct: false, explanation: 'অনেক index disk-এ থাকে (যেমন B-tree)। আর হারালেও মূল data থেকে আবার বানানো যায়, কারণ index মূল data থেকে তৈরি।' },
    ],
  },
  {
    id: 'hash-offset',
    question: 'Hash index-এ key-র পাশে কী লেখা থাকে, আর খুঁজতে disk থেকে কতটুকু পড়তে হয়?',
    options: [
      { text: 'Data file-এ ওই key-র শেষ record কোন byte থেকে শুরু (offset); সেখানে গিয়ে শুধু সেই একটা record পড়া', correct: true, explanation: 'ঠিক। Code sample 2-এ 3.5 MB file থেকে product:5-এর জন্য মাত্র 33 byte পড়া হয়েছে।' },
      { text: 'Key-র মান নিজেই, তাই disk-এ যেতেই হয় না', correct: false, explanation: 'তাহলে সব মান memory-তে লাগত। Hash map-এ শুধু offset; মান disk-এ থাকে, তাই মান memory-র চেয়ে বড় হতে পারে।' },
      { text: 'Key-র সব পুরোনো মানের offset; সবগুলো পড়তে হয়', correct: false, explanation: 'শুধু শেষ record-এর offset রাখা হয়; নতুন লেখায় পুরোনোটা বদলে দেওয়া হয়।' },
      { text: 'Segment-এর নাম; পুরো segment পড়তে হয়', correct: false, explanation: 'Segment-এর ভেতরের সঠিক byte পর্যন্ত জানা থাকে, তাই পুরো segment পড়তে হয় না।' },
    ],
  },
  {
    id: 'compaction',
    question: 'Compaction আর merge কী করে?',
    options: [
      { text: 'পুরোনো frozen segment-গুলো থেকে প্রতিটা key-র শুধু শেষ মান নিয়ে নতুন একটা ছোট segment লেখে, tombstone-সহ বাতিল record ফেলে, তারপর পুরোনো file মোছে', correct: true, explanation: 'ঠিক। Code sample 3-এ 26,868 record থেকে 1,917, আর সব মান অপরিবর্তিত।' },
      { text: 'Active segment-এর ভেতরে record জায়গায় বদলে দেয়', correct: false, explanation: 'Compaction frozen segment নিয়ে নতুন file লেখে; কোনো segment জায়গায় বদলায় না, আর active segment-এ লেখা চলতে থাকে।' },
      { text: 'Data compress করে zip বানায়', correct: false, explanation: 'এটা বাতিল record ফেলে দেওয়া, compression না।' },
      { text: 'চলার সময় database-এ পড়া-লেখা বন্ধ রাখে', correct: false, explanation: 'Background thread-এ চলে; পুরোনো segment থেকে পড়া আর active segment-এ লেখা চলতেই থাকে।' },
    ],
  },
  {
    id: 'tombstone',
    question: 'Append-only log-এ একটা key মুছলে সাথে সাথে কী হয়?',
    options: [
      { text: 'একটা tombstone record শেষে যোগ হয়; খুঁজলে আগে সেটা পাওয়া যায় তাই উত্তর "নেই"; পুরোনো মান থেকে যায় compaction পর্যন্ত', correct: true, explanation: 'ঠিক। জায়গা ফেরত আসে compaction-এর পরে, delete-এর সময় না।' },
      { text: 'পুরোনো সব record সাথে সাথে disk থেকে মুছে যায়', correct: false, explanation: 'Frozen segment বদলায় না; পুরোনো record compaction-এর সময় বাদ পড়ে।' },
      { text: 'Hash map থেকে key সরিয়ে দিলেই যথেষ্ট', correct: false, explanation: 'তাহলে restart-এর পর log পড়ে hash map আবার বানালে পুরোনো মান ফিরে আসবে। Tombstone-টা log-এই থাকতে হবে।' },
      { text: 'মোছা যায় না', correct: false, explanation: 'যায়, tombstone দিয়ে।' },
    ],
  },
  {
    id: 'crash-checksum',
    question: 'Record লেখার মাঝখানে বিদ্যুৎ চলে গেল। Restart-এর পর database কীভাবে বোঝে শেষ record ভাঙা?',
    options: [
      { text: 'প্রতিটা record-এর সাথে রাখা checksum আবার হিসাব করে মেলায়; না মিললে (বা record অসম্পূর্ণ হলে) সেটা বাদ দিয়ে কেটে ফেলে', correct: true, explanation: 'ঠিক। Code sample 2-এ 20 byte-এর ভাঙা record বাদ গেছে, আর আগের সঠিক মান ফিরে এসেছে।' },
      { text: 'Hash map দেখে, কারণ hash map crash-এও থাকে', correct: false, explanation: 'Hash map memory-তে, crash-এ সেটাই আগে হারায়।' },
      { text: 'বুঝতে পারে না; ভাঙা record-ও ঠিক হিসেবে পড়ে', correct: false, explanation: 'Checksum না থাকলে এটাই হতো, আর এজন্যই checksum রাখা হয়।' },
      { text: 'পুরো file মুছে নতুন করে শুরু করে', correct: false, explanation: 'আগের সব record ঠিক আছে; শুধু শেষের ভাঙা অংশ বাদ যায়।' },
    ],
  },
  {
    id: 'limits',
    question: 'নিচের কোন কাজে hash index ভালো না?',
    options: [
      { text: '"order:20261201 থেকে order:20261231 পর্যন্ত সব key" খোঁজা', correct: true, explanation: 'ঠিক। Hash পাশাপাশি key-কে এলোমেলো জায়গায় পাঠায়, তাই range পড়তে প্রতিটা key আলাদা করে খুঁজতে হয়।' },
      { text: '50,000 product-এর view count, দিনে 20 লাখবার বদলানো', correct: false, explanation: 'এটাই hash index-এর আদর্শ কাজ: key কম, বদল অনেক।' },
      { text: 'Session id দিয়ে session খোঁজা', correct: false, explanation: 'একটা নির্দিষ্ট key দিয়ে খোঁজা: hash index-এ একটা disk read।' },
      { text: 'একটা key-র মান বারবার update করা', correct: false, explanation: 'প্রতিটা update একটা সস্তা append আর hash map-এ offset বদল।' },
    ],
  },
];
