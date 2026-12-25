import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'rr-breaks',
    question: 'তিনটা সমান server, round robin। 10% request হলো 800 ms-এর export, বাকিগুলো 40 ms। p95 খারাপ হয় কেন?',
    options: [
      { text: 'Round robin পালা দেখে, server কতটা ব্যস্ত দেখে না; কয়েকটা export এক server-এ জমলে পালা এলে ছোট request-ও তার লাইনে দাঁড়ায়', correct: true, explanation: 'ঠিক। ভাগ সংখ্যায় সমান, কিন্তু কাজে না। Algorithm lab-এ traffic 130 করে round robin আর least connections মিলিয়ে দেখো।' },
      { text: 'Round robin কিছু request বাদ দেয়', correct: false, explanation: 'Round robin কোনো request বাদ দেয় না; সব পাঠায়, শুধু ভুল জায়গায়।' },
      { text: 'Round robin সব request এক server-এ পাঠায়', correct: false, explanation: 'সংখ্যায় ভাগ একদম সমান: 33/33/33।' },
      { text: 'Export-এর কারণে network ধীর হয়', correct: false, explanation: 'সমস্যা server-এর slot আর লাইনে, network-এ না।' },
    ],
  },
  {
    id: 'smooth',
    question: 'Weight 5:1:1। Smooth weighted round robin-এ প্রথম 7টা request কোথায় যায়?',
    options: [
      { text: 'app-1, app-1, app-2, app-1, app-3, app-1, app-1', correct: true, explanation: 'ঠিক। app-1 পায় 5টা, কিন্তু টানা না; মাঝে মাঝে বাকিরা ঢোকে। Code sample 1-এ এই ক্রমই এসেছে।' },
      { text: 'app-1 পাঁচবার, তারপর app-2, তারপর app-3', correct: false, explanation: 'এটা সাধারণ (naive) পদ্ধতি; app-1-এ টানা 5টা request-এর ঢল যায়।' },
      { text: 'app-1, app-2, app-3 পালা করে', correct: false, explanation: 'এটা weight ছাড়া round robin।' },
      { text: 'Random', correct: false, explanation: 'Weighted round robin পুরোপুরি নির্ধারিত; কোনো random নেই।' },
    ],
  },
  {
    id: 'blackhole',
    question: 'Least connections চলছে। app-3-এর database password ভুল, প্রতিটা request 2 ms-এ 500 দেয়। কী হবে?',
    options: [
      { text: 'app-3-এর চলমান request প্রায় সবসময় 0, তাই least connections তাকেই সবচেয়ে বেশি পাঠায়; error 33%-এর অনেক বেশি হয়', correct: true, explanation: 'ঠিক। Algorithm lab-এ "s3 ভাঙা" বাছলে least connections-এ error প্রায় 80%। সমাধান health check আর error দেখে বাদ দেওয়া: পরের lesson।' },
      { text: 'Least connections ভাঙা server চিনে বাদ দেয়', correct: false, explanation: 'Least connections শুধু চলমান request গোনে; 500 আর 200-এর পার্থক্য করে না।' },
      { text: 'ঠিক 33% error, round robin-এর মতো', correct: false, explanation: 'Round robin-এ 33%; least connections ভাঙা server-কে বেশি পছন্দ করে।' },
      { text: 'app-3 overload হয়ে যায়', correct: false, explanation: 'সে overload হয় না, কারণ কাজই করে না; সমস্যা হলো সে খুব দ্রুত "শেষ" করে।' },
    ],
  },
  {
    id: 'slowstart',
    question: 'Least connections-এর pool-এ একটা নতুন server যোগ হলো। প্রথম কয়েক সেকেন্ডে কী ঝুঁকি?',
    options: [
      { text: 'তার চলমান সংখ্যা 0, তাই হঠাৎ প্রায় সব নতুন request সে পায়, অথচ তার cache খালি, connection pool তৈরি হয়নি; এজন্য slow start দিয়ে ধীরে ধীরে ভাগ বাড়ানো হয়', correct: true, explanation: 'ঠিক। HAProxy, Nginx Plus আর cloud load balancer-এ slow start নামে এই সুবিধা থাকে।' },
      { text: 'নতুন server কিছুই পায় না', correct: false, explanation: 'উল্টো; least connections তাকেই সবচেয়ে খালি দেখে।' },
      { text: 'পুরনো server-গুলোর connection কেটে যায়', correct: false, explanation: 'চলমান request যেখানে আছে সেখানেই শেষ হয়।' },
      { text: 'কোনো ঝুঁকি নেই', correct: false, explanation: 'ঠান্ডা server-এ হঠাৎ ঢল একটা পরিচিত সমস্যা।' },
    ],
  },
  {
    id: 'p2c',
    question: '20টা load balancer instance, প্রতিটা নিজের হিসাবে least connections চালায়। Power of two choices কেন ভালো হতে পারে?',
    options: [
      { text: 'সবাই একই "সবচেয়ে খালি" server দেখে একসাথে তাকে ভরে না; দুটো random-এর মধ্যে ভালোটা নিলে ভাগ প্রায় least connections-এর মতোই ভালো, ঝাঁক বাঁধা ছাড়া', correct: true, explanation: 'ঠিক। Random অংশটা ঝাঁক ভাঙে, তুলনার অংশটা ব্যস্ত server এড়ায়। Envoy-র least request এভাবে কাজ করে।' },
      { text: 'Power of two choices সব server-এর অবস্থা জানে', correct: false, explanation: 'সে মাত্র দুটো server দেখে।' },
      { text: 'এটা round robin-এর আরেক নাম', correct: false, explanation: 'Round robin অবস্থা দেখে না; এটা দেখে।' },
      { text: 'এটা ভাঙা server চিনতে পারে', correct: false, explanation: 'না; Algorithm lab-এ "s3 ভাঙা"-তে এরও error অনেক।' },
    ],
  },
  {
    id: 'nat',
    question: 'IP hash চালু। একটা mobile operator-এর অনেক user একটাই public IP দিয়ে আসে (NAT), যা মোট traffic-এর 30%। তিনটা server হলে সেই server কত পায়, বাকিরা সমান ভাগ হলে?',
    options: [
      { text: '30% + 70% ÷ 3 ≈ 53.3%, ন্যায্য ভাগের প্রায় 1.6 গুণ', correct: true, explanation: 'ঠিক। একটা IP মানে একটা hash মানে একটা server; ভেতরে কতজন, IP hash জানে না।' },
      { text: '33.3%', correct: false, explanation: 'তাহলে hash প্রতিটা user আলাদা চিনত; সে শুধু IP দেখে।' },
      { text: '30%', correct: false, explanation: 'বাকি 70%-এর একটা ভাগও সেই server পায়।' },
      { text: '100%', correct: false, explanation: 'বাকি IP-গুলো তিন server-এ ছড়ায়।' },
    ],
  },
  {
    id: 'remap',
    question: 'hash(IP) % N দিয়ে client ভাগ হচ্ছে, server 3 থেকে 4 হলো। মোটামুটি কত % client নতুন server পায়?',
    options: [
      { text: 'প্রায় 75%: hash-এর মান 12-এর চক্রে কেবল 0, 1, 2-তে % 3 আর % 4 মেলে, মানে 3/12 = 25% থাকে', correct: true, explanation: 'ঠিক। Code sample 3-এ 75.4% এসেছে। Consistent hashing-এ মাত্র প্রায় 25% সরে।' },
      { text: '25%, শুধু নতুন server-এর ভাগটা', correct: false, explanation: 'আদর্শে তাই হওয়া উচিত, কিন্তু % N-এ প্রায় সবার হিসাব বদলায়।' },
      { text: '0%', correct: false, explanation: 'N বদলালে % N-এর ফল বদলায়।' },
      { text: '100%', correct: false, explanation: 'কিছু hash মানের জন্য দুই ভাগশেষ মিলে যায়।' },
    ],
  },
];
