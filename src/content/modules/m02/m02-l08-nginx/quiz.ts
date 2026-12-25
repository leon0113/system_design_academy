import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'location-regex',
    question: 'Config-এ আছে "location /api/v2/ { proxy_pass … }" আর তার পরে "location ~* \\.(png|jpg)$ { … }"। Request: /api/v2/logo.png। কোন block জিতবে?',
    options: [
      { text: 'Regex block, কারণ prefix মিললেও (^~ না থাকলে) Nginx regex দেখে, আর মেলা প্রথম regex জেতে', correct: true, explanation: 'ঠিক। লম্বা prefix শুধু মনে রাখা হয়; কোনো regex মিললে সেটাই জেতে। Lab-এ নিজে দেখো। Prefix-কে নিশ্চিতভাবে জেতাতে চাইলে "location ^~ /api/v2/"।' },
      { text: '/api/v2/, কারণ সবচেয়ে লম্বা prefix', correct: false, explanation: 'লম্বা prefix জেতে শুধু তখন, যখন কোনো regex মেলে না, বা prefix-এ ^~ থাকে।' },
      { text: 'যেটা config-এ আগে লেখা', correct: false, explanation: 'File-এর ক্রম শুধু regex-গুলোর নিজেদের মধ্যে গোনা হয়। Prefix-এর ক্ষেত্রে ক্রম না, দৈর্ঘ্য।' },
      { text: 'দুটোই চলবে', correct: false, explanation: 'একটা request-এ ঠিক একটা location জেতে।' },
    ],
  },
  {
    id: 'trailing-slash',
    question: '"location /api/v2/ { proxy_pass http://shop_v2/; }"। Customer চাইল /api/v2/products। App কোন path পাবে?',
    options: [
      { text: '/products: proxy_pass-এ URI অংশ (এখানে "/") থাকলে, মেলা prefix (/api/v2/) সেটা দিয়ে বদলে যায়', correct: true, explanation: 'ঠিক। "http://shop_v2" (শেষে কিছু না) দিলে app পেত পুরো /api/v2/products। এই একটা slash অনেক 404-এর কারণ। আসল Nginx-এ মিলিয়ে দেখা হয়েছে।' },
      { text: '/api/v2/products, সবসময় একই', correct: false, explanation: 'সেটা হয় শুধু যখন proxy_pass-এ host:port-এর পরে কিছু নেই।' },
      { text: '/v2/products', correct: false, explanation: 'পুরো মেলা prefix /api/v2/ বদলায়, শুধু /api/ না।' },
      { text: 'Error, কারণ slash দুটো', correct: false, explanation: 'Nginx এটা স্বাভাবিকভাবে মেনে নেয়।' },
    ],
  },
  {
    id: 'spa-fallback',
    question: 'React app-এ customer সরাসরি /products/42 খুলল বা page refresh করল, আর Nginx 404 দিচ্ছে। Config-এ কী লাগবে?',
    options: [
      { text: 'location / { try_files $uri $uri/ /index.html; }: file না পেলে index.html দাও, React Router বাকিটা সামলাবে', correct: true, explanation: 'ঠিক। Disk-এ /products/42 নামে কোনো file নেই; ওটা browser-এর ভেতরের route। তবে /assets/-এর মতো জায়গায় আলাদা "try_files $uri =404" রাখো, নইলে হারানো JS file-এর বদলে HTML আসবে আর browser অদ্ভুত error দেবে।' },
      { text: 'proxy_pass দিয়ে Node.js-এ পাঠানো', correct: false, explanation: 'কাজ করবে, কিন্তু একটা static file-এর জন্য Node.js-কে খাটানোর দরকার নেই।' },
      { text: 'Disk-এ প্রতিটা product-এর জন্য folder বানানো', correct: false, explanation: 'অসম্ভব আর অপ্রয়োজনীয়। একটা নিয়মই যথেষ্ট।' },
      { text: 'error_page 404 =200 /index.html', correct: false, explanation: 'কাজ করতে পারে, কিন্তু আসল 404-গুলোও লুকিয়ে ফেলে আর পরিষ্কার না। try_files-ই প্রচলিত উপায়।' },
    ],
  },
  {
    id: '413',
    question: 'Customer 3 MB-র একটা ছবি upload করছে, Node.js-এর log-এ কিছুই নেই, browser পাচ্ছে 413। কারণ?',
    options: [
      { text: 'Nginx-এর client_max_body_size, যার default 1 MB; Nginx নিজেই ফিরিয়ে দিয়েছে, app পর্যন্ত যায়নি', correct: true, explanation: 'ঠিক। 413 মানে body অনেক বড়। দরকার মতো বাড়াও (যেমন 5m), তবে শুধু upload-এর location-এ বাড়ানো ভালো। App-এরও নিজের সীমা থাকে (যেমন express.json-এর limit)।' },
      { text: 'Node.js crash করেছে', correct: false, explanation: 'তাহলে 502 আসত।' },
      { text: 'Rate limit', correct: false, explanation: 'Rate limit-এ 429 (বা default-এ 503)।' },
      { text: 'Customer-এর internet ধীর', correct: false, explanation: 'ধীর হলে সময় বেশি লাগে বা timeout হয়, 413 না।' },
    ],
  },
  {
    id: 'reload',
    question: 'Production-এ Nginx config বদলালে নিরাপদ ক্রম কোনটা?',
    options: [
      { text: 'nginx -t দিয়ে পরীক্ষা, তারপর nginx -s reload (বা systemctl reload nginx)', correct: true, explanation: 'ঠিক। -t ভুল ধরে ফেলে। Reload-এ master নতুন worker চালায়, পুরোনোরা চলতি request শেষ করে বন্ধ হয়; কোনো connection কাটে না। Config-এ ভুল থাকলে reload ব্যর্থ হয় আর পুরোনো config চলতে থাকে।' },
      { text: 'systemctl restart nginx', correct: false, explanation: 'Restart সব process বন্ধ করে আবার চালায়: চলতি connection কাটে, আর config-এ ভুল থাকলে Nginx আর চালুই হয় না।' },
      { text: 'Server reboot', correct: false, explanation: 'অনেক বেশি downtime, আর দরকার নেই।' },
      { text: 'Config বদলালে Nginx নিজেই পড়ে নেয়', correct: false, explanation: 'পড়ে না। Reload বা restart না করা পর্যন্ত পুরোনো config চলে।' },
    ],
  },
  {
    id: 'add-header',
    question: 'Server block-এ HSTS-এর add_header আছে। /assets/ location-এ নতুন একটা add_header Cache-Control যোগ করার পর দেখা গেল JS file-এর response-এ HSTS নেই। কেন?',
    options: [
      { text: 'কোনো location-এ নিজের add_header থাকলে ওপরের স্তরের add_header-গুলো সেখানে আর আসে না; দরকারি header সেখানে আবার লিখতে হয়', correct: true, explanation: 'ঠিক। Nginx-এর এই নিয়ম অনেককে অবাক করে। আসল Nginx-এ চালিয়ে দেখা হয়েছে: /assets/-এ HSTS আবার না লিখলে হারিয়ে যায়।' },
      { text: 'HSTS শুধু HTML-এ কাজ করে', correct: false, explanation: 'Header যেকোনো response-এ আসতে পারে; browser প্রথম HTTPS response থেকেই মনে রাখে।' },
      { text: 'Cache-Control আর HSTS একসাথে থাকতে পারে না', correct: false, explanation: 'পারে, যদি দুটোই ওই location-এ লেখা থাকে।' },
      { text: 'gzip header মুছে দেয়', correct: false, explanation: 'gzip শুধু Content-Encoding যোগ করে, অন্য header মোছে না।' },
    ],
  },
  {
    id: 'worker-math',
    question: '4 core-এর server-এ worker_processes auto আর worker_connections 1024। শুধু reverse proxy হিসেবে প্রায় কতজন client একসাথে সামলাবে?',
    options: [
      { text: 'প্রায় 2,048: মোট 4 × 1,024 = 4,096 connection, কিন্তু প্রতিটা proxied request দুটো নেয় (client আর app)', correct: true, explanation: 'ঠিক। বেশি দরকার হলে worker_connections বাড়াও, আর OS-এর খোলা file-এর সীমাও (worker_rlimit_nofile বা ulimit)।' },
      { text: '1,024', correct: false, explanation: 'worker_connections প্রতিটা worker-এর জন্য, আর worker আছে 4টা।' },
      { text: '4,096', correct: false, explanation: 'Proxy-তে প্রতিটা client-এর জন্য app-এর দিকেও একটা connection লাগে।' },
      { text: 'যত খুশি', correct: false, explanation: 'Memory আর file descriptor-এর সীমা আছে; config-এর সংখ্যাই প্রথম সীমা।' },
    ],
  },
];
