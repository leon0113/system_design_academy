import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'why',
    question: 'Customer gateway-এর page-এ টাকা দিয়ে tab বন্ধ করে দিল, আমাদের site-এ redirect হয়নি। Payment-এর খবর আমরা কীভাবে পাব?',
    options: [
      { text: 'Gateway webhook পাঠাবে আমাদের server-এ; browser-এর redirect-এর ওপর নির্ভর না করাই এর কারণ', correct: true, explanation: 'ঠিক। Redirect user-এর browser-এর ওপর নির্ভর করে; webhook server থেকে server-এ, user যা-ই করুক।' },
      { text: 'পাব না, user-কে আবার order দিতে হবে', correct: false, explanation: 'তাহলে টাকা কাটা কিন্তু order নেই। Webhook ঠিক এটাই ঠেকায়।' },
      { text: 'Browser পরে খুললে জানা যাবে', correct: false, explanation: 'User হয়তো আর খুলবেই না।' },
      { text: 'Gateway user-কে email করবে, user আমাদের জানাবে', correct: false, explanation: 'Order-এর অবস্থা মানুষের হাতে ছাড়া যায় না।' },
    ],
  },
  {
    id: 'signature',
    question: 'আমাদের webhook URL সবাই জানতে পারে। কেউ নিজে একটা "payment.succeeded" POST করলে কী আটকায়?',
    options: [
      { text: 'Signature: gateway আর আমরা যে secret জানি তা দিয়ে body-র HMAC; নিজে হিসাব করে না মিললে 400', correct: true, explanation: 'ঠিক। Secret ছাড়া কেউ ঠিক signature বানাতে পারে না, আর body-র একটা অক্ষর বদলালেও মেলে না।' },
      { text: 'HTTPS', correct: false, explanation: 'HTTPS পথে কেউ পড়তে বা বদলাতে পারে না, কিন্তু যে নিজেই request পাঠাচ্ছে তাকে আটকায় না।' },
      { text: 'URL গোপন রাখা', correct: false, explanation: 'URL log-এ, browser-এ, document-এ ছড়ায়। গোপন URL নিরাপত্তা না।' },
      { text: 'Body-তে event id আছে কি না দেখা', correct: false, explanation: 'যে কেউ একটা id বানিয়ে লিখতে পারে।' },
    ],
  },
  {
    id: 'raw',
    question: 'Express-এ express.json() দিয়ে body parse করে, তারপর JSON.stringify(req.body)-এর ওপর signature মেলালে কী হয়?',
    options: [
      { text: 'আসল event-ও প্রায়ই বাতিল হয়: spacing বা key-এর ক্রম বদলালে byte আলাদা, তাই signature মেলে না; raw body দিয়ে মেলাতে হয়', correct: true, explanation: 'ঠিক। Signature byte-এর ওপর, object-এর ওপর না। Code sample 1-এ parse করে আবার বানানো body বাতিল হয়েছে।' },
      { text: 'কিছু হয় না, একই JSON', correct: false, explanation: 'মান একই, byte না। HMAC byte দেখে।' },
      { text: 'নিরাপদ হয়, কারণ parse করা data পরিষ্কার', correct: false, explanation: 'Parse করা যাচাইয়ের পরে, আগে না।' },
      { text: 'শুধু Python-এ সমস্যা', correct: false, explanation: 'দুই ভাষাতেই একই; sample-এ দুটোই বাতিল দেখায়।' },
    ],
  },
  {
    id: 'replay',
    question: 'কেউ একটা আসল, ঠিকঠাক sign করা webhook request copy করে রেখে এক ঘণ্টা পরে আবার পাঠাল। কী আটকায়?',
    options: [
      { text: 'Signature-এ timestamp-ও থাকে; 5 মিনিটের বেশি পুরোনো হলে বাতিল। আর event id আগেই process হয়েছে, তাই duplicate হিসেবেও বাদ', correct: true, explanation: 'ঠিক। দুই স্তর: সময় আর id। সময় বদলানো যায় না, কারণ সেটাও sign করা।' },
      { text: 'Signature ভুল হবে', correct: false, explanation: 'Body আর signature হুবহু আসল; signature ঠিকই মেলে।' },
      { text: 'কিছু আটকায় না', correct: false, explanation: 'Timestamp ছাড়া যাচাই করলে ঠিক তাই হতো।' },
      { text: 'Timestamp নতুন করে লিখে দিলে চলবে', correct: false, explanation: 'Timestamp signature-এর ভেতরে; বদলালে signature মেলে না।' },
    ],
  },
  {
    id: 'fast',
    question: 'Handler-এ order update, PDF invoice, email মিলিয়ে 15 s লাগে, আর gateway 10 s অপেক্ষা করে। কী হবে আর কী করবে?',
    options: [
      { text: 'Gateway timeout ধরে retry করবে, অথচ কাজ হয়ে গেছে, তাই বারবার একই কাজ; event save করে সাথে সাথে 200 দাও, কাজ worker-এ', correct: true, explanation: 'ঠিক। Delivery lab-এ দেখো: দুটো toggle বন্ধ থাকলে কাজ বারবার হয়, gateway শেষে হাল ছাড়ে।' },
      { text: 'Gateway অপেক্ষা করবে', correct: false, explanation: 'প্রায় সব provider-এর একটা সীমা আছে; GitHub-এর ক্ষেত্রে 10 s।' },
      { text: 'আগে 200 দিয়ে দাও, save না করেই', correct: false, explanation: 'তারপর server crash করলে event হারাল, gateway আর পাঠাবে না। আগে durable save, তারপর 200।' },
      { text: 'Timeout বাড়াতে gateway-কে বলো', correct: false, explanation: 'সেটা তোমার হাতে নেই, আর সমস্যার মূল ধীর handler।' },
    ],
  },
  {
    id: 'order',
    question: 'refund.succeeded event payment.succeeded-এর আগে পৌঁছাল। Handler প্রতিটা event অন্ধভাবে apply করলে order-এর শেষ অবস্থা কী?',
    options: [
      { text: 'paid, যা ভুল; event-এর ক্রমে ভরসা না করে, পুরোনো event দিয়ে নতুন অবস্থা মুছতে দিয়ো না, বা gateway-এর API থেকে বর্তমান অবস্থা এনে নাও', correct: true, explanation: 'ঠিক। Code sample 2-এ পুরোনো payment event "skipped" হয়েছে, order refunded থাকে।' },
      { text: 'refunded, কারণ gateway ক্রম ঠিক রাখে', correct: false, explanation: 'বেশিরভাগ provider ক্রমের নিশ্চয়তা দেয় না; Stripe স্পষ্ট লিখে দেয় যে ক্রম ঠিক থাকার নিশ্চয়তা নেই।' },
      { text: 'দুটো event একসাথে বাতিল', correct: false, explanation: 'অন্ধ handler বাতিল করে না, শেষেরটা লেখে।' },
      { text: 'Order মুছে যায়', correct: false, explanation: 'Status বদলায়, order থাকে।' },
    ],
  },
  {
    id: 'ssrf',
    question: 'আমাদের দোকান seller-দের webhook পাঠায়; seller নিজের URL দেয়। একজন URL দিল http://169.254.169.254/latest/... । কী করবে?',
    options: [
      { text: 'আটকাবে: DNS-এর পরে IP দেখে private আর internal address (10.x, 127.x, 169.254.x...) বাদ; নইলে আমাদের server নিজের ভেতরের service-কে request করে বসে (SSRF)', correct: true, explanation: 'ঠিক। 169.254.169.254-এ cloud-এর metadata service থাকে, যেখানে credential পাওয়া যায়।' },
      { text: 'পাঠাবে, seller-এর URL তার ব্যাপার', correct: false, explanation: 'Request যায় আমাদের network থেকে, আমাদের অধিকার নিয়ে। ক্ষতি আমাদের।' },
      { text: 'শুধু https চাইলেই হবে', correct: false, explanation: 'Internal service-ও https-এ থাকতে পারে, আর scheme IP বদলায় না।' },
      { text: 'Hostname দেখে "localhost" লেখা থাকলে আটকাবে', correct: false, explanation: 'যেকোনো domain-এর DNS internal IP দেখাতে পারে। যাচাই IP-তে, DNS-এর পরে।' },
    ],
  },
];
