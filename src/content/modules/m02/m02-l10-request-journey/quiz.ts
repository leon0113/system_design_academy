import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'order',
    question: 'Customer প্রথমবার https://shop.example.com খুলছে। নিচের কোন ক্রমটা ঠিক?',
    options: [
      { text: 'DNS → TCP handshake → TLS handshake → GET / (HTML) → CSS আর JS → API call', correct: true, explanation: 'ঠিক। IP না জানলে connection খোলা যায় না, connection না থাকলে TLS হয় না, encrypted connection ছাড়া HTTPS request যায় না। HTML পড়ার পরেই browser জানে কোন CSS আর JS লাগবে, আর JS চালু হলে তবে API call।' },
      { text: 'TCP → DNS → TLS → HTML → API → CSS', correct: false, explanation: 'TCP connection খুলতে IP লাগে, আর IP আসে DNS থেকে। তাই DNS আগে।' },
      { text: 'DNS → TLS → TCP → HTML → CSS → API', correct: false, explanation: 'TLS চলে TCP-র ওপরে। আগে TCP connection, তারপর তার ভেতরে TLS handshake। (HTTP/3-তে QUIC দুটোকে একসাথে করে।)' },
      { text: 'DNS → TCP → TLS → API → HTML → CSS', correct: false, explanation: 'API call করে page-এর JavaScript। JavaScript-এর নাম browser জানে HTML পড়ার পর। তাই HTML আগে।' },
    ],
  },
  {
    id: 'cname',
    question: 'shop.example.com-এর DNS উত্তরে প্রথমে আসে "CNAME shop.cdn.example.net", তারপর একটা IP। এর মানে কী?',
    options: [
      { text: 'দোকানের নামটা CDN-এর একটা নামের দিকে দেখায়; CDN-এর DNS customer-এর অবস্থান দেখে কাছের edge-এর IP দেয়', correct: true, explanation: 'ঠিক। CNAME মানে "এই নামের উত্তর ওই নামে খোঁজো"। তাই origin-এর IP customer কখনো দেখেই না; সে সরাসরি কাছের edge-এ যায়।' },
      { text: 'DNS ভুল করেছে, দুটো উত্তর এসেছে', correct: false, explanation: 'এটা স্বাভাবিক। CNAME একটা alias, শেষে A record থেকে IP আসে।' },
      { text: 'Browser প্রথমে CDN-এ যাবে, তারপর আবার DNS করে origin-এ', correct: false, explanation: 'Browser শুধু একটা IP-তে যায়: edge-এর। Origin-এ যায় edge নিজে।' },
      { text: 'IP-টা origin server-এর', correct: false, explanation: 'CNAME CDN-এর দিকে দেখালে শেষের IP CDN-এর edge-এর। Origin-এর IP CDN-এর setting-এ থাকে।' },
    ],
  },
  {
    id: 'html-miss',
    question: 'CDN চালু থাকলেও Dhaka-র customer-এর HTML আসতে 75 ms লাগছে, যেখানে JS আসছে 10 ms-এ। কেন?',
    options: [
      { text: 'HTML-এর cache খুব ছোট বা revalidation লাগে, তাই edge প্রতিবার Singapore-এর origin-এ যায়; hash-ওয়ালা JS অনেকদিন edge-এ থাকে', correct: true, explanation: 'ঠিক। HTML-এর মধ্যেই নতুন JS-এর নাম থাকে, তাই সেটা পুরোনো রাখা যায় না। 10 (edge) + 60 (origin) + 5 (Nginx) = 75 ms।' },
      { text: 'HTML file বড়', correct: false, explanation: 'এই হিসাবে size ধরা হয়নি; পার্থক্যটা origin পর্যন্ত যাওয়া-আসার 60 ms।' },
      { text: 'CDN HTML বুঝতে পারে না', correct: false, explanation: 'CDN যেকোনো response cache করতে পারে। HTML cache না হওয়া একটা ইচ্ছাকৃত সিদ্ধান্ত।' },
      { text: 'HTML-এর জন্য নতুন TCP আর TLS লাগে', correct: false, explanation: 'Browser আর edge-এর connection একটাই। Edge আর origin-এর connection-ও আগে থেকে খোলা।' },
    ],
  },
  {
    id: 'api-bypass',
    question: '/api/products সব customer-এর জন্য একই হলে কি edge-এ কয়েক সেকেন্ড cache করা যায়?',
    options: [
      { text: 'যায়, যদি উত্তর কারও ব্যক্তিগত না হয়; যেমন "public, max-age=5"; কিন্তু cart বা /api/me-র মতো ব্যক্তিগত data কখনো না', correct: true, explanation: 'ঠিক। সবার জন্য একই product list 5 সেকেন্ড পুরোনো হলে সমস্যা কম, আর origin-এর চাপ অনেক কমে। ব্যক্তিগত response-এ "private, no-store" লাগবে, নইলে এক জনের data অন্যজন দেখবে।' },
      { text: 'না, API কখনো cache হয় না', correct: false, explanation: 'HTTP-তে API আর file-এর পার্থক্য নেই; Cache-Control-ই ঠিক করে। অনেক public API ছোট TTL দেয়।' },
      { text: 'হ্যাঁ, সব API এক দিনের জন্য cache করা উচিত', correct: false, explanation: 'দাম বা stock বদলালে customer পুরোনো তথ্য দেখবে, আর ব্যক্তিগত data হলে সেটা অন্যের কাছে যাবে।' },
      { text: 'শুধু HTTP/3 হলে', correct: false, explanation: 'Protocol-এর সাথে cache-এর সম্পর্ক নেই।' },
    ],
  },
  {
    id: 'repeat',
    question: 'একই customer পরের দিন এল। JS-এর নাম app.3f9c2a.js আর header "max-age=31536000, immutable"। HTML-এ "no-cache" আর ETag। কী ঘটবে?',
    options: [
      { text: 'JS-এর জন্য কোনো request যাবে না; HTML-এর জন্য request যাবে If-None-Match নিয়ে, না বদলালে 304 আসবে body ছাড়া', correct: true, explanation: 'ঠিক। no-cache মানে "রাখো, কিন্তু ব্যবহারের আগে জিজ্ঞেস করো"। Round trip তবু লাগে, কিন্তু body আসে না। JS এক বছর নিশ্চিন্তে রাখা যায়, কারণ নতুন version মানে নতুন নাম।' },
      { text: 'দুটোই আবার পুরো download হবে', correct: false, explanation: 'Browser cache ঠিক এটাই বাঁচায়। Code sample 2-এ 268,104 byte থেকে 46 byte।' },
      { text: 'HTML-এর জন্যও কোনো request যাবে না', correct: false, explanation: 'no-cache মানে store করা যায়, কিন্তু প্রতিবার আগে যাচাই করতে হয়। (no-store মানে রাখাই যাবে না।)' },
      { text: 'JS-এর জন্য 304 আসবে', correct: false, explanation: 'immutable আর মেয়াদ থাকলে browser জিজ্ঞেসই করে না, তাই 304-ও না।' },
    ],
  },
  {
    id: 'london',
    question: 'CDN চালু থাকার পরও London-এর customer-এর page 565 ms নিচ্ছে, Dhaka-র 345 ms। বড় পার্থক্যটা কোথায়?',
    options: [
      { text: 'HTML আর API দুটোই Singapore-এর origin পর্যন্ত যায়; London থেকে সেটা 170 ms, Dhaka থেকে 60 ms; দুইবার = 220 ms পার্থক্য', correct: true, explanation: 'ঠিক। (170 − 60) × 2 = 220, আর 565 − 345 = 220। CDN শুধু cache হওয়া জিনিস কাছে আনে। এটা কমাতে origin-কে কাছে আনতে হয় (আরেকটা region) বা HTML-ও edge-এ রাখতে হয়। Multi-region পরে M12-এ।' },
      { text: 'London-এ DNS ধীর', correct: false, explanation: 'এই হিসাবে DNS দুই জায়গায় একই 130 ms।' },
      { text: 'London-এর edge দূরে', correct: false, explanation: 'দুই জায়গাতেই কাছের edge 10 ms দূরে ধরা হয়েছে।' },
      { text: 'London-এ TLS-এ বেশি round trip লাগে', correct: false, explanation: 'TLS 1.3 সবখানে এক round trip, আর সেটা কাছের edge-এর সাথে।' },
    ],
  },
  {
    id: 'debug',
    question: 'Customer বলছে page ধীর। DevTools-এর Network tab-এ দেখলে /api/products-এর "Waiting for server response" 900 ms, বাকি সব কয়েক ms। প্রথমে কোথায় দেখবে?',
    options: [
      { text: 'Origin-এর ভেতরে: Node.js আর database; Server-Timing header দিয়ে দেখো কোন অংশে সময় যাচ্ছে', correct: true, explanation: 'ঠিক। DNS, TCP আর TLS ছোট মানে network ঠিক আছে। অপেক্ষার সময় বড় মানে server উত্তর বানাতে দেরি করছে। Server-Timing-এ db;dur=870 দেখলে কারণ database query, যা M05-এ।' },
      { text: 'DNS provider বদলাও', correct: false, explanation: 'DNS-এর সময় তো ছোট। ভুল জায়গায় সময় দেবে।' },
      { text: 'CDN বাড়াও', correct: false, explanation: 'API cache হয় না, origin পর্যন্ত যায়। CDN এই 900 ms কমাবে না।' },
      { text: 'HTTP/3 চালু করো', correct: false, explanation: 'HTTP/3 connection setup-এ একটা round trip বাঁচায়। Server-এর ভেতরের 900 ms এতে বদলায় না।' },
    ],
  },
];
