import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'which-is-vertical',
    question: 'তোমার app server-এর CPU Eid sale-এ 100%-এ আটকে আছে। নিচের কোনটা vertical scaling?',
    options: [
      {
        text: 'Machine-টা 2 vCPU থেকে 8 vCPU-তে বদলে দেওয়া',
        correct: true,
        explanation: 'ঠিক। Machine একটাই থাকছে, শুধু তার CPU আর RAM বাড়ছে। এটাই scale up।',
      },
      {
        text: 'একই রকম আরও তিনটা machine চালু করে সামনে load balancer বসানো',
        correct: false,
        explanation: 'এটা horizontal scaling (scale out)। Machine বড় হচ্ছে না, machine-এর সংখ্যা বাড়ছে।',
      },
      {
        text: 'Database-কে আলাদা machine-এ সরিয়ে নেওয়া',
        correct: false,
        explanation: 'এটা আগের lesson-এর কাজ: কাজ ভাগ করা। App server বড়ও হলো না, সংখ্যায়ও বাড়ল না।',
      },
      {
        text: 'Code optimize করে প্রতিটা request-এ কম কাজ করানো',
        correct: false,
        explanation: 'খুব কাজের জিনিস, কিন্তু এটা scaling না। Machine একই রইল, প্রতি request-এর খরচ কমল।',
      },
    ],
  },
  {
    id: 'vertical-availability',
    question: 'শুধু vertical scaling দিয়ে কেন app-কে সবসময় চালু রাখা যায় না?',
    options: [
      {
        text: 'Machine একটাই, তাই সেটা বন্ধ হলে, এমনকি update-এর restart-এও, পুরো app বন্ধ',
        correct: true,
        explanation: 'ঠিক। বড় machine-ও একটা single point of failure। দ্বিতীয় machine না থাকলে failover-এর জায়গা নেই।',
      },
      {
        text: 'বড় machine ছোট machine-এর চেয়ে বেশি crash করে',
        correct: false,
        explanation: 'এমন কোনো নিয়ম নেই। সমস্যা crash-এর হারে না, machine একটা হওয়ায়। যত ভালো machine-ই হোক, একটা থাকলে সেটা বন্ধ হলেই সব বন্ধ।',
      },
      {
        text: 'Cloud-এ machine-এর size বদলানো যায় না',
        correct: false,
        explanation: 'বদলানো যায়। তবে বেশিরভাগ ক্ষেত্রে machine বন্ধ করে নতুন size-এ চালু করতে হয়, তাই কয়েক মিনিট downtime হয়।',
      },
      {
        text: 'Vertical scaling-এ latency সবসময় বেশি হয়',
        correct: false,
        explanation: 'উল্টো হতে পারে: একটা machine-এ সব থাকলে network-এ এক machine থেকে আরেক machine-এ যাওয়ার সময় লাগে না। Availability-র সমস্যা latency থেকে আলাদা।',
      },
    ],
  },
  {
    id: 'node-one-core',
    question: 'তোমার Node.js API একটা process হিসেবে চলে। 2 vCPU থেকে 16 vCPU machine-এ নেওয়ার পরও throughput প্রায় বাড়ল না। সবচেয়ে সম্ভাব্য কারণ কী?',
    options: [
      {
        text: 'একটা Node.js process তোমার JavaScript একটা thread-এ চালায়, তাই মূলত একটা core ব্যবহার করে',
        correct: true,
        explanation: 'ঠিক। বাকি 15টা core প্রায় বসে থাকে। Core-গুলো কাজে লাগাতে core-প্রতি একটা process চালাতে হয় (cluster বা PM2), যা M09-এ বিস্তারিত আছে।',
      },
      {
        text: 'RAM কম পড়ছে',
        correct: false,
        explanation: 'নতুন machine-এ RAM-ও বেড়েছে। RAM কম হলে memory ভরে যাওয়ার লক্ষণ দেখা যেত, CPU-র একটা core ব্যস্ত আর বাকিগুলো খালি থাকত না।',
      },
      {
        text: 'বড় machine-এ database ধীর হয়ে যায়',
        correct: false,
        explanation: 'App machine বদলালে database machine বদলায় না। Database bottleneck হলে ছোট machine-এও throughput একই জায়গায় আটকে থাকত।',
      },
      {
        text: 'Vertical scaling কখনো কাজ করে না',
        correct: false,
        explanation: 'করে, যদি software বাড়তি core আর RAM ব্যবহার করতে পারে। এখানে সমস্যা machine-এ না, একটা process-এ।',
      },
    ],
  },
  {
    id: 'servers-needed',
    question: 'প্রতিটা server 500 req/s নিতে পারে। তুমি কোনো server 70%-এর বেশি ব্যস্ত রাখতে চাও না, আর একটা server বন্ধ হলেও চলতে হবে। Peak 2,800 req/s হলে কয়টা server লাগবে?',
    options: [
      {
        text: '6টা',
        correct: false,
        explanation: '2,800 / 500 = 5.6 → 6। এতে প্রতিটা server প্রায় 93% ব্যস্ত, আর একটা বন্ধ হলে বাকি 5টার capacity 2,500, যা 2,800-এর চেয়ে কম।',
      },
      {
        text: '8টা',
        correct: false,
        explanation: '2,800 / (500 × 0.7) = 2,800 / 350 = 8। 70%-এর হিসাব ঠিক, কিন্তু একটা server বন্ধ হলে বাকি 7টা প্রায় 80% ব্যস্ত হবে। বাড়তি server ধরা হয়নি।',
      },
      {
        text: '9টা',
        correct: true,
        explanation: 'ঠিক। 2,800 / 350 = 8টা লাগে 70%-এর নিচে থাকতে। একটা বন্ধ হলেও চলার জন্য আরও 1টা (N+1): মোট 9। একটা বন্ধ হলে 8টা থাকে, ঠিক 70%।',
      },
      {
        text: '16টা',
        correct: false,
        explanation: 'এটা দ্বিগুণ করে ফেলা (8 × 2)। একসাথে অর্ধেক server বন্ধ হওয়ার ভয় থাকলে এটা লাগে, যেমন দুটো data center। একটা server-এর failure-এর জন্য এটা বাড়তি খরচ।',
      },
    ],
  },
  {
    id: 'hardest-to-scale-out',
    question: 'তোমার e-commerce system-এর কোন অংশ horizontal-ভাবে বাড়ানো সবচেয়ে কঠিন?',
    options: [
      {
        text: 'Order রাখা PostgreSQL database',
        correct: true,
        explanation: 'ঠিক। এখানে data থাকে, আর কয়েকটা machine-এ data রাখলে সেগুলোকে মিলিয়ে রাখতে হয়। তাই database সাধারণত অনেকদিন একটা বড় machine-এ (scale up) থাকে।',
      },
      {
        text: 'Product list দেখানো API server, যে নিজের memory-তে কিছু রাখে না',
        correct: false,
        explanation: 'এটাই সবচেয়ে সোজাসাপ্টা অংশ। যেকোনো copy যেকোনো request নিতে পারে, তাই নতুন copy চালু করলেই capacity বাড়ে।',
      },
      {
        text: 'Product-এর ছবি ছোট করে storage-এ রাখা worker',
        correct: false,
        explanation: 'প্রতিটা job আলাদা, worker নিজে কিছু মনে রাখে না। আরও worker চালালে আরও job একসাথে হয়।',
      },
      {
        text: 'CSS আর JavaScript file পাঠানো static file server',
        correct: false,
        explanation: 'File বদলায় না, সব copy-তে একই file। এগুলো বাড়ানো কম ঝামেলার, আর পরে CDN দিয়ে আরও ভালোভাবে করা যায়।',
      },
    ],
  },
  {
    id: 'elastic-when',
    question: 'কোন অবস্থায় elastic scaling (traffic দেখে machine নিজে থেকে বাড়ানো-কমানো) সবচেয়ে কাজে লাগে?',
    options: [
      {
        text: 'Traffic অনেক ওঠানামা করে আর আগে থেকে বোঝা যায় না',
        correct: true,
        explanation: 'ঠিক। হঠাৎ বাড়লে machine যোগ হয়, কমলে বন্ধ হয়ে খরচ কমে। তবে নতুন machine চালু হতে কয়েক মিনিট লাগে, তাই কিছু বাড়তি জায়গা হাতে রাখতে হয়।',
      },
      {
        text: 'সারাদিন traffic প্রায় একই থাকে',
        correct: false,
        explanation: 'তখন হাতে ঠিক করা কয়টা machine রাখলেই চলে। Elastic setup বাড়তি নিয়ম আর ঝামেলা আনবে, লাভ কম।',
      },
      {
        text: 'Bottleneck একটা database, app server না',
        correct: false,
        explanation: 'App server বাড়ালে database-এ চাপ আরও বাড়বে। আগে bottleneck কোথায় তা মেপে দেখতে হয়।',
      },
      {
        text: 'Team চায় যত কম অপ্রত্যাশিত ঘটনা ঘটুক',
        correct: false,
        explanation: 'Manual scaling-এ অবাক হওয়ার মতো ঘটনা কম ঘটে, কারণ কখন machine বাড়বে তা মানুষ ঠিক করে। Elastic system ভুল setting-এ ভুল সময়ে machine বাড়াতে বা কমাতে পারে।',
      },
    ],
  },
  {
    id: 'shared-nothing',
    question: '"Shared-nothing architecture" মানে কী?',
    options: [
      {
        text: 'প্রতিটা machine-এর নিজের CPU, RAM আর disk; machine-গুলো শুধু network দিয়ে কথা বলে',
        correct: true,
        explanation: 'ঠিক। Horizontal scaling-এর ভিত্তি এটাই। যেকোনো সাধারণ machine যোগ করা যায়, কারণ কিছুই ভাগাভাগি করে ব্যবহার করতে হয় না।',
      },
      {
        text: 'সব server একটা বড় RAM ভাগ করে ব্যবহার করে',
        correct: false,
        explanation: 'এটা উল্টো: shared-memory, যা একটা বড় machine-এর ভেতরে হয় (vertical scaling)।',
      },
      {
        text: 'প্রতিটা server-এ আলাদা code চলে',
        correct: false,
        explanation: 'না। Horizontal scaling-এ সাধারণত সব server-এ হুবহু একই code চলে। "Nothing shared" মানে hardware ভাগ না করা।',
      },
      {
        text: 'Machine-গুলো একে অপরের সাথে কখনো কথা বলে না',
        correct: false,
        explanation: 'বলে, কিন্তু শুধু network দিয়ে, যেমন সবাই একই database-এ query পাঠায়। এই network-এর কথা বলায় সময় লাগে আর তা ব্যর্থও হতে পারে, এটাই horizontal-এর খরচ।',
      },
    ],
  },
];
