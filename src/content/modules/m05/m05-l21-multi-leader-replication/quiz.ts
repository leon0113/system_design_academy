import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'when',
    question: 'কোন পরিস্থিতিতে multi-leader replication সবচেয়ে কম মানায়?',
    options: [
      { text: 'একটা data center-এর ভেতরে, শুধু লেখার গতি একটু বাড়াতে', correct: true, explanation: 'ঠিক। সেখানে latency কম আর network ভালো, তাই লাভ সামান্য কিন্তু conflict-এর জটিলতা পুরোটাই।' },
      { text: 'দুই মহাদেশে দুটো data center, দুই জায়গায় অনেক user লেখে', correct: false, explanation: 'এটাই প্রধান ব্যবহার: লেখা কাছে, আর link গেলেও প্রতিটা data center চলে।' },
      { text: 'Internet ছাড়াও চলতে হবে এমন mobile app', correct: false, explanation: 'প্রতিটা device-এর local database একটা leader; এটা multi-leader-এর চরম রূপ।' },
      { text: 'কয়েকজন একসাথে একটা document edit করে', correct: false, explanation: 'প্রতিটা browser-এর copy-তে বদল আগে বসে, পরে অন্যদের কাছে যায়; এটাও multi-leader-এর মতো।' },
    ],
  },
  {
    id: 'sync-detect',
    question: 'Conflict সাথে সাথে ধরার জন্য লেখা সব leader-এ পৌঁছানো পর্যন্ত অপেক্ষা করলে কী হয়?',
    options: [
      { text: 'Multi-leader-এর মূল সুবিধা চলে যায়; তাহলে single-leader নেওয়াই ভালো', correct: true, explanation: 'ঠিক। সুবিধাটা ছিল প্রতিটা leader স্বাধীনভাবে আর দ্রুত লেখা নেবে; সবার অপেক্ষা করলে সেটা নেই।' },
      { text: 'Conflict চিরকালের জন্য বন্ধ, কোনো খরচ ছাড়া', correct: false, explanation: 'খরচ: প্রতিটা লেখা দূরের leader-দের round trip পর্যন্ত অপেক্ষা করে, আর link গেলে লেখা থামে।' },
      { text: 'লেখা আরও দ্রুত হয়', correct: false, explanation: 'বরং ধীর: সবচেয়ে দূরের leader-এর উত্তর লাগে।' },
      { text: 'LWW আর লাগবে না, কিন্তু অন্য কিছু বদলায় না', correct: false, explanation: 'মূল পরিবর্তন হলো latency আর বিচ্ছিন্নতায় টিকে থাকা, দুটোই হারায়।' },
    ],
  },
  {
    id: 'avoid',
    question: 'Home region দিয়ে conflict এড়ানো হয়েছে। কোন ঘটনায় তবু conflict হতে পারে?',
    options: [
      { text: 'Frankfurt বন্ধ হয়ে তার user-দের Singapore-এ পাঠানো হলো, আর Frankfurt-এর কিছু লেখা তখনো Singapore-এ পৌঁছায়নি', correct: true, explanation: 'ঠিক। Frankfurt ফিরলে সেই জমা লেখা Singapore-এ হওয়া নতুন লেখার সাথে সংঘাতে পড়ে।' },
      { text: 'Singapore-এর একজন user দুবার নিজের cart বদলাল', correct: false, explanation: 'দুটো লেখাই একই leader-এ, ক্রমে বসে; কোনো conflict নেই।' },
      { text: 'ইউরোপের user ইউরোপের product page পড়ল', correct: false, explanation: 'পড়ায় conflict হয় না।' },
      { text: 'Frankfurt-এর replica-য় lag বাড়ল', correct: false, explanation: 'Lag মানে পুরোনো data দেখা, কিন্তু লেখা তবু এক leader-এ।' },
    ],
  },
  {
    id: 'converge',
    question: 'প্রতিটা leader লেখা যে ক্রমে পায় সেই ক্রমে বসায়, কোনো conflict নিয়ম নেই। দুই admin একসাথে title বদলালে কী হবে?',
    options: [
      { text: 'Singapore-এ একটা title, Frankfurt-এ অন্যটা, আর কখনো মিলবে না', correct: true, explanation: 'ঠিক। প্রতিটা leader-এ শেষে আসা লেখা আলাদা। তাই convergent সমাধান বাধ্যতামূলক।' },
      { text: 'দুই leader একসময় নিজে থেকে মিলে যাবে', correct: false, explanation: 'আর কোনো লেখা না এলে কিছুই বদলাবে না; তারা আলাদাই থাকবে।' },
      { text: 'Database error দেবে', correct: false, explanation: 'দুটো লেখাই সফল হয়েছে; কোনো error নেই।' },
      { text: 'দুই title জুড়ে যাবে', correct: false, explanation: 'সেটা একটা ইচ্ছাকৃত নিয়ম (মেলানো), নিজে থেকে হয় না।' },
    ],
  },
  {
    id: 'lww-clock',
    question: 'Frankfurt-এর ঘড়ি 300 ms পিছিয়ে। Admin B Singapore-এর title দেখে 250 ms পরে বানান ঠিক করল। LWW-তে কী টেকে?',
    options: [
      { text: 'ভুল বানানের পুরোনো title, কারণ B-এর stamp −50 ms, Singapore-এর 0 ms', correct: true, explanation: 'ঠিক। LWW আসল ক্রম জানে না, শুধু timestamp তুলনা করে। এটা conflict-ও ছিল না, তবু পরের লেখা হারাল।' },
      { text: 'B-এর ঠিক করা title, কারণ সেটা পরে হয়েছে', correct: false, explanation: 'আসল সময়ে পরে, কিন্তু ঘড়ির ভুলে stamp ছোট।' },
      { text: 'দুটোই, কারণ LWW sibling রাখে', correct: false, explanation: 'LWW একটা রাখে, বাকিগুলো ফেলে দেয়।' },
      { text: 'Database conflict জানিয়ে admin-কে জিজ্ঞেস করবে', correct: false, explanation: 'LWW চুপচাপ মেটায়, কাউকে জিজ্ঞেস করে না।' },
    ],
  },
  {
    id: 'subtle',
    question: 'একটা pickup slot-এ একজনই। দুই leader-এ দুজন একই slot book করল, প্রত্যেকে আগে check করেছিল "slot খালি"। এটা কোন ধরনের সমস্যা?',
    options: [
      { text: 'Write skew-এর মতো সূক্ষ্ম conflict: দুটো আলাদা row, কোনো field-এ সংঘাত নেই, তবু নিয়ম ভাঙা', correct: true, explanation: 'ঠিক। Field ধরে conflict খোঁজা নিয়ম এটা দেখবে না। এমন data একটা নির্দিষ্ট leader-এ লেখো।' },
      { text: 'সাধারণ field conflict, LWW ঠিক করে দেবে', correct: false, explanation: 'দুটো আলাদা row, তাই LWW-এর তুলনা করার মতো কিছুই নেই; দুটোই থেকে যাবে।' },
      { text: 'Replication lag, অপেক্ষা করলে ঠিক হবে', correct: false, explanation: 'অপেক্ষা করলে দুটো booking-ই সবখানে দেখা যাবে; নিয়ম ভাঙাই থাকবে।' },
      { text: 'কোনো সমস্যা না, কারণ দুই leader আলাদা', correct: false, explanation: 'Slot একটাই, তাই এটা ব্যবসার নিয়ম ভাঙা।' },
    ],
  },
  {
    id: 'topology',
    question: 'চারটা leader circular topology-তে। একটা node নষ্ট হলে কী হয়?',
    options: [
      { text: 'তার পরের node-গুলো অন্যদের লেখা পায় না, পথ বদলানো পর্যন্ত; প্রায়ই হাতে বদলাতে হয়', correct: true, explanation: 'ঠিক। Circular-এ প্রতিটা node এক একটা single point of failure। All-to-all-এ লেখা অন্য পথে যায়।' },
      { text: 'কিছুই না, লেখা উল্টো দিকে ঘুরে যায়', correct: false, explanation: 'Circular এক দিকেই পাঠায়; নিজে থেকে উল্টো পথ নেই।' },
      { text: 'সব node লেখা নেওয়া বন্ধ করে', correct: false, explanation: 'প্রতিটা leader লেখা নেয়, শুধু ছড়ানো আটকে যায়।' },
      { text: 'লেখা চিরকাল ঘুরতে থাকে', correct: false, explanation: 'Loop ঠেকায় node id; আর এখানে সমস্যা উল্টো: লেখা পৌঁছায়ই না।' },
    ],
  },
];
