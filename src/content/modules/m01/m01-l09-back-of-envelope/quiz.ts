import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'dau-to-qps',
    question: 'রোজ 20 লাখ user আসে, একজন দিনে গড়ে 50টা request পাঠায়। গড় QPS মোটামুটি কত?',
    options: [
      { text: 'প্রায় 1,000 (ঠিক হিসাবে প্রায় 1,157)', correct: true, explanation: 'ঠিক। দিনে 20 লাখ × 50 = 10 কোটি request। দিনে প্রায় 10⁵ সেকেন্ড ধরলে 10⁸ ÷ 10⁵ = 1,000। 86,400 দিয়ে ভাগ করলে 1,157, পার্থক্য প্রায় 14%, যা estimation-এ কিছুই না।' },
      { text: 'প্রায় 10 কোটি', correct: false, explanation: 'এটা দিনে মোট request। প্রতি সেকেন্ডে আনতে দিনের সেকেন্ড দিয়ে ভাগ করতে হয়।' },
      { text: 'প্রায় 70,000', correct: false, explanation: 'এটা দিনের মোট request-কে মিনিট (1,440) দিয়ে ভাগ করলে আসে, মানে প্রতি মিনিটের সংখ্যা।' },
      { text: 'প্রায় 28', correct: false, explanation: 'এটা দিনে মোট user-কে সেকেন্ড দিয়ে ভাগ করা (20 লাখ ÷ 86,400 ≈ 23)। প্রতিজন যে 50টা করে request পাঠায়, সেটা বাদ পড়েছে।' },
    ],
  },
  {
    id: 'why-peak',
    question: 'গড় QPS 1,200। তুমি server-এর সংখ্যা কোন সংখ্যা দিয়ে ঠিক করবে?',
    options: [
      { text: 'Peak QPS দিয়ে, যা log থেকে মাপা বা অনুমান করা গড়ের কয়েক গুণ', correct: true, explanation: 'ঠিক। সন্ধ্যায় বা sale-এর সময় traffic গড়ের অনেক বেশি। গড় দিয়ে server ঠিক করলে ঠিক সেই সময়ে লাইন লাগবে, যখন সবচেয়ে বেশি customer আছে।' },
      { text: 'গড় QPS দিয়ে, কারণ পুরো দিন মিলিয়ে load সেটাই', correct: false, explanation: 'রাত 3টায় 100 আর রাত 9টায় 5,000 হলেও গড় হয়তো 1,200। কিন্তু রাত 9টার 5,000 না সামলালে customer চলে যায়।' },
      { text: 'দিনের মোট request দিয়ে', correct: false, explanation: 'Server-এর ক্ষমতা মাপা হয় প্রতি সেকেন্ডে। মোট সংখ্যা দিয়ে সেকেন্ডের চাপ বোঝা যায় না।' },
      { text: 'সর্বনিম্ন QPS দিয়ে, যাতে খরচ কম থাকে', correct: false, explanation: 'খরচ কমবে, কিন্তু দিনের বেশিরভাগ সময় server overloaded থাকবে।' },
    ],
  },
  {
    id: 'storage',
    question: 'দিনে 10 লাখ নতুন review, প্রতিটা 2 KB। 3টা copy রেখে 5 বছরে কত storage?',
    options: [
      { text: 'প্রায় 11 TB', correct: true, explanation: 'ঠিক। দিনে 10⁶ × 2 KB = 2 GB। বছরে 2 × 365 = 730 GB। 5 বছরে 3,650 GB ≈ 3.65 TB। 3 copy-তে ≈ 11 TB।' },
      { text: 'প্রায় 3.65 TB', correct: false, explanation: 'এটা একটা copy-র হিসাব। প্রশ্নে 3টা copy রাখার কথা, তাই 3 দিয়ে গুণ বাকি।' },
      { text: 'প্রায় 730 GB', correct: false, explanation: 'এটা এক বছরের একটা copy। 5 বছর আর 3 copy দুটোই বাদ পড়েছে।' },
      { text: 'প্রায় 11 PB', correct: false, explanation: 'একক ভুল হয়েছে। 2 KB × 10 লাখ = 2 GB, 2 TB না। একক লিখে লিখে হিসাব করলে এই ভুল ধরা পড়ে।' },
    ],
  },
  {
    id: 'bandwidth-bits',
    question: 'Peak-এ প্রতি সেকেন্ডে 2,000টা response, প্রতিটা 50 KB। Network-এর কত bandwidth লাগবে?',
    options: [
      { text: 'প্রায় 800 Mbps', correct: true, explanation: 'ঠিক। 2,000 × 50 KB = 1,00,000 KB = 100 MB প্রতি সেকেন্ডে। Network bit-এ মাপে, তাই × 8 = 800 Mbps।' },
      { text: 'প্রায় 100 Mbps', correct: false, explanation: '100 MB/s হলো byte-এ। Network-এর লেখা Mbps মানে megabit, তাই 8 দিয়ে গুণ করতে হবে।' },
      { text: 'প্রায় 12.5 Mbps', correct: false, explanation: 'এখানে 8 দিয়ে গুণের বদলে ভাগ করা হয়েছে। Byte থেকে bit-এ গেলে সংখ্যা বাড়ে।' },
      { text: 'প্রায় 800 Gbps', correct: false, explanation: 'একক তিন ঘর বেশি। 100 MB/s মানে 0.1 GB/s, তাই 0.8 Gbps, যা 800 Mbps।' },
    ],
  },
  {
    id: 'servers',
    question: 'Peak 6,000 req/s। Load test-এ একটা server 400 req/s পারে। Server 60%-এর বেশি ব্যস্ত রাখতে চাও না, আর একটা নষ্ট হলেও চালাতে চাও। কয়টা server?',
    options: [
      { text: '26টা', correct: true, explanation: 'ঠিক। ব্যবহারযোগ্য ক্ষমতা = 400 × 0.6 = 240 req/s। 6,000 ÷ 240 = 25। একটা বাড়তি = 26।' },
      { text: '15টা', correct: false, explanation: '6,000 ÷ 400 = 15, মানে প্রতিটা server 100% ব্যস্ত। একটু বাড়তি traffic বা একটা server নষ্ট হলেই latency আকাশ ছোঁবে।' },
      { text: '25টা', correct: false, explanation: '60% সীমা ঠিক আছে, কিন্তু একটা server নষ্ট হলে বাকি 24টা আবার সীমার বাইরে চলে যায়। একটা বাড়তি রাখার কথা প্রশ্নেই আছে।' },
      { text: '9টা', correct: false, explanation: '6,000 × 0.6 ÷ 400 = 9, এখানে 60%-কে উল্টো দিকে লাগানো হয়েছে। কম ব্যস্ত রাখতে চাইলে বেশি server লাগে, কম না।' },
    ],
  },
  {
    id: 'assumptions',
    question: 'Interview-এ estimation শুরু করার আগে সবচেয়ে জরুরি কাজ কোনটা?',
    options: [
      { text: 'অনুমানগুলো জোরে বলা আর লিখে রাখা, যেমন "DAU 30 লাখ ধরছি, একজন দিনে 40টা read"', correct: true, explanation: 'ঠিক। অনুমান লেখা থাকলে interviewer ভুলটা ধরতে পারে, আর একটা সংখ্যা বদলালে কোন ফলাফল বদলাবে তা দুজনেই দেখতে পাও।' },
      { text: 'মাথায় দ্রুত সব হিসাব করে শুধু শেষ উত্তর বলা', correct: false, explanation: 'শেষ সংখ্যা ভুল হলে কোথায় ভুল তা কেউ বুঝবে না। Interviewer তোমার পদ্ধতি দেখতে চায়, শুধু সংখ্যা না।' },
      { text: 'Calculator চেয়ে নেওয়া, যাতে দশমিকের পর তিন ঘর পর্যন্ত নির্ভুল হয়', correct: false, explanation: 'অনুমানই ±50% অনিশ্চিত, সেখানে তিন ঘর দশমিক অর্থহীন। গোল করা সংখ্যায় দ্রুত হিসাবই কাম্য।' },
      { text: 'Interviewer-কে বলা আসল সংখ্যা দিতে, নইলে হিসাব করা যাবে না', correct: false, explanation: 'Interviewer কিছু সংখ্যা দিতে পারেন, কিন্তু বাকিগুলো যুক্তিসঙ্গত অনুমান করাটাই এই অংশের পরীক্ষা।' },
    ],
  },
  {
    id: 'what-matters',
    question: 'Estimation-এ দেখা গেল 5 বছরে storage 110 TB, আর peak bandwidth 0.3 Gbps। এর মানে কী?',
    options: [
      { text: 'Storage-ই আসল চ্যালেঞ্জ: data কয়েকটা machine-এ ভাগ করতে হবে, bandwidth নিয়ে আলাদা মাথা ঘামানোর দরকার নেই', correct: true, explanation: 'ঠিক। Estimation-এর কাজ হলো কোন সংখ্যা design বদলে দেয় তা বের করা। 110 TB একটা database server-এ আরামে আঁটে না, 0.3 Gbps একটা সাধারণ network-ই সামলায়।' },
      { text: 'দুটোই ছোট, এক server-এ সব চলবে', correct: false, explanation: '110 TB, তার ওপর index আর backup, একটা machine-এর disk আর মেরামতের সময়ের জন্য অনেক বেশি।' },
      { text: 'Bandwidth-এর জন্য এখনই CDN লাগবে', correct: false, explanation: '0.3 Gbps সাধারণ cloud server-এর network-এ ঢুকে যায়। CDN-এর কারণ থাকতে পারে (দূরের user), কিন্তু এই সংখ্যা সেই কারণ না।' },
      { text: 'হিসাব ভুল, কারণ storage আর bandwidth একই অনুপাতে বাড়ে', correct: false, explanation: 'Storage জমে বছর ধরে, bandwidth মাপে প্রতি সেকেন্ডের প্রবাহ। ছোট record বহু বছর রাখলে storage বড় হয়, bandwidth ছোট থাকে।' },
    ],
  },
];
