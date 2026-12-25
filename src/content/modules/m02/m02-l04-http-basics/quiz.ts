import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'end-of-headers',
    question: 'TCP শুধু byte-এর ধারা দেয়। তাহলে server কীভাবে বোঝে একটা HTTP/1.1 request-এর header কোথায় শেষ আর body কত byte?',
    options: [
      { text: 'একটা ফাঁকা লাইন header শেষ করে, আর Content-Length (বা chunked encoding) বলে body কত বড়', correct: true, explanation: 'ঠিক। এটাই HTTP-র framing। TCP lesson-এ নিজে newline দিয়ে framing করেছিলে; HTTP একই কাজ করে নিজের নিয়মে।' },
      { text: 'প্রতিটা request আলাদা TCP packet-এ যায়', correct: false, explanation: 'TCP packet-এর সীমা app দেখতেই পায় না। একটা request অনেক packet-এ যেতে পারে, দুটো request একটা packet-এ।' },
      { text: 'Server একটু অপেক্ষা করে; আর data না এলে ধরে নেয় শেষ', correct: false, explanation: 'অনুমানের ওপর চললে ধীর network-এ request কাটা পড়ত। HTTP স্পষ্ট নিয়মে শেষ চিহ্নিত করে।' },
      { text: 'প্রতিবার request-এর পরে connection বন্ধ হয়', correct: false, explanation: 'HTTP/1.1-এ connection default-এ খোলা থাকে (keep-alive), তাই শেষ বোঝার জন্য বন্ধের ওপর ভরসা করা যায় না।' },
    ],
  },
  {
    id: 'idempotent',
    question: 'নিচের কোন request দুবার পাঠালে আর একবার পাঠালে server-এর শেষ অবস্থা একই থাকে (idempotent)?',
    options: [
      { text: 'PUT /api/cart/items/7 body {"qty": 3}', correct: true, explanation: 'ঠিক। PUT বলে "এটা এমন করে দাও"। দুবার করলেও qty 3-ই থাকে। তাই network ভাঙলে নিরাপদে আবার পাঠানো যায়।' },
      { text: 'POST /api/orders', correct: false, explanation: 'প্রতিটা POST একটা নতুন order বানায়। দুবার পাঠালে দুটো order। এজন্যই POST-এর retry-তে idempotency key লাগে।' },
      { text: 'POST /api/cart/items/7/increment', correct: false, explanation: '"এক বাড়াও" দুবার করলে দুই বাড়ে। এটা idempotent না।' },
      { text: 'PATCH /api/wallet body {"addTaka": 100}', correct: false, explanation: 'PATCH নিজে idempotent হওয়ার কথা দেয় না। এখানে "100 যোগ করো" দুবার হলে 200 যোগ হবে।' },
    ],
  },
  {
    id: '401-403',
    question: 'একজন login করা customer অন্য customer-এর order দেখতে চাইল। Server কোন status দেবে?',
    options: [
      { text: '403 Forbidden, বা order-এর অস্তিত্বই লুকাতে চাইলে 404', correct: true, explanation: 'ঠিক। Server জানে সে কে (তাই 401 না), কিন্তু অনুমতি নেই। অনেক API এখানে 404 দেয়, যাতে বাইরের কেউ জানতে না পারে ওই নম্বরে order আছে।' },
      { text: '401 Unauthorized', correct: false, explanation: '401 মানে server জানে না তুমি কে (login নেই বা token অচল)। এখানে customer login করা।' },
      { text: '500 Internal Server Error', correct: false, explanation: 'Server-এ কোনো গোলমাল হয়নি; নিয়ম মেনেই "না" বলছে। 500 দিলে monitoring ভুল alarm দেবে।' },
      { text: '200, খালি body দিয়ে', correct: false, explanation: '200 মানে সফল। Client ভাববে order আছে কিন্তু খালি। অনুমতি না থাকা স্পষ্ট করে জানাতে হয়।' },
    ],
  },
  {
    id: '502-504',
    question: 'Customer দেখল 504 Gateway Timeout। এই উত্তর কে দিয়েছে, আর কী ঘটেছে?',
    options: [
      { text: 'Load balancer বা proxy দিয়েছে: পেছনের app server নির্দিষ্ট সময়ে উত্তর দেয়নি', correct: true, explanation: 'ঠিক। 502 আর 504 সাধারণত মাঝের proxy বা load balancer-এর তৈরি। 502: পেছন থেকে ভাঙা বা কোনো উত্তর পাওয়া যায়নি; 504: সময়মতো আসেনি। Debug শুরু হয় app server-এর log আর ধীর query থেকে।' },
      { text: 'Browser নিজে দিয়েছে, কারণ internet ধীর', correct: false, explanation: 'Browser-এর timeout হলে browser নিজের error page দেখায়, কোনো HTTP status আসে না।' },
      { text: 'App server দিয়েছে, কারণ request ভুল', correct: false, explanation: 'ভুল request-এর জন্য 4xx। 504 মানে কারো অপেক্ষার সময় পেরিয়ে গেছে।' },
      { text: 'DNS server দিয়েছে', correct: false, explanation: 'DNS HTTP status দেয় না। DNS ব্যর্থ হলে request server পর্যন্ত যায়ই না।' },
    ],
  },
  {
    id: 'content-type',
    question: 'তোমার Express route-এ req.body undefined আসছে, যদিও client JSON পাঠাচ্ছে। সবচেয়ে সম্ভাব্য কারণ?',
    options: [
      { text: 'Request-এ Content-Type: application/json header নেই, তাই express.json() body পড়েনি', correct: true, explanation: 'ঠিক। express.json() শুধু ওই Content-Type দেখলেই body parse করে। fetch-এ string body দিলে default Content-Type হয় text/plain। FastAPI এই অবস্থায় 422 দেয়।' },
      { text: 'GET দিয়ে body পাঠানো উচিত ছিল', correct: false, explanation: 'GET-এর body-র কোনো নির্দিষ্ট মানে নেই, অনেক server আর proxy সেটা ফেলে দেয়। Data পাঠাতে POST, PUT বা PATCH।' },
      { text: 'JSON-এর আকার খুব বড়', correct: false, explanation: 'আকার সীমা পেরোলে express.json() 413 error দেয়, চুপচাপ undefined না।' },
      { text: 'HTTP/1.1 body সমর্থন করে না', correct: false, explanation: 'করে। Body-র দৈর্ঘ্য Content-Length বা chunked encoding দিয়ে জানানো হয়।' },
    ],
  },
  {
    id: 'host-header',
    question: 'একটা server-এর একটাই IP: 203.0.113.10। তাতে shop.example.com আর blog.example.com দুটো আলাদা site চলে। Server কীভাবে বোঝে কোন site চাওয়া হচ্ছে?',
    options: [
      { text: 'Request-এর Host header দেখে', correct: true, explanation: 'ঠিক। HTTP/1.1-এ Host header বাধ্যতামূলক, ঠিক এই কারণে। Nginx-এর মতো server এটা দেখে ঠিক site বা app-এ পাঠায়।' },
      { text: 'IP address দেখে', correct: false, explanation: 'দুটো নামই DNS-এ একই IP-তে যায়। IP দেখে আলাদা করা যায় না।' },
      { text: 'Port দেখে', correct: false, explanation: 'দুটোই সাধারণত 443-এ। Port একই।' },
      { text: 'Path দেখে, যেমন /shop আর /blog', correct: false, explanation: 'Path site-এর ভেতরের ঠিকানা। এখানে দুটো site-এর path একই হতে পারে (/), তাই পার্থক্য করে Host।' },
    ],
  },
  {
    id: 'six-connections',
    question: 'একটা page-এ একই host থেকে 60টা ছোট file। HTTP/1.1, browser 6টা connection খোলে, RTT 100 ms, connection আগেই খোলা। শুধু অপেক্ষায় কমপক্ষে কত সময়?',
    options: [
      { text: 'প্রায় 1,000 ms: 60 ÷ 6 = 10 round trip', correct: true, explanation: 'ঠিক। প্রতিটা connection এক সময়ে একটা request বহন করে, উত্তর পুরো এলে পরেরটা। 10 × 100 ms = 1 সেকেন্ড, কোনো data বড় না হলেও।' },
      { text: '100 ms, কারণ সব একসাথে যায়', correct: false, explanation: 'HTTP/1.1-এ একটা connection-এ একসাথে অনেক request চলে না। একসাথে যায় শুধু 6টা।' },
      { text: '6,000 ms', correct: false, explanation: 'এটা হতো একটা connection-এ (60 × 100 ms)। 6টা connection ভাগ করে নেয়।' },
      { text: '600 ms', correct: false, explanation: '6 × 100 ms হিসাবটা উল্টো। ভাগ হবে file-এর সংখ্যা ÷ connection: 10 round trip।' },
    ],
  },
];
