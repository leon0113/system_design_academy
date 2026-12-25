import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'core',
    question: 'GraphQL REST-এর কোন সমস্যাটা সরাসরি সমাধান করতে চায়?',
    options: [
      { text: 'Client-এর দরকার অনুযায়ী data-র আকার: এক request-এ সাথের জিনিসসহ ঠিক যে field-গুলো লাগবে, বেশিও না কমও না', correct: true, explanation: 'ঠিক। Under-fetching (অনেক request) আর over-fetching (অকাজের field) দুটোই কমে, কারণ query-টা client লেখে আর schema-র মধ্যে থেকে বাছে।' },
      { text: 'Server-কে দ্রুত করা', correct: false, explanation: 'Server-এর কাজ কমে না, বরং resolver ঠিকমতো না লিখলে বাড়ে (N+1)। লাভটা network আর client-এর দিকে।' },
      { text: 'Database-এর দরকার না রাখা', correct: false, explanation: 'GraphQL একটা API layer। পেছনে database বা অন্য service থাকেই।' },
      { text: 'HTTP-র দরকার না রাখা', correct: false, explanation: 'GraphQL সাধারণত HTTP-র ওপরেই চলে, সাধারণত POST /graphql।' },
    ],
  },
  {
    id: 'resolver',
    question: 'Query: { product(id: 42) { name seller { name } } }। Server ভেতরে কী করে?',
    options: [
      { text: 'Schema-র সাথে মিলিয়ে দেখে, তারপর Query.product resolver product আনে, তার পরে Product.seller resolver সেই product-এর seller আনে; উত্তর query-র আকারে জোড়া লাগে', correct: true, explanation: 'ঠিক। প্রতিটা field-এর একটা resolver থাকতে পারে, আর parent-এর ফল child-এর resolver-এ যায়। name-এর মতো সাধারণ field object থেকে সরাসরি আসে।' },
      { text: 'Query-টাকে SQL-এ বদলে database-এ চালায়', correct: false, explanation: 'GraphQL নিজে database চেনে না। কোথা থেকে data আসবে, resolver-এর code ঠিক করে।' },
      { text: 'পুরো product আর পুরো seller এনে client-কে দেয়, client বেছে নেয়', correct: false, explanation: 'বাছাই server-এ হয়। উত্তরে শুধু চাওয়া field যায়।' },
      { text: 'প্রতিটা field-এর জন্য আলাদা HTTP request', correct: false, explanation: 'Client-এর দিক থেকে একটাই request। ভেতরে resolver-গুলো চলে।' },
    ],
  },
  {
    id: 'nplus1',
    question: '{ products { name seller { name } } } 50টা product দেয়, আর seller resolver প্রতিবার database-এ একটা query চালায়। মোট কয়টা query, আর সমাধান?',
    options: [
      { text: '1 + 50 = 51টা; DataLoader দিয়ে একই মুহূর্তে চাওয়া সব seller id জমিয়ে WHERE id IN (...) দিয়ে একটা query: মোট 2টা', correct: true, explanation: 'ঠিক। এটাই N+1 সমস্যা। Loader-টা প্রতি request-এ নতুন বানাও, যাতে এক user-এর cache অন্য user-এর কাছে না যায়।' },
      { text: '1টা, GraphQL নিজে একসাথে আনে', correct: false, explanation: 'GraphQL প্রতিটা object-এর জন্য resolver ডাকে। একসাথে আনা তোমাকে ব্যবস্থা করতে হয়।' },
      { text: '50টা; product-এর list-এর query গোনা হয় না', correct: false, explanation: 'List-এর query-ও একটা: 1 + 50।' },
      { text: '2টা, কারণ HTTP/2 সব একসাথে পাঠায়', correct: false, explanation: 'HTTP/2 client আর server-এর মধ্যে। এটা server আর database-এর মধ্যে, আলাদা ব্যাপার।' },
    ],
  },
  {
    id: 'errors',
    question: 'একটা query-র tracking field courier API-র timeout-এ ব্যর্থ হলো, বাকি field ঠিক আছে। GraphQL সাধারণত কী দেয়?',
    options: [
      { text: 'HTTP 200; data-তে বাকি field আর tracking null, পাশে errors-এ message আর path (me.orders.1.tracking)', correct: true, explanation: 'ঠিক। একে partial response বলে। তাই GraphQL client-কে শুধু status দেখলে হবে না, errors-ও দেখতে হয়; monitoring-ও errors গুনতে হয়।' },
      { text: '500, পুরো request ব্যর্থ', correct: false, explanation: 'GraphQL চেষ্টা করে যা পারা যায় তা দিতে। পুরো query-ই ভুল হলে (validation) তবে data থাকে না।' },
      { text: '504, কারণ courier timeout', correct: false, explanation: 'ভেতরের একটা resolver-এর ব্যর্থতা সাধারণত HTTP status বদলায় না।' },
      { text: 'Tracking-এ একটা খালি string', correct: false, explanation: 'খালি string মিথ্যা তথ্য। null আর error দিয়ে বলা হয় "পাওয়া যায়নি"।' },
    ],
  },
  {
    id: 'cache',
    question: 'REST-এ GET /products/42 CDN-এ cache হয়। GraphQL-এ একই data CDN-এ রাখা কঠিন কেন?',
    options: [
      { text: 'সব query সাধারণত POST /graphql-এ, আর প্রতিটা query-র আকার আলাদা; URL দেখে cache key বানানো যায় না', correct: true, explanation: 'ঠিক। উপায় আছে: persisted query (query-র hash দিয়ে GET), client-এর নিজের cache (id ধরে object রাখা), বা resolver-এর ভেতরে cache। কিন্তু REST-এর মতো বিনা চেষ্টায় না।' },
      { text: 'GraphQL-এর উত্তর JSON না', correct: false, explanation: 'উত্তর JSON-ই।' },
      { text: 'CDN GraphQL বোঝে না, তাই block করে', correct: false, explanation: 'CDN request পাঠিয়ে দেয়, শুধু POST cache করে না।' },
      { text: 'কঠিন না, একই রকম', correct: false, explanation: 'HTTP cache URL আর method-এর ওপর দাঁড়িয়ে; একটা POST endpoint-এ সেটা কাজে লাগে না।' },
    ],
  },
  {
    id: 'deep',
    question: 'Public GraphQL API-তে কেউ পাঠাল: me → orders → buyer → orders → buyer → orders → buyer → orders, প্রতি তালিকায় 10টা। কী ঝুঁকি, কী সমাধান?',
    options: [
      { text: '10 + 100 + 1,000 + 10,000 = 11,110টা order object, একটা request-এ; গভীরতা আর cost-এর সীমা দিয়ে চালানোর আগেই বাতিল করো', correct: true, explanation: 'ঠিক। একটা ছোট query-ই server বসিয়ে দিতে পারে। Depth limit, cost limit, তালিকায় first-এর সর্বোচ্চ মান, timeout, আর নিজের app-এর জন্য শুধু আগে থেকে জানা query (persisted) চালানো।' },
      { text: 'কোনো ঝুঁকি নেই, শুধু 8টা field', correct: false, explanation: 'Field কম, কিন্তু প্রতিটা তালিকা আগেরটাকে 10 গুণ করে।' },
      { text: 'Rate limit দিলেই যথেষ্ট', correct: false, explanation: 'Rate limit request গোনে। এখানে একটা request-ই ভারী। দুটোই লাগে।' },
      { text: 'HTTPS দিলেই হবে', correct: false, explanation: 'HTTPS পথে পড়া আটকায়, ভারী query না।' },
    ],
  },
  {
    id: 'evolve',
    question: 'Product-এর price field-কে price_with_vat দিয়ে বদলাতে চাও। GraphQL-এ সাধারণ উপায় কী?',
    options: [
      { text: 'নতুন field যোগ করো, পুরোনোটায় @deprecated দাও, কোন client এখনো পুরোনোটা চায় তা দেখে পরে সরাও', correct: true, explanation: 'ঠিক। Client শুধু নিজের চাওয়া field পায়, তাই নতুন field যোগ করলে কেউ ভাঙে না। এজন্য GraphQL-এ সাধারণত /v2 লাগে না। কোন field কে চাইছে, server-এ মাপা যায়।' },
      { text: 'Endpoint /graphql/v2 বানাও', correct: false, explanation: 'সম্ভব, কিন্তু GraphQL-এর ধারা হলো একটা schema ধীরে ধীরে বদলানো।' },
      { text: 'price-এর মান রাতারাতি বদলে দাও', correct: false, explanation: 'নাম একই কিন্তু অর্থ বদলালে সবচেয়ে খারাপ: কেউ error পায় না, সবাই চুপচাপ ভুল দাম দেখায়।' },
      { text: 'price মুছে দাও, client-রা error দেখে বদলাবে', correct: false, explanation: 'পুরোনো mobile app সঙ্গে সঙ্গে ভাঙবে, আর সেগুলো মাসের পর মাস চালু থাকে।' },
    ],
  },
];
