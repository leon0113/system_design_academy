import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'why-cdn',
    question: 'তোমার server Singapore-এ। London-এর customer-এর জন্য page ধীর। Server-এ CPU আর RAM বাড়ালে কি সমস্যা মিটবে?',
    options: [
      { text: 'না: দেরির বড় অংশ দূরত্বের round trip; CDN file-গুলো London-এর কাছের edge থেকে দিলে সেটা কমে', correct: true, explanation: 'ঠিক। আলো fiber-এ সীমিত গতিতে চলে, আর নতুন connection-এ কয়েকটা round trip লাগে। 170 ms-এর তিনটা round trip মানে প্রায় আধা সেকেন্ড, server যত শক্তিশালীই হোক।' },
      { text: 'হ্যাঁ, বড় server দ্রুত উত্তর দেয়', correct: false, explanation: 'Server-এর নিজের সময় হয়তো কয়েক ms। বাকি কয়েকশো ms পথে যায়, যা বড় server কমায় না।' },
      { text: 'হ্যাঁ, যদি HTTP/3 চালু করো', correct: false, explanation: 'HTTP/3 একটা round trip বাঁচায়, কিন্তু বাকিগুলো এখনো 170 ms করে। দূরত্ব থেকেই যায়।' },
      { text: 'না, কারণ London-এ internet ধীর', correct: false, explanation: 'Customer-এর internet দ্রুত হলেও দূরত্বের round trip থাকে।' },
    ],
  },
  {
    id: 'hit-miss',
    question: 'Dhaka edge-এ প্রথম customer একটা ছবি চাইল, তারপর দ্বিতীয় customer। London edge-এ তারপর প্রথম customer। Origin কয়বার request পাবে (TTL শেষ হয়নি ধরে)?',
    options: [
      { text: '2 বার: Dhaka-র প্রথম miss আর London-এর প্রথম miss; প্রতিটা edge-এর cache আলাদা', correct: true, explanation: 'ঠিক। Dhaka-র দ্বিতীয় customer hit পায়। London edge-এ copy নেই, তাই আবার miss। অনেক CDN একটা মাঝের স্তর (origin shield) রাখে, যাতে সব edge-এর miss একটা জায়গা হয়ে যায় আর origin আরও কম request পায়।' },
      { text: '1 বার, CDN একবার আনলে সব edge-এ থাকে', correct: false, explanation: 'Pull CDN-এ প্রতিটা edge নিজে আনে, যখন তার কাছে প্রথম request আসে।' },
      { text: '3 বার', correct: false, explanation: 'Dhaka-র দ্বিতীয় request hit, origin-এ যায় না।' },
      { text: '0 বার, CDN আগে থেকেই সব রাখে', correct: false, explanation: 'সেটা push CDN-এর ধারণা, যেখানে তুমি আগে থেকে upload করো। সাধারণ pull CDN প্রথম request-এ আনে।' },
    ],
  },
  {
    id: 'private',
    question: 'Origin-এর /api/me response (customer-এর নাম আর address) ভুল করে "Cache-Control: public, max-age=60" পাঠাচ্ছে, আর CDN এই path cache করে। কী ঘটতে পারে?',
    options: [
      { text: 'এক customer-এর তথ্য edge-এ রাখা হবে আর পরের 60 সেকেন্ড অন্যরা সেটাই দেখবে', correct: true, explanation: 'ঠিক। এটা বাস্তবে ঘটা একটা গুরুতর ভুল। ব্যক্তিগত response-এ "Cache-Control: private, no-store" দাও, আর CDN-এ API path-এর cache নিয়ম সাবধানে ঠিক করো।' },
      { text: 'কিছু না, CDN cookie দেখে আলাদা করে', correct: false, explanation: 'অনেক CDN default-এ cookie cache key-তে রাখে না। Origin public বললে CDN সেটা বিশ্বাস করে।' },
      { text: 'Response ধীর হবে', correct: false, explanation: 'উল্টো, দ্রুত হবে। সমস্যা হলো ভুল মানুষের কাছে ভুল data।' },
      { text: 'Browser এটা আটকাবে', correct: false, explanation: 'Browser জানে না এটা অন্য কারো data; সে শুধু পাওয়া উত্তর দেখায়।' },
    ],
  },
  {
    id: 'versioning',
    question: 'নতুন deploy-এ app.js বদলেছে। File-এর নাম একই, Cache-Control: max-age=31536000। Customer-রা পুরোনো code পাচ্ছে। সবচেয়ে ভালো স্থায়ী সমাধান?',
    options: [
      { text: 'প্রতিটা build-এ file-এর নামে content-এর hash দাও (app.3f9a1c.js), আর index.html-এ ছোট cache রাখো', correct: true, explanation: 'ঠিক। নতুন নাম মানে নতুন cache key, তাই purge লাগে না, আর পুরোনো file-ও থেকে যায় (যাদের কাছে পুরোনো index.html, তারা ভাঙে না)। Vite বা webpack নিজেই hash দেয়।' },
      { text: 'প্রতিবার deploy-এর পরে পুরো CDN purge', correct: false, explanation: 'কাজ করে, কিন্তু browser-এর নিজের cache থেকে মোছে না, সব edge-এ পৌঁছাতে সময় লাগে, আর purge-এর পরে origin-এ হঠাৎ চাপ আসে।' },
      { text: 'TTL কমিয়ে 10 সেকেন্ড', correct: false, explanation: 'Hit ratio অনেক কমবে, origin-এ চাপ বাড়বে। Hash থাকলে লম্বা TTL নিরাপদ।' },
      { text: 'Customer-দের cache clear করতে বলা', correct: false, explanation: 'বাস্তবসম্মত না।' },
    ],
  },
  {
    id: 'ttl-tradeoff',
    question: 'Flash sale-এর দাম দেখানোর একটা public API প্রতি 30 সেকেন্ডে বদলায়। CDN-এ TTL কত রাখবে?',
    options: [
      { text: 'কয়েক সেকেন্ড (যেমন 5-10): সামান্য পুরোনো দাম মেনে নিয়ে origin-এর চাপ অনেক কমে', correct: true, explanation: 'ঠিক। প্রতি edge-এ সেকেন্ডে 200 request হলে 5 সেকেন্ডের TTL-এ প্রতি 5 সেকেন্ডে একটা miss: প্রায় 1,000 ভাগের এক ভাগ origin-এ। আর দাম সর্বোচ্চ 5 সেকেন্ড পুরোনো। Checkout-এ আসল দাম origin থেকে আবার যাচাই করতে হবে।' },
      { text: '1 দিন, কারণ লম্বা TTL-এ hit ratio বেশি', correct: false, explanation: 'Customer সারা দিন পুরোনো দাম দেখবে। TTL হতে হবে data কতক্ষণ পুরোনো চলতে পারে তার চেয়ে কম।' },
      { text: '0, cache করাই যাবে না', correct: false, explanation: 'Sale-এর সময় সবচেয়ে বেশি traffic; কয়েক সেকেন্ডের cache-ই origin-কে বাঁচায়।' },
      { text: 'TTL দিয়ে কিছু যায় আসে না', correct: false, explanation: 'TTL সরাসরি ঠিক করে কতটা পুরোনো data চলবে আর origin-এ কত request যাবে।' },
    ],
  },
  {
    id: 'long-tail',
    question: '10 লাখ product-এর ছবি, বেশিরভাগ মাসে এক-দুবার দেখা হয়। CDN-এর hit ratio কম কেন, আর কী করা যায়?',
    options: [
      { text: 'কম-দেখা ছবি edge-এ থাকতে থাকতেই মেয়াদ শেষ হয় বা জায়গার অভাবে মুছে যায়, তাই প্রায় প্রতিবার miss; লম্বা TTL আর origin shield সাহায্য করে, তবু জনপ্রিয় file-এর মতো হবে না', correct: true, explanation: 'ঠিক। একে long tail বলে। এদের জন্য origin-কেও দ্রুত রাখতে হয়, যেমন object storage। কিছু খুব কম-দেখা জিনিস CDN-এ রাখার লাভও কম।' },
      { text: 'CDN ছবি cache করতে পারে না', correct: false, explanation: 'ছবিই CDN-এর সবচেয়ে প্রচলিত কাজ।' },
      { text: 'ছবিগুলো বড়', correct: false, explanation: 'আকার hit ratio ঠিক করে না, কত ঘন ঘন চাওয়া হয় সেটা করে।' },
      { text: 'TTL খুব লম্বা', correct: false, explanation: 'লম্বা TTL hit ratio বাড়ায়, কমায় না।' },
    ],
  },
  {
    id: 'fallback',
    question: 'CDN provider-এর একটা বড় outage হলো। তোমার site-এর কী অবস্থা হবে, আর কী প্রস্তুতি রাখা যায়?',
    options: [
      { text: 'Static file না এলে site ভাঙবে; প্রস্তুতি: client-এ ছোট timeout দিয়ে origin থেকে আবার চেষ্টা, বা DNS বদলে origin বা দ্বিতীয় CDN-এ পাঠানো, আর origin যেন সেই চাপ নিতে পারে', correct: true, explanation: 'ঠিক। CDN নিজেও একটা নির্ভরতা। বড় site একাধিক CDN রাখে। ছোট site-এর জন্য অন্তত জানা থাকা দরকার যে origin সরাসরি চলে, আর DNS-এর TTL ছোট রাখলে দ্রুত সরানো যায়।' },
      { text: 'কিছু হবে না, CDN কখনো বন্ধ হয় না', correct: false, explanation: 'বড় CDN-এরও বড় outage হয়েছে, এক সাথে হাজারো site-এ প্রভাব পড়েছে।' },
      { text: 'Browser নিজে origin থেকে নেবে', correct: false, explanation: 'Browser জানে না origin কোথায়; সে শুধু দেওয়া URL চেষ্টা করে।' },
      { text: 'শুধু ছবি আসবে না, বাকি সব ঠিক', correct: false, explanation: 'CDN যদি JS আর CSS-ও দেয় (যা সাধারণ), পুরো app চালু হবে না।' },
    ],
  },
];
