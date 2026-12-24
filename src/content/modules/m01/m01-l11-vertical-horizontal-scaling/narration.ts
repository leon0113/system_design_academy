import type { LessonNarration } from '../../../../lib/narration-types.ts';

/** One audio file per scene. Scene length in the video comes from the measured audio. */
export const narration: LessonNarration = {
  lessonId: 'm01-l11-vertical-horizontal-scaling',
  language: 'bn',
  scenes: [
    {
      id: 'one-server',
      text: 'তোমার e-commerce app এখন একটা server-এ চলে। এই server প্রতি সেকেন্ডে প্রায় 500টা request সামলাতে পারে। সাধারণ দিনে আসে 300টা, তাই সব ঠিক চলছে।',
      fallbackSeconds: 11,
    },
    {
      id: 'spike',
      text: 'Eid sale শুরু হলো। এখন প্রতি সেকেন্ডে আসছে 2,000টা request। Server নিচ্ছে 500টা, বাকি 1,500টা লাইনে দাঁড়িয়ে। User দেখছে page load হচ্ছে না।',
      fallbackSeconds: 12,
    },
    {
      id: 'scale-up',
      text: 'প্রথম রাস্তা: একই server-কে বড় করো। বেশি CPU, বেশি RAM। এর নাম vertical scaling, বা scale up। 16 core-এর machine প্রায় 3,600টা request নিতে পারে, তাই সবাই উত্তর পাচ্ছে।',
      fallbackSeconds: 13,
    },
    {
      id: 'scale-up-limits',
      text: 'এতে code বদলাতে হয় না, তাই শুরুতে এটাই সবচেয়ে কম ঝামেলার। কিন্তু দুটো সীমা আছে। সবচেয়ে বড় machine-এরও একটা শেষ আছে। আর machine একটাই, সেটা বন্ধ হলে পুরো app বন্ধ।',
      fallbackSeconds: 14,
    },
    {
      id: 'scale-out',
      text: 'দ্বিতীয় রাস্তা: একই রকম আরও server যোগ করো। সামনে একটা load balancer বসে, সে request-গুলো server-দের মধ্যে ভাগ করে দেয়। এর নাম horizontal scaling, বা scale out।',
      fallbackSeconds: 13,
    },
    {
      id: 'failover',
      text: 'এখন একটা server বন্ধ হলেও বাকিরা request নিতে থাকে। Capacity একটু কমে, কিন্তু দোকান খোলা থাকে।',
      fallbackSeconds: 9,
    },
    {
      id: 'price',
      text: 'তবে এর দামও আছে। কোনো server নিজের memory-তে user-এর data রাখতে পারবে না। আর সব server এখনো একটাই database-এ যায়, পরের চাপটা পড়বে সেখানেই।',
      fallbackSeconds: 12,
    },
    {
      id: 'recap',
      text: 'মনে রাখো: শুরু করো machine বড় করে। যখন সবচেয়ে বড় machine-এও কুলায় না, বা একটা machine বন্ধ হলে পুরো app বন্ধ হওয়া আর মেনে নেওয়া যায় না, তখন আরও machine যোগ করো।',
      fallbackSeconds: 13,
    },
  ],
};
