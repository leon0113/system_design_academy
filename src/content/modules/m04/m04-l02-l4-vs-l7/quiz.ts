import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'sees',
    question: 'একটা L4 load balancer কোন তথ্য দেখে server বাছে?',
    options: [
      { text: 'IP address আর port (আর protocol: TCP না UDP); HTTP-র path, header বা cookie না', correct: true, explanation: 'ঠিক। L4 মানে transport layer: TCP বা UDP-র খাম পর্যন্ত খোলে, ভেতরের HTTP পড়ে না।' },
      { text: 'URL path আর header', correct: false, explanation: 'সেটা L7-এর কাজ।' },
      { text: 'Response-এর status code', correct: false, explanation: 'L4 response-ও পড়ে না, শুধু byte পার করে।' },
      { text: 'User-এর login', correct: false, explanation: 'Login HTTP-র ভেতরের তথ্য।' },
    ],
  },
  {
    id: 'keepalive',
    question: 'একটা app একটাই keep-alive connection-এ 600টা request পাঠাল, L4 load balancer-এর পেছনে 3টা server। কী হবে?',
    options: [
      { text: '600টাই একটা server-এ, কারণ L4 connection-প্রতি একবার বাছে; L7 হলে প্রায় 200 করে', correct: true, explanation: 'ঠিক। Code sample 1-এ একটা connection-এর সব 6টা app-1-এ গেছে।' },
      { text: '200 করে তিনটায়', correct: false, explanation: 'L4 আলাদা request চেনেই না।' },
      { text: 'L4 connection কেটে দেবে', correct: false, explanation: 'L4 connection চালু রাখে, শুধু ভাগ করে না।' },
      { text: 'Load balancer error দেবে', correct: false, explanation: 'Keep-alive সম্পূর্ণ স্বাভাবিক।' },
    ],
  },
  {
    id: 'route',
    question: '/api/* এক দল server-এ আর /images/* আরেক দলে পাঠাতে চাও। কোন load balancer লাগবে?',
    options: [
      { text: 'L7, কারণ path HTTP request-এর ভেতরে; L4 সেটা পড়ে না, আর HTTPS-এ সেটা encrypted', correct: true, explanation: 'ঠিক। Code sample 2-এ একই connection-এর /images আলাদা pool-এ গেছে।' },
      { text: 'L4, port দিয়ে', correct: false, explanation: 'দুটোই একই port 443-এ আসে।' },
      { text: 'যেকোনোটা', correct: false, explanation: 'L4 path দেখে না।' },
      { text: 'DNS', correct: false, explanation: 'DNS শুধু domain নাম দেখে, path না।' },
    ],
  },
  {
    id: 'newserver',
    question: 'gRPC client-রা লম্বা connection রাখে, সামনে L4 load balancer। 4র্থ server যোগ করলে প্রথমে কী হয়?',
    options: [
      { text: 'নতুন server প্রায় কিছুই পায় না, পুরোনো connection পুরোনো server-এই থাকে; L7, client-side balancing, বা connection-এর বয়সের সীমা লাগে', correct: true, explanation: 'ঠিক। Split lab-এ বড় client-দের scenario-তে server 4 করে দেখো।' },
      { text: 'L4 চলমান connection নতুন server-এ সরিয়ে দেয়', correct: false, explanation: 'চলমান TCP connection অন্য server-এ সরানো যায় না।' },
      { text: 'সব client নিজে থেকেই আবার connect করে', correct: false, explanation: 'কোনো কারণ না থাকলে client connection রেখে দেয়।' },
      { text: 'ভাগ সাথে সাথে সমান হয়', correct: false, explanation: 'Connection না বদলালে ভাগ বদলায় না।' },
    ],
  },
  {
    id: 'tls',
    question: 'L7 load balancer-কে path দেখে route করতে হলে HTTPS-এর কী করতে হয়?',
    options: [
      { text: 'TLS load balancer-এ শেষ করতে হয়: certificate তার কাছে, সে decrypt করে পড়ে; দরকার হলে server-এর দিকে আবার encrypt করে', correct: true, explanation: 'ঠিক। Encrypted byte-এর ভেতরের path কেউ পড়তে পারে না।' },
      { text: 'কিছু না, path encrypted থাকে না', correct: false, explanation: 'HTTPS-এ path, header সব encrypted; শুধু domain নাম (SNI) খোলা।' },
      { text: 'Client-কে HTTP-তে নামাতে হয়', correct: false, explanation: 'Client HTTPS-এই থাকে; খোলা হয় load balancer-এ।' },
      { text: 'L7 TLS বোঝে না', correct: false, explanation: 'L7 প্রায় সবসময় TLS শেষ করে।' },
    ],
  },
  {
    id: 'clientip',
    question: 'L7 load balancer-এর পেছনে app দেখে সব request load balancer-এর IP থেকে। আসল client IP কোথায় পাবে?',
    options: [
      { text: 'X-Forwarded-For header-এ, যা L7 যোগ করে; L4-এ (যদি IP বদলায়) PROXY protocol দিয়ে, বা যে L4 client IP অক্ষত রাখে', correct: true, explanation: 'ঠিক। L7 নিজের connection খোলে, তাই header-এ জানায়। L4 HTTP-তে header লিখতে পারে না।' },
      { text: 'পাওয়া যায় না', correct: false, explanation: 'Header বা PROXY protocol এই কাজেই।' },
      { text: 'Cookie-তে', correct: false, explanation: 'Cookie client নিজে পাঠায়, IP-র নির্ভরযোগ্য উৎস না।' },
      { text: 'DNS থেকে', correct: false, explanation: 'DNS client-এর IP জানে না।' },
    ],
  },
  {
    id: 'choose',
    question: 'একটা PostgreSQL read replica-র দলের সামনে load balancer বসাতে চাও। কোনটা?',
    options: [
      { text: 'L4 (TCP), কারণ PostgreSQL-এর protocol HTTP না; L7 HTTP load balancer সেটা বোঝে না', correct: true, explanation: 'ঠিক। Database, Redis, MQTT, game-এর UDP: এদের সামনে L4, বা সেই protocol-এর বিশেষ proxy।' },
      { text: 'L7 HTTP load balancer', correct: false, explanation: 'HTTP load balancer database protocol পার্স করতে পারে না।' },
      { text: 'DNS round robin-ই একমাত্র পথ', correct: false, explanation: 'L4 load balancer আছে, আর বিশেষ proxy-ও।' },
      { text: 'Database-এর সামনে load balancer বসে না', correct: false, explanation: 'Read replica-র সামনে প্রায়ই বসে।' },
    ],
  },
];
