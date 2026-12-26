import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'mod',
    question: '2 TB data, node 10 থেকে 11, নিয়ম hash(key) % N। প্রায় কত data সরে?',
    options: [
      { text: 'প্রায় 91%, মানে 1.8 TB', correct: true, explanation: 'ঠিক। শুধু h % 10 = h % 11 যেগুলোর, অর্থাৎ 110-এর মধ্যে 10টা, জায়গায় থাকে।' },
      { text: 'প্রায় 9%, শুধু নতুন node-এর ভাগ', correct: false, explanation: 'আদর্শ তা-ই, কিন্তু % N-এ প্রায় সব key-এর ভাগশেষ বদলায়।' },
      { text: '50%', correct: false, explanation: 'হিসাবে আসে 90.9%।' },
      { text: 'কিছুই না, নতুন data শুধু নতুন node-এ যায়', correct: false, explanation: 'পুরোনো key-গুলোর node-ও বদলায়।' },
    ],
  },
  {
    id: 'fixed',
    question: 'নির্দিষ্ট 1,000 partition, 10 node। 11তম node এলে কী বদলায়?',
    options: [
      { text: 'শুধু প্রায় 90টা partition-এর মালিক; কোনো key-এর partition বদলায় না', correct: true, explanation: 'ঠিক। নতুন node পুরোনোদের কাছ থেকে পুরো partition নেয়, প্রায় 9% data।' },
      { text: 'Partition-এর সংখ্যা 1,100 হয়', correct: false, explanation: 'এই পথে সংখ্যা স্থির।' },
      { text: 'প্রতিটা key-এর partition নতুন করে হিসাব হয়', correct: false, explanation: 'Key → partition কখনো বদলায় না, সেটাই এর লাভ।' },
      { text: 'পুরোনো node-রা নিজেদের মধ্যেও partition অদলবদল করে', correct: false, explanation: 'শুধু নতুন node-এর দিকে সরে।' },
    ],
  },
  {
    id: 'max-nodes',
    question: 'Elasticsearch index-এ 5টা primary shard, replica নেই। Cluster-এ 8টা node দিলে কী হয়?',
    options: [
      { text: 'সর্বোচ্চ 5টা node এই index-এর কাজ পায়; বাকি 3টা এর জন্য অলস', correct: true, explanation: 'ঠিক। নির্দিষ্ট সংখ্যক partition-এ সংখ্যাটাই সর্বোচ্চ node; বাড়াতে split বা reindex।' },
      { text: 'Shard নিজে থেকে 8টা হয়ে যায়', correct: false, explanation: 'Primary shard-এর সংখ্যা index বানানোর সময় ঠিক হয়।' },
      { text: 'প্রতিটা shard 8 ভাগ হয়', correct: false, explanation: 'Shard ভাঙে না; পুরো shard সরে।' },
      { text: 'Index বন্ধ হয়ে যায়', correct: false, explanation: 'চলে, শুধু কয়েকটা node কাজ পায় না।' },
    ],
  },
  {
    id: 'presplit',
    question: 'নতুন HBase table-এ রাতারাতি 50 GB import, cluster-এ 6টা node। শুরুতে মাত্র একটা node ব্যস্ত। কেন, আর প্রতিকার?',
    options: [
      { text: 'খালি table একটা partition দিয়ে শুরু হয়, ভাঙন পর্যন্ত সব লেখা এক node-এ; pre-split করো', correct: true, explanation: 'ঠিক। Pre-split-এ শুরুতেই কয়েকটা partition, তবে key কেমন ছড়াবে জানা দরকার।' },
      { text: 'Hash function ভুল', correct: false, explanation: 'সমস্যা partition-এর সংখ্যায়, hash-এ না।' },
      { text: 'Replication lag', correct: false, explanation: 'এটা পড়ার পুরোনো data-র সমস্যা, লেখার ভাগের না।' },
      { text: '5টা node নষ্ট', correct: false, explanation: 'Dynamic partitioning-এ শুরুতে এটাই স্বাভাবিক আচরণ।' },
    ],
  },
  {
    id: 'tokens',
    question: 'Ring-এ প্রতি node-এ একটা মাত্র token। কী সমস্যা?',
    options: [
      { text: 'এলোমেলো token-এ কোনো node বিশাল পরিসর পেতে পারে; ভাগ খুব অসমান', correct: true, explanation: 'ঠিক। Token বাড়ালে (Cassandra-য় 16, আগে 256) গড়ে সমান হয়।' },
      { text: 'Key range query চলে না', correct: false, explanation: 'Ring hash-ভিত্তিক বলে range query এমনিতেই চলে না; token-এর সংখ্যার সাথে সম্পর্ক নেই।' },
      { text: 'Node যোগ করা যায় না', correct: false, explanation: 'যায়, শুধু ভাগ অসমান হয়।' },
      { text: 'সব key এক node-এ যায়', correct: false, explanation: 'ছড়ায়, তবে সমানভাবে না।' },
    ],
  },
  {
    id: 'cascade',
    question: 'একটা node ভারে ধীর, automatic system তাকে মৃত ধরে তার partition সরানো শুরু করল। সবচেয়ে বড় ঝুঁকি?',
    options: [
      { text: 'Copy-র কাজ আর বাড়তি চাপে অন্য node-ও ধীর হয়ে "মৃত" ঘোষিত হয়: cascading failure', correct: true, explanation: 'ঠিক। তাই অপেক্ষার সময়, সরানোর গতির সীমা, আর দরকারে মানুষ।' },
      { text: 'কিছু data চিরতরে হারায়', correct: false, explanation: 'Replica থাকলে হারায় না; সমস্যা চাপের।' },
      { text: 'Partition-এর সংখ্যা বদলে যায়', correct: false, explanation: 'Rebalancing মালিক বদলায়, সংখ্যা না।' },
      { text: 'কোনো ঝুঁকি নেই, এটাই কাম্য', correct: false, explanation: 'Node আসলে বেঁচে ছিল; অযথা ভারী কাজ শুরু হলো।' },
    ],
  },
  {
    id: 'moved',
    question: 'Redis Cluster client পুরোনো map দেখে node B-তে গেল, কিন্তু slot এখন C-তে। কী হয়?',
    options: [
      { text: 'B উত্তর দেয় MOVED, client map বদলে C-তে আবার পাঠায়', correct: true, explanation: 'ঠিক। পুরোনো খবরে ভুল জায়গায় গেলেও চুপচাপ ভুল কাজ হয় না, শুধু একটা বাড়তি hop।' },
      { text: 'B নিজের কাছে লিখে ফেলে, পরে মিলিয়ে নেয়', correct: false, explanation: 'B জানে slot তার না, তাই লেখে না।' },
      { text: 'Request হারিয়ে যায়', correct: false, explanation: 'B ঠিক ঠিকানা জানিয়ে দেয়।' },
      { text: 'ZooKeeper request-টা C-তে পাঠায়', correct: false, explanation: 'Redis Cluster ZooKeeper ব্যবহার করে না; node-রা gossip করে।' },
    ],
  },
];
