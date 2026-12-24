import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'localhost',
    question: 'তুমি laptop-এ `npm run dev` চালিয়ে বন্ধুকে বললে phone থেকে `http://localhost:3000` খুলতে। কী হবে?',
    options: [
      {
        text: 'Phone নিজের ভেতরেই port 3000 খুঁজবে, তোমার দোকান পাবে না',
        correct: true,
        explanation: 'ঠিক। `localhost` মানে সবসময় "যে device-এ আছি সেটাই"। বন্ধুর phone-এ এর মানে বন্ধুর phone।',
      },
      {
        text: 'দোকান খুলবে, কারণ দুজন একই Wi-Fi-তে',
        correct: false,
        explanation: 'একই Wi-Fi-তেও `localhost` অন্য device-এ যায় না। তোমার laptop-এর local IP দিলে হয়তো যেত, কিন্তু সেটাও বাইরের internet থেকে কাজ করবে না।',
      },
      {
        text: 'DNS `localhost`-কে তোমার laptop-এর ঠিকানায় বদলে দেবে',
        correct: false,
        explanation: '`localhost` DNS-এ খোঁজা হয় না। প্রতিটা device নিজেই এর মানে জানে: নিজে।',
      },
      {
        text: 'Browser জানাবে যে এটা শুধু HTTPS-এ কাজ করে',
        correct: false,
        explanation: 'HTTP না HTTPS, এখানে সেটা সমস্যা না। সমস্যা হলো ঠিকানাটা ভুল machine-কে বোঝায়।',
      },
    ],
  },
  {
    id: 'journey-order',
    question: 'Customer `shop.example.com` লিখে Enter চাপল। নিচের কোন ক্রমটা ঠিক?',
    options: [
      {
        text: 'DNS থেকে IP → সেই IP-তে HTTP request → app database থেকে data আনে → response',
        correct: true,
        explanation: 'ঠিক। ঠিকানা না জেনে request পাঠানো যায় না, তাই DNS আগে। তারপর request, server-এর কাজ, শেষে উত্তর।',
      },
      {
        text: 'HTTP request → DNS → database → response',
        correct: false,
        explanation: 'IP না জানলে browser request পাঠাবে কোথায়? DNS সবার আগে।',
      },
      {
        text: 'Browser সরাসরি database-কে জিজ্ঞেস করে, তারপর server-কে',
        correct: false,
        explanation: 'Browser কখনো সরাসরি database-এ যায় না। App server মাঝখানে থেকে নিয়ম মানায় (দাম, stock, কে কী দেখতে পারে)।',
      },
      {
        text: 'DNS নিজেই server থেকে page এনে browser-কে দেয়',
        correct: false,
        explanation: 'DNS শুধু ঠিকানা বলে দেয়। Page আনতে browser নিজে server-এর কাছে যায়।',
      },
    ],
  },
  {
    id: 'mobile-vs-web',
    question: 'React website আর mobile app দুটোই তোমার backend ব্যবহার করে। Backend কী পাঠায়?',
    options: [
      {
        text: 'Website প্রথমে HTML, JavaScript আর CSS নেয়, তারপর দুজনেই একই API থেকে JSON নেয়',
        correct: true,
        explanation: 'ঠিক। Mobile app-এর screen আগে থেকেই app-এ বানানো, তাই তার শুধু data লাগে। একই API দুজনকে সেবা দেয়।',
      },
      {
        text: 'দুজনকেই সবসময় HTML পাঠাতে হয়',
        correct: false,
        explanation: 'Mobile app HTML দিয়ে screen আঁকে না। তার দরকার শুধু data, সাধারণত JSON।',
      },
      {
        text: 'Web আর mobile-এর জন্য আলাদা database লাগে',
        correct: false,
        explanation: 'Data একই: একই product, একই order। আলাদা database রাখলে দুটো মেলানোই বড় সমস্যা হতো।',
      },
      {
        text: 'Mobile app-এর জন্য HTTP ব্যবহার হয় না',
        correct: false,
        explanation: 'Mobile app-ও HTTP দিয়েই API-তে request পাঠায়, browser-এর মতোই।',
      },
    ],
  },
  {
    id: 'report-slowdown',
    question: 'সন্ধ্যার ভিড়ে কেউ মাসের sales report চালাল, আর সাথে সাথে customer-দের page ধীর হয়ে গেল। Customer একজনও বাড়েনি। কেন?',
    options: [
      {
        text: 'App আর database একই machine-এ, তাই report-এর ভারী query সেই একই CPU খেয়ে ফেলছে',
        correct: true,
        explanation: 'ঠিক। এক server-এ সবাই একই CPU, RAM আর disk ভাগ করে। Simulation-এ 3,000 user-এ report চালু করলে CPU 45% থেকে 85%-এ ওঠে।',
      },
      {
        text: 'Report চলার সময় DNS কাজ করে না',
        correct: false,
        explanation: 'DNS তোমার server-এ চলে না, report-এর সাথে এর কোনো সম্পর্ক নেই।',
      },
      {
        text: 'Report-এর সময় browser-এর cache মুছে যায়',
        correct: false,
        explanation: 'Server-এ কী চলছে, browser তা জানেই না। সমস্যা server-এর resource-এ।',
      },
      {
        text: 'Node.js একসাথে একটার বেশি request নিতে পারে না',
        correct: false,
        explanation: 'Node.js একসাথে অনেক request সামলায়। তার JavaScript একটা thread-এ চলে বলে একটা core-এর বেশি ব্যবহার করে না, কিন্তু সেটা এখানে কারণ না: customer বাড়েনি।',
      },
    ],
  },
  {
    id: 'disk-full',
    question: 'একদিন সকালে দেখা গেল নতুন order নেওয়া বন্ধ, কিন্তু product দেখা যাচ্ছে। Server-এ দেখলে disk 100% ভরা, বেশিরভাগই পুরনো log। কেন order বন্ধ হলো?',
    options: [
      {
        text: 'Database একই disk-এ লেখে, disk ভরা থাকায় সে নতুন order লিখতে পারছে না',
        correct: true,
        explanation: 'ঠিক। Product দেখা মানে শুধু পড়া, তাই চলছে। Order মানে লেখা, আর লেখার জায়গা নেই। Log rotation থাকলে এটা হতো না।',
      },
      {
        text: 'Log বেশি হলে CPU ধীর হয়ে যায়',
        correct: false,
        explanation: 'জমে থাকা log file CPU খায় না। সমস্যা হলো জায়গা: database লিখতে পারছে না।',
      },
      {
        text: 'Disk ভরলে HTTP request আসা বন্ধ হয়ে যায়',
        correct: false,
        explanation: 'Request আসছে, product-ও দেখা যাচ্ছে। শুধু যেখানে disk-এ লিখতে হয়, সেখানে আটকাচ্ছে।',
      },
      {
        text: 'এটা DNS-এর সমস্যা',
        correct: false,
        explanation: 'DNS ঠিক থাকলেই product দেখা যেত, আর যাচ্ছেও। সমস্যা server-এর ভেতরে।',
      },
    ],
  },
  {
    id: 'sync-responsibility',
    question: 'তোমার app-এ database, cache আর search index তিনটাই আছে। Database-এ একটা product-এর দাম 1,850 থেকে 1,650 টাকা করা হলো। Cache আর search-এ নতুন দাম কে পৌঁছাবে?',
    options: [
      {
        text: 'তোমার app-এর code, অথবা তোমার বানানো কোনো ব্যবস্থা',
        correct: true,
        explanation: 'ঠিক। প্রতিটা tool নিজের কাজ করে, অন্যকে খবর দেয় না। কয়েকটা অংশ জুড়ে system বানালে সেগুলো মেলানো তোমার দায়িত্ব। এর ভালো উপায় M06 আর M13-এ।',
      },
      {
        text: 'Database নিজে থেকেই cache আর search index-কে জানায়',
        correct: false,
        explanation: 'Database জানেই না তুমি কোন cache বা search ব্যবহার করছ। কেউ না মেলালে পুরনো দাম থেকে যাবে।',
      },
      {
        text: 'Cache কিছুক্ষণ পর নিজে database থেকে নতুন দাম নিয়ে আসে',
        correct: false,
        explanation: 'নিজে থেকে কিছু আনে না। মেয়াদ ঠিক করে দিলে পুরনো দাম মুছে যেতে পারে, কিন্তু সেটাও তোমাকেই ঠিক করতে হয়। আর search index তাতেও বদলায় না।',
      },
      {
        text: 'Browser reload দিলেই সব জায়গায় নতুন দাম চলে আসে',
        correct: false,
        explanation: 'Reload-এ browser আবার server-এর কাছে চায়। Server cache থেকে পুরনো দাম দিলে reload-এও পুরনো দামই আসবে।',
      },
    ],
  },
  {
    id: 'when-one-server',
    question: 'নিচের কোন ক্ষেত্রে এক server-এ সব চালানো সবচেয়ে যুক্তিসঙ্গত?',
    options: [
      {
        text: 'নতুন দোকান, দিনে 100 জন customer, কিছুক্ষণ বন্ধ থাকলে বড় ক্ষতি নেই',
        correct: true,
        explanation: 'ঠিক। হিসাবে দেখেছ এই traffic capacity-র 1%-ও না। এখন বাড়তি machine মানে শুধু খরচ আর ঝামেলা।',
      },
      {
        text: 'জাতীয় পর্যায়ের flash sale, এক মিনিটে লাখ request',
        correct: false,
        explanation: 'এত traffic এক machine-এ আঁটবে না, আর বন্ধ হলে বড় ক্ষতি। অনেক server আর আরও অনেক কিছু লাগবে।',
      },
      {
        text: 'Hospital-এর system, যা এক মিনিটও বন্ধ থাকা চলে না',
        correct: false,
        explanation: 'এক machine মানে single point of failure। এখানে শুরু থেকেই backup machine আর failover লাগবে।',
      },
      {
        text: 'Database-এ প্রতিদিন কয়েক ঘণ্টা ধরে ভারী analytics চলে, আর সাথে customer traffic',
        correct: false,
        explanation: 'ভারী analytics app-এর CPU কেড়ে নেবে। অন্তত database বা analytics-কে আলাদা machine-এ নেওয়া উচিত।',
      },
    ],
  },
];
