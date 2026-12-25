import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'when',
    question: 'নিজের website আর নিজের server, দুটোই একসাথে deploy হয়। এখানে API version লাগবে কি?',
    options: [
      { text: 'সাধারণত না: client আর server একসাথে বদলায়; শুধু deploy-এর কয়েক মিনিট আর browser-এ খোলা পুরোনো tab-এর জন্য compatible বদল রাখলেই চলে', correct: true, explanation: 'ঠিক। Version লাগে যখন client-কে তুমি বদলাতে পারো না: mobile app, partner, public API।' },
      { text: 'সবসময় /v1/ দিয়ে শুরু করতে হয়', correct: false, explanation: 'ক্ষতি নেই, কিন্তু দরকারও নেই। আসল প্রশ্ন হলো client কে নিয়ন্ত্রণ করে।' },
      { text: 'প্রতিটা deploy-এ নতুন version', correct: false, explanation: 'তাহলে শত version, আর প্রতিটা চালু রাখার খরচ।' },
      { text: 'Version থাকলে schema evolution লাগে না', correct: false, explanation: 'উল্টো; বেশিরভাগ বদল compatible রেখে করাই প্রথম পছন্দ, version শেষ উপায়।' },
    ],
  },
  {
    id: 'breaking',
    question: 'কোনটা breaking change না (client অচেনা field উপেক্ষা করে ধরে)?',
    options: [
      { text: 'Product-এর response-এ নতুন field "rating" যোগ', correct: true, explanation: 'ঠিক। পুরোনো client এটা দেখে না। বাকি তিনটা পুরোনো client-এর ব্যবহার করা কিছু বদলায়।' },
      { text: '"price" থেকে "unitPrice"', correct: false, explanation: 'নাম JSON data-র অংশ; পুরোনো client price খুঁজে পায় না।' },
      { text: 'Default sort নতুন থেকে জনপ্রিয় অনুযায়ী', correct: false, explanation: 'Format একই, কিন্তু আচরণ বদল; যে client প্রথমটাকে নতুন ধরত সে ভুল দেখায়।' },
      { text: 'name-এর সর্বোচ্চ দৈর্ঘ্য 100 থেকে 50', correct: false, explanation: 'কাল যে request চলত আজ বাতিল।' },
    ],
  },
  {
    id: 'vary',
    question: 'Version header-এ (API-Version: 2), URL একই। CDN-এ cache আছে। কী না করলে v1 client v2-এর উত্তর পেতে পারে?',
    options: [
      { text: 'Response-এ Vary: API-Version, যাতে cache প্রতিটা version-এর আলাদা copy রাখে', correct: true, explanation: 'ঠিক। Cache সাধারণত URL দিয়ে চেনে; header-ও যে উত্তর বদলায়, সেটা Vary দিয়ে বলতে হয়। URL-এ version থাকলে এই ঝামেলাই নেই।' },
      { text: 'কিছু না, CDN নিজে বোঝে', correct: false, explanation: 'Cache জানে না কোন header উত্তর বদলায়, যতক্ষণ না Vary বলে।' },
      { text: 'Cache-Control: no-store দিলেই একমাত্র উপায়', correct: false, explanation: 'তাতে কাজ হয়, কিন্তু cache-এর সব লাভ যায়। Vary ঠিক উপায়।' },
      { text: 'HTTPS', correct: false, explanation: 'Encryption cache-এর key বদলায় না।' },
    ],
  },
  {
    id: 'pinned',
    question: 'Stripe-এর মতো API key-তে বাঁধা তারিখের version-এ নতুন key বানালে কী হয়?',
    options: [
      { text: 'Key সেদিনের সর্বশেষ version-এ বাঁধা থাকে; পরে API বদলালেও এই key-এর উত্তর বদলায় না, যতক্ষণ না মালিক নিজে নতুন version-এ যায় (আগে header দিয়ে চেষ্টা করে)', correct: true, explanation: 'ঠিক। Client-কে প্রতিটা request-এ version পাঠাতে হয় না, আর কারও code হঠাৎ ভাঙে না।' },
      { text: 'সবসময় সর্বশেষ version পায়', correct: false, explanation: 'তাহলে প্রতিটা breaking change সবাইকে ভাঙাত।' },
      { text: 'সবসময় সবচেয়ে পুরোনো version পায়', correct: false, explanation: 'নতুন key সেদিনের সর্বশেষে শুরু করে।' },
      { text: 'প্রতিটা request-এ URL-এ তারিখ দিতে হয়', correct: false, explanation: 'তারিখ server-এ key-এর সাথে রাখা; header শুধু সাময়িক চেষ্টার জন্য।' },
    ],
  },
  {
    id: 'transform',
    question: 'তিনটা version চালু। কোন design সাধারণত সবচেয়ে কম কষ্টের?',
    options: [
      { text: 'Core code শুধু সর্বশেষ আকার জানে; প্রতিটা breaking change-এর জন্য একটা ছোট "ফেরানো" ধাপ, যা পুরোনো version-এর client-এর জন্য উত্তরকে আগের আকারে বদলায়', correct: true, explanation: 'ঠিক। Business logic একটাই; version-এর পার্থক্য সীমানায়, ছোট আর test করা যায় এমন function-এ।' },
      { text: 'প্রতিটা version-এর জন্য পুরো codebase-এর আলাদা copy', correct: false, explanation: 'প্রতিটা bug fix তিন জায়গায়, আর তারা ধীরে ধীরে আলাদা হয়ে যায়।' },
      { text: 'Handler-এর ভেতরে সবখানে if (version === 1)', correct: false, explanation: 'অল্প হলে চলে, কিন্তু দ্রুত পুরো code-এ ছড়িয়ে পড়ে।' },
      { text: 'পুরোনো version-এর bug আর ঠিক না করা', correct: false, explanation: 'Security আর data-র bug সব version-এ ঠিক করতে হয়।' },
    ],
  },
  {
    id: 'sunset',
    question: 'v1 বন্ধ করার আগে কোন ধাপগুলো ঠিক?',
    options: [
      { text: 'তারিখ ঘোষণা, response-এ Deprecation আর Sunset header, কে এখনো v1 ডাকে মাপা আর তাদের আলাদা জানানো, তারপর তারিখে 410 Gone', correct: true, explanation: 'ঠিক। Usage না মেপে বন্ধ করলে কোনো বড় partner-এর checkout হঠাৎ বন্ধ হয়ে যেতে পারে।' },
      { text: 'এক রাতে বন্ধ করে দেওয়া, যারা ব্যবহার করে তারা টের পাবে', correct: false, explanation: 'টের পাবে production-এ, তোমার সবচেয়ে বড় customer-দের ক্ষতি করে।' },
      { text: 'কখনো বন্ধ না করা', correct: false, explanation: 'প্রতিটা version-এর খরচ আছে: code, test, security fix। একসময় বন্ধ করতেই হয়।' },
      { text: 'v1-এর উত্তর ধীরে ধীরে ভুল করে দেওয়া', correct: false, explanation: 'ইচ্ছাকৃত ভুল data কখনো না। পরিষ্কার error আর আগাম ঘোষণা।' },
    ],
  },
  {
    id: 'graphql',
    question: 'GraphQL API-তে সাধারণত version নম্বর থাকে না। তাহলে বদল হয় কীভাবে?',
    options: [
      { text: 'Client নিজে field বাছে, তাই নতুন field যোগ নিরাপদ; পুরোনো field @deprecated করে রাখা হয়, আর কে ব্যবহার করে মেপে একসময় সরানো হয়', correct: true, explanation: 'ঠিক। Schema ধীরে ধীরে বদলায়। কিছু বড় GraphQL API তবু তারিখ বা মাস ধরে release করে, যেমন Shopify।' },
      { text: 'URL-এ /v1/graphql, /v2/graphql', correct: false, explanation: 'সম্ভব, কিন্তু GraphQL-এর প্রচলিত পথ এটা না।' },
      { text: 'GraphQL-এ কখনো breaking change হয় না', correct: false, explanation: 'Field সরানো বা type বদলানো GraphQL-এও ভাঙে।' },
      { text: 'প্রতিটা query-তে version argument', correct: false, explanation: 'এটা প্রচলিত না; field-ভিত্তিক deprecation-ই মূল উপায়।' },
    ],
  },
];
