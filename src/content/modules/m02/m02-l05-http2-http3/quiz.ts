import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'multiplexing',
    question: 'HTTP/2-এ browser একটা connection-এ একসাথে 30টা request পাঠায়। সেটা কীভাবে সম্ভব হয়?',
    options: [
      { text: 'প্রতিটা request-response একটা আলাদা stream; তাদের data ছোট frame-এ ভেঙে, stream নম্বর লাগিয়ে, একই connection-এ মিশিয়ে পাঠানো হয়', correct: true, explanation: 'ঠিক। একে multiplexing বলে। ওপাশ stream নম্বর দেখে frame-গুলো আলাদা করে জোড়া লাগায়, তাই কোনো উত্তর আরেকটার পেছনে লাইনে দাঁড়ায় না।' },
      { text: 'Browser ভেতরে ভেতরে 30টা TCP connection খোলে', correct: false, explanation: 'সেটা ছিল HTTP/1.1-এর কৌশল (প্রায় 6টা)। HTTP/2-এ একটা host-এ সাধারণত একটাই connection।' },
      { text: 'HTTP/2 UDP ব্যবহার করে, তাই অপেক্ষা নেই', correct: false, explanation: 'HTTP/2 TCP-র ওপর চলে। UDP (QUIC-এর মাধ্যমে) ব্যবহার করে HTTP/3।' },
      { text: 'Request-গুলো একটা বড় request-এ জুড়ে দেওয়া হয়', correct: false, explanation: 'Request আলাদাই থাকে, নিজের header আর status সহ। শুধু একই connection ভাগ করে।' },
    ],
  },
  {
    id: 'tcp-hol',
    question: 'দুর্বল mobile network-এ (packet loss বেশি) কখনো কখনো HTTP/2 HTTP/1.1-এর চেয়েও খারাপ করে। কেন?',
    options: [
      { text: 'সব stream একটা TCP connection-এ; একটা packet হারালে TCP পরের সব byte আটকে রাখে, তাই সব stream একসাথে থামে', correct: true, explanation: 'ঠিক। HTTP/1.1-এর 6টা আলাদা connection-এ একটার loss শুধু সেটাকেই থামাত। HTTP/2 HTTP-র head-of-line blocking সরিয়েছে, কিন্তু TCP-রটা থেকে গেছে।' },
      { text: 'HTTP/2-এর header বড়', correct: false, explanation: 'উল্টো: HPACK header অনেক ছোট করে।' },
      { text: 'HTTP/2 হারানো packet আবার পাঠায় না', correct: false, explanation: 'আবার পাঠানোর কাজ TCP-র, আর TCP সেটা করে। সমস্যা হলো অপেক্ষার সময় সবাই আটকে থাকে।' },
      { text: 'Mobile network HTTP/2 বোঝে না', correct: false, explanation: 'Network শুধু TCP packet দেখে, ভেতরে HTTP-র কোন version তা জানে না (আর HTTPS-এ দেখতেও পারে না)।' },
    ],
  },
  {
    id: 'hpack',
    question: 'একই connection-এ দ্বিতীয় request-এর header 417 byte থেকে প্রায় 25 byte-এ নেমে এল। HPACK এটা কীভাবে করে?',
    options: [
      { text: 'দুই দিক একটা table রাখে; আগে পাঠানো header-এর বদলে শুধু table-এর নম্বর পাঠানো হয়', correct: true, explanation: 'ঠিক। প্রথমবার পুরো header (Huffman দিয়ে কিছুটা চাপানো) যায় আর table-এ ওঠে। পরের বার একই header মানে ছোট একটা index। Cookie বা User-Agent-এর মতো লম্বা, বারবার আসা header-এ লাভ সবচেয়ে বেশি।' },
      { text: 'দ্বিতীয় request-এ header পাঠানোই হয় না', correct: false, explanation: 'Header যায়, প্রতিটা request-এর নিজের। শুধু ছোট রূপে।' },
      { text: 'gzip দিয়ে header চাপানো হয়', correct: false, explanation: 'আগের SPDY header-এ এমন চাপানো ব্যবহার করত, আর তাতে CRIME নামের নিরাপত্তা দুর্বলতা পাওয়া গিয়েছিল। HPACK আলাদাভাবে বানানো হয়েছে এটা এড়াতে।' },
      { text: 'Cookie বাদ দেওয়া হয়', correct: false, explanation: 'Cookie পুরোপুরি পৌঁছায়। শুধু দ্বিতীয়বার থেকে ছোট নম্বরে।' },
    ],
  },
  {
    id: 'quic-udp',
    question: 'HTTP/3-এর QUIC কেন TCP-র বদলে UDP-র ওপর বানানো?',
    options: [
      { text: 'TCP বদলাতে পৃথিবীর সব OS আর router-এর ভেতর বদলাতে হয়; UDP-র ওপর নিজস্ব নির্ভরযোগ্যতা app বা browser-এর ভেতরেই বানানো আর দ্রুত বদলানো যায়', correct: true, explanation: 'ঠিক। QUIC নিজেই আবার পাঠানো, ক্রম আর congestion control করে, কিন্তু প্রতিটা stream আলাদাভাবে। UDP শুধু port দেয়, আর প্রায় সব network সেটা পার হতে দেয়।' },
      { text: 'UDP-তে loss হয় না', correct: false, explanation: 'UDP-তেও packet হারায়। QUIC নিজে হারানো data আবার পাঠায়।' },
      { text: 'QUIC নির্ভরযোগ্যতা চায় না, video-র মতো', correct: false, explanation: 'QUIC সম্পূর্ণ নির্ভরযোগ্য: web page-এর প্রতিটা byte লাগে। পার্থক্য হলো loss এক stream-এ সীমাবদ্ধ থাকে।' },
      { text: 'UDP encrypted, TCP না', correct: false, explanation: 'UDP নিজে encrypted না। QUIC-এর ভেতরে TLS 1.3 বাধ্যতামূলকভাবে জোড়া।' },
    ],
  },
  {
    id: 'handshake-rtts',
    question: 'নতুন connection-এ প্রথম request পাঠানোর আগে কত round trip লাগে? (TLS 1.3 ধরে)',
    options: [
      { text: 'HTTP/2: 2 (TCP + TLS), HTTP/3: 1 (QUIC-এ দুটো একসাথে)', correct: true, explanation: 'ঠিক। QUIC transport আর encryption-এর handshake একসাথে করে। আগে connected থাকলে 0-RTT-তে প্রথম request handshake-এর সাথেই যেতে পারে, তবে replay-এর ঝুঁকির জন্য শুধু নিরাপদ request।' },
      { text: 'দুটোতেই 1', correct: false, explanation: 'HTTP/2-এ TCP handshake আগে শেষ হতে হয়, তারপর TLS। দুটো আলাদা round trip।' },
      { text: 'HTTP/2: 3, HTTP/3: 2', correct: false, explanation: 'TLS 1.2-তে TLS-এর অংশে 2 round trip লাগত, তাই পুরোনো হিসাবে HTTP/2-এ 3। TLS 1.3-এ 1-এ নেমেছে।' },
      { text: 'HTTP/3-এ handshake নেই, কারণ UDP', correct: false, explanation: 'UDP-তে handshake নেই, কিন্তু QUIC নিজে একটা handshake করে (encryption key ঠিক করতে)। সেটা এক round trip।' },
    ],
  },
  {
    id: 'migration',
    question: 'Customer বাসা থেকে বের হলো, phone Wi-Fi থেকে mobile network-এ গেল। HTTP/3-এর চলতি download-এর কী হবে?',
    options: [
      { text: 'চলতে থাকবে: QUIC connection চেনে connection ID দিয়ে, IP বা port দিয়ে না', correct: true, explanation: 'ঠিক। একে connection migration বলে। TCP-তে connection মানে চার-সংখ্যা (দুই দিকের IP আর port); IP বদলালেই connection মৃত, নতুন handshake লাগে।' },
      { text: 'Connection ভাঙবে, নতুন handshake লাগবে', correct: false, explanation: 'এটা TCP-র (HTTP/1.1 আর HTTP/2) আচরণ। QUIC এই সমস্যার জন্যই connection ID রাখে।' },
      { text: 'Download শুরু থেকে আবার হবে', correct: false, explanation: 'Connection টিকে থাকে, তাই stream-গুলোও যেখানে ছিল সেখান থেকে চলে।' },
      { text: 'Phone Wi-Fi না পাওয়া পর্যন্ত অপেক্ষা করবে', correct: false, explanation: 'Phone নতুন network-এ চলে যায়; প্রশ্ন শুধু connection টিকল কি না। QUIC-এ টেকে।' },
    ],
  },
  {
    id: 'who-runs-it',
    question: 'তোমার Express app Nginx বা একটা CDN-এর পেছনে চলে। Browser-কে HTTP/3 দিতে চাও। সাধারণত কোথায় কী বদলাতে হয়?',
    options: [
      { text: 'সামনের Nginx / CDN / load balancer-এ HTTP/3 চালু; পেছনের Express আগের মতো HTTP/1.1-এ চলতে পারে', correct: true, explanation: 'ঠিক। Browser-এর connection শেষ হয় সামনের server-এ। সেখান থেকে app পর্যন্ত data center-এর ভেতরের ছোট, প্রায় loss-হীন পথ, যেখানে HTTP/1.1 keep-alive যথেষ্ট ভালো।' },
      { text: 'Express-এর সব route নতুন করে লিখতে হবে', correct: false, explanation: 'Route, method, status, header সবকিছুর মানে HTTP-র সব version-এ একই। বদলায় শুধু wire-এর রূপ।' },
      { text: 'Frontend-এর fetch() বদলাতে হবে', correct: false, explanation: 'Browser নিজেই ঠিক করে কোন version ব্যবহার করবে। Code একই থাকে।' },
      { text: 'DNS-এর A record বদলাতে হবে', correct: false, explanation: 'IP একই থাকে। Browser HTTP/3-এর খবর পায় Alt-Svc header বা DNS-এর HTTPS record থেকে; A record বদলাতে হয় না।' },
    ],
  },
];
