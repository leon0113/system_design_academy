import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'declarative',
    question: 'নিচের কোনটা declarative query-র মূল বৈশিষ্ট্য?',
    options: [
      { text: 'তুমি বলো কোন ফলাফল চাই; কোন index, কোন ক্রম, কয়টা core, তা database ঠিক করে', correct: true, explanation: 'ঠিক। SQL-এর WHERE, GROUP BY কোথাও বলে না কীভাবে খুঁজবে; সেটা optimizer-এর কাজ।' },
      { text: 'Query সবসময় দ্রুত চলে', correct: false, explanation: 'Index না থাকলে declarative query-ও পুরো table পড়ে (হিসাব 2-এ 2,000 ms)। লাভটা হলো database-এর বাছার স্বাধীনতা।' },
      { text: 'Query JSON-এ লেখা হয়', correct: false, explanation: 'Pipeline JSON-এ, SQL ইংরেজি বাক্যের মতো; দুটোই declarative। চেহারা মূল বৈশিষ্ট্য না।' },
      { text: 'ফলাফল সবসময় একটা নির্দিষ্ট ক্রমে আসে', correct: false, explanation: 'উল্টো: ORDER BY না দিলে ক্রমের কোনো নিশ্চয়তা নেই, আর সেটাই database-কে স্বাধীনতা দেয়।' },
    ],
  },
  {
    id: 'app-loop',
    question: '20 লাখ order-এর table থেকে SELECT * দিয়ে সব এনে Node.js-এ filter আর যোগ করা হচ্ছে। সবচেয়ে বড় দুটো খরচ কী?',
    options: [
      { text: 'সব row network দিয়ে app-এ আসা (প্রায় 400 MB), আর app-এর memory আর CPU-তে লাখো row সামলানো', correct: true, explanation: 'ঠিক। হিসাব 1-এ 9.2 s-এর মধ্যে network 3.2 s আর loop 4 s। Database-এ করলে app-এ আসে 31 row।' },
      { text: 'JavaScript-এর loop SQL-এর চেয়ে ভুল উত্তর দেয়', correct: false, explanation: 'উত্তর একই (code sample 1-এ "same answer: true"); সমস্যা খরচে।' },
      { text: 'Database এত বড় query নিতে পারে না', correct: false, explanation: 'SELECT * database নিতে পারে; সমস্যা হলো এত data বাইরে পাঠানো।' },
      { text: 'কোনো খরচ নেই, শুধু code লম্বা', correct: false, explanation: 'Local-এর 500 order-এ খরচ দেখা যায় না, 20 লাখে যায়।' },
    ],
  },
  {
    id: 'having',
    question: 'যে দিনগুলোতে বিক্রি 1 লাখ টাকার বেশি, শুধু সেগুলো চাই। SQL-এ এই শর্ত কোথায় যাবে?',
    options: [
      { text: 'HAVING SUM(total) > 100000, কারণ এটা দলের ওপর শর্ত, আর WHERE চলে দল তৈরির আগে', correct: true, explanation: 'ঠিক। ধারণাগত ক্রম: FROM → WHERE → GROUP BY → HAVING → SELECT।' },
      { text: 'WHERE SUM(total) > 100000', correct: false, explanation: 'WHERE প্রতিটা row-এর ওপর চলে, দল তৈরির আগে; তখন SUM-এর কোনো মান নেই।' },
      { text: 'ORDER BY SUM(total) > 100000', correct: false, explanation: 'ORDER BY সাজায়, বাদ দেয় না।' },
      { text: 'SQL-এ এটা সম্ভব না, app-এ করতে হবে', correct: false, explanation: 'HAVING ঠিক এই কাজের জন্য।' },
    ],
  },
  {
    id: 'stage-order',
    question: 'MongoDB pipeline: প্রথমে $group দিয়ে সব seller আর দিনের যোগফল, তারপর $match দিয়ে seller 7। sellerId-তে index আছে। সমস্যা কী?',
    options: [
      { text: 'প্রথম stage-কে সব document পড়তে হয়, তাই index কাজে লাগে না; $match আগে দিলে শুধু seller 7-এর document পড়ত', correct: true, explanation: 'ঠিক। উত্তর একই, কিন্তু কাজ শত গুণ। Code sample 2 আর lab-এর দুই pipeline।' },
      { text: 'উত্তর ভুল আসবে', correct: false, explanation: 'দুই ক্রমেই উত্তর একই (code sample 2-এ "same answer: true")।' },
      { text: '$match কখনো $group-এর পরে দেওয়া যায় না', correct: false, explanation: 'দেওয়া যায়, তখন সেটা SQL-এর HAVING-এর মতো; কিন্তু filter-এর জন্য শুরুতেই ভালো।' },
      { text: 'কোনো সমস্যা নেই, MongoDB সবসময় নিজে ঠিক করে নেয়', correct: false, explanation: 'Optimizer কিছু ক্ষেত্রে stage সরায়, কিন্তু সবসময় পারে না; নিয়ম হিসেবে filter আগে লেখো।' },
    ],
  },
  {
    id: 'pure',
    question: 'MapReduce-এ map আর reduce function-কে pure হতে হয় কেন?',
    options: [
      { text: 'যাতে data যেকোনোভাবে ভাগ করে যেকোনো machine-এ, যেকোনো ক্রমে চালানো যায়, আর কোনো অংশ ব্যর্থ হলে আবার চালালে একই ফল আসে', correct: true, explanation: 'ঠিক। Code sample 3-এ দুই অর্ধেক আলাদা গুনে মিলিয়ে একই উত্তর।' },
      { text: 'যাতে code ছোট হয়', correct: false, explanation: 'Pure হওয়ার লাভ নিরাপদে ভাগ আর আবার চালানো, আকার না।' },
      { text: 'কারণ JavaScript-এ শুধু pure function চলে', correct: false, explanation: 'JavaScript-এ যেকোনো function চলে; এটা MapReduce-এর নিজের শর্ত।' },
      { text: 'যাতে function database-এ লিখতে পারে', correct: false, explanation: 'উল্টো: pure function বাইরের কিছু লেখে বা পড়ে না।' },
    ],
  },
  {
    id: 'css',
    question: 'CSS-এর li.selected > p { color: blue } আর DOM-এর loop দিয়ে রং বসানোর মধ্যে declarative-এর কোন সুবিধাটা স্পষ্ট দেখা যায়?',
    options: [
      { text: 'selected class সরে গেলে browser নিজে রং সরিয়ে দেয়; loop-এর code আবার না চালালে পুরোনো item নীলই থাকে', correct: true, explanation: 'ঠিক। তুমি অবস্থা বর্ণনা করেছ, browser সেটা সবসময় মিলিয়ে রাখে। React-ও একই ভাবে কাজ করে।' },
      { text: 'CSS যেকোনো কাজ করতে পারে যা JavaScript পারে', correct: false, explanation: 'না; declarative language-এর শব্দভাণ্ডার সীমিত, সেটাই তার শক্তি আর সীমা।' },
      { text: 'Loop-এর code ভুল রং দেয়', correct: false, explanation: 'প্রথমবার ঠিক রং দেয়; সমস্যা অবস্থা বদলালে।' },
      { text: 'কোনো পার্থক্য নেই', correct: false, explanation: 'দৈর্ঘ্য, পড়ার সুবিধা আর অবস্থা বদলের সাথে মিলিয়ে চলা, তিন দিকেই পার্থক্য।' },
    ],
  },
  {
    id: 'imperative-ok',
    question: 'কোন ক্ষেত্রে app-এ loop চালানো যুক্তিসঙ্গত?',
    options: [
      { text: 'Database দিয়ে আগে ফলাফল 50টা order-এ নামিয়ে আনা হয়েছে, এখন প্রতিটায় একটা বাইরের payment API ডেকে অবস্থা মেলাতে হবে', correct: true, explanation: 'ঠিক। বাইরের call query-র কাজ না, আর data আগেই ছোট। নিয়ম: যতটা পারো database-এ কমাও, তারপর বাকিটা code-এ।' },
      { text: '20 লাখ order থেকে মাসের মোট বিক্রি বের করা', correct: false, explanation: 'এটা ঠিক SUM-এর কাজ; database-এ করো।' },
      { text: 'Seller অনুযায়ী order গোনা', correct: false, explanation: 'GROUP BY seller_id, COUNT(*)।' },
      { text: 'সবচেয়ে দামি 10টা product খোঁজা', correct: false, explanation: 'ORDER BY price DESC LIMIT 10, index থাকলে প্রায় সাথে সাথে।' },
    ],
  },
];
