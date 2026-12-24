import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'power-of-two',
    question: '1 GB মোটামুটি কত byte?',
    options: [
      { text: 'প্রায় 100 কোটি (10⁹); ঠিক করে 2³⁰ = 1,07,37,41,824', correct: true, explanation: 'ঠিক। Estimation-এ 1 GB ≈ 10⁹ byte = 100 কোটি ধরলেই চলে। পার্থক্য মাত্র প্রায় 7%।' },
      { text: 'প্রায় 10 লাখ', correct: false, explanation: '10 লাখ = 10⁶, যা মোটামুটি 1 MB।' },
      { text: 'প্রায় 1 লাখ কোটি', correct: false, explanation: '1 লাখ কোটি = 10¹², যা মোটামুটি 1 TB।' },
      { text: 'ঠিক 1,000', correct: false, explanation: '1,000 (বা 1,024) byte হলো 1 KB।' },
    ],
  },
  {
    id: 'bangla-bytes',
    question: '300 অক্ষরের একটা product description। English-এ লিখলে প্রায় 300 byte। বাংলায় লিখলে UTF-8-এ মোটামুটি কত?',
    options: [
      { text: 'প্রায় 900 byte, কারণ বাংলার প্রতিটা অক্ষর (code point) 3 byte', correct: true, explanation: 'ঠিক। "পাঞ্জাবি" শব্দে 8টা code point, 24 byte। Storage, bandwidth আর database index-এর হিসাবে এটা মনে রাখো।' },
      { text: '300 byte, অক্ষর সমান তাই byte সমান', correct: false, explanation: 'UTF-8-এ শুধু ASCII অক্ষর 1 byte। বাংলা অক্ষর Unicode-এর যে অংশে, সেখানে প্রতিটা 3 byte।' },
      { text: '600 byte', correct: false, explanation: '2 byte লাগে কিছু ইউরোপীয় অক্ষরে, যেমন é। বাংলায় 3।' },
      { text: '150 byte, বাংলা ছোট হয়', correct: false, explanation: 'বাংলা শব্দে প্রায়ই বেশি code point লাগে (যুক্তাক্ষর, কার), আর প্রতিটা 3 byte। ছোট হয় না।' },
    ],
  },
  {
    id: 'memory-vs-network',
    question: 'নিচের কোনটা সবচেয়ে ধীর?',
    options: [
      { text: 'Dhaka থেকে US East-এর একটা server-এ একটা request যাওয়া-আসা', correct: true, explanation: 'ঠিক। আলোর গতির সীমাতেই কমপক্ষে প্রায় 125 ms। বাকিগুলো µs বা কয়েক ms-এর ঘরে।' },
      { text: 'SSD থেকে পরপর 1 MB পড়া', correct: false, explanation: 'প্রায় 1 ms (1 GB/সেকেন্ড ধরে)। অন্য মহাদেশের round trip-এর চেয়ে শতাধিক গুণ দ্রুত।' },
      { text: 'একই data center-এ আরেকটা machine-এ যাওয়া-আসা', correct: false, explanation: 'প্রায় 0.5 ms। দূরত্ব কয়েকশো মিটার।' },
      { text: 'RAM থেকে 1 MB পড়া', correct: false, explanation: 'প্রায় 100 µs। Ladder-এর প্রায় মাঝামাঝি।' },
    ],
  },
  {
    id: 'speed-of-light',
    question: 'তোমার server US East-এ, customer Dhaka-য়। TCP connection, TLS আর প্রথম HTTP request মিলে 3টা round trip লাগলে, প্রথম byte আসার আগে কমপক্ষে কত সময়?',
    options: [
      { text: 'প্রায় 375 ms, server যত দ্রুতই হোক', correct: true, explanation: 'ঠিক। প্রতিটা round trip কমপক্ষে প্রায় 125 ms (12,500 km × 2 ÷ 2,00,000 km/s)। 3 × 125 = 375 ms। Singapore-এ রাখলে 3 × 29 = 87 ms।' },
      { text: 'প্রায় 125 ms', correct: false, explanation: 'এটা একটা round trip। Connection তৈরি আর request মিলে কয়েকটা লাগে।' },
      { text: 'প্রায় 10 ms, যদি server-এ ভালো CPU থাকে', correct: false, explanation: 'CPU দূরত্বের সময় কমাতে পারে না। আলোর গতি একটা ভৌত সীমা।' },
      { text: 'বলা যায় না', correct: false, explanation: 'সঠিক সংখ্যা বলা যায় না, কিন্তু সর্বনিম্ন সীমা হিসাব করা যায়, আর সেটাই design-এর জন্য যথেষ্ট।' },
    ],
  },
  {
    id: 'n-plus-one',
    question: 'Product list page একটা loop-এ প্রতিটা product-এর seller আনতে আলাদা query করে, 50 product মানে 50টা query। প্রতিটা 2 ms। কী সমস্যা?',
    options: [
      { text: 'একটার পর একটা চলায় 100 ms শুধু query-তে; একটা query-তে সব seller আনলে প্রায় 2 ms', correct: true, explanation: 'ঠিক। প্রতিটা query-র বড় অংশ network-এর যাওয়া-আসা। 50 বার যাওয়ার বদলে একবার যাও (যেমন WHERE id IN (...) বা MongoDB-তে $in)।' },
      { text: 'কোনো সমস্যা নেই, 2 ms খুব কম', correct: false, explanation: 'একটা 2 ms কম, কিন্তু 50টা একটার পর একটা 100 ms, যা পুরো page budget-এর অর্ধেক।' },
      { text: 'Database-এর disk বদলাতে হবে', correct: false, explanation: 'সমস্যা query-র সংখ্যা আর যাওয়া-আসায়, disk-এ না।' },
      { text: 'Server-এর RAM বাড়াতে হবে', correct: false, explanation: 'RAM network-এর যাওয়া-আসার সময় কমায় না।' },
    ],
  },
  {
    id: 'image-size',
    question: 'একটা 1 MB product ছবি 10 Mbps mobile connection-এ নামাতে মোটামুটি কত সময়?',
    options: [
      { text: 'প্রায় 0.8 সেকেন্ড', correct: true, explanation: 'ঠিক। 1 MB = 8 Mb (megabit)। 8 ÷ 10 = 0.8 সেকেন্ড। ছবি 200 KB-তে ছোট করলে প্রায় 0.16 সেকেন্ড।' },
      { text: 'প্রায় 0.1 সেকেন্ড', correct: false, explanation: 'Byte আর bit-এর পার্থক্য ভুলে গেলে এমন আসে। Network-এর গতি bit-এ, file-এর আকার byte-এ; 8 দিয়ে গুণ করতে হয়।' },
      { text: 'প্রায় 8 সেকেন্ড', correct: false, explanation: '8 Mb ÷ 10 Mbps = 0.8, 8 না।' },
      { text: 'প্রায় 10 সেকেন্ড', correct: false, explanation: 'এটা 10 গুণের বেশি ভুল।' },
    ],
  },
  {
    id: 'memorize',
    question: 'Latency-র সংখ্যাগুলো কতটা নিখুঁত মনে রাখা দরকার?',
    options: [
      { text: 'ঘর (order of magnitude) আর তুলনা মনে রাখাই যথেষ্ট: RAM ns-এ, SSD µs-এ, অন্য দেশ দশ-শত ms-এ', correct: true, explanation: 'ঠিক। Hardware বদলায়, সঠিক সংখ্যা বদলায়। কিন্তু কোনটা কোনটার চেয়ে প্রায় কত গুণ ধীর, সেটা design সিদ্ধান্তে কাজে লাগে।' },
      { text: 'প্রতিটা সংখ্যা দশমিক পর্যন্ত মুখস্থ', correct: false, explanation: 'আজকের সঠিক সংখ্যা কাল বদলে যাবে, আর এক machine থেকে আরেকটায় কয়েক গুণ আলাদা।' },
      { text: 'মনে রাখার দরকার নেই, সব সময় benchmark চালাবে', correct: false, explanation: 'Design-এর শুরুতে বা interview-এ benchmark চালানোর সময় থাকে না। আন্দাজ দিয়েই ঠিক দিকে যেতে হয়।' },
      { text: 'শুধু network-এর সংখ্যা জরুরি', correct: false, explanation: 'Memory বনাম disk-এর তুলনাও cache, database design-এ সমান জরুরি।' },
    ],
  },
];
