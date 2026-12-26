import type { LessonNarration } from '../../../../lib/narration-types.ts';

/** One audio file per scene. Scene length in the video comes from the measured audio. */
export const narration: LessonNarration = {
  lessonId: 'm05-l09-btree-index',
  language: 'bn',
  scenes: [
    {
      id: 'intro',
      text: 'এক কোটি product-এর মধ্যে একটা SKU খুঁজতে index না থাকলে database প্রতিটা row পড়ে। সবচেয়ে বেশি ব্যবহার হওয়া index হলো B-tree। এটা data-কে সমান মাপের page-এ ভাগ করে, আর এক বারে একটা page পড়ে বা লেখে।',
      fallbackSeconds: 14,
    },
    {
      id: 'lookup',
      text: 'একটা page অন্য page-এর ঠিকানা রাখে, তাই page দিয়ে একটা tree বানানো যায়। খোঁজা শুরু root থেকে। Root-এর key-গুলো শুধু সীমানা: 47 আছে 40 আর 60-এর মাঝের ঘরে। সেখানে নামো, আরও ছোট ঘর, শেষে leaf page-এ আসল key।',
      fallbackSeconds: 15,
    },
    {
      id: 'branching',
      text: 'এক page-এ কয়েকশো child-এর ঠিকানা ধরে, একে বলে branching factor। প্রতিটা level-এ page-এর সংখ্যা কয়েকশো গুণ বাড়ে। তাই এক কোটি row-এর index মাত্র তিন level গভীর, এক খোঁজায় তিনটা page।',
      fallbackSeconds: 13,
    },
    {
      id: 'split',
      text: 'নতুন key ঢোকাতে ঠিক leaf-টা খুঁজে সেখানে বসাও। Page ভরা থাকলে সেটা দুই ভাগ হয়, আর parent-এ একটা নতুন সীমানা ওঠে। Root ভাগ হলে উপরে নতুন root, tree এক level উঁচু। তাই সব leaf সবসময় একই গভীরতায়।',
      fallbackSeconds: 15,
    },
    {
      id: 'wal',
      text: 'একটা ভাগে তিনটা page লিখতে হয়। দুটো লেখার পর crash হলে কিছু key আর খুঁজে পাওয়া যায় না। তাই বদলটা আগে WAL-এ লেখা হয়, তারপর page-এ। Crash-এর পরে WAL আবার চালালে tree ঠিক হয়ে যায়।',
      fallbackSeconds: 14,
    },
    {
      id: 'range',
      text: 'Range খুঁজতে একবার নেমে প্রথম leaf পর্যন্ত যাও। প্রতিটা leaf পাশের leaf-এর ঠিকানা রাখে, তাই উপরে না ফিরে পরপর এগোনো যায়।',
      fallbackSeconds: 10,
    },
    {
      id: 'recap',
      text: 'মনে রাখো: B-tree হলো সমান মাপের page দিয়ে বানানো সাজানো tree। খোঁজায় কয়েকটা page, ভরা page দুই ভাগ, আর crash থেকে বাঁচায় WAL। প্রায় সব relational database-এর default index এটাই।',
      fallbackSeconds: 13,
    },
  ],
};
