import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'first-place',
    question: 'একটা laptop আজ প্রথমবার shop.example.com খুলছে, কিন্তু একই ISP-এর আরেকজন 1 মিনিট আগে খুলেছে (TTL 300 s)। উত্তর কোথা থেকে আসবে?',
    options: [
      { text: 'ISP-এর recursive resolver-এর cache থেকে, প্রায় 10 ms-এ', correct: true, explanation: 'ঠিক। Laptop-এর নিজের cache খালি, তাই সে resolver-কে জিজ্ঞেস করে। Resolver 1 মিনিট আগে অন্যজনের জন্য খুঁজে রেখেছে, আর 300 সেকেন্ড এখনো শেষ হয়নি।' },
      { text: 'Root server থেকে', correct: false, explanation: 'Root কোনো site-এর IP জানেই না, শুধু TLD-এর server-এর ঠিকানা দেয়। আর এখানে resolver-এর cache-এ উত্তর আছে, তাই root পর্যন্ত যেতেই হয় না।' },
      { text: 'Authoritative server থেকে, কারণ laptop-টা প্রথমবার খুলছে', correct: false, explanation: 'Cache থাকে resolver-এ, laptop-এ না শুধু। প্রথমবার laptop-এর জন্য, কিন্তু resolver-এর জন্য না। TTL-এর ভেতরে resolver authoritative-কে আবার জিজ্ঞেস করে না।' },
      { text: 'দোকানের load balancer থেকে', correct: false, explanation: 'Load balancer DNS-এর উত্তর দেয় না। DNS ঠিকানা দেওয়ার পরই browser load balancer-এর কাছে যায়।' },
    ],
  },
  {
    id: 'root-role',
    question: 'Recursive resolver root server-কে "shop.example.com-এর IP কী?" জিজ্ঞেস করলে root কী উত্তর দেয়?',
    options: [
      { text: '.com-এর দায়িত্বে থাকা TLD server-গুলোর ঠিকানা', correct: true, explanation: 'ঠিক। Root শুধু জানে কোন TLD কার দায়িত্বে। এটাকে বলে referral: "আমি জানি না, ওকে জিজ্ঞেস করো।"' },
      { text: '203.0.113.10', correct: false, explanation: 'Root-এর কাছে কোটি কোটি domain-এর IP থাকে না। থাকলে প্রতিটা বদলে root-কে জানাতে হতো, যা চালানো অসম্ভব।' },
      { text: 'NXDOMAIN, কারণ root নাম চেনে না', correct: false, explanation: 'NXDOMAIN আসে যখন নামটা আসলেই নেই। .com আছে, তাই root পরের ধাপ দেখিয়ে দেয়।' },
      { text: 'example.com-এর authoritative server-এর ঠিকানা', correct: false, explanation: 'সেটা দেয় .com TLD server। Root এক ধাপ ওপরে থাকে, শুধু TLD পর্যন্ত চেনে।' },
    ],
  },
  {
    id: 'migration',
    question: 'তোমার A record-এর TTL এখন 1 দিন। কাল সকালে server নতুন IP-তে সরাবে, আর চাও কয়েক মিনিটের মধ্যে সবাই নতুনটায় যাক। কী করবে?',
    options: [
      { text: 'আজই, বদলের অন্তত 1 দিন আগে TTL 60-300 সেকেন্ডে নামাও; কাল IP বদলাও; পুরোনো server কিছুক্ষণ চালু রাখো', correct: true, explanation: 'ঠিক। Resolver-দের কাছে থাকা পুরোনো 1 দিনের copy শেষ হতে 1 দিন লাগে। তারপর সবাই ছোট TTL-এ আছে, তাই বদল কয়েক মিনিটে ছড়ায়। কিছু resolver TTL পুরো মানে না, তাই পুরোনো server সাথে সাথে বন্ধ করো না।' },
      { text: 'কাল সকালে IP আর TTL একসাথে বদলাও', correct: false, explanation: 'নতুন TTL শুধু নতুন উত্তরের সাথে যায়। যাদের কাছে আগের 1 দিনের copy আছে, তারা সেটা শেষ না হওয়া পর্যন্ত পুরোনো IP-তে যাবে: 24 ঘণ্টা পর্যন্ত।' },
      { text: 'সব resolver-কে cache মুছতে বলো', correct: false, explanation: 'পৃথিবীর লাখো resolver তোমার নিয়ন্ত্রণে নেই। TTL-ই একমাত্র উপায় যেটা দিয়ে তুমি ওদের আচরণ ঠিক করো।' },
      { text: 'TTL 0 করে চিরকাল রেখে দাও', correct: false, explanation: 'TTL 0 মানে প্রতিটা lookup পুরো খোঁজ: প্রতি customer-এর DNS সময় বাড়ে, authoritative server-এ প্রশ্ন বহুগুণ বাড়ে। বদলের পর TTL আবার বাড়ানো উচিত।' },
    ],
  },
  {
    id: 'cname',
    question: 'www.shop.example.com-এর জন্য তুমি একটা CNAME বসালে: shop-lb.cloudprovider.net। এর মানে কী?',
    options: [
      { text: 'www.shop.example.com আরেকটা নামের ডাকনাম; IP জানতে resolver এবার shop-lb.cloudprovider.net খুঁজবে', correct: true, explanation: 'ঠিক। CNAME সরাসরি IP দেয় না, আরেকটা নাম দেয়। Cloud provider তার load balancer-এর IP বদলালেও তোমাকে কিছু বদলাতে হয় না।' },
      { text: 'Browser shop-lb.cloudprovider.net-এ redirect হবে, address bar-এ সেই নাম দেখাবে', correct: false, explanation: 'CNAME DNS-এর ভেতরের ব্যাপার। Browser-এর address bar-এ আগের নামই থাকে, আর request-এ Host হিসেবে www.shop.example.com যায়। Redirect হলো HTTP-র কাজ।' },
      { text: 'দুটো নামের email একই ঠিকানায় যাবে', correct: false, explanation: 'Email কোথায় যাবে তা ঠিক করে MX record, CNAME না।' },
      { text: 'shop-lb.cloudprovider.net-কে www.shop.example.com-এর মালিক বানানো হলো', correct: false, explanation: 'মালিকানা বদলায় না। Record তোমার authoritative server-এই থাকে, শুধু বলে "IP-র জন্য ওই নাম দেখো"।' },
    ],
  },
  {
    id: 'dns-lb',
    question: 'shop.example.com-এর দুটো A record: 203.0.113.10 আর 203.0.113.11। দ্বিতীয় server হঠাৎ বন্ধ হলো। কী ঘটবে?',
    options: [
      { text: 'যাদের resolver বা browser-এ .11 আছে, তাদের অনেকে TTL শেষ না হওয়া পর্যন্ত বন্ধ server-এ চেষ্টা করবে', correct: true, explanation: 'ঠিক। সাধারণ DNS server-এর স্বাস্থ্য জানে না, আর পুরোনো উত্তর cache-এ থাকে। কিছু browser পরের IP-তে চেষ্টা করে, কিন্তু আগে timeout পর্যন্ত অপেক্ষা করে। তাই DNS দিয়ে ভাগ করা load balancer-এর বিকল্প না।' },
      { text: 'DNS সাথে সাথে .11 বাদ দিয়ে শুধু .10 দেবে', correct: false, explanation: 'সাধারণ A record স্থির; কেউ বাদ না দিলে থেকে যায়। Health check-যুক্ত DNS service আছে, কিন্তু সেটা বাদ দিলেও cache-এর copy TTL পর্যন্ত টিকে থাকে।' },
      { text: 'কিছুই হবে না, কারণ DNS নিজেই traffic .10-এ সরিয়ে নেবে', correct: false, explanation: 'Traffic DNS-এর ভেতর দিয়ে যায় না। DNS শুধু ঠিকানা দেয়; কোন ঠিকানায় যাবে তা client ঠিক করে, আর সে জানে না .11 বন্ধ।' },
      { text: 'দুটো server-ই বন্ধ দেখাবে', correct: false, explanation: '.10 চালু, যাদের কাছে .10 আছে তারা ঠিকই পৌঁছাবে। সমস্যা শুধু .11-এর ভাগের customer-দের।' },
    ],
  },
  {
    id: 'negative-cache',
    question: 'নতুন subdomain api.shop.example.com-এর record বসানোর আগেই একজন tester সেটা খুলে "not found" পেল। এরপর record বসানো হলো, কিন্তু tester এখনো কিছুক্ষণ "not found" পাচ্ছে। কেন?',
    options: [
      { text: 'Resolver "নাম নেই" উত্তরটাও (NXDOMAIN) কিছুক্ষণ cache-এ রাখে', correct: true, explanation: 'ঠিক। একে negative caching বলে। কতক্ষণ রাখবে, তা zone-এর SOA record-এ লেখা সময় ঠিক করে। তাই নতুন নাম পরীক্ষার আগে record বসাও, পরে না।' },
      { text: 'নতুন record পুরো পৃথিবীতে "propagate" হতে সময় লাগে', correct: false, explanation: 'Authoritative server-এ record সাথে সাথে বসে যায়; কেউ ঠেলে পাঠায় না। দেরির আসল কারণ cache, এখানে "নাম নেই" উত্তরের cache।' },
      { text: 'নতুন subdomain-এর জন্য আলাদা domain কিনতে হয়', correct: false, explanation: 'Subdomain তোমার domain-এর ভেতরে, একটা record বসালেই হয়। কেনার কিছু নেই।' },
      { text: 'Browser-টা নষ্ট', correct: false, explanation: 'এটা স্বাভাবিক DNS আচরণ, কোনো নষ্ট জিনিস না।' },
    ],
  },
  {
    id: 'node-lookup',
    question: 'তোমার Node.js service প্রতি সেকেন্ডে 500 বার একটা payment API-তে request পাঠায়, প্রতিবার নতুন connection খুলে। Profiling-এ দেখা গেল অনেক সময় DNS-এ যাচ্ছে। সবচেয়ে কার্যকর সমাধান কোনটা?',
    options: [
      { text: 'Keep-alive দিয়ে connection আবার ব্যবহার করো, আর দরকার হলে TTL মেনে DNS উত্তর app-এ cache করো', correct: true, explanation: 'ঠিক। Node-এর dns.lookup() নিজে কিছু cache করে না, আর OS-এর getaddrinfo libuv-এর ছোট thread pool-এ চলে (default 4টা thread)। Connection বারবার ব্যবহার করলে lookup প্রায় লাগেই না।' },
      { text: 'TTL 0 সেট করতে payment provider-কে বলো', correct: false, explanation: 'TTL 0 হলে আরও বেশি lookup হতো, কম না। আর অন্যের DNS তোমার নিয়ন্ত্রণে নেই।' },
      { text: 'Payment API-এর IP code-এ চিরকালের জন্য লিখে রাখো', correct: false, explanation: 'Provider IP বদলালে (প্রায়ই বদলায়, বিশেষ করে CDN বা cloud-এর পেছনে) তোমার payment সাথে সাথে বন্ধ। Cache করতে হলে TTL মেনে করো।' },
      { text: 'আরও বেশি CPU core নাও', correct: false, explanation: 'সমস্যা CPU না, প্রতিটা request-এ network-এ গিয়ে উত্তরের অপেক্ষা। Core বাড়ালে অপেক্ষা কমে না।' },
    ],
  },
];
