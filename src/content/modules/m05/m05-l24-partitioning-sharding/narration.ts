import type { LessonNarration } from '../../../../lib/narration-types.ts';

/** One audio file per scene. Scene length in the video comes from the measured audio. */
export const narration: LessonNarration = {
  lessonId: 'm05-l24-partitioning-sharding',
  language: 'bn',
  scenes: [
    {
      id: 'intro',
      text: 'Orders table এখন দুই টেরাবাইট, আর প্রতি সেকেন্ডে হাজার হাজার লেখা। Replica যোগ করলে পড়া ভাগ হয়, কিন্তু প্রতিটা লেখা তবু একটা leader-এ যায়। সমাধান: data টুকরো করে আলাদা machine-এ রাখা, এর নাম partitioning বা sharding।',
      fallbackSeconds: 15,
    },
    {
      id: 'range',
      text: 'প্রথম উপায় key-এর range। প্রতিটা shard একটা তারিখের পরিসরের মালিক, তাই এক মাসের order একটা shard থেকেই পড়া যায়। কিন্তু নতুন সব order আজকের, তাই সব লেখা শেষ shard-এ যায়, বাকিরা বসে থাকে। এটাই hot spot।',
      fallbackSeconds: 15,
    },
    {
      id: 'hash',
      text: 'দ্বিতীয় উপায় key-এর hash। Hash পাশাপাশি key-কেও দূরে দূরে ছড়িয়ে দেয়, তাই লেখা সমানভাবে ভাগ হয়। দাম: key-এর ক্রম হারায়, তাই পরিসরের query সব shard-এ যেতে হয়।',
      fallbackSeconds: 12,
    },
    {
      id: 'hot',
      text: 'কিন্তু একই key-কে hash ভাগ করতে পারে না। Flash sale-এ একজন seller-এর হাজার order, সবগুলোর key এক, তাই সবগুলো এক shard-এ। এটা celebrity বা hot key সমস্যা।',
      fallbackSeconds: 12,
    },
    {
      id: 'combined',
      text: 'প্রতিটা shard-এর আবার কয়েকটা replica থাকে। একটা machine কিছু shard-এর leader, অন্য কিছু shard-এর follower। এভাবে লেখার চাপ আর নষ্ট হওয়ার ঝুঁকি দুটোই ভাগ হয়।',
      fallbackSeconds: 12,
    },
    {
      id: 'recap',
      text: 'মনে রাখো: shard key বাছাইটাই সবচেয়ে বড় সিদ্ধান্ত। Range দেয় পরিসরের query, hash দেয় সমান ভাগ, আর যে query সব shard ঘোরে, সেটা ধীর আর দামি।',
      fallbackSeconds: 11,
    },
  ],
};
