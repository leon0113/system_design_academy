import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'why-partition',
    question: 'Orders table 2 TB, server-এর disk 4 TB, লেখা সেকেন্ডে 20,000 কিন্তু এক server নেয় 8,000। আরও 3টা read replica যোগ করলে কী হয়?',
    options: [
      { text: 'পড়ার চাপ ভাগ হয়, কিন্তু প্রতিটা replica-ও 2 TB রাখে আর 20,000 লেখা বসায়; লেখার সমস্যা থেকে যায়', correct: true, explanation: 'ঠিক। Replication পড়া ভাগ করে; data আর লেখা ভাগ করতে partitioning লাগে।' },
      { text: 'লেখা 4 ভাগ হয়ে প্রতিটায় 5,000', correct: false, explanation: 'Replica-তে প্রতিটা লেখাই বসে, ভাগ হয় না।' },
      { text: 'প্রতিটা replica 500 GB রাখে', correct: false, explanation: 'Replica মানে পুরো copy।' },
      { text: 'Leader-এর disk খালি হয়', correct: false, explanation: 'Leader-ও পুরো data রাখে।' },
    ],
  },
  {
    id: 'range-hotspot',
    question: 'Orders created_at-এর range দিয়ে 4 shard-এ ভাগ করা। সাধারণ দিনে কী দেখবে?',
    options: [
      { text: 'সব নতুন লেখা আজকের range-এর shard-এ, বাকিরা প্রায় অলস', correct: true, explanation: 'ঠিক। নতুন order সবসময় আজকের, তাই এক shard-এ hot spot।' },
      { text: 'লেখা চারটায় সমান', correct: false, explanation: 'সমান হতো hash-এ, range-এ সময় একদিকে বাড়ে।' },
      { text: '"এই সপ্তাহের order" query সব shard-এ যায়', correct: false, explanation: 'উল্টো: range-এ এটা এক-দুটো shard-এই।' },
      { text: 'পুরোনো shard-এ লেখা বেশি', correct: false, explanation: 'পুরোনো তারিখে নতুন order আসে না।' },
    ],
  },
  {
    id: 'hash-cost',
    question: 'Order id-এর hash দিয়ে ভাগ করলে কোনটা হারায়?',
    options: [
      { text: 'Id-এর পরিসর ধরে দ্রুত পড়া; পাশাপাশি id এখন আলাদা shard-এ', correct: true, explanation: 'ঠিক। Hash ক্রম ভেঙে দেয়, তাই পরিসর-query সব shard-এ যায়।' },
      { text: 'এক id ধরে খোঁজা', correct: false, explanation: 'এক id-এর hash থেকে সরাসরি shard বের হয়।' },
      { text: 'সমান ভাগ', correct: false, explanation: 'সমান ভাগই hash-এর লাভ।' },
      { text: 'Replication', correct: false, explanation: 'Partition আর replication স্বাধীন।' },
    ],
  },
  {
    id: 'hot-key',
    question: 'Seller id-এর hash দিয়ে 4 shard। Flash sale-এ 40% order seller 42-এর। Shard 8টা করলে?',
    options: [
      { text: 'সমস্যা থাকে: seller 42-এর সব order এখনো এক shard-এ, কারণ একই key-এর hash সবসময় একই', correct: true, explanation: 'ঠিক। Hot key ভাঙতে key-ই ভাগ করতে হয় (যেমন শেষে random অংশ), shard বাড়িয়ে না।' },
      { text: 'Seller 42-এর order 8 ভাগ হয়', correct: false, explanation: 'Hash এক key-কে ভাগ করে না।' },
      { text: 'Database নিজে seller 42-কে ভাগ করে দেয়', correct: false, explanation: 'বেশিরভাগ database এমন skew নিজে সামলায় না।' },
      { text: 'Hash-এ hot spot হয়ই না', correct: false, explanation: 'Hash ছড়ায় আলাদা key; একটা key-এর চাপ ঠেকায় না।' },
    ],
  },
  {
    id: 'compound',
    question: 'Cassandra-য় primary key (seller_id, created_at)। কোন query দ্রুত?',
    options: [
      { text: 'Seller 42-এর 10:00 থেকে 10:30-এর order', correct: true, explanation: 'ঠিক। Seller 42 এক partition-এ, ভেতরে সময়ের ক্রমে, তাই একটা range scan।' },
      { text: 'সব seller-এর 10:00 থেকে 10:30-এর order', correct: false, explanation: 'প্রথম অংশ (seller_id) না দিলে সব partition-এ খুঁজতে হয়।' },
      { text: 'Seller id 40 থেকে 50-এর সব order', correct: false, explanation: 'প্রথম অংশ hash করা, তাই তার পরিসর-query চলে না।' },
      { text: 'সবচেয়ে দামি 10টা order', correct: false, explanation: 'দাম key-তে নেই; পুরো scan।' },
    ],
  },
  {
    id: 'scatter',
    question: 'প্রতিটা shard 1% সময় ধীর। একটা query 32টা shard-এ যায়। অন্তত একটা ধীর হওয়ার সম্ভাবনা প্রায় কত?',
    options: [
      { text: 'প্রায় 27.5% (1 − 0.99³²)', correct: true, explanation: 'ঠিক। Scatter-gather সবচেয়ে ধীর shard-এর অপেক্ষা করে, তাই tail latency বাড়ে।' },
      { text: '1%', correct: false, explanation: 'সেটা এক shard-এর; 32টা থাকলে ঝুঁকি জমে।' },
      { text: '32%', correct: false, explanation: 'কাছাকাছি, কিন্তু সম্ভাবনা যোগ হয় না; 1 − 0.99³² ≈ 27.5%।' },
      { text: '0.01³²', correct: false, explanation: 'সেটা সবগুলো একসাথে ধীর হওয়ার সম্ভাবনা।' },
    ],
  },
  {
    id: 'mod-n',
    question: 'Shard ঠিক হয় hash(key) % N দিয়ে। N 4 থেকে 5 করলে কত key সরে?',
    options: [
      { text: 'প্রায় 80%', correct: true, explanation: 'ঠিক। শুধু h % 4 = h % 5 যেগুলোর, সেগুলো থাকে: 20-এর মধ্যে 4টা।' },
      { text: '20%, শুধু নতুন shard-এর ভাগ', correct: false, explanation: 'আদর্শ তা-ই, কিন্তু % N-এ প্রায় সব নড়ে।' },
      { text: '25%', correct: false, explanation: 'হিসাব করলে থাকে 20%, সরে 80%।' },
      { text: 'কিছুই না', correct: false, explanation: 'N বদলালে প্রায় সব key-এর ভাগশেষ বদলায়।' },
    ],
  },
];
