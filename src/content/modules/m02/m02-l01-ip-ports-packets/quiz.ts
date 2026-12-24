import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'ip-vs-port',
    question: 'একটা server-এ Node.js app (port 3000) আর PostgreSQL (port 5432) দুটোই চলছে। একটা আসা packet কোন program-এর, সেটা কী দিয়ে ঠিক হয়?',
    options: [
      { text: 'Packet-এর গন্তব্য port দিয়ে; IP address দিয়ে শুধু machine-টা খোঁজা হয়', correct: true, explanation: 'ঠিক। IP হলো বাড়ির ঠিকানা, port হলো ফ্ল্যাট নম্বর। একই machine-এ অনেক program, প্রত্যেকে নিজের port-এ শোনে।' },
      { text: 'IP address দিয়ে, প্রতিটা program-এর আলাদা IP থাকে', correct: false, explanation: 'সাধারণত একটা machine-এর একটা (বা কয়েকটা) IP, আর সব program সেটাই ভাগ করে। আলাদা করে port।' },
      { text: 'Packet-এর আকার দিয়ে', correct: false, explanation: 'আকার দিয়ে কিছু বোঝা যায় না। Header-এ লেখা port-ই বলে দেয়।' },
      { text: 'Operating system অনুমান করে', correct: false, explanation: 'কোনো অনুমান নেই। Program শুরু হওয়ার সময় একটা port-এ শোনার কথা OS-কে জানায়, আর OS সেই port-এর packet তাকে দেয়।' },
    ],
  },
  {
    id: 'private',
    question: 'নিচের কোন ঠিকানা internet থেকে সরাসরি পৌঁছানো যায় না?',
    options: [
      { text: '10.0.1.25', correct: true, explanation: 'ঠিক। 10.x.x.x private range-এ। Cloud-এর ভেতরের network আর বাসার router এগুলো ব্যবহার করে। Internet-এর router এমন ঠিকানার দিকে packet পাঠায় না।' },
      { text: '8.8.8.8', correct: false, explanation: 'এটা public ঠিকানা (একটা জনপ্রিয় DNS service), যেকোনো জায়গা থেকে পৌঁছানো যায়।' },
      { text: '172.32.0.1', correct: false, explanation: 'Private range হলো 172.16 থেকে 172.31। 172.32 তার বাইরে, তাই public।' },
      { text: '1.1.1.1', correct: false, explanation: 'এটাও একটা public DNS service-এর ঠিকানা।' },
    ],
  },
  {
    id: 'localhost',
    question: 'Docker container-এর ভেতরে Node.js app `app.listen(3000, "127.0.0.1")` দিয়ে চালু। Container-এর বাইরে থেকে কেউ পৌঁছাতে পারছে না। কেন?',
    options: [
      { text: '127.0.0.1 হলো loopback: শুধু সেই machine (এখানে container) নিজের ভেতর থেকে পৌঁছাতে পারে। বাইরে থেকে নিতে 0.0.0.0-তে শুনতে হবে', correct: true, explanation: 'ঠিক। 0.0.0.0 মানে "এই machine-এর সব ঠিকানায় শোনো"। খুব সাধারণ একটা ভুল, আর error message প্রায়ই শুধু "connection refused"।' },
      { text: 'Port 3000 internet-এ বন্ধ থাকে', correct: false, explanation: 'Port নম্বরে কোনো জাদু নেই। সমস্যা হলো কোন ঠিকানায় শুনছে।' },
      { text: 'Docker সব সময় network বন্ধ রাখে', correct: false, explanation: 'Docker port খুলে দিতে পারে, কিন্তু app নিজে যদি শুধু loopback-এ শোনে, তবু বাইরে থেকে আসা request পৌঁছায় না।' },
      { text: 'Node.js container-এ চলে না', correct: false, explanation: 'চলে, অসংখ্য app এভাবেই চলে। শোনার ঠিকানা বদলালেই হবে।' },
    ],
  },
  {
    id: 'packets',
    question: '200 KB-এর একটা product ছবি network দিয়ে যাবে। মোটামুটি কতগুলো packet লাগবে, যদি একটা packet-এ প্রায় 1,460 byte data ধরে?',
    options: [
      { text: 'প্রায় 137টা', correct: true, explanation: 'ঠিক। 2,00,000 ÷ 1,460 ≈ 136.99, তাই 137টা। প্রতিটা আলাদা ঘুরে আসতে পারে, হারাতে পারে।' },
      { text: '1টা', correct: false, explanation: 'একটা packet সাধারণত 1,500 byte-এর বেশি নিতে পারে না (MTU)। বড় data ভাঙতেই হয়।' },
      { text: 'প্রায় 14টা', correct: false, explanation: 'এটা 20 KB-এর জন্য। 200 KB তার 10 গুণ।' },
      { text: 'প্রায় 2,00,000টা', correct: false, explanation: 'প্রতিটা byte আলাদা packet না। এক packet-এ প্রায় 1,460 byte।' },
    ],
  },
  {
    id: 'ip-promise',
    question: 'IP layer packet পৌঁছানোর ব্যাপারে কী কথা দেয়?',
    options: [
      { text: 'কোনো কথা দেয় না: packet হারাতে, দেরিতে আসতে, ক্রম বদলাতে বা দুবার আসতে পারে; শুধু চেষ্টা করে', correct: true, explanation: 'ঠিক। একে "best effort" বলে। নির্ভরযোগ্যতা আসে ওপরের layer থেকে, সাধারণত TCP।' },
      { text: 'প্রতিটা packet ঠিক ক্রমে পৌঁছাবে', correct: false, explanation: 'আলাদা packet আলাদা পথে যেতে পারে, তাই ক্রম বদলাতে পারে।' },
      { text: 'হারালে নিজেই আবার পাঠাবে', correct: false, explanation: 'IP-র router-রা ব্যস্ত হলে packet ফেলে দেয়, কাউকে জানায়ও না। আবার পাঠানো TCP-র কাজ।' },
      { text: 'নির্দিষ্ট সময়ের মধ্যে পৌঁছাবে', correct: false, explanation: 'কোনো সময়ের সীমা নেই। ভিড় বাড়লে router-এর লাইনে packet অপেক্ষা করে।' },
    ],
  },
  {
    id: 'nat',
    question: 'তোমার বাসার 5টা device (phone, laptop, TV...) একসাথে internet ব্যবহার করছে, কিন্তু ISP দিয়েছে একটাই public IP। এটা কীভাবে কাজ করে?',
    options: [
      { text: 'Router NAT করে: বাইরে যাওয়া packet-এ নিজের public IP আর আলাদা port বসায়, মনে রাখে কোনটা কার, উত্তর এলে ঠিক device-এ পাঠায়', correct: true, explanation: 'ঠিক। এই কারণেই IPv4-এর প্রায় 430 কোটি ঠিকানা দিয়ে তার চেয়ে অনেক বেশি device চলে। একটা ফল: বাইরের কেউ নিজে থেকে তোমার laptop-এ connection খুলতে পারে না।' },
      { text: 'একসাথে শুধু একটা device চলে, বাকিরা অপেক্ষা করে', correct: false, explanation: 'সবাই একসাথে চলে। Router port দিয়ে কোন connection কার, তা আলাদা রাখে।' },
      { text: 'প্রতিটা device গোপনে নিজের public IP নেয়', correct: false, explanation: 'Device-গুলো router থেকে private IP পায়, যেমন 192.168.0.105।' },
      { text: 'ISP প্রতিটা device-এর data আলাদা তারে পাঠায়', correct: false, explanation: 'একই connection দিয়ে সবার packet যায়। আলাদা করা হয় header-এর ঠিকানা আর port দিয়ে।' },
    ],
  },
  {
    id: 'cidr',
    question: 'Firewall-এর নিয়ম: "10.0.1.0/24 থেকে database port-এ ঢুকতে দাও"। এই নিয়ম কতগুলো ঠিকানা ধরে?',
    options: [
      { text: '256টা: 10.0.1.0 থেকে 10.0.1.255', correct: true, explanation: 'ঠিক। /24 মানে প্রথম 24 bit স্থির, বাকি 8 bit বদলায়: 2⁸ = 256। শুধু app server-দের subnet ঢুকতে পারে।' },
      { text: '24টা', correct: false, explanation: '24 হলো স্থির bit-এর সংখ্যা, ঠিকানার সংখ্যা না।' },
      { text: 'শুধু 10.0.1.0', correct: false, explanation: 'একটা ঠিকানা বোঝাতে লেখা হয় /32।' },
      { text: '65,536টা', correct: false, explanation: 'এটা /16-এর জন্য (2¹⁶)। /24-এ 256।' },
    ],
  },
];
