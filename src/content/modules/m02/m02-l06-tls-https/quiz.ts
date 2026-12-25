import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'three-jobs',
    question: 'Café-র খোলা Wi-Fi-তে বসা একজন দোকানের site-এর traffic-এ হাত দিতে চায়। HTTPS তাকে কোন কাজগুলো করতে দেয় না?',
    options: [
      { text: 'Data পড়তে, চুপচাপ বদলাতে, আর নিজেকে দোকানের server সাজাতে', correct: true, explanation: 'ঠিক। এগুলোই TLS-এর তিন কাজ: encryption (গোপন রাখা), integrity (বদলালে ধরা পড়ে), আর authentication (certificate দিয়ে server-এর পরিচয় প্রমাণ)।' },
      { text: 'শুধু data পড়তে; বদলানো আটকায় না', correct: false, explanation: 'প্রতিটা TLS record-এর সাথে একটা যাচাই-চিহ্ন থাকে। একটা byte বদলালেও প্রাপক ধরে ফেলে আর connection ভেঙে দেয়।' },
      { text: 'কোন IP-তে যাচ্ছে সেটাও দেখতে দেয় না', correct: false, explanation: 'IP address সবসময় দেখা যায়; router-দের packet পৌঁছাতে হলে ঠিকানা পড়তেই হয়। HTTPS ভেতরের বিষয় লুকায়।' },
      { text: 'Traffic থামিয়ে দিতে', correct: false, explanation: 'পথের লোক চাইলে packet ফেলে দিতে পারে, connection আটকাতে পারে। TLS এটা থামায় না; শুধু নিশ্চিত করে যে যা পৌঁছায় তা আসল আর গোপন।' },
    ],
  },
  {
    id: 'why-both-keys',
    question: 'TLS কেন public/private key আর symmetric key, দুই রকমই ব্যবহার করে?',
    options: [
      { text: 'Key pair দিয়ে পরিচয় প্রমাণ আর key exchange দিয়ে গোপন key ঠিক করা হয়; তারপর আসল data যায় দ্রুত symmetric key দিয়ে', correct: true, explanation: 'ঠিক। Symmetric encryption অনেক দ্রুত, আধুনিক CPU-তে এর জন্য বিশেষ instruction পর্যন্ত আছে। কিন্তু খোলা পথে দুই অচেনা পক্ষ symmetric key ভাগ করতে পারে না; সেই সমস্যা handshake মেটায়।' },
      { text: 'দুটো দিয়ে দুবার encrypt করলে বেশি নিরাপদ', correct: false, explanation: 'দুবার encrypt করা হয় না। দুই রকম key আলাদা কাজ করে: একটা পরিচয় আর key ঠিক করা, অন্যটা data।' },
      { text: 'পুরোনো browser-এর জন্য symmetric, নতুনের জন্য public key', correct: false, explanation: 'প্রতিটা TLS connection-এ দুটোই লাগে, browser নতুন হোক বা পুরোনো।' },
      { text: 'Public key দিয়ে সব data encrypt হয়, symmetric key শুধু backup', correct: false, explanation: 'উল্টো। Public key-র হিসাব ধীর, তাই সেটা শুধু handshake-এ। Data যায় symmetric key-তে।' },
    ],
  },
  {
    id: 'forward-secrecy',
    question: 'কেউ এক বছর ধরে দোকানের সব HTTPS traffic রেকর্ড করে রেখেছে। আজ সে server-এর private key চুরি করল। TLS 1.3-এ সে কি পুরোনো রেকর্ড খুলতে পারবে?',
    options: [
      { text: 'না: প্রতিটা connection-এর key একবারের key share থেকে বানানো, কাজ শেষে মুছে ফেলা; private key শুধু sign করে, encrypt না', correct: true, explanation: 'ঠিক। একে forward secrecy বলে। TLS 1.3-এ এটা বাধ্যতামূলক। চুরি করা key দিয়ে সে এখন থেকে নিজেকে দোকান সাজাতে পারে, তাই certificate বাতিল করে নতুন key লাগবে, কিন্তু পুরোনো traffic নিরাপদ।' },
      { text: 'হ্যাঁ, private key দিয়ে সব connection খোলা যায়', correct: false, explanation: 'পুরোনো একটা ব্যবস্থায় (RSA key exchange, TLS 1.2 পর্যন্ত চলত) এটা সত্যি ছিল। TLS 1.3 ঠিক এই কারণে সেটা বাদ দিয়েছে।' },
      { text: 'হ্যাঁ, যদি certificate-এর মেয়াদ এখনো থাকে', correct: false, explanation: 'মেয়াদের সাথে পুরোনো traffic খোলার সম্পর্ক নেই। Session key private key থেকে বের হয় না।' },
      { text: 'শুধু HTTP/2-এর traffic খুলতে পারবে', correct: false, explanation: 'HTTP-র কোন version তা এখানে অপ্রাসঙ্গিক; সব version-এর নিচে একই TLS।' },
    ],
  },
  {
    id: 'cert-checks',
    question: 'Browser একটা certificate পেল। নিচের কোনটা browser যাচাই করে না?',
    options: [
      { text: 'Site-এর মালিক সৎ ব্যবসায়ী কি না', correct: true, explanation: 'ঠিক, এটা যাচাই হয় না। সাধারণ certificate শুধু প্রমাণ করে যে এই domain যে নিয়ন্ত্রণ করে, তুমি তার সাথেই কথা বলছ। একটা প্রতারক site-ও নিজের domain-এর জন্য বৈধ certificate পেতে পারে, তাই তালা চিহ্ন মানে "নিরাপদ দোকান" না।' },
      { text: 'Chain একটা বিশ্বস্ত root CA পর্যন্ত যায় কি না', correct: false, explanation: 'এটা যাচাই হয়। OS বা browser-এর trust store-এ থাকা কোনো root পর্যন্ত sign-এর শিকল মিলতে হবে।' },
      { text: 'Certificate-এর নামের তালিকায় খোলা domain আছে কি না', correct: false, explanation: 'এটা যাচাই হয়। না থাকলে NET::ERR_CERT_COMMON_NAME_INVALID।' },
      { text: 'আজকের তারিখ মেয়াদের মধ্যে কি না', correct: false, explanation: 'এটা যাচাই হয়। মেয়াদ শেষ হলে NET::ERR_CERT_DATE_INVALID। (তাই user-এর device-এর ঘড়ি ভুল থাকলেও এই error আসতে পারে।)' },
    ],
  },
  {
    id: 'wildcard',
    question: 'Certificate-এ শুধু *.shop.example.com লেখা। কোন address-এ browser এটা মেনে নেবে?',
    options: [
      { text: 'api.shop.example.com', correct: true, explanation: 'ঠিক। Wildcard ঠিক একটা অংশ (label) ঢাকে: * এর জায়গায় api বসে।' },
      { text: 'shop.example.com', correct: false, explanation: 'Wildcard-এর জায়গায় খালি কিছু বসে না। shop.example.com আলাদা করে নামের তালিকায় লিখতে হয়; সাধারণত দুটোই একসাথে রাখা হয়।' },
      { text: 'v2.api.shop.example.com', correct: false, explanation: 'এখানে * এর জায়গায় দুটো অংশ (v2.api) লাগবে। Wildcard একটার বেশি অংশ ঢাকে না।' },
      { text: 'সবগুলো', correct: false, explanation: 'Wildcard শুধু এক স্তর নিচে। নিজের lab-এ host বদলে দেখো।' },
    ],
  },
  {
    id: 'proxy-loop',
    question: 'Load balancer-এ TLS termination হয়, পেছনে Express app HTTP-তে চলে। App-এ "HTTP হলে HTTPS-এ redirect করো" নিয়ম দেওয়ার পর browser বলছে "too many redirects"। কেন?',
    options: [
      { text: 'App-এর কাছে সব request HTTP হয়ে আসে, তাই HTTPS request-কেও সে redirect করে; X-Forwarded-Proto বিশ্বাস করতে trust proxy চালু করতে হবে', correct: true, explanation: 'ঠিক। Load balancer আসল protocol X-Forwarded-Proto header-এ জানায়। Express-এ app.set("trust proxy", …) দিলে req.protocol সেটা পড়ে। কিন্তু শুধু নিজের load balancer-কে বিশ্বাস করো, নইলে যে কেউ header বানিয়ে পাঠাতে পারে।' },
      { text: 'Certificate-এর মেয়াদ শেষ', correct: false, explanation: 'মেয়াদ শেষ হলে browser connection-ই করত না, redirect পর্যন্ত যেত না।' },
      { text: 'Browser HTTP/2 বোঝে না', correct: false, explanation: 'Redirect loop-এর সাথে HTTP version-এর সম্পর্ক নেই।' },
      { text: 'HSTS header redirect ঘটায়', correct: false, explanation: 'HSTS browser-কে নিজে থেকে HTTPS-এ যেতে বলে; এটা loop বানায় না। Loop বানাচ্ছে app-এর ভুল ধারণা যে request HTTP।' },
    ],
  },
  {
    id: 'hsts',
    question: 'Site-এ HTTP থেকে HTTPS-এ 301 redirect আছে। তবু HSTS header দেওয়ার পরামর্শ কেন?',
    options: [
      { text: 'User প্রথমবার http://-তে ঢুকলে সেই প্রথম request খোলা থাকে, আর পথের লোক redirect-টাই সরিয়ে দিতে পারে; HSTS-এর পর browser নিজেই সরাসরি HTTPS-এ যায়', correct: true, explanation: 'ঠিক। HSTS একবার পাওয়ার পর browser max-age পর্যন্ত HTTP request পাঠায়ই না। একদম প্রথম visit-ও ঢাকতে domain-টা browser-এর HSTS preload তালিকায় তোলা যায়।' },
      { text: 'HSTS certificate-এর খরচ কমায়', correct: false, explanation: 'HSTS শুধু browser-কে নির্দেশ দেয়; certificate-এর সাথে সম্পর্ক নেই।' },
      { text: '301 redirect search engine-এ কাজ করে না', correct: false, explanation: '301 ঠিকই কাজ করে। HSTS-এর উদ্দেশ্য নিরাপত্তা, search না।' },
      { text: 'HSTS দিলে certificate লাগে না', correct: false, explanation: 'উল্টো: HSTS চালু থাকলে certificate-এ সমস্যা হলে browser user-কে "তবু যাও" বোতামও দেখায় না। তাই renewal ঠিক থাকা আরও জরুরি।' },
    ],
  },
];
