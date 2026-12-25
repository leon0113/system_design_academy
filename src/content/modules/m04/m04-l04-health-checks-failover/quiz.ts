import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'detect',
    question: 'Health check প্রতি 10 সেকেন্ডে, পরপর 3টা ব্যর্থ হলে বাদ। একটা server crash করলে টের পেতে কত সময় লাগে?',
    options: [
      { text: '20 থেকে 30 সেকেন্ড, crash দুই check-এর মাঝে কখন হলো তার ওপর; গড়ে প্রায় 25', correct: true, explanation: 'ঠিক। প্রথম ব্যর্থ check আসে 0-10 s পরে, তারপর আরও দুটো, প্রতিটা 10 s পরপর।' },
      { text: 'সাথে সাথে', correct: false, explanation: 'Active check শুধু নির্দিষ্ট সময় পরপর দেখে; তার মাঝে load balancer কিছু জানে না।' },
      { text: '10 সেকেন্ড', correct: false, explanation: 'একবার ব্যর্থ হলেই বাদ দেয় না; পরপর 3 বার লাগে।' },
      { text: '3 সেকেন্ড', correct: false, explanation: '3 হলো ব্যর্থতার সংখ্যা, সেকেন্ড না।' },
    ],
  },
  {
    id: 'tcp',
    question: 'Node.js server-এর event loop একটা লম্বা loop-এ আটকে আছে। Load balancer-এর health check শুধু TCP connect দেখে। কী হবে?',
    options: [
      { text: 'Check pass করে, কারণ operating system নিজেই TCP connection নেয়; অথচ কোনো request-এর উত্তর আসে না। HTTP check লাগবে', correct: true, explanation: 'ঠিক। Detection lab-এ "Event loop আটকে গেছে" আর "TCP connect" বেছে দেখো: টের পায়ই না।' },
      { text: 'Check ব্যর্থ হয়, কারণ server ব্যস্ত', correct: false, explanation: 'TCP handshake kernel করে, Node.js-এর event loop না।' },
      { text: 'Load balancer নিজে থেকে restart করে', correct: false, explanation: 'Load balancer শুধু traffic সরায়; restart অন্য কারো কাজ (liveness probe, systemd, PM2)।' },
      { text: 'কিছুই হয় না, কারণ hung server-এ কেউ request পাঠায় না', correct: false, explanation: 'Pool-এ থাকলে তার ভাগের request যায়, আর timeout পর্যন্ত আটকে থাকে।' },
    ],
  },
  {
    id: 'flap',
    question: 'একটা সুস্থ server মাঝে মাঝে 3 সেকেন্ড থমকে যায় (garbage collection)। Check প্রতি 2 সেকেন্ডে, একবার ব্যর্থ হলেই বাদ। কী সমস্যা?',
    options: [
      { text: 'Flapping: সুস্থ server বারবার বাদ পড়ে আর ফেরে; বাকিদের ওপর চাপ বাড়ে। পরপর ব্যর্থতার সংখ্যা এমন রাখো যাতে সংখ্যা × interval একটা থমকে যাওয়ার চেয়ে লম্বা হয়', correct: true, explanation: 'ঠিক। Detection lab-এ "মাঝে মাঝে থমকে যায়", interval 2, ব্যর্থ 3 করলে ভুল বাদ শূন্য।' },
      { text: 'কোনো সমস্যা নেই, দ্রুত টের পাওয়াই ভালো', correct: false, explanation: 'দ্রুততার দাম ভুল বাদ; সুস্থ server হারানোও ক্ষতি।' },
      { text: 'Server crash করবে', correct: false, explanation: 'Check-এর setting server-কে crash করায় না।' },
      { text: 'Check-এর traffic-এ server ডুবে যাবে', correct: false, explanation: 'প্রতি 2 s-এ একটা ছোট request খুবই সামান্য।' },
    ],
  },
  {
    id: 'deep',
    question: 'প্রতিটা server-এর /health database-এ একটা query চালায়। Database 10 সেকেন্ডের জন্য ধীর হলো। সবচেয়ে বড় ঝুঁকি কী?',
    options: [
      { text: 'সব server-এর check একসাথে ব্যর্থ, load balancer সবাইকে বাদ দেয়; ছোট সমস্যা পুরো outage হয়ে যায়', correct: true, explanation: 'ঠিক। ভাগের dependency readiness-এ রাখলে এটাই হয়। তাই check-এ নিজের অবস্থা, আর অনেক load balancer সবাই অসুস্থ হলে fail open করে।' },
      { text: 'শুধু একটা server বাদ পড়ে', correct: false, explanation: 'Database সবার ভাগের, তাই সবার check একসাথে ব্যর্থ হয়।' },
      { text: 'Database-এর query cache হয়ে যায়', correct: false, explanation: 'সমস্যা cache-এর না, একসাথে সবাইকে বাদ দেওয়ার।' },
      { text: 'কোনো ঝুঁকি নেই, deep check সবসময় ভালো', correct: false, explanation: 'Deep check বেশি দেখে, কিন্তু ভুল জিনিসে সবাইকে একসাথে ফেলে দিতে পারে।' },
    ],
  },
  {
    id: 'liveness',
    question: 'Kubernetes-এ liveness আর readiness probe-এর পার্থক্য কী?',
    options: [
      { text: 'Liveness ব্যর্থ হলে container restart হয়; readiness ব্যর্থ হলে শুধু traffic পাঠানো বন্ধ, process চলতে থাকে', correct: true, explanation: 'ঠিক। তাই liveness-এ শুধু "process কি সত্যিই আটকে গেছে", আর readiness-এ "এখন request নিতে পারব কি"।' },
      { text: 'দুটো একই জিনিস', correct: false, explanation: 'ফল আলাদা: একটা restart, আরেকটা শুধু traffic সরানো।' },
      { text: 'Liveness database দেখে, readiness দেখে না', correct: false, explanation: 'Liveness-এ database দেখলে database ধীর হলে সব container restart হয়, আরও খারাপ।' },
      { text: 'Readiness শুধু চালুর সময় একবার চলে', correct: false, explanation: 'Readiness সারাক্ষণ চলে; shutdown-এর সময়ও কাজে লাগে।' },
    ],
  },
  {
    id: 'drain',
    question: 'Deploy-এর সময় একটা server বন্ধ করতে হবে, তাতে কয়েকটা checkout চলছে। ঠিক ক্রম কোনটা?',
    options: [
      { text: 'Readiness বন্ধ করে load balancer থেকে বাদ, তার টের পাওয়ার অপেক্ষা, নতুন connection বন্ধ, চলমান request শেষ হতে দেওয়া, তারপর process বন্ধ', correct: true, explanation: 'ঠিক। Code sample 2-এ export শেষ হয়ে 200 দিয়েছে, তারপর process বের হয়েছে।' },
      { text: 'সাথে সাথে process বন্ধ; client আবার চেষ্টা করবে', correct: false, explanation: 'চলমান checkout মাঝপথে কাটে; POST সবসময় নিরাপদে আবার চালানো যায় না।' },
      { text: 'আগে নতুন connection বন্ধ, তারপর load balancer-কে জানানো', correct: false, explanation: 'তাহলে load balancer টের পাওয়ার আগ পর্যন্ত নতুন request refused হয়।' },
      { text: 'Load balancer-এর health check বন্ধ করে দেওয়া', correct: false, explanation: 'Check বন্ধ করলে load balancer অন্ধ হয়, আরও খারাপ।' },
    ],
  },
  {
    id: 'capacity',
    question: 'তিনটা server, প্রতিটা সর্বোচ্চ 140 request/s সামলায়, মোট traffic 300। একটা বাদ পড়লে কী হয়?',
    options: [
      { text: 'বাকি দুটো 150 করে পায়, সীমার বেশি; তারা ধীর হয়, তাদের check-ও ব্যর্থ হতে পারে, আর একে একে সবাই পড়ে', correct: true, explanation: 'ঠিক। Health check traffic সরায়, capacity বানায় না। N+1 আর headroom লাগে (হিসাব 2)।' },
      { text: 'কিছু হয় না, load balancer ভাগ করে নেয়', correct: false, explanation: '300 ÷ 2 = 150, যা 140-এর বেশি।' },
      { text: 'Load balancer বাড়তি 20 request ফেলে দেয়', correct: false, explanation: 'সাধারণ load balancer নিজে থেকে request ফেলে না; server-এর লাইন লম্বা হয়।' },
      { text: 'বাদ পড়া server নিজে থেকে ফেরত আসে', correct: false, explanation: 'Check pass না করা পর্যন্ত ফেরে না।' },
    ],
  },
];
