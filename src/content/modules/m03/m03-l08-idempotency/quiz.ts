import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'timeout',
    question: 'App POST /orders পাঠাল, 10 s পরে timeout। Order হয়েছে কি না, app কী জানে?',
    options: [
      { text: 'কিছুই না: request পৌঁছায়নি, পৌঁছে কাজ হয়ে উত্তর হারিয়েছে, বা এখনো চলছে, তিনটাই সম্ভব', correct: true, explanation: 'ঠিক। এই অনিশ্চয়তার জন্যই retry-কে নিরাপদ করতে হয়: একই key দিয়ে আবার পাঠাও, server ঠিক করবে নতুন কাজ কি না।' },
      { text: 'Order হয়নি, তাই আবার পাঠানো নিরাপদ', correct: false, explanation: 'Server হয়তো কাজ শেষ করেছে, শুধু উত্তর পথে হারিয়েছে। Key ছাড়া আবার পাঠালে দুবার charge।' },
      { text: 'Order হয়েছে, তাই আর পাঠাবে না', correct: false, explanation: 'Request হয়তো server-এ পৌঁছায়ইনি। তখন user-এর order নেই অথচ সে ভাবছে আছে।' },
      { text: 'Status code দেখে জানবে', correct: false, explanation: 'Timeout মানে কোনো status code আসেনি।' },
    ],
  },
  {
    id: 'natural',
    question: 'কোন কাজটা key ছাড়াই নিরাপদে আবার পাঠানো যায়?',
    options: [
      { text: 'PUT /cart/items/42 body {"qty":2}: "পরিমাণ এখন 2"', correct: true, explanation: 'ঠিক। দশবার পাঠালেও শেষ অবস্থা qty = 2। বাকি তিনটা প্রতিবার আবার কিছু যোগ করে।' },
      { text: 'POST /cart/items body {"productId":42}: "আরেকটা যোগ করো"', correct: false, explanation: 'প্রতিবার qty এক বাড়ে। Code sample 3-এ তিনবারে qty = 3।' },
      { text: 'UPDATE accounts SET balance = balance - 2499', correct: false, explanation: 'প্রতিবার আবার কাটে। শর্ত যোগ না করলে idempotent না।' },
      { text: 'POST /payments', correct: false, explanation: 'নতুন payment বানায়; key ছাড়া প্রতিটা retry নতুন charge।' },
    ],
  },
  {
    id: 'who',
    question: 'Idempotency key কে বানায়, আর কখন?',
    options: [
      { text: 'Client, কাজটা শুরু করার সময় একবার (যেমন "Place order" চাপলে UUID), আর সেই কাজের প্রতিটা retry-তে একই key', correct: true, explanation: 'ঠিক। একমাত্র client জানে দুটো request একই ইচ্ছা কি না। নতুন order মানে নতুন key।' },
      { text: 'Server, প্রথম request পেয়ে', correct: false, explanation: 'Server-এর উত্তরই যদি হারায়, client সেই key জানবেই না। আবার পাঠালে server নতুন key দেবে।' },
      { text: 'Client, প্রতিটা request-এ নতুন key', correct: false, explanation: 'তাহলে retry-ও নতুন key পায়, আর server সেটাকে নতুন কাজ ধরে। Key-এর পুরো লাভ শেষ।' },
      { text: 'Body-র hash থেকে, যাতে client-কে কিছু করতে না হয়', correct: false, explanation: 'একই user আসলেই দুবার একই জিনিস কিনতে পারে; hash এক হলে দ্বিতীয় order আটকে যাবে। Hash fingerprint হিসেবে কাজে লাগে, key হিসেবে না।' },
    ],
  },
  {
    id: 'race',
    question: 'Server আগে SELECT করে দেখে key আছে কি না, না থাকলে INSERT করে আর charge করে। Double click-এ কী হতে পারে?',
    options: [
      { text: 'দুটো request-ই SELECT-এ "নেই" দেখে, দুটোই charge করে; check আর claim এক ধাপে (unique key-সহ INSERT) করলে ঠেকে', correct: true, explanation: 'ঠিক। পড়া আর লেখার মাঝে ফাঁক থাকে। Code sample 2-এ ঠিক এটাই: 2 charge বনাম 1।' },
      { text: 'কিছু না, SELECT খুব দ্রুত', correct: false, explanation: 'দ্রুত হলেও ফাঁক শূন্য না। দুটো request একই মিলিসেকেন্ডে আলাদা server-এ আসতে পারে।' },
      { text: 'Node single-threaded, তাই race হয় না', correct: false, explanation: 'await-এর সময় অন্য request চলে, আর server একের বেশিও থাকে। Code sample 2 Node-এই race দেখায়।' },
      { text: 'দ্বিতীয়টা 422 পায়', correct: false, explanation: 'Body একই, তাই fingerprint মেলে। আর race-এ দ্বিতীয়টা key-ই দেখে না।' },
    ],
  },
  {
    id: 'status',
    question: 'একই key দিয়ে request এল, কিন্তু body আলাদা (qty 1-এর বদলে 5)। Server কী করবে?',
    options: [
      { text: '422 দেবে: key অন্য request-এ ব্যবহার হয়েছে। Fingerprint (body-র hash) না মিললে এভাবেই ধরা পড়ে', correct: true, explanation: 'ঠিক। এটা client-এর bug। আগের ফল দিলে client ভাববে 5টার order হয়েছে।' },
      { text: 'আগের ফল (qty 1) দেবে', correct: false, explanation: 'Client ভুল জিনিস বিশ্বাস করবে, কোনো error ছাড়া। এমন bug খুঁজে পাওয়া কঠিন।' },
      { text: 'নতুন order বানাবে', correct: false, explanation: 'তাহলে key-এর মানে থাকে না; একটা key, একটা কাজ।' },
      { text: '409 দেবে', correct: false, explanation: '409 সাধারণত "একই key-এর request এখনো চলছে"-র জন্য। Body না মেলার জন্য 422।' },
    ],
  },
  {
    id: 'crash',
    question: 'Server gateway থেকে টাকা কাটাল, তারপর ফল রাখার আগেই crash। পরে retry আবার কাজ শুরু করল। দ্বিতীয় charge কীভাবে ঠেকাবে?',
    options: [
      { text: 'Gateway-কে charge-এর সময় একই idempotency key পাঠাও; gateway আগের charge চিনে সেটার ফলই দেবে', correct: true, explanation: 'ঠিক। আমাদের key table আমাদের database-কে বাঁচায়; বাইরের service-এর কাজ বাঁচাতে তাকেও key দিতে হয়।' },
      { text: 'Key আর order এক transaction-এ লিখলেই হবে', correct: false, explanation: 'নিজের database-এর জন্য ভালো, কিন্তু gateway-এর charge তোমার transaction-এর বাইরে; rollback তাকে ফেরায় না।' },
      { text: 'Processing key কখনো মুছবে না', correct: false, explanation: 'তাহলে user চিরকাল 409 পাবে, order কখনো হবে না।' },
      { text: 'Crash হলে retry বন্ধ রাখো', correct: false, explanation: 'তাহলে টাকা কাটল কিন্তু order নেই।' },
    ],
  },
  {
    id: 'expiry',
    question: 'Key 24 ঘণ্টা রাখো। Mobile app offline থাকলে 3 দিন পর্যন্ত পুরোনো order আবার পাঠায়। কী হবে?',
    options: [
      { text: '24 ঘণ্টার পরের retry নতুন কাজ হয়ে যাবে; key রাখার সময় client-এর সবচেয়ে দেরির retry-র চেয়ে বেশি রাখো, বা app-কে পুরোনো চেষ্টা বাদ দিতে বলো', correct: true, explanation: 'ঠিক। মুছে ফেলা key-কে server চেনে না। Key-এর মেয়াদ আর client-এর retry নীতি একসাথে ঠিক করতে হয়।' },
      { text: 'Server-এ সমস্যা নেই, key-এর table-এ খুঁজে পাবে', correct: false, explanation: '24 ঘণ্টা পরে row মুছে গেছে।' },
      { text: 'Key কখনো মুছবে না, এটাই একমাত্র উপায়', correct: false, explanation: 'Table অসীম বাড়ে। দুই পক্ষের সময় মিলিয়ে নেওয়াই উপায়।' },
      { text: 'Gateway এটা ঠেকাবে', correct: false, explanation: 'Gateway-ও key কিছুদিন পর মুছে ফেলে (Stripe অন্তত 24 ঘণ্টা রাখে)।' },
    ],
  },
];
