import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'tcp-promise',
    question: 'TCP তোমার app-কে কোন কথা দেয়?',
    options: [
      { text: 'পাঠানো byte-গুলো ঠিক ক্রমে, কোনোটা বাদ বা দুবার না দিয়ে পৌঁছাবে, যতক্ষণ connection টিকে আছে', correct: true, explanation: 'ঠিক। হারানো packet আবার পাঠানো, দুবার আসা বাদ দেওয়া, ক্রম সাজানো, সব TCP-র ভেতরে। App শুধু একটা ধারাবাহিক byte stream দেখে।' },
      { text: 'Data একটা নির্দিষ্ট সময়ের মধ্যে পৌঁছাবে', correct: false, explanation: 'TCP দেরি দূর করতে পারে না। বরং হারানো packet আবার পাঠাতে গিয়ে দেরি বাড়ে। কোনো সর্বোচ্চ সময়ের কথা নেই।' },
      { text: 'Server-এর app request সফলভাবে process করেছে', correct: false, explanation: 'TCP-র ACK মানে শুধু অন্য machine-এর OS byte পেয়েছে। App crash করতে পারে তার আগে বা পরে। সাফল্য জানতে app-এর নিজের উত্তর লাগে।' },
      { text: 'প্রতিটা write() ওপাশে আলাদা একটা message হিসেবে আসবে', correct: false, explanation: 'TCP byte stream, message না। তিনটা write একটা chunk-এ আসতে পারে, একটা write দুই টুকরায়। Message আলাদা করতে framing লাগে (যেমন প্রতি লাইনে একটা)।' },
    ],
  },
  {
    id: 'handshake-cost',
    question: 'Dhaka থেকে Singapore-এর server-এ RTT 70 ms। নতুন TCP connection খুলে একটা ছোট request পাঠিয়ে উত্তর পেতে network-এ কমপক্ষে কত সময়?',
    options: [
      { text: 'প্রায় 140 ms: handshake-এ এক round trip, request-response-এ আরেক', correct: true, explanation: 'ঠিক। SYN → SYN-ACK এক round trip; তারপর ACK-এর সাথেই request যায়, উত্তর আসে আরেক round trip-এ। HTTPS হলে TLS-এর জন্য আরও যোগ হয় (পরের lesson-গুলোতে)।' },
      { text: '70 ms', correct: false, explanation: 'এটা শুধু request-response। নতুন connection-এ আগে handshake-এর একটা পুরো round trip লাগে।' },
      { text: '35 ms', correct: false, explanation: '35 ms শুধু একদিকে যাওয়ার সময়। উত্তর ফিরে আসতে হবে, আর আগে handshake।' },
      { text: '210 ms, কারণ handshake তিন ধাপের', correct: false, explanation: 'তিন ধাপ, কিন্তু তৃতীয় ধাপ (ACK) request-এর সাথেই চলে যায়, আলাদা অপেক্ষা লাগে না। তাই handshake-এর খরচ এক round trip।' },
    ],
  },
  {
    id: 'hol',
    question: 'একটা TCP connection-এ 20টা packet আসছে। Packet 5 হারাল, 6-20 ঠিকঠাক পৌঁছাল। App এখন কী পায়?',
    options: [
      { text: 'শুধু 1-4; 6-20 OS-এর কাছে অপেক্ষা করে যতক্ষণ না 5 আবার পাঠানো হয়ে পৌঁছায়', correct: true, explanation: 'ঠিক। TCP ক্রম ভাঙে না, তাই একটা হারানো packet তার পরের সবকিছু আটকে রাখে। একে head-of-line blocking বলে; HTTP/2 আর HTTP/3-এর গল্পে এটা গুরুত্বপূর্ণ।' },
      { text: '1-4 আর 6-20, পরে 5 এলে মাঝখানে বসিয়ে নেয়', correct: false, explanation: 'TCP app-কে ফাঁকসহ data দেয় না। App সবসময় ধারাবাহিক byte পায়।' },
      { text: 'কিছুই না, পুরো transfer আবার শুরু হয়', correct: false, explanation: 'শুধু হারানো packet আবার পাঠানো হয়, পুরোটা না। 6-20 OS-এর buffer-এ রাখা থাকে।' },
      { text: '1-4 আর 6-20; 5 চিরতরে হারায়', correct: false, explanation: 'এটা UDP-র আচরণ। TCP হারানো packet আবার পাঠায়।' },
    ],
  },
  {
    id: 'when-udp',
    question: 'নিচের কোনটায় UDP (বা UDP-র ওপর বানানো কিছু) সবচেয়ে মানানসই?',
    options: [
      { text: 'Video call-এর audio, যেখানে 200 ms দেরিতে আসা শব্দ আর কাজে লাগে না', correct: true, explanation: 'ঠিক। হারানো packet আবার পাঠাতে যে সময় লাগে, ততক্ষণে সেই শব্দ বাজানোর সময় পার হয়ে গেছে। এক মুহূর্তের ফাঁক ভালো, পুরো call আটকে যাওয়ার চেয়ে।' },
      { text: 'Payment-এর request', correct: false, explanation: 'একটা byte-ও হারানো চলবে না, আর ক্রম জরুরি। এখানে TCP (HTTPS-এর ভেতরে)।' },
      { text: 'Database-এ order লেখা', correct: false, explanation: 'Database driver সবসময় TCP ব্যবহার করে; হারানো query বা ভাঙা উত্তর মানে ভুল data।' },
      { text: '50 MB file download', correct: false, explanation: 'File-এর প্রতিটা byte লাগবে, ঠিক ক্রমে। TCP-ই স্বাভাবিক পছন্দ (বা QUIC, যা UDP-র ওপর নিজেই নির্ভরযোগ্যতা বানায়)।' },
    ],
  },
  {
    id: 'refused-vs-timeout',
    question: 'তোমার app database-এ connect করতে গিয়ে সাথে সাথে ECONNREFUSED পেল। এর সবচেয়ে সম্ভাব্য মানে কী?',
    options: [
      { text: 'Machine-এ পৌঁছানো গেছে, কিন্তু ওই port-এ কোনো process শুনছে না', correct: true, explanation: 'ঠিক। OS নিজে RST পাঠিয়ে "কেউ নেই" জানায়, তাই error সাথে সাথে আসে। Database বন্ধ, ভুল port, বা শুধু 127.0.0.1-এ শুনছে।' },
      { text: 'Machine বন্ধ বা network-এর পথ নেই', correct: false, explanation: 'তখন সাধারণত কেউই উত্তর দেয় না, তাই error আসে timeout-এর পরে, সাথে সাথে না।' },
      { text: 'Database query ধীর', correct: false, explanation: 'Query পর্যন্ত যাওয়াই হয়নি; connection-ই খোলেনি।' },
      { text: 'Password ভুল', correct: false, explanation: 'Password যাচাই হয় connection খোলার পরে, database-এর নিজের protocol-এ। ভুল হলে authentication error আসে, refused না।' },
    ],
  },
  {
    id: 'reset-after-save',
    question: 'Client order পাঠাল। Server order database-এ লিখল, তারপর উত্তর পাঠানোর আগেই crash করল। Client পেল "connection reset"। Client কী জানে?',
    options: [
      { text: 'কিছুই নিশ্চিত না: order হয়তো হয়েছে, হয়তো হয়নি', correct: true, explanation: 'ঠিক। Reset শুধু বলে connection ভেঙেছে, কখন ভেঙেছে তা না। অন্ধভাবে আবার পাঠালে দুটো order হতে পারে। সমাধান idempotency key, M03-এ।' },
      { text: 'Order হয়নি, তাই নিরাপদে আবার পাঠানো যায়', correct: false, explanation: 'Server আসলে লিখে ফেলেছিল। আবার পাঠালে দুটো order।' },
      { text: 'Order হয়েছে, কারণ TCP ACK দিয়েছিল', correct: false, explanation: 'TCP-র ACK মানে server-এর OS byte পেয়েছে, app কাজ শেষ করেছে না। App crash করতে পারে তার আগেও।' },
      { text: 'TCP নিজে থেকে order আবার পাঠাবে', correct: false, explanation: 'TCP একটা connection-এর ভেতরে হারানো packet আবার পাঠায়। ভাঙা connection-এর request আবার পাঠানো app-এর সিদ্ধান্ত।' },
    ],
  },
  {
    id: 'ports-exhaust',
    question: 'একটা Node.js service প্রতিটা request-এ নতুন TCP connection খুলে একই API server-এ যায়, আর বন্ধ করে। Load বাড়লে হঠাৎ "EADDRNOTAVAIL" বা connect error দেখা দিল। মূল কারণ কী হতে পারে?',
    options: [
      { text: 'বন্ধ connection কিছুক্ষণ TIME_WAIT-এ থেকে client-এর port আটকে রাখে, তাই অস্থায়ী port ফুরিয়ে গেছে', correct: true, explanation: 'ঠিক। একই server ip:port-এর দিকে একটা client machine-এর প্রায় 28,000টা অস্থায়ী port (Linux default)। প্রতিটা বন্ধ connection প্রায় 60 সেকেন্ড আটকে থাকলে সেকেন্ডে প্রায় 470টার বেশি নতুন connection টানা খোলা যায় না। সমাধান keep-alive।' },
      { text: 'API server-এর CPU কম', correct: false, explanation: 'তাতে উত্তর ধীর হতো বা 5xx আসত। এই error client-এর নিজের machine থেকে, connection খোলার আগেই।' },
      { text: 'DNS ভুল উত্তর দিচ্ছে', correct: false, explanation: 'DNS ভুল হলে ভুল জায়গায় যেত বা ENOTFOUND আসত, ঠিকানা-না-পাওয়ার error না।' },
      { text: 'UDP ব্যবহার করা উচিত ছিল', correct: false, explanation: 'HTTP API-র জন্য UDP সমাধান না। সমস্যা connection বারবার খোলা-বন্ধ করা; সমাধান connection বারবার ব্যবহার।' },
    ],
  },
];
