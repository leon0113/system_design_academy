import type { LessonNarration } from '../../../../lib/narration-types.ts';

/** One audio file per scene. Scene length in the video comes from the measured audio. */
export const narration: LessonNarration = {
  lessonId: 'm05-l08-lsm-tree',
  language: 'bn',
  scenes: [
    {
      id: 'intro',
      text: 'আগের lesson-এর hash index-এর দুটো সমস্যা ছিল। সব key memory-তে ধরতে হয়, আর key-র range ধরে খোঁজা যায় না। কারণ segment-এর ভেতরে record যে যখন এসেছে, সেই ক্রমে।',
      fallbackSeconds: 11,
    },
    {
      id: 'sorted',
      text: 'সমাধান: segment-এর ভেতরে record key ধরে সাজিয়ে রাখো। একে বলে SSTable। এখন প্রতিটা key মনে রাখতে হয় না, কয়েকটা রাখলেই চলে। একে বলে sparse index। p6 খুঁজতে p5-এর জায়গা থেকে পড়া শুরু, p7 দেখলেই থামো।',
      fallbackSeconds: 15,
    },
    {
      id: 'memtable',
      text: 'কিন্তু লেখা আসে এলোমেলো ক্রমে। তাই প্রতিটা লেখা আগে memory-র একটা সাজানো গঠনে যায়, এর নাম memtable। সাথে একই লেখা disk-এর WAL-এর শেষে যোগ হয়, যাতে crash হলে memtable আবার বানানো যায়।',
      fallbackSeconds: 14,
    },
    {
      id: 'flush',
      text: 'Memtable ভরে গেলে সেটা সাজানো অবস্থায় একটানা disk-এ লেখা হয়, একটা নতুন SSTable হিসেবে। Disk-এ লেখা সবসময় পরপর, তাই খুব দ্রুত। তারপর WAL খালি, নতুন memtable শুরু।',
      fallbackSeconds: 13,
    },
    {
      id: 'read',
      text: 'খুঁজতে আগে memtable, তারপর নতুন থেকে পুরোনো SSTable। যে key কোথাও নেই, তার জন্য সব SSTable পড়তে হতো। Bloom filter এক মুহূর্তে বলে দেয়, এখানে নিশ্চিত নেই। তাই সেই disk read বেঁচে যায়।',
      fallbackSeconds: 14,
    },
    {
      id: 'compact',
      text: 'SSTable জমতে থাকে। Background-এ সেগুলো পাশাপাশি পড়ে merge sort-এর মতো মেলানো হয়। প্রতিটা key-র শুধু সবচেয়ে নতুন মান থাকে, আর মুছে ফেলা key বাদ যায়।',
      fallbackSeconds: 12,
    },
    {
      id: 'recap',
      text: 'মনে রাখো: লেখা যায় WAL আর memtable-এ, ভরলে সাজানো SSTable, খোঁজায় Bloom filter, আর background-এ compaction। লেখা খুব দ্রুত, আর range খোঁজাও চলে। এটাই LSM tree।',
      fallbackSeconds: 12,
    },
  ],
};
