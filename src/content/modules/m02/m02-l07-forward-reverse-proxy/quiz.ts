import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'which-side',
    question: 'Forward proxy আর reverse proxy-র আসল পার্থক্য কী?',
    options: [
      { text: 'কার পক্ষে কাজ করে আর কে বসায়: forward proxy client-দের পক্ষে, client বেছে নেয়; reverse proxy server-এর পক্ষে, server-এর মালিক বসায় আর client জানে না', correct: true, explanation: 'ঠিক। দুটোই একই কাজ করে (request নিয়ে নিজের নামে পাঠানো), পার্থক্য শুধু কোন দিকে বসে। Forward proxy client-কে লুকায়, reverse proxy server-দের লুকায়।' },
      { text: 'Forward proxy HTTP-র জন্য, reverse proxy HTTPS-এর জন্য', correct: false, explanation: 'দুটোই HTTP আর HTTPS দুইয়েই চলে। Forward proxy HTTPS-এ CONNECT tunnel ব্যবহার করে।' },
      { text: 'Reverse proxy response উল্টো দিকে পাঠায়', correct: false, explanation: '"Reverse" মানে এটা forward proxy-র উল্টো দিকে বসে, data উল্টো যায় না।' },
      { text: 'Forward proxy দ্রুত, reverse proxy ধীর', correct: false, explanation: 'গতির সাথে নামের সম্পর্ক নেই; দুটোরই খরচ সাধারণত খুব কম।' },
    ],
  },
  {
    id: 'static-offload',
    question: 'Reverse proxy ছবি আর JS file নিজে দেয়, শুধু /api/* Node.js-এ পাঠায়। App crash করলে customer কী দেখবে?',
    options: [
      { text: 'Page আর ছবি খুলবে, কিন্তু API call-এ 502 আসবে, তাই cart বা product-এর data আসবে না', correct: true, explanation: 'ঠিক। Static file proxy-র নিজের disk থেকে আসে, app লাগে না। API-র জন্য proxy app-এর port-এ connect করতে পারে না, তাই 502 Bad Gateway। Frontend-এ এই error সুন্দর করে দেখানো দরকার।' },
      { text: 'পুরো site-এ connection refused', correct: false, explanation: 'Customer connect করে proxy-তে, আর proxy চালু আছে। Refused পায় proxy, app-এর port-এ।' },
      { text: 'সব কিছুতে 504', correct: false, explanation: '504 মানে app পৌঁছেছে কিন্তু সময়মতো উত্তর দেয়নি। Crash হলে connect-ই হয় না, তাই 502।' },
      { text: 'Proxy পুরোনো উত্তর দেখাবে', correct: false, explanation: 'Proxy-তে cache চালু না থাকলে API-র পুরোনো উত্তর রাখা থাকে না। Cache module-এ এটা দেখবে।' },
    ],
  },
  {
    id: '502-504',
    question: 'Monitoring-এ দেখা গেল অনেক 504, কোনো 502 নেই। সবচেয়ে সম্ভাব্য কারণ কোনটা?',
    options: [
      { text: 'App চালু আছে কিন্তু ধীর, যেমন database-এর একটা query আটকে আছে; proxy-র timeout পেরিয়ে যাচ্ছে', correct: true, explanation: 'ঠিক। 504 Gateway Timeout মানে connect হয়েছে, কিন্তু সময়মতো উত্তর আসেনি। খেয়াল রাখো: proxy হাল ছাড়লেও app হয়তো কাজটা শেষ করে, যেমন order লিখে ফেলে। User আবার চেষ্টা করলে দুবার হতে পারে।' },
      { text: 'App crash করেছে', correct: false, explanation: 'Crash হলে port-এ কেউ থাকে না, connect ব্যর্থ হয়: 502।' },
      { text: 'Customer-এর internet ধীর', correct: false, explanation: '504 proxy আর app-এর মাঝের সমস্যা। Customer-এর দিকের ধীরতা এই status দেয় না।' },
      { text: 'Certificate-এর মেয়াদ শেষ', correct: false, explanation: 'তাহলে browser connect-ই করত না; কোনো HTTP status আসত না।' },
    ],
  },
  {
    id: 'xff-trust',
    question: 'App rate limit করে X-Forwarded-For-এর প্রথম (বাঁদিকের) IP দেখে। একজন attacker প্রতিটা request-এ নিজে "X-Forwarded-For: <এলোমেলো IP>" পাঠায়। কী হবে?',
    options: [
      { text: 'প্রতিটা request নতুন IP মনে হবে, rate limit কাজ করবে না; ডান দিক থেকে নিজের proxy বাদ দিয়ে প্রথম অচেনা IP নিতে হবে', correct: true, explanation: 'ঠিক। Proxy নিজের দেখা IP শেষে যোগ করে, আগের লেখা মোছে না। তাই বাঁদিকের অংশ client যা খুশি লিখতে পারে। বিশ্বাসযোগ্য শুধু নিজের proxy-র যোগ করা অংশ।' },
      { text: 'Proxy মিথ্যা header মুছে দেয়, তাই সমস্যা নেই', correct: false, explanation: 'সাধারণত মোছে না, শেষে যোগ করে। কিছু proxy-তে মোছার setting থাকে, কিন্তু ধরে নেওয়া বিপজ্জনক।' },
      { text: 'Browser এমন header পাঠাতে দেয় না', correct: false, explanation: 'Attacker browser ব্যবহার করে না; curl বা script দিয়ে যেকোনো header পাঠানো যায়।' },
      { text: 'TLS এটা আটকায়', correct: false, explanation: 'TLS পথের লোককে আটকায়। এখানে মিথ্যা বলছে client নিজে, আর TLS তার পাঠানো header বিশ্বস্তভাবেই পৌঁছে দেয়।' },
    ],
  },
  {
    id: 'connect',
    question: 'অফিসের forward proxy দিয়ে কর্মী https://bank.example.com/statement?month=6 খুলল। Proxy (কোম্পানির নিজের certificate ছাড়া) কী দেখতে পারে?',
    options: [
      { text: 'শুধু "CONNECT bank.example.com:443", কত byte গেল আর কখন; path, query আর cookie না', correct: true, explanation: 'ঠিক। HTTPS-এ browser proxy-কে শুধু একটা tunnel খুলতে বলে। তারপর TLS শুরু হয় browser আর bank-এর মধ্যে, proxy শুধু encrypted byte পার করে।' },
      { text: 'পুরো URL আর cookie', correct: false, explanation: 'সেটা plain HTTP-তে হয়। HTTPS-এ এগুলো tunnel-এর ভেতরে encrypted।' },
      { text: 'কিছুই না, domain-ও না', correct: false, explanation: 'CONNECT request-এ domain আর port খোলা লেখা থাকে; proxy-কে জানতে হয় কোথায় যোগ করবে।' },
      { text: 'সব, কারণ proxy মাঝখানে বসে', correct: false, explanation: 'মাঝখানে বসলেই পড়া যায় না। কোম্পানি যদি সব laptop-এ নিজের root certificate বসায়, তখন proxy TLS খুলে পড়তে পারে; সাধারণ অবস্থায় পারে না।' },
    ],
  },
  {
    id: 'buffering',
    question: 'একজন customer ধীর mobile network-এ 2 MB ছবি upload করছে, লাগছে 16 সেকেন্ড। Reverse proxy পুরো body আগে নিজে নিয়ে নিলে (buffering) app-এর লাভ কী?',
    options: [
      { text: 'App-এর connection 16 সেকেন্ড আটকে থাকে না; proxy পুরোটা পেয়ে data center-এর দ্রুত পথে কয়েক ms-এ app-কে দেয়', correct: true, explanation: 'ঠিক। ধীর client-এর অপেক্ষা proxy নেয়, যে হাজারো ধীর connection সস্তায় ধরে রাখতে পারে। প্রতি request-এ একটা worker আটকানো server-এ (যেমন Python-এর sync worker) এটা খুব জরুরি।' },
      { text: 'Upload দ্রুত হয়ে যায়', correct: false, explanation: 'Customer-এর দিকে upload একই 16 সেকেন্ড; network বদলায়নি।' },
      { text: 'ছবি ছোট হয়ে যায়', correct: false, explanation: 'Buffering data বদলায় না, শুধু জমিয়ে রাখে।' },
      { text: 'কোনো লাভ নেই, Node.js async', correct: false, explanation: 'Node.js অনেক connection ধরে রাখতে পারে, তবু প্রতিটা memory আর socket খরচ করে, আর ইচ্ছা করে খুব ধীরে পাঠানো attack-এ চাপ পড়ে। Proxy এই চাপ নিজের ওপর নেয়।' },
    ],
  },
  {
    id: 'spof',
    question: 'সব traffic এখন একটা reverse proxy দিয়ে যায়। এতে নতুন কী ঝুঁকি এল?',
    options: [
      { text: 'Proxy single point of failure: সেটা বন্ধ হলে পেছনের সব server চালু থাকলেও দোকান বন্ধ', correct: true, explanation: 'ঠিক। সমাধান দুটো proxy, সামনে একটা ভাসমান IP বা DNS বা cloud load balancer। Managed load balancer আর CDN নিজেরাই একাধিক machine-এ চলে।' },
      { text: 'Proxy সব data পড়তে পারে, তাই নিরাপত্তা নেই', correct: false, explanation: 'Reverse proxy তোমার নিজের; TLS খোলাই তার কাজ। এটা ঝুঁকি না, নকশার অংশ। তবে proxy-র private key ভালোভাবে রক্ষা করতে হয়।' },
      { text: 'প্রতিটা request-এ কয়েক সেকেন্ড দেরি', correct: false, explanation: 'একই data center-এ proxy-র hop সাধারণত এক ms-এরও কম।' },
      { text: 'App আর client IP জানতে পারবে না', correct: false, explanation: 'X-Forwarded-For দিয়ে জানতে পারবে, ঠিকভাবে বিশ্বাস সেট করলে।' },
    ],
  },
];
