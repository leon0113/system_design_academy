import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'what',
    question: 'দোকানে catalog, orders আর payment তিনটা service। API gateway মূলত কোন সমস্যা মেটায়?',
    options: [
      { text: 'সব service-এর সাধারণ কাজ (token যাচাই, rate limit, TLS, log, route) এক জায়গায়, আর client একটাই ঠিকানা জানে', correct: true, explanation: 'ঠিক। Service-গুলো শুধু নিজের business জানে; client ভেতরের ভাগ জানে না।' },
      { text: 'Database-এর query দ্রুত করে', correct: false, explanation: 'Gateway database ছোঁয় না।' },
      { text: 'Service-গুলোর business logic এক জায়গায় আনে', correct: false, explanation: 'উল্টো। Business logic gateway-তে ঢোকানো একটা পরিচিত ভুল।' },
      { text: 'Load balancer-এর দরকার শেষ করে', correct: false, explanation: 'Gateway-এর সামনেও load balancer থাকে, আর gateway নিজেও প্রায়ই service-এর copy-গুলোতে ভাগ করে।' },
    ],
  },
  {
    id: 'strip',
    question: 'Gateway token যাচাই করে X-User-Id: user_7 header বসায়, service সেটা বিশ্বাস করে। আর কী না করলে কেউ admin সাজতে পারে?',
    options: [
      { text: 'বাইরে থেকে আসা X-User-Id মুছে ফেলা, আর service-গুলোকে শুধু ভেতরের network-এ রাখা যাতে gateway এড়িয়ে পৌঁছানো না যায়', correct: true, explanation: 'ঠিক। দুটোই লাগে; একটা ফাঁক থাকলেই header নকল করা যায়। Gateway lab-এ দুটো toggle আলাদা বন্ধ করে দেখো।' },
      { text: 'কিছু না, token তো যাচাই হয়েছে', correct: false, explanation: 'Client নিজেও একটা X-User-Id পাঠাতে পারে; না মুছলে service সেটা পড়তে পারে।' },
      { text: 'Header-এর নাম গোপন রাখা', correct: false, explanation: 'নাম অনুমান করা যায়; গোপনীয়তা নিরাপত্তা না।' },
      { text: 'HTTPS', correct: false, explanation: 'HTTPS পথ রক্ষা করে, পাঠানো header-এর সত্যতা না।' },
    ],
  },
  {
    id: 'aggregate',
    question: 'App-এর product page-এ চারটা service লাগে, সবগুলো একে অপরের ওপর নির্ভর না করে একসাথে ডাকা যায়, HTTP/2-তে। Gateway-তে aggregation করলে সময়ের কী হয়?',
    options: [
      { text: 'প্রায় একই (একটা round trip দুই ক্ষেত্রেই); লাভ হলো কম request, ছোট উত্তর আর ভেতরের field বাইরে না যাওয়া', correct: true, explanation: 'ঠিক। সময় বাঁচে যখন ধাপ নির্ভরশীল: তখন দ্বিতীয় ধাপ mobile-এর বদলে ভেতরের network-এ হয়। Aggregation lab-এ দেখো।' },
      { text: 'চার ভাগের এক ভাগ', correct: false, explanation: 'একসাথে call-এ app-ও সবচেয়ে ধীরটার সমান অপেক্ষা করে, যোগফল না।' },
      { text: 'অনেক বেড়ে যায়', correct: false, explanation: 'ভেতরের hop মাত্র কয়েক ms।' },
      { text: 'Gateway aggregation করতে পারে না', correct: false, explanation: 'পারে; অনেক gateway আর BFF ঠিক এটাই করে।' },
    ],
  },
  {
    id: 'spof',
    question: 'সব request gateway দিয়ে যায়। Gateway-এর একমাত্র machine বন্ধ হলে কী হবে, আর কী করবে?',
    options: [
      { text: 'পুরো API বন্ধ; তাই gateway stateless রাখো আর কয়েকটা copy চালাও load balancer-এর পেছনে, counter-এর মতো state Redis-এ', correct: true, explanation: 'ঠিক। Gateway single point of failure হওয়ার সবচেয়ে বড় ঝুঁকি; copy আর stateless হওয়াই উত্তর।' },
      { text: 'শুধু auth বন্ধ হবে', correct: false, explanation: 'সব route-এর পথ এটাই।' },
      { text: 'Client সরাসরি service-এ চলে যাবে', correct: false, explanation: 'Service ভেতরের network-এ; বাইরে থেকে পথ নেই, আর থাকা উচিতও না।' },
      { text: 'কিছু হবে না, gateway কখনো বন্ধ হয় না', correct: false, explanation: 'যেকোনো machine বন্ধ হয়; deploy-এর সময়ও।' },
    ],
  },
  {
    id: 'logic',
    question: 'একজন developer gateway-তে লিখল: "cart-এ 5,000 টাকার বেশি হলে 10% discount"। সমস্যা কী?',
    options: [
      { text: 'Business নিয়ম gateway-তে ঢুকল: সব দলের ভাগ করা জিনিসে এক দলের logic, test আর deploy কঠিন, আর অন্য পথে (ভেতরের call) নিয়মটা খাটে না', correct: true, explanation: 'ঠিক। Gateway-তে থাকে সব route-এর সাধারণ কাজ; discount orders বা pricing service-এর।' },
      { text: 'কোনো সমস্যা নেই, gateway দ্রুত', correct: false, explanation: 'দ্রুততা প্রশ্ন না; কোথায় নিয়মের মালিকানা, সেটা।' },
      { text: 'Gateway JavaScript চালাতে পারে না', correct: false, explanation: 'অনেক gateway plugin বা script চালায়; সেটাই ঝুঁকি।' },
      { text: 'Discount সবসময় database-এ লিখতে হয়', correct: false, explanation: 'মূল কথা: নিয়ম কোন service-এর।' },
    ],
  },
  {
    id: 'canary',
    question: 'Orders service-এর নতুন version 10% user-কে দিতে চাও, আর একই user যেন সবসময় একই version পায়। Gateway কী করবে?',
    options: [
      { text: 'User id-র hash থেকে 0-99 একটা সংখ্যা; 10-এর কম হলে v2। একই id, একই সংখ্যা, প্রতিবার', correct: true, explanation: 'ঠিক। Code sample 3: 10,000 জনের 978 জন v2-তে, আর user_7 দশবারেই v1।' },
      { text: 'প্রতিটা request-এ random, 10% সম্ভাবনায় v2', correct: false, explanation: 'তাহলে একই user এক page-এ v2, পরের page-এ v1: অদ্ভুত আচরণ আর debug কঠিন।' },
      { text: 'প্রথম 10% request সকালে', correct: false, explanation: 'সময় দিয়ে ভাগ করলে সকালের user-রাই সব ঝুঁকি নেয়, আর একই user দুই রকম পায়।' },
      { text: 'Gateway পারে না, DNS বদলাতে হবে', correct: false, explanation: 'DNS-এ ভাগ মোটা দাগের আর cache-এর জন্য ধীর; gateway request ধরে ধরে পারে।' },
    ],
  },
  {
    id: 'when-not',
    question: 'একটা Node.js monolith, একটা website, কোনো partner নেই। API gateway product কি এখনই লাগবে?',
    options: [
      { text: 'সম্ভবত না: Nginx বা cloud load balancer-এ TLS আর route, app-এর middleware-এ auth আর rate limit যথেষ্ট; service ভাগ হলে বা public API এলে gateway', correct: true, explanation: 'ঠিক। একটা app-এর সামনে gateway মানে বাড়তি hop আর চালানোর খরচ, লাভ কম।' },
      { text: 'হ্যাঁ, প্রথম দিন থেকে বাধ্যতামূলক', correct: false, explanation: 'Gateway-এর লাভ আসে যখন অনেক service বা অনেক রকম client।' },
      { text: 'না, gateway শুধু বড় company-র', correct: false, explanation: 'ছোট দলও লাভ পায় যখন কয়েকটা service আর public API থাকে।' },
      { text: 'হ্যাঁ, নইলে HTTPS হবে না', correct: false, explanation: 'TLS Nginx বা load balancer-ই দেয়।' },
    ],
  },
];
