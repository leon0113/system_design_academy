import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'problem',
    question: 'দোকানে তিনটা একই রকম app server চালু করা হলো। Load balancer ছাড়া customer-এর browser কোনটায় যাবে, সেটা কে ঠিক করবে?',
    options: [
      { text: 'DNS-এর উত্তর: domain-এর পেছনে যে IP-গুলো আছে, client সাধারণত প্রথমটা নেয়; তাই DNS round robin ছাড়া উপায় থাকে না', correct: true, explanation: 'ঠিক। Load balancer না থাকলে client-কে server-এর ঠিকানা জানতে হয়, আর সেটা আসে DNS থেকে।' },
      { text: 'Server-রা নিজেরা ঠিক করে নেয়', correct: false, explanation: 'Request কোথায় যাবে, সেটা server-এ পৌঁছানোর আগেই ঠিক হয়ে যায়।' },
      { text: 'Database', correct: false, explanation: 'Database app server-এর পেছনে; সে request-এর পথ জানে না।' },
      { text: 'Browser তিনটাতেই একসাথে পাঠায়', correct: false, explanation: 'Browser একটা IP-তে connect করে।' },
    ],
  },
  {
    id: 'dns-dead',
    question: 'DNS round robin, TTL 300 s। একটা server মারা গেল, 2 মিনিট পরে কেউ DNS থেকে তার IP মুছল। ঐ server-এর IP যারা cache করেছিল তারা সবচেয়ে খারাপ ক্ষেত্রে কতক্ষণ ব্যর্থ হতে পারে?',
    options: [
      { text: 'প্রায় 420 s: 120 s টের পেয়ে মুছতে, তারপর cache-এ থাকা পুরোনো উত্তর আরও 300 s', correct: true, explanation: 'ঠিক। মোছার মুহূর্তে কেউ সবে উত্তর cache করে থাকলে সে আরও পুরো একটা TTL পুরোনো IP ব্যবহার করে।' },
      { text: '0 s, DNS সাথে সাথে বদলায়', correct: false, explanation: 'Resolver আর device cache রাখে TTL পর্যন্ত।' },
      { text: '120 s', correct: false, explanation: 'মোছার পরও cache-এ পুরোনো উত্তর থাকে।' },
      { text: '300 s', correct: false, explanation: 'টের পেয়ে মুছতে যে সময় লাগে, সেটাও যোগ হয়।' },
    ],
  },
  {
    id: 'skew',
    question: 'DNS প্রতিটা প্রশ্নে IP-র ক্রম ঘুরিয়ে দেয়। তবু একটা server 65% traffic পেল। কেন?',
    options: [
      { text: 'প্রশ্ন করে resolver, user না; একটা বড় ISP-এর resolver হাজার user-কে একই উত্তর দেয়, TTL পর্যন্ত', correct: true, explanation: 'ঠিক। ঘোরানো হয় resolver-প্রতি; resolver-গুলো আকারে সমান না।' },
      { text: 'DNS-এর bug', correct: false, explanation: 'DNS ঠিকই ঘোরায়, শুধু ভাগের একক ভুল।' },
      { text: 'ঐ server দ্রুত', correct: false, explanation: 'DNS server-এর গতি জানে না।' },
      { text: 'TTL খুব কম', correct: false, explanation: 'কম TTL ঝোঁকের সময় ছোট করে, ঝোঁক দূর করে না।' },
    ],
  },
  {
    id: 'private',
    question: 'Load balancer আসার পর app server-গুলো private IP-তে। এর লাভ কী?',
    options: [
      { text: 'Internet থেকে সরাসরি app server-এ পৌঁছানো যায় না; সব traffic load balancer দিয়ে, আর server বদলালেও customer-এর ঠিকানা একই', correct: true, explanation: 'ঠিক। আক্রমণের জায়গা কমে, আর পেছনের server-রা স্বাধীনভাবে বদলায়।' },
      { text: 'Private IP দ্রুত', correct: false, explanation: 'গতির প্রশ্ন না; কে পৌঁছাতে পারে, সেটা।' },
      { text: 'Private IP-তে HTTPS লাগে না, তাই সবসময় নিরাপদ', correct: false, explanation: 'ভেতরের network-এও encryption দরকার হতে পারে; private মানে শুধু বাইরে থেকে সরাসরি পথ নেই।' },
      { text: 'Database আর লাগে না', correct: false, explanation: 'Database-এর ভূমিকা বদলায় না।' },
    ],
  },
  {
    id: 'headroom',
    question: 'Load balancer-এর পেছনে 2টা server, peak-এ প্রতিটা 70% ব্যস্ত। একটা মারা গেলে কী হয়?',
    options: [
      { text: 'বাকিটার ওপর 140% চাপ: সে-ও ধীর হয়ে ভাঙতে পারে; একটা মরলেও যেন চলে, সেই হিসাবে server রাখতে হয় (N+1)', correct: true, explanation: 'ঠিক। Load balancer traffic সরায়, capacity বানায় না। Failover lab-এ 2 server আর 70% দিয়ে দেখো।' },
      { text: 'কিছু না, load balancer সামলে নেয়', correct: false, explanation: 'Load balancer শুধু ভাগ করে; বাকি server-এর ক্ষমতা না থাকলে সে-ও পড়ে যায়।' },
      { text: 'Load balancer নতুন server বানিয়ে নেয়', correct: false, explanation: 'সেটা auto scaling-এর কাজ, আর তাতেও কয়েক মিনিট লাগে।' },
      { text: 'Traffic 70%-এ থেমে যায়', correct: false, explanation: 'User-রা request পাঠাতেই থাকে।' },
    ],
  },
  {
    id: 'spof',
    question: 'সব traffic এখন একটা load balancer দিয়ে যায়। এটা কি নতুন single point of failure?',
    options: [
      { text: 'হ্যাঁ, যদি সেটা একটা machine হয়; তাই জোড়ায় চালানো হয় (একটা বন্ধ হলে IP অন্যটায় যায়), বা cloud-এর managed load balancer, যা ভেতরে নিজেই অনেক machine-এ চলে', correct: true, explanation: 'ঠিক। বিস্তারিত health check আর failover lesson-এ।' },
      { text: 'না, load balancer কখনো বন্ধ হয় না', correct: false, explanation: 'যেকোনো machine বন্ধ হতে পারে।' },
      { text: 'না, কারণ DNS আছে', correct: false, explanation: 'DNS শুধু load balancer-এর IP দেয়; সেটা বন্ধ হলে কেউ পৌঁছাতে পারে না।' },
      { text: 'হ্যাঁ, আর এর কোনো সমাধান নেই', correct: false, explanation: 'জোড়া বা managed সেবা এর প্রচলিত সমাধান।' },
    ],
  },
  {
    id: 'add',
    question: 'Sale-এর আগে তৃতীয় app server যোগ করতে load balancer থাকলে কী করতে হয়?',
    options: [
      { text: 'নতুন server চালু করে load balancer-এর pool-এ যোগ; client বা DNS-এ কিছু বদলায় না, আর সে সাথে সাথে কাজ পেতে শুরু করে', correct: true, explanation: 'ঠিক। Code sample 3-এ 6:6 থেকে 4:4:4।' },
      { text: 'DNS-এ নতুন IP যোগ করে TTL পর্যন্ত অপেক্ষা', correct: false, explanation: 'এটা DNS round robin-এর পথ, load balancer-এর না।' },
      { text: 'সব user-কে app update করতে বলা', correct: false, explanation: 'Client শুধু load balancer-এর ঠিকানা জানে।' },
      { text: 'বাকি server বন্ধ করে আবার চালু', correct: false, explanation: 'Load balancer চালু অবস্থায় pool বদলাতে পারে।' },
    ],
  },
];
