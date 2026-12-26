import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'kind',
    question: 'একজন customer অনেক product wishlist-এ রাখে, আর একটা product অনেক customer-এর wishlist-এ থাকে। এটা কোন সম্পর্ক, আর relational-এ কীভাবে রাখবে?',
    options: [
      { text: 'Many-to-many; মাঝে একটা junction table, প্রতিটা row একটা (customer_id, product_id) জোড়া', correct: true, explanation: 'ঠিক। দুই দিকেই অনেক, তাই কোনো একটা table-এ একটা column দিয়ে হয় না। Code sample 1।' },
      { text: 'One-to-many; products table-এ customer_id column', correct: false, explanation: 'তাহলে একটা product শুধু একজন customer-এর wishlist-এ থাকতে পারত।' },
      { text: 'Many-to-one; customers table-এ product_id column', correct: false, explanation: 'তাহলে একজন customer-এর wishlist-এ মাত্র একটা product থাকতে পারত।' },
      { text: 'customers table-এ product-এর নামগুলো comma দিয়ে একটা column-এ', correct: false, explanation: 'তখন নাম বদল, দাম দেখানো আর "কে কে চায়" প্রশ্ন সব কঠিন; আর একই product দুবারও ঢুকতে পারে।' },
    ],
  },
  {
    id: 'reviews',
    question: 'MongoDB-তে product document-এর ভেতরে সব review-এর array রাখা হয়েছে। কোন অবস্থায় এটা সবচেয়ে আগে সমস্যা করবে?',
    options: [
      { text: 'জনপ্রিয় product-এ review হাজারে পৌঁছালে: page প্রতিবার বিশাল document পড়ে, আর শেষে 16 MB সীমায় নতুন review আর লেখা যায় না', correct: true, explanation: 'ঠিক। Review সীমাহীন, তাই আলাদা collection-এ productId সহ রাখতে হয়। হিসাব 1: 5,000 review-তে 357 গুণ বেশি পড়া।' },
      { text: 'Product-এর দাম বদলালে', correct: false, explanation: 'দাম product-এর নিজের field, এক জায়গায়; review-এর array এতে সমস্যা করে না।' },
      { text: 'নতুন product যোগ করলে', correct: false, explanation: 'নতুন product-এর review array খালি, কোনো সমস্যা নেই।' },
      { text: 'কখনো না, MongoDB array-র আকারের কোনো সীমা নেই', correct: false, explanation: 'Array-র আলাদা সীমা না থাকলেও পুরো document-এর সীমা 16 MB, আর তার অনেক আগেই পড়া-লেখা ধীর হয়।' },
    ],
  },
  {
    id: 'district',
    question: 'Customer-এর জেলা text box-এ লেখা নামের বদলে একটা তালিকার id হিসেবে রাখলে কোনটা লাভ না?',
    options: [
      { text: 'Customer-এর page আগের চেয়ে কম query-তে খোলে', correct: true, explanation: 'এটাই লাভ না: id থেকে নাম আনতে বরং একটা JOIN বা lookup লাগে (তালিকা ছোট হলে app-এ রেখে দেওয়া যায়)। বাকি তিনটা id-র আসল লাভ।' },
      { text: '"Dhaka", "dhaka", "ঢাকা" সব এক id, তাই delivery charge-এর হিসাব মেলে', correct: false, explanation: 'এটা আসল লাভ: এক বানান। Code sample 2-এ 7 জনের charge পাওয়া যায়নি।' },
      { text: 'Chittagong থেকে Chattogram-এর মতো বানান বদল তালিকার একটা row-এ করলেই হয়', correct: false, explanation: 'এটা আসল লাভ: এক জায়গায় বদল।' },
      { text: '"Mirpur" ঢাকার না কুষ্টিয়ার, সেই দ্ব্যর্থতা থাকে না', correct: false, explanation: 'এটা আসল লাভ: id বললে জায়গাটা নির্দিষ্ট।' },
    ],
  },
  {
    id: 'embed-items',
    question: 'Order-এর item MongoDB-তে order document-এর ভেতরে রাখা ঠিক, কিন্তু product-এর review ভেতরে রাখা ভুল। মূল পার্থক্য কী?',
    options: [
      { text: 'Item order-এরই অংশ, সংখ্যায় অল্প আর সীমিত, সবসময় একসাথে পড়া হয়; review সীমাহীন বাড়ে আর page-এ অল্প কয়েকটাই লাগে', correct: true, explanation: 'ঠিক। তিন প্রশ্ন: শুধু এই মালিকের? অল্প আর সীমিত? সবসময় একসাথে পড়া? Item তিনটাতেই হ্যাঁ।' },
      { text: 'Item-এ সংখ্যা আছে, review-এ লেখা', correct: false, explanation: 'Field-এর type ঠিক করে না কোথায় রাখবে; সম্পর্কের আকার আর পড়ার ধরন ঠিক করে।' },
      { text: 'Review-এর জন্য MongoDB-তে আলাদা feature আছে', correct: false, explanation: 'তেমন কিছু নেই; এটা design-এর সিদ্ধান্ত।' },
      { text: 'Order ছোট document, product বড়', correct: false, explanation: 'Product বড় হয় ঠিক তখনই যখন review ভেতরে রাখো; কারণটা review-এর সীমাহীন সংখ্যা।' },
    ],
  },
  {
    id: 'fk-index',
    question: 'PostgreSQL-এ reviews table-এ product_id foreign key আছে। "এই product-এর review" query ধীর। সবচেয়ে সম্ভাব্য কারণ?',
    options: [
      { text: 'PostgreSQL foreign key column-এ নিজে index বানায় না; product_id-তে index না দিলে প্রতিবার পুরো table পড়তে হয়', correct: true, explanation: 'ঠিক। Primary key-তে index নিজে হয়, foreign key-তে না। MySQL InnoDB-তে হয়, তাই অনেকে ভুলে যায়।' },
      { text: 'Foreign key থাকলে query সবসময় ধীর হয়', correct: false, explanation: 'Foreign key শুধু নিশ্চিত করে যে product আছে; পড়া ধীর হওয়ার কারণ index না থাকা।' },
      { text: 'Review-গুলো product-এর ভেতরে রাখা উচিত ছিল', correct: false, explanation: 'Relational-এ আলাদা table-ই ঠিক; শুধু index লাগবে।' },
      { text: 'JOIN ছাড়া এই query চালানো যায় না', correct: false, explanation: 'WHERE product_id = ? দিয়ে JOIN ছাড়াই চলে; গতি নির্ভর করে index-এর ওপর।' },
    ],
  },
  {
    id: 'schema',
    question: 'MongoDB collection-এ কিছু পুরোনো user document-এ শুধু name, নতুনগুলোতে firstName আর lastName। কোনো migration চালানো হয়নি। এটা কোন পদ্ধতি, আর এর দাম কী?',
    options: [
      { text: 'Schema-on-read; পড়ার code-কে দুই আকারই সামলাতে হয়, আর সেই code থেকে যায় যতক্ষণ না সব পুরোনো document নতুন করে লেখা হয়', correct: true, explanation: 'ঠিক। Code sample 3-এর প্রথম অংশ। Migration লাগেনি, কিন্তু দায়িত্বটা code-এ চলে গেছে।' },
      { text: 'Schema-on-write; database নিজে পুরোনো document রূপান্তর করে', correct: false, explanation: 'Database এখানে কিছুই যাচাই বা রূপান্তর করছে না; যেকোনো আকার নিচ্ছে।' },
      { text: 'এখানে কোনো schema নেই, তাই কোনো দাম নেই', correct: false, explanation: 'Schema আছে, code-এ লুকিয়ে। পুরোনো আকার না সামলালে নতুন code undefined পেয়ে ভাঙে।' },
      { text: 'Normalization', correct: false, explanation: 'Normalization copy সরানোর বিষয়; এটা data-র আকার কখন যাচাই হয় তার বিষয়।' },
    ],
  },
  {
    id: 'when-read',
    question: 'কোন data-তে schema-on-read সবচেয়ে মানানসই?',
    options: [
      { text: 'একটা payment gateway-র webhook-এর পুরো body রেখে দেওয়া, যার আকার gateway যখন খুশি বদলাতে পারে', correct: true, explanation: 'ঠিক। আকার ঠিক করে বাইরের system; কড়া schema এখানে সাহায্যের চেয়ে বাধা বেশি। দরকারি কয়েকটা field আলাদা column-এ তুলে রাখা যায়।' },
      { text: 'Order-এর মোট টাকা আর অবস্থা', correct: false, explanation: 'সব order-এর একই আকার, আর ভুল দামি; এখানে database-এর যাচাই চাই।' },
      { text: 'User-এর email আর password hash', correct: false, explanation: 'সব user-এর একই field, আর অনুপস্থিত email বড় সমস্যা; schema-on-write ভালো।' },
      { text: 'Wishlist-এর junction table', correct: false, explanation: 'প্রতিটা row ঠিক দুটো id আর তারিখ; একদম নির্দিষ্ট আকার।' },
    ],
  },
];
