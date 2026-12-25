import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'transparency',
    question: 'RPC-র পুরোনো লক্ষ্য ছিল remote call দেখতে আর আচরণে local function-এর মতো করা (location transparency)। এই লক্ষ্যটা কেন ভুল ধরা হয়?',
    options: [
      { text: 'Network call-এর এমন ফল আছে যা local call-এ হয় না: timeout হলে জানা যায় না কাজ হয়েছে কি না, সময় অনেক বেশি আর ওঠানামা করে, আর data byte-এ বদলাতে হয়। লুকালে caller এগুলো সামলাতে ভুলে যায়', correct: true, explanation: 'ঠিক। এখনকার RPC framework তাই remote call-কে আলাদা দেখায়: async, deadline, status code। Function-এর মতো লেখা যায়, কিন্তু network-এর মতো ভাবতে হয়।' },
      { text: 'কারণ RPC সবসময় REST-এর চেয়ে ধীর', correct: false, explanation: 'উল্টো, binary RPC প্রায়ই দ্রুত। সমস্যা গতি না, ব্যর্থতার ধরন।' },
      { text: 'কারণ RPC শুধু একই ভাষায় চলে', correct: false, explanation: 'gRPC-র মতো framework অনেক ভাষায় চলে। ভাষার পার্থক্য একটা বাড়তি সমস্যা (যেমন বড় সংখ্যা), কিন্তু মূল কারণ না।' },
      { text: 'কারণ local function-এ exception হয় না', correct: false, explanation: 'Local function-এও exception হয়। পার্থক্য হলো local call-এ "কাজ হয়েছে কি না জানি না" অবস্থাটা নেই।' },
    ],
  },
  {
    id: 'timeout',
    question: 'Order service Payments.Charge ডাকল, 100 ms deadline। DEADLINE_EXCEEDED এল। এখন কী জানা যায়?',
    options: [
      { text: 'কিছুই নিশ্চিত না: request হয়তো পৌঁছায়নি, হয়তো charge হয়ে গেছে কিন্তু উত্তর দেরিতে আসছে। তাই retry নিরাপদ করতে request_id-এর মতো কিছু লাগে', correct: true, explanation: 'ঠিক। Timeout মানে "ফল অজানা", "ব্যর্থ" না। Server জানেও না যে client অপেক্ষা ছেড়ে দিয়েছে; সে কাজ চালিয়ে যায়।' },
      { text: 'Charge হয়নি, নিশ্চিন্তে আবার পাঠানো যায়', correct: false, explanation: 'Code sample 2-এ ঠিক এটাই করে দুবার charge হয়েছে। Server ধীর ছিল, কিন্তু কাজ শেষ করেছিল।' },
      { text: 'Charge হয়েছে, কারণ deadline শুধু client-এর দিকে', correct: false, explanation: 'Request পথেই হারাতে পারে, বা server-এ পৌঁছানোর আগেই deadline পেরোতে পারে। দুটো সম্ভাবনাই খোলা।' },
      { text: 'Payment service বন্ধ', correct: false, explanation: 'বন্ধ থাকলে সাধারণত UNAVAILABLE আসে। DEADLINE_EXCEEDED শুধু বলে সময়ে উত্তর আসেনি।' },
    ],
  },
  {
    id: 'retries',
    question: '10,000 call, 1% request পথে হারায়, 2% ক্ষেত্রে কাজ হয় কিন্তু উত্তর হারায়। Retry 2 বার, কিন্তু dedupe নেই। Retry lab-এর হিসাবে কী হয়?',
    options: [
      { text: 'প্রায় সবাই সফল দেখে, কিন্তু প্রায় 200টা payment দুবার charge হয়', correct: true, explanation: 'ঠিক। Retry ব্যর্থতা কমায়, কিন্তু যেগুলোর উত্তর হারিয়েছিল সেগুলো আবার চলে। request_id দিয়ে dedupe চালু করলে duplicate 0।' },
      { text: 'সব 10,000 ঠিক একবার, কারণ retry সব ঠিক করে', correct: false, explanation: 'Retry শুধু তখনই নিরাপদ যখন একই request দুবার চালালে ফল একই থাকে। Charge সেরকম না, যদি না server request_id চেনে।' },
      { text: '298টা call ব্যর্থ দেখায়', correct: false, explanation: '298 হলো retry ছাড়া: 100 (request হারাল) + 198 (উত্তর হারাল)। দুবার retry-তে ব্যর্থতা 0-র কাছে নেমে যায়।' },
      { text: 'কিছুই বদলায় না', correct: false, explanation: 'বদলায়: ব্যর্থ থেকে সফল হয়, কিন্তু সাথে duplicate আসে।' },
    ],
  },
  {
    id: 'proto',
    question: '.proto file-টা gRPC-তে কী কাজ করে?',
    options: [
      { text: 'Service-এর method আর message-এর field লেখা চুক্তি; এখান থেকে প্রতিটা ভাষার client stub আর server-এর কাঠামো বানানো হয়, আর field number দিয়ে byte-এ encode হয়', correct: true, explanation: 'ঠিক। REST-এ OpenAPI ঐচ্ছিক; gRPC-তে .proto ছাড়া call-ই করা যায় না। তাই চুক্তি আর code সবসময় মেলে।' },
      { text: 'Server-এর config file, কোন port-এ চলবে', correct: false, explanation: 'Port code-এ ঠিক হয়। .proto শুধু কী ডাকা যায় আর data-র আকার।' },
      { text: 'Database-এর schema', correct: false, explanation: 'Database-এর সাথে এর সম্পর্ক নেই; এটা network-এর চুক্তি।' },
      { text: 'শুধু document, code চলে এটা ছাড়াই', correct: false, explanation: 'Message-এ field-এর নাম যায় না, শুধু number। .proto ছাড়া অন্য পাশ byte-গুলো পড়তেই পারবে না।' },
    ],
  },
  {
    id: 'batch',
    question: 'Cart-এ 50টা item। Code-এ for loop-এ প্রতিটার জন্য await catalog.getProduct(id)। Service-টা আরেক data center-এ, প্রতি call-এ ~5 ms। সমস্যা আর সমাধান?',
    options: [
      { text: '50টা call একটার পর একটা, ≈ 250 ms বা বেশি; একটা batch method (GetPrices, সব id একসাথে) দিলে একটা round trip', correct: true, explanation: 'ঠিক। Local function মনে করে লেখা loop network-এ chatty হয়। RPC method network-এর কথা ভেবে বানাতে হয়: একসাথে অনেক জিনিস নেওয়া যায় এমন।' },
      { text: 'কোনো সমস্যা নেই, gRPC binary বলে দ্রুত', correct: false, explanation: 'Binary encoding byte কমায়, কিন্তু round trip-এর সংখ্যা কমায় না। Code sample 3-এ 50 call-এ 784 ms, এক call-এ 16 ms।' },
      { text: 'HTTP/2 নিজে থেকেই 50টা call জুড়ে একটা করে দেয়', correct: false, explanation: 'HTTP/2 একটা connection-এ অনেক call একসাথে চালাতে দেয়, কিন্তু await দিয়ে একটার পর একটা চাইলে একটা একটা করেই যায়।' },
      { text: 'Server-এ আরও CPU দিলে ঠিক হবে', correct: false, explanation: 'সময়টা যায় network-এ অপেক্ষায়, server-এর কাজে না।' },
    ],
  },
  {
    id: 'lb',
    question: 'gRPC service-এর সামনে একটা L4 load balancer। 2টা server থেকে 4টা করা হলো, কিন্তু নতুন দুটো প্রায় কোনো request পায় না। কেন?',
    options: [
      { text: 'gRPC একটা HTTP/2 connection অনেকক্ষণ খোলা রেখে সব call তাতে পাঠায়; L4 শুধু নতুন connection ভাগ করে, তাই পুরোনো client-রা পুরোনো server-এই থাকে। সমাধান: L7 (request ধরে ভাগ), client-side balancing, বা connection-এর বয়সের সীমা', correct: true, explanation: 'ঠিক। REST-এ প্রায়ই connection ঘনঘন বদলায়, তাই সমস্যা কম চোখে পড়ে। gRPC-তে এটা খুব সাধারণ ভুল।' },
      { text: 'নতুন server-এর health check fail করছে', correct: false, explanation: 'হতে পারে, কিন্তু সব কিছু ঠিক থাকলেও এটা হয়। কারণ long-lived connection।' },
      { text: 'gRPC load balancer-এর পেছনে চলে না', correct: false, explanation: 'চলে, তবে request ধরে ভাগ করার ব্যবস্থা লাগে।' },
      { text: 'Round robin-এ নতুন server শেষে আসে', correct: false, explanation: 'Round robin নতুন connection-কে সমানভাবে ভাগ করত। সমস্যা হলো নতুন connection আসছেই না।' },
    ],
  },
  {
    id: 'choose',
    question: 'দোকানের কোন জায়গায় gRPC সবচেয়ে মানানসই?',
    options: [
      { text: 'ভেতরের service থেকে service: order → payment, order → warehouse; দুই পাশই তোমার দলের, অনেক call, কড়া চুক্তি দরকার', correct: true, explanation: 'ঠিক। Browser আর বাইরের developer-এর জন্য REST (বা GraphQL) সাধারণত ভালো: curl দিয়ে দেখা যায়, browser সরাসরি পারে, সবাই চেনে।' },
      { text: 'Public API যেটা বাইরের developer curl দিয়ে চেষ্টা করবে', correct: false, explanation: 'gRPC-র binary message curl-এ পড়া যায় না, আর প্রত্যেককে .proto থেকে code বানাতে হয়। এখানে REST সুবিধার।' },
      { text: 'React app থেকে সরাসরি, কোনো proxy ছাড়া', correct: false, explanation: 'Browser gRPC-র দরকারি HTTP/2 নিয়ন্ত্রণ দেয় না। gRPC-Web আর একটা proxy লাগে।' },
      { text: 'Image আর CSS file পাঠাতে', correct: false, explanation: 'Static file-এর জন্য HTTP আর CDN। gRPC structured call-এর জন্য।' },
    ],
  },
];
