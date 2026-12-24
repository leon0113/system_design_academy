import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'scalable-meaning',
    question: 'একজন বললেন, "আমাদের backend scalable।" এই কথার পর সবচেয়ে কাজের প্রশ্ন কোনটা?',
    options: [
      { text: 'কোন load কীভাবে বাড়লে? যেমন feed খোলা দশ গুণ হলে, বা একজন seller-এর follower দশ গুণ হলে, কী করবে?', correct: true, explanation: 'ঠিক। Scalability কোনো system-এর গায়ে লাগানো label না। নির্দিষ্ট load নির্দিষ্টভাবে বাড়লে কী করার পথ আছে, সেটাই আসল প্রশ্ন।' },
      { text: 'কোন programming language-এ লেখা?', correct: false, explanation: 'Language গতিতে কিছুটা প্রভাব ফেলে, কিন্তু কোন load-এ system ভাঙবে তা মূলত design আর load-এর ধরন ঠিক করে।' },
      { text: 'কয়টা server আছে?', correct: false, explanation: 'Server-এর সংখ্যা আজকের অবস্থা বলে। কোন load বাড়লে কোথায় ভাঙবে আর তখন কী করবে, তা বলে না।' },
      { text: 'Cloud-এ চলে কি না?', correct: false, explanation: 'Cloud-এ machine যোগ করা সোজা, কিন্তু design যদি এক জায়গায় আটকে থাকে (যেমন একটা database), বাড়তি machine কাজে আসে না।' },
    ],
  },
  {
    id: 'same-users-different-load',
    question: '10,000 user-এর একটা online দোকান আর 10,000 user-এর একটা group chat app। Load কি একই?',
    options: [
      { text: 'না। দোকানে মূলত পড়া হয়, chat-এ প্রতিটা message অনেকের কাছে পৌঁছায় আর সবার connection খোলা থাকে। Load parameter আলাদা।', correct: true, explanation: 'ঠিক। User-এর সংখ্যা load না। প্রতিটা user কী করে, কতবার, আর একটা কাজ থেকে কত কাজ তৈরি হয়, সেটাই load।' },
      { text: 'হ্যাঁ, user সমান তাই load সমান', correct: false, explanation: 'দোকানে একজন দিনে 20টা page দেখলে 2,00,000 request। Chat-এ একজন 100 message পাঠালে আর group-এ 10 জন থাকলে 1 কোটি delivery। একই user, আলাদা load।' },
      { text: 'দোকানের load সবসময় বেশি, কারণ সেখানে টাকা আছে', correct: false, explanation: 'টাকা থাকলে correctness-এর দাবি বেশি, কিন্তু load-এর সংখ্যা বেশি হবে এমন না।' },
      { text: 'বলা যায় না, যতক্ষণ না server কিনছি', correct: false, explanation: 'Server কেনার আগেই user কী করবে তা থেকে load parameter হিসাব করা যায়। আসলে কেনার আগেই করা উচিত।' },
    ],
  },
  {
    id: 'pull-cost',
    question: 'প্রতি সেকেন্ডে 3,000 বার feed খোলা হয়, প্রত্যেক customer 50 জন seller follow করে। Pull পদ্ধতিতে প্রতি সেকেন্ডে কতগুলো seller-এর তালিকা খুঁজতে হবে?',
    options: [
      { text: '1,50,000', correct: true, explanation: 'ঠিক। প্রতিটা feed খোলায় 50 জনের নতুন product খোঁজা: 3,000 × 50 = 1,50,000।' },
      { text: '3,000', correct: false, explanation: 'এটা push-এর হিসাব, যেখানে প্রতিটা feed খোলায় একটাই আগে থেকে বানানো তালিকা পড়া হয়।' },
      { text: '50', correct: false, explanation: 'এটা একটা feed খোলার খরচ। প্রতি সেকেন্ডে 3,000 বার খোলা হয়।' },
      { text: '6,000', correct: false, explanation: '3,000 × 2 হলো, কিন্তু 2 হলো প্রতি সেকেন্ডে post-এর সংখ্যা, feed খোলার খরচে এর ভূমিকা নেই।' },
    ],
  },
  {
    id: 'push-big-seller',
    question: 'Push পদ্ধতিতে সাধারণ post থেকে প্রতি সেকেন্ডে 10,000 write হচ্ছে। Feed store সেকেন্ডে 50,000 write পারে। 4,00,000 follower-এর একটা brand post করলে সবার feed-এ পৌঁছাতে মোটামুটি কত সময়?',
    options: [
      { text: 'প্রায় 10 সেকেন্ড', correct: true, explanation: 'ঠিক। বাকি ক্ষমতা 50,000 − 10,000 = 40,000/সেকেন্ড। 4,00,000 / 40,000 = 10 সেকেন্ড। এর মধ্যে বাকিদের post-ও লাইনে।' },
      { text: 'প্রায় 8 সেকেন্ড', correct: false, explanation: '4,00,000 / 50,000 = 8। কিন্তু 10,000/সেকেন্ড আগে থেকেই সাধারণ post-এ যাচ্ছে, তাই পুরো 50,000 পাওয়া যায় না।' },
      { text: 'সাথে সাথে, কারণ post একবারই লেখা হয়', correct: false, explanation: 'এটা pull-এর বৈশিষ্ট্য। Push-এ প্রতিটা follower-এর তালিকায় আলাদা করে লিখতে হয়।' },
      { text: 'প্রায় 40 সেকেন্ড', correct: false, explanation: '4,00,000 / 10,000 = 40, মানে বাকি ক্ষমতার জায়গায় ব্যস্ত অংশ দিয়ে ভাগ করা হয়েছে।' },
    ],
  },
  {
    id: 'hybrid-why',
    question: 'Hybrid পদ্ধতিতে খুব বড় seller-দের post push না করে feed খোলার সময় মেশানো হয়। কেন সবার জন্য এটা করা হয় না?',
    options: [
      { text: 'তাহলে আবার pull-এর মতো প্রতিটা feed খোলায় 50টা খোঁজ লাগবে; বড় seller অল্প, তাই শুধু তাদের মেশানো সস্তা', correct: true, explanation: 'ঠিক। একজন customer 50 জনের মধ্যে মোটে 2-3 জন বড় seller follow করে। শুধু তাদের মেশালে প্রতি feed-এ 3টা খোঁজ, 50টা না।' },
      { text: 'বড় seller-দের data আলাদা database-এ থাকে', correct: false, explanation: 'Data কোথায় থাকে সেটা কারণ না। কারণ হলো কাজের পরিমাণ: follower-এর সংখ্যা আর পড়ার সংখ্যা।' },
      { text: 'ছোট seller-দের post জরুরি না', correct: false, explanation: 'সবার post-ই feed-এ যায়। শুধু কখন কাজটা হয়, সেটা আলাদা।' },
      { text: 'Hybrid আসলে push-এর চেয়ে ধীর, তাই সীমিত রাখা', correct: false, explanation: 'Hybrid-এ feed খোলায় একটু বেশি কাজ (3টা খোঁজ বনাম 1টা), কিন্তু বড় post-এর write-এর ঝড় থাকে না। এটা একটা ভারসাম্য।' },
    ],
  },
  {
    id: 'average-vs-peak',
    question: 'তোমার দোকানে দিনে 15 লাখ request আসে, যার 12% আসে রাত 8-9টায়। Server-এর capacity কোন সংখ্যা ধরে ঠিক করবে?',
    options: [
      { text: 'ব্যস্ত ঘণ্টার প্রায় 50 req/s, আর তার ওপর ব্যস্ত সেকেন্ডের বাড়তি', correct: true, explanation: 'ঠিক। 15,00,000 × 0.12 = 1,80,000; ÷ 3,600 = 50 req/s। দিনের গড় 17.4 req/s, কিন্তু server ভাঙে ব্যস্ত মুহূর্তে।' },
      { text: 'দিনের গড়, প্রায় 17 req/s', correct: false, explanation: 'গড় ধরলে রাত 8টায় চাহিদা তিন গুণ হবে আর server ভরে যাবে।' },
      { text: 'দিনে 15 লাখ, মানে 15 লাখ req/s', correct: false, explanation: 'দিনের মোট সংখ্যা আর প্রতি সেকেন্ডের সংখ্যা আলাদা। দিনে 86,400 সেকেন্ড।' },
      { text: 'রাতের সবচেয়ে ফাঁকা সময়', correct: false, explanation: 'ফাঁকা সময় ধরে capacity ঠিক করলে বাকি সব সময়ে ভরে যাবে।' },
    ],
  },
  {
    id: 'weighted',
    question: 'Push পদ্ধতিতে কোন seller feed store-এ সবচেয়ে বেশি চাপ দেয়?',
    options: [
      { text: 'যার follower × দিনে post সবচেয়ে বেশি', correct: true, explanation: 'ঠিক। 300 follower আর দিনে 20 post = 6,000 write। 4,00,000 follower আর দিনে 5 post = 20,00,000 write। শুধু follower বা শুধু post দেখলে ভুল হবে।' },
      { text: 'যে সবচেয়ে বেশি post করে', correct: false, explanation: 'অনেক post কিন্তু অল্প follower হলে মোট write কম। গুণফলটাই আসল।' },
      { text: 'যার সবচেয়ে বেশি product আছে', correct: false, explanation: 'পুরনো product আবার push হয় না। চাপ আসে নতুন post থেকে, follower দিয়ে গুণ হয়ে।' },
      { text: 'সবাই সমান চাপ দেয়', correct: false, explanation: 'Follower-এর সংখ্যা seller ভেদে শত থেকে লাখ। চাপও তাই হাজার গুণ আলাদা।' },
    ],
  },
];
