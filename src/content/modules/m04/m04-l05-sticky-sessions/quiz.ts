import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'cookie',
    question: 'Load balancer-এর cookie দিয়ে sticky session চালু। একজন user-এর প্রথম request-এ কী ঘটে?',
    options: [
      { text: 'Cookie নেই, তাই load balancer সাধারণ নিয়মে একটা server বাছে, আর response-এ নিজের একটা cookie যোগ করে যাতে লেখা কোন server; পরের request-এ সেই cookie দেখে একই server-এ পাঠায়', correct: true, explanation: 'ঠিক। Code sample 1-এ login-এর response-এ "lb cookie -> app-1" এসেছে, তারপর সব request app-1-এ।' },
      { text: 'Browser নিজে server বাছে', correct: false, explanation: 'Browser জানেই না পেছনে কয়টা server; সে শুধু cookie রেখে ফেরত পাঠায়।' },
      { text: 'App server cookie-তে নিজের IP লিখে দেয়, load balancer-কে কিছু করতে হয় না', correct: false, explanation: 'App-এর cookie-ও ব্যবহার করা যায়, কিন্তু তখনও load balancer-কে সেটা পড়ে server চিনতে হয়; আর ভেতরের IP বাইরে দেওয়া ঠিক না।' },
      { text: 'DNS user-কে একটা নির্দিষ্ট server-এর IP দেয়', correct: false, explanation: 'সেটা DNS round robin; resolver-এর cache-এর কারণে user ধরে stickiness হয় না।' },
    ],
  },
  {
    id: 'crash',
    question: 'Sticky cookie আছে, session server-এর memory-তে। app-2 crash করল। তার user-দের কী হয়?',
    options: [
      { text: 'Load balancer তাদের অন্য server-এ পাঠায় আর cookie বদলায়, কিন্তু সেখানে session নেই: তারা logged out, cart খালি', correct: true, explanation: 'ঠিক। Sticky শুধু user-কে একই জায়গায় পাঠায়; সেই জায়গা মরলে state-ও যায়। Sticky lab-এ "app-2 crash" দেখো: প্রায় 33%।' },
      { text: 'Session অন্য server-এ copy হয়ে যায়', correct: false, explanation: 'Memory-র session অন্য কোথাও নেই; কেউ copy করেনি।' },
      { text: 'Load balancer তাদের app-2 ফেরা পর্যন্ত অপেক্ষা করায়', correct: false, explanation: 'Load balancer মরা server-এ পাঠায় না, আর অপেক্ষাও করায় না।' },
      { text: 'কিছুই হয় না, cookie-তে session আছে', correct: false, explanation: 'lb cookie-তে শুধু server-এর নাম; session app-2-এর memory-তে ছিল।' },
    ],
  },
  {
    id: 'iphash-crash',
    question: 'IP hash দিয়ে stickiness (hash % চালু server-এর সংখ্যা), session memory-তে। তিনটা server-এর একটা crash করলে কতজন logout হয়?',
    options: [
      { text: 'প্রায় 67%: % 3 থেকে % 2 হওয়ায় বাকি দুই server-এর অনেক user-এরও server বদলায়, শুধু crash হওয়াটার না', correct: true, explanation: 'ঠিক। Code sample 3-এ 30,000-এর 20,052 জন। Cookie-তে শুধু সেই server-এর এক-তৃতীয়াংশ।' },
      { text: 'ঠিক 33%, crash হওয়া server-এর user-রা', correct: false, explanation: 'Cookie-তে তাই হয়। Hash % N-এ N বদলালে প্রায় সবার হিসাব বদলায় (আগের lesson)।' },
      { text: '0%', correct: false, explanation: 'Crash হওয়া server-এর user-রা অন্তত হারায়।' },
      { text: '100%', correct: false, explanation: 'কিছু user-এর ভাগশেষ মিলে যায়, তারা একই server-এ থাকে।' },
    ],
  },
  {
    id: 'scaleout',
    question: 'Sale-এ তিনটা server প্রায় ভরা, তুমি 4র্থ server যোগ করলে। Sticky cookie থাকলে প্রথম কয়েক মিনিট কী হয়?',
    options: [
      { text: 'পুরোনো user-রা পুরোনো server-এই আটকে থাকে; নতুন server শুধু নতুন session পায়, তাই ভরা server-গুলো ধীরে ধীরে হালকা হয়', correct: true, explanation: 'ঠিক। Session গড়ে 20 মিনিট হলে 5 মিনিটে নতুন server পায় মাত্র 6.25%। Shared store-এ সাথে সাথে 25%।' },
      { text: 'সাথে সাথে চারজন 25% করে পায়', correct: false, explanation: 'সেটা stickiness ছাড়া হয়; cookie পুরোনো user-কে পুরোনো server-এ রাখে।' },
      { text: 'Load balancer পুরোনো user-দের cookie বদলে নতুন server-এ পাঠায়', correct: false, explanation: 'তাহলে তাদের memory-র session হারাত; load balancer তা করে না।' },
      { text: 'নতুন server-এ সব user চলে যায়', correct: false, explanation: 'নতুন server কোনো user-এর cookie-তে নেই।' },
    ],
  },
  {
    id: 'deploy',
    question: 'Session memory-তে, sticky cookie, তিনটা server, rolling deploy। কতজন logout হয়?',
    options: [
      { text: 'সবাই: প্রতিটা server restart-এ তার memory খালি, আর তিনটাই restart হয়', correct: true, explanation: 'ঠিক। একে একে হলেও শেষে সবার server একবার restart হয়েছে। এড়াতে হলে session শেষ হওয়া পর্যন্ত drain, যা deploy-কে ঘণ্টায় নিয়ে যায় (হিসাব 3)।' },
      { text: 'এক-তৃতীয়াংশ', correct: false, explanation: 'সেটা একটা server-এর; deploy তিনটাকেই restart করে।' },
      { text: 'কেউ না, কারণ rolling deploy একটা একটা করে হয়', correct: false, explanation: 'একটা একটা করে হলে site চালু থাকে, কিন্তু প্রত্যেক server-এর memory-র session তবু যায়।' },
      { text: 'কেউ না, কারণ cookie আছে', correct: false, explanation: 'Cookie শুধু server-এর নাম মনে রাখে, session না।' },
    ],
  },
  {
    id: 'when',
    question: 'নিচের কোনটায় stickiness-এর সত্যিকার যুক্তি আছে?',
    options: [
      { text: 'Socket.IO, যেখানে HTTP long polling চালু: handshake আর পরের polling request একই server-এ না গেলে connection ভাঙে', correct: true, explanation: 'ঠিক। একটা logical connection কয়েকটা HTTP request-এ ছড়ানো; সেই connection-এর state server-এ। শুধু WebSocket transport হলে এক TCP connection-ই একটা server-এ থাকে।' },
      { text: 'Login session, কারণ Redis চালানো ঝামেলা', correct: false, explanation: 'এটাই সেই অর্ধেক সমাধান; crash আর deploy-এ session যায়।' },
      { text: 'Load সমান রাখতে', correct: false, explanation: 'Stickiness load অসমান করে, সমান না।' },
      { text: 'Health check দ্রুত করতে', correct: false, explanation: 'Stickiness-এর সাথে health check-এর গতির সম্পর্ক নেই।' },
    ],
  },
  {
    id: 'signed',
    question: 'Load balancer-এর cookie-তে সরাসরি "app-2" লেখা, আর load balancer সেটা যাচাই না করে মানে। কী ঝুঁকি?',
    options: [
      { text: 'যে কেউ cookie বদলে নিজের সব request (বা একটা bot-এর সব request) একটা নির্দিষ্ট server-এ পাঠাতে পারে, আর ভেতরের নামও বাইরে যায়; তাই cookie sign বা encrypt করা হয়', correct: true, explanation: 'ঠিক। Code sample 2-এ বদলানো cookie বাতিল হয়ে সাধারণ নিয়মে server বাছা হয়েছে।' },
      { text: 'কোনো ঝুঁকি নেই, cookie browser-এর ভেতরে থাকে', correct: false, explanation: 'Cookie client-এর হাতে, যে কেউ বদলাতে পারে।' },
      { text: 'Session চুরি হয়', correct: false, explanation: 'lb cookie-তে session নেই; সমস্যা হলো server বেছে নেওয়ার ক্ষমতা client-এর হাতে।' },
      { text: 'Load balancer crash করে', correct: false, explanation: 'ভালোভাবে লেখা load balancer অজানা মানে crash করে না, তবে যাচাই না করলে মেনে নেয়।' },
    ],
  },
];
