import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'internal-keys',
    question: 'B-tree-র root বা internal page-এর key-গুলোর কাজ কী?',
    options: [
      { text: 'সীমানা হিসেবে বলা, খোঁজার key কোন child page-এর range-এ পড়ে', correct: true, explanation: 'ঠিক। যেমন সীমানা 40 | 60 হলে 47 খুঁজতে মাঝের child-এ নামতে হয়। আসল key আর মান থাকে leaf-এ।' },
      { text: 'প্রতিটা key-র আসল মান রাখা', correct: false, explanation: 'B+ tree-তে মান থাকে শুধু leaf-এ; উপরের page শুধু পথ দেখায়।' },
      { text: 'সবচেয়ে বেশি খোঁজা key-গুলো cache করা', correct: false, explanation: 'Internal page কোনো cache না; এর key ঠিক হয় split-এর সময়, কতবার খোঁজা হলো তা দিয়ে না।' },
      { text: 'Disk-এ পরের page কোথায় সেটা ক্রমে বলা', correct: false, explanation: 'পাশের page-এর ঠিকানা রাখে leaf-গুলো (range-এর জন্য); internal page-এর key সীমানা।' },
    ],
  },
  {
    id: 'depth',
    question: '1 কোটি key-র একটা B-tree index সাধারণত কত level গভীর হয়, আর কেন?',
    options: [
      { text: 'প্রায় 3 level, কারণ এক page-এ কয়েকশো child ধরে, তাই প্রতি level-এ ধারণক্ষমতা কয়েকশো গুণ বাড়ে', correct: true, explanation: 'ঠিক। হিসাব 2: branching factor 358, তাই 27,933টা leaf, 79টা internal, 1টা root।' },
      { text: 'প্রায় 24 level, কারণ log₂(1 কোটি) ≈ 24', correct: false, explanation: 'সেটা binary tree বা binary search-এর হিসাব, যেখানে প্রতি ধাপে 2 ভাগ। B-tree প্রতি ধাপে কয়েকশো ভাগ করে।' },
      { text: 'Key-এর সংখ্যার সমান হারে বাড়ে', correct: false, explanation: 'গভীরতা বাড়ে log হারে: key 358 গুণ বাড়লে মাত্র এক level।' },
      { text: 'সবসময় ঠিক 1 level, কারণ সব key এক page-এ', correct: false, explanation: '8 KB-র এক page-এ কয়েকশো entry ধরে, কোটি না।' },
    ],
  },
  {
    id: 'split',
    question: 'একটা ভরা leaf page-এ নতুন key ঢোকালে কী হয়?',
    options: [
      { text: 'Page দুই ভাগ হয়, ডান অর্ধেক নতুন page-এ যায়, আর parent-এ নতুন page-এর ঠিকানা আর সীমানা যোগ হয়', correct: true, explanation: 'ঠিক। Parent-ও ভরা থাকলে সেটাও ভাগ হয়, আর এভাবে root পর্যন্ত যেতে পারে।' },
      { text: 'Key-টা একটা overflow file-এ যায়, পরে compaction মেলায়', correct: false, explanation: 'এটা LSM-ধাঁচের চিন্তা; B-tree জায়গায় page ভাগ করে।' },
      { text: 'পুরো tree নতুন করে বানানো হয়', correct: false, explanation: 'শুধু ভরা page আর তার উপরের পথের কয়েকটা page বদলায়।' },
      { text: 'Leaf-এর নিচে একটা নতুন level যোগ হয়', correct: false, explanation: 'B-tree নিচে বাড়ে না; root ভাগ হলে উপরে নতুন root বসে, তাই সব leaf একই গভীরতায় থাকে।' },
    ],
  },
  {
    id: 'grow-up',
    question: 'B-tree উপরে বাড়ে (root ভাগ হয়ে নতুন root), নিচে না। এর ফল কী?',
    options: [
      { text: 'সব leaf সবসময় root থেকে সমান দূরে, তাই যেকোনো key খুঁজতে সমান সংখ্যক page পড়তে হয়', correct: true, explanation: 'ঠিক। একেই বলে balanced। Lab-এ যেকোনো key খুঁজলে পথের দৈর্ঘ্য tree-র উচ্চতার সমান।' },
      { text: 'Root page কখনো বদলায় না', correct: false, explanation: 'Root-ও split-এ বদলায়, আর root ভাগ হলে নতুন root আসে।' },
      { text: 'নতুন key সবসময় root-এ বসে', correct: false, explanation: 'নতুন key সবসময় leaf-এ বসে; root-এ শুধু সীমানা ওঠে।' },
      { text: 'Range query চলে না', correct: false, explanation: 'Range চলে leaf-এর পাশের ঠিকানা দিয়ে; উপরে বাড়ার সাথে এর সম্পর্ক নেই।' },
    ],
  },
  {
    id: 'wal',
    question: 'B-tree-তে WAL কেন লাগে?',
    options: [
      { text: 'একটা split-এ কয়েকটা page লিখতে হয়; মাঝপথে crash হলে tree ভাঙা থাকত (orphan page, হারানো key)। আগে বদলটা log-এ লিখে রাখলে restart-এ আবার চালিয়ে tree ঠিক করা যায়', correct: true, explanation: 'ঠিক। Code sample 3-এ WAL ছাড়া 30 আর 40 হারিয়েছে, WAL দিয়ে replay-তে সব ফিরেছে।' },
      { text: 'Range query দ্রুত করতে', correct: false, explanation: 'Range-এর জন্য লাগে leaf-এর পাশের ঠিকানা, WAL না।' },
      { text: 'Memtable crash থেকে বাঁচাতে', correct: false, explanation: 'সেটা LSM-tree-তে WAL-এর কাজ। B-tree-তে memtable নেই; WAL সেখানে page-এর বদল বাঁচায়।' },
      { text: 'Index-এর মাপ কমাতে', correct: false, explanation: 'WAL বরং বাড়তি লেখা; এর কাজ crash-এর পর সঠিক অবস্থা।' },
    ],
  },
  {
    id: 'latch',
    question: 'Latch আর transaction lock-এর পার্থক্য কী?',
    options: [
      { text: 'Latch database-এর ভেতরে এক page-এর এক মুহূর্তের কাজ রক্ষা করে আর তোমার code দেখে না; transaction lock পুরো transaction জুড়ে row বা data রক্ষা করে', correct: true, explanation: 'ঠিক। Latch থাকে microsecond-এর জন্য; দুই user-এর একই seat book করার সংঘর্ষ সামলায় transaction lock।' },
      { text: 'দুটো একই জিনিস, শুধু নাম আলাদা', correct: false, explanation: 'কাজ, সময়কাল আর কে দেখে, সব আলাদা।' },
      { text: 'Latch শুধু LSM-tree-তে লাগে', correct: false, explanation: 'Latch সবচেয়ে বেশি লাগে B-tree-তে, কারণ page জায়গায় বদলায়। LSM-এ file বদলায় না বলে এই ঝামেলা কম।' },
      { text: 'Latch disk-এ লেখা থাকে, lock memory-তে', correct: false, explanation: 'Latch memory-র page-এর ওপর হালকা lock; disk-এ লেখা হয় না।' },
    ],
  },
  {
    id: 'cost',
    question: 'একটা table-এ 6টা index। Insert ধীর হয়ে গেছে। সবচেয়ে সম্ভাব্য কারণ কী?',
    options: [
      { text: 'প্রতিটা insert 6টা আলাদা B-tree-তে key ঢোকায়, প্রতিটায় page লেখা, কখনো split আর WAL', correct: true, explanation: 'ঠিক। Index খোঁজা দ্রুত করে, কিন্তু প্রতিটা লেখার খরচ বাড়ায়। যে index কোনো query ব্যবহার করে না, সেটা শুধু খরচ।' },
      { text: 'Index বেশি হলে খোঁজা ধীর হয়', correct: false, explanation: 'খোঁজা ধীর হয় না; খরচ বাড়ে লেখায়।' },
      { text: 'B-tree-র level 6 হয়ে গেছে', correct: false, explanation: 'Index-এর সংখ্যা আর একটা index-এর গভীরতা আলাদা ব্যাপার।' },
      { text: 'Full table scan হচ্ছে', correct: false, explanation: 'Insert-এ খোঁজা লাগে না; সমস্যা প্রতিটা index আপডেট করা।' },
    ],
  },
];
