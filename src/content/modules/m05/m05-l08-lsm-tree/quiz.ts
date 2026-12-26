import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'sparse',
    question: 'SSTable-এ কেন প্রতিটা key memory-তে রাখতে হয় না?',
    options: [
      { text: 'File key ধরে সাজানো, তাই কিছু দূরে দূরে key-র offset জানলেই বাকি key তাদের মাঝে খুঁজে নেওয়া যায়', correct: true, explanation: 'ঠিক। Code sample 1-এ 1,00,000 record-এ sparse index মাত্র 681টা entry; একটা খোঁজায় একটা 4 KB block পড়া।' },
      { text: 'SSTable সবসময় memory-তে থাকে', correct: false, explanation: 'SSTable disk-এ থাকে; memory-তে শুধু sparse index আর Bloom filter।' },
      { text: 'Bloom filter সব key-র offset রাখে', correct: false, explanation: 'Bloom filter কোনো offset রাখে না; শুধু "নিশ্চিত নেই" বা "হয়তো আছে" বলে।' },
      { text: 'প্রতিটা key-র hash থেকে offset হিসাব করা যায়', correct: false, explanation: 'Record-এর মাপ ভিন্ন, তাই hash থেকে offset বের হয় না; সাজানো ক্রমই আসল সুবিধা।' },
    ],
  },
  {
    id: 'write-path',
    question: 'LSM-tree-তে একটা লেখা আসলে প্রথমে কোথায় কোথায় যায়?',
    options: [
      { text: 'আগে disk-এর WAL-এর শেষে, তারপর memory-র memtable-এ; SSTable-এ যায় পরে, flush-এর সময়', correct: true, explanation: 'ঠিক। WAL crash থেকে বাঁচায়, memtable সাজিয়ে রাখে, flush একটানা লেখে।' },
      { text: 'সাথে সাথে সঠিক SSTable-এর সঠিক জায়গায়', correct: false, explanation: 'SSTable অপরিবর্তনীয়; তার মাঝখানে কিছু ঢোকানো হয় না।' },
      { text: 'শুধু memtable-এ; disk-এ কিছু লেখা হয় না flush পর্যন্ত', correct: false, explanation: 'তাহলে crash-এ সাম্প্রতিক লেখা হারাত; তাই WAL।' },
      { text: 'আগে Bloom filter-এ', correct: false, explanation: 'Bloom filter বানানো হয় SSTable তৈরির সময়, তার key দিয়ে; লেখার পথের প্রথম ধাপ না।' },
    ],
  },
  {
    id: 'wal-discard',
    question: 'Memtable flush হয়ে SSTable হওয়ার পর তার WAL ফেলে দেওয়া যায় কেন?',
    options: [
      { text: 'WAL-এর একমাত্র কাজ crash-এ memtable ফিরিয়ে আনা; memtable-এর data এখন SSTable হয়ে disk-এ নিরাপদ', correct: true, explanation: 'ঠিক। Code sample 2-এ flush-এর পর WAL খালি হয়, পরের লেখাগুলো নতুন WAL-এ জমে।' },
      { text: 'WAL সাজানো না, তাই কাজের না', correct: false, explanation: 'সাজানো না হওয়াটা সমস্যা না; crash-এ আবার চালাতে আসার ক্রমই যথেষ্ট।' },
      { text: 'SSTable WAL-এর একটা copy', correct: false, explanation: 'SSTable memtable থেকে বানানো, সাজানো আর প্রতি key একবার; WAL-এ একই key বহুবার থাকতে পারে।' },
      { text: 'ফেলা যায় না, চিরকাল রাখতে হয়', correct: false, explanation: 'রাখলে disk শুধু শুধু ভরত।' },
    ],
  },
  {
    id: 'bloom-meaning',
    question: 'একটা SSTable-এর Bloom filter একটা key-র জন্য "হয়তো আছে" বলল। এর মানে কী?',
    options: [
      { text: 'Key থাকতেও পারে, না-ও পারে; নিশ্চিত হতে SSTable থেকে block পড়ে দেখতে হবে', correct: true, explanation: 'ঠিক। "হয়তো" কখনো ভুল হয় (false positive)। শুধু "নেই" নিশ্চিত।' },
      { text: 'Key নিশ্চিতভাবে আছে', correct: false, explanation: 'অন্য key-গুলো কাকতালীয়ভাবে একই bit-গুলো 1 করে থাকতে পারে।' },
      { text: 'Key নিশ্চিতভাবে নেই', correct: false, explanation: 'সেটা filter বলে যখন কোনো একটা bit 0 থাকে।' },
      { text: 'Key মুছে ফেলা হয়েছে', correct: false, explanation: 'মুছে ফেলা বোঝায় tombstone; Bloom filter মান বা অবস্থা জানে না।' },
    ],
  },
  {
    id: 'missing-key',
    question: '10টা SSTable আছে, Bloom filter নেই। Database-এ নেই এমন একটা key খুঁজতে কী হবে?',
    options: [
      { text: 'Memtable আর 10টা SSTable সবই দেখতে হবে, সবচেয়ে পুরোনোটা পর্যন্ত, তবেই নিশ্চিত হওয়া যাবে যে নেই', correct: true, explanation: 'ঠিক। হিসাব 3-এ এটা 10টা read, প্রায় 1 ms; Bloom filter দিয়ে গড়ে 0.082 read।' },
      { text: 'সবচেয়ে নতুন SSTable দেখলেই যথেষ্ট', correct: false, explanation: 'পুরোনো SSTable-এ key থাকতে পারে; না দেখে "নেই" বলা যায় না।' },
      { text: 'Sparse index দেখেই বলা যায় নেই, কোনো disk read লাগে না', correct: false, explanation: 'Sparse index শুধু কোন block-এ খুঁজতে হবে বলে; block পড়ে দেখতেই হয়।' },
      { text: 'Compaction চালাতে হবে আগে', correct: false, explanation: 'খোঁজার জন্য compaction লাগে না; compaction file কমায়, তাই পরে খোঁজা সস্তা হয়।' },
    ],
  },
  {
    id: 'merge',
    question: 'দুটো SSTable-এ একই key আছে: পুরোনোটায় p4 = 1, নতুনটায় p4 = tombstone। Compaction-এর পর কী থাকবে?',
    options: [
      { text: 'p4 পুরোপুরি বাদ: নতুন মান (tombstone) জেতে, আর tombstone ও তার আড়ালের পুরোনো মান দুটোই ফেলা হয়', correct: true, explanation: 'ঠিক, যখন মেলানো file-গুলোর চেয়ে পুরোনো আর কোনো file নেই। Video-র compaction scene-এ ঠিক এটাই।' },
      { text: 'p4 = 1, কারণ পুরোনো মান আগে লেখা হয়েছিল', correct: false, explanation: 'নতুন file-এর মান সবসময় জেতে।' },
      { text: 'দুটোই থাকবে', correct: false, explanation: 'SSTable-এ প্রতি key একবারই থাকে; compaction সেটাই নিশ্চিত করে।' },
      { text: 'Compaction ভুল দেবে, কারণ একই key দুবার', correct: false, explanation: 'একই key কয়েকটা file-এ থাকা স্বাভাবিক; নিয়ম হলো নতুনটা রাখো।' },
    ],
  },
  {
    id: 'compaction-strategy',
    question: 'Size-tiered আর leveled compaction-এর মূল পার্থক্য কী?',
    options: [
      { text: 'Size-tiered কাছাকাছি মাপের file মিলিয়ে বড় file বানায়, লেখায় সস্তা কিন্তু বড় merge-এ অনেক বাড়তি disk; leveled ছোট ছোট range-এ স্তর ধরে মেলায়, পড়া আর জায়গায় ভালো কিন্তু বেশি বার নতুন করে লেখে', correct: true, explanation: 'ঠিক। হিসাব 4: size-tiered-এ 100 GB merge-এ সাময়িকভাবে প্রায় 200 GB।' },
      { text: 'Size-tiered tombstone রাখে, leveled ফেলে', correct: false, explanation: 'দুটোই শেষ পর্যন্ত tombstone ফেলে; পার্থক্য কখন আর কোন file মেলানো হয়।' },
      { text: 'Leveled শুধু memory-তে চলে', correct: false, explanation: 'দুটোই disk-এর SSTable মেলায়।' },
      { text: 'কোনো পার্থক্য নেই, শুধু নাম আলাদা', correct: false, explanation: 'disk-এর জায়গা, পড়ার খরচ আর লেখার পরিমাণে বড় পার্থক্য।' },
    ],
  },
];
