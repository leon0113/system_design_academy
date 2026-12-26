import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'kv-value-query',
    question: 'Redis-এ প্রতিটা cart `cart:<userId>` key-তে JSON হিসেবে আছে। "কোন cart-এ product 7 আছে" জানতে কী করতে হবে?',
    options: [
      { text: 'সব cart-এর মান পড়ে দেখতে হবে, অথবা আগে থেকে নিজে একটা `product:7:carts` key রেখে প্রতিবার মিলিয়ে রাখতে হবে', correct: true, explanation: 'ঠিক। Key-value store মানের ভেতরে দেখে না; code sample 1-এ 53টা cart পেতে 50,000টা মান পড়তে হয়েছে।' },
      { text: 'একটা WHERE দিয়ে query করলেই হবে', correct: false, explanation: 'Key-value store-এ মানের ওপর WHERE নেই; শুধু key দিয়ে get।' },
      { text: 'Redis নিজে মানের ভেতরের প্রতিটা field-এ index বানায়', correct: false, explanation: 'সাধারণ key-value ব্যবহারে না; হাতে বানানো index বা আলাদা module লাগে।' },
      { text: 'TTL দিয়ে খোঁজা যায়', correct: false, explanation: 'TTL শুধু মেয়াদ ঠিক করে, খোঁজায় সাহায্য করে না।' },
    ],
  },
  {
    id: 'partition-clustering',
    question: 'Cassandra table `PRIMARY KEY ((customer_id), order_time, order_id)`-এ partition key আর clustering key কী কাজ করে?',
    options: [
      { text: 'customer_id ঠিক করে row কোন partition-এ (আর কোন machine-এ) যাবে; order_time আর order_id ঠিক করে partition-এর ভেতরে row-গুলোর ক্রম', correct: true, explanation: 'ঠিক। তাই এক customer-এর order পাশাপাশি, সময় ধরে সাজানো, আর শেষ N-টা পরপর পড়া যায়।' },
      { text: 'তিনটা column মিলে শুধু row-কে অনন্য করে, অন্য কোনো প্রভাব নেই', correct: false, explanation: 'অনন্য তো করেই, কিন্তু wide-column-এ এর আসল প্রভাব data কোথায় আর কোন ক্রমে থাকবে।' },
      { text: 'order_time ঠিক করে row কোন machine-এ যাবে', correct: false, explanation: 'Machine ঠিক করে শুধু দ্বিগুণ বন্ধনীর ভেতরের অংশ, অর্থাৎ customer_id।' },
      { text: 'প্রতিটা column আলাদা file-এ রাখা হয়', correct: false, explanation: 'এটা column-oriented storage-এর ধারণা; wide-column database এক row-এর column একসাথে রাখে।' },
    ],
  },
  {
    id: 'allow-filtering',
    question: 'orders_by_customer table-এ `WHERE total > 5000` query চালাতে Cassandra কেন আপত্তি করে?',
    options: [
      { text: 'total কোনো key-র অংশ না, তাই কোন partition-এ খুঁজবে জানা নেই: সব machine-এর সব row পড়তে হবে', correct: true, explanation: 'ঠিক। Explorer-এ এই query 3টা partition-এর সব 11টা row পড়েছে, উত্তর 3টা। এজন্য ALLOW FILTERING না লিখলে Cassandra error দেয়।' },
      { text: 'Cassandra সংখ্যার তুলনা করতে পারে না', correct: false, explanation: 'পারে; clustering key-তে range query খুবই স্বাভাবিক। সমস্যা হলো total key-র অংশ না।' },
      { text: 'total-এর মান অনেক বড়', correct: false, explanation: 'মানের আকার এখানে কোনো ব্যাপার না।' },
      { text: 'এই query-তে JOIN লাগে', correct: false, explanation: 'JOIN লাগে না; একটাই table। সমস্যা partition key না থাকা।' },
    ],
  },
  {
    id: 'query-first',
    question: 'Wide-column database-এ "এই customer-এর order" আর "এই product কারা কিনেছে" দুটো প্রশ্নই দ্রুত চাই। প্রচলিত সমাধান কী?',
    options: [
      { text: 'দুটো table: orders_by_customer আর orders_by_product, প্রতিটা order দুটোতেই লেখা', correct: true, explanation: 'ঠিক। আগে প্রশ্ন, তারপর table। Code sample 2-এ ঠিক এটাই, দাম দ্বিগুণ লেখা আর জায়গা।' },
      { text: 'একটা table রেখে product_id দিয়ে JOIN', correct: false, explanation: 'Wide-column database-এ JOIN নেই।' },
      { text: 'একটা table রেখে ALLOW FILTERING দিয়ে product খোঁজা', correct: false, explanation: 'প্রতিটা query সব partition পড়বে; data বড় হলে অচল।' },
      { text: 'Partition key ছাড়া table বানানো', correct: false, explanation: 'Partition key ছাড়া wide-column table হয় না; সেটাই data-র অবস্থান ঠিক করে।' },
    ],
  },
  {
    id: 'unbounded-partition',
    question: 'Sensor-এর reading রাখার table-এ partition key শুধু `sensor_id`। প্রতি 10 সেকেন্ডে একটা reading। কয়েক বছর পরে কী সমস্যা হবে, আর সমাধান কী?',
    options: [
      { text: 'প্রতিটা partition সীমাহীনভাবে বড় হবে (বছরে প্রায় 158 MB, বাড়তেই থাকবে); partition key-তে দিন যোগ করো: (sensor_id, day)', correct: true, explanation: 'ঠিক। হিসাব 2: তখন প্রতিটা partition চিরকাল প্রায় 432 KB। দাম: কয়েক দিনের data পড়তে কয়েকটা partition।' },
      { text: 'কোনো সমস্যা নেই, partition যত বড় তত ভালো', correct: false, explanation: 'একটা partition একটা machine-এ থাকে; অসীম বড় partition সেই machine-কে চাপে ফেলে আর পড়া ধীর করে।' },
      { text: 'Reading হারিয়ে যাবে', correct: false, explanation: 'হারায় না, কিন্তু partition-এর মাপ সমস্যা তৈরি করে।' },
      { text: 'Clustering key বাদ দিলেই ঠিক হয়ে যাবে', correct: false, explanation: 'Clustering key বাদ দিলে সময়ের ক্রমই থাকবে না; মাপের সমস্যা partition key-তে।' },
    ],
  },
  {
    id: 'cardinality',
    question: 'একজন developer time-series metric-এ tag হিসেবে user_id যোগ করল (20 লাখ user)। কী হবে?',
    options: [
      { text: 'প্রতিটা user-এর জন্য আলাদা series তৈরি হবে: লাখো series, প্রতিটার index আর memory, database ধীর বা অচল', correct: true, explanation: 'ঠিক। এটা cardinality বিস্ফোরণ; tag-এ শুধু অল্প কয়েকটা মানের জিনিস রাখো (server, region)।' },
      { text: 'কিছু হবে না, tag শুধু একটা label', correct: false, explanation: 'প্রতিটা আলাদা tag-এর মিশ্রণ একটা আলাদা series; মান যত বেশি, series তত বেশি।' },
      { text: 'Compression আরও ভালো হবে', correct: false, explanation: 'উল্টো: অনেক ছোট ছোট series-এ পাশাপাশি মিল কম, আর প্রতিটার আলাদা খরচ।' },
      { text: 'Roll-up নিজে user_id মুছে দেবে', correct: false, explanation: 'Roll-up সময়ের ঘনত্ব কমায়, series-এর সংখ্যা না।' },
    ],
  },
  {
    id: 'rollup-max',
    question: 'CPU metric-এর ঘণ্টার roll-up-এ শুধু গড় রাখা হচ্ছে। এর বিপদ কী?',
    options: [
      { text: 'অল্প সময়ের spike লুকিয়ে যায়: গড় 28% দেখালেও মাঝে CPU 64% বা 100% ছুঁয়ে থাকতে পারে', correct: true, explanation: 'ঠিক। Code sample 3-এ web-1-এর hour 1-এ গড় 27.9, কিন্তু min 0 আর max 64। তাই roll-up-এ avg, min, max, count রাখা হয়।' },
      { text: 'গড় বেশি জায়গা নেয়', correct: false, explanation: 'গড় একটা মান মাত্র; জায়গা কম। সমস্যা তথ্য হারানো।' },
      { text: 'গড় হিসাব করা যায় না', correct: false, explanation: 'যায়; প্রশ্ন হলো গড় যথেষ্ট কি না।' },
      { text: 'কোনো বিপদ নেই', correct: false, explanation: 'সমস্যা খোঁজার সময় সবচেয়ে দরকারি তথ্যটাই (সর্বোচ্চ মান) হারিয়ে যায়।' },
    ],
  },
];
