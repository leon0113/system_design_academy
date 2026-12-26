import type { LessonNarration } from '../../../../lib/narration-types.ts';

/** One audio file per scene. Scene length in the video comes from the measured audio. */
export const narration: LessonNarration = {
  lessonId: 'm05-l22-leaderless-quorum',
  language: 'bn',
  scenes: [
    {
      id: 'intro',
      text: 'এখানে কোনো leader নেই। Cart-এর data তিনটা replica-তে। Client প্রতিটা লেখা তিনজনকেই একসাথে পাঠায়, আর দুটো ack পেলেই লেখা সফল।',
      fallbackSeconds: 10,
    },
    {
      id: 'down',
      text: 'Replica তিন update-এর জন্য restart হচ্ছে। নতুন লেখা v2 গেল replica এক আর দুইয়ে, দুটো ack মিলল, লেখা সফল। কোনো failover লাগল না। কিন্তু replica তিন ফিরে এলো পুরোনো v1 নিয়ে।',
      fallbackSeconds: 13,
    },
    {
      id: 'read',
      text: 'এবার read-ও যায় তিনজনের কাছে, প্রথম দুটো উত্তর নেওয়া হয়। Replica তিন দিল v1, replica এক দিল v2। বড় version জেতে, তাই client পায় v2। আর replica তিনকে v2 লিখে দেওয়া হয়, একে বলে read repair।',
      fallbackSeconds: 14,
    },
    {
      id: 'overlap',
      text: 'কেন কাজ করল? n মানে তিনটা replica, লেখা গেছে w দুটোয়, পড়া হয়েছে r দুটো থেকে। w যোগ r চার, যা তিনের বেশি। তাই লেখার দল আর পড়ার দলে অন্তত একটা replica মিলবেই, যার কাছে নতুন data আছে।',
      fallbackSeconds: 14,
    },
    {
      id: 'sloppy',
      text: 'Network-এর কারণে যদি নিজের replica-দের নাগাল না মেলে? Sloppy quorum-এ অন্য একটা node সাময়িকভাবে লেখাটা রাখে, সাথে একটা নোট। আসল replica ফিরলে লেখা তাকে ফেরত দেয়। এর নাম hinted handoff।',
      fallbackSeconds: 14,
    },
    {
      id: 'recap',
      text: 'মনে রাখো: leaderless-এ failover নেই, লেখা আর পড়া দুটোই কয়েকটা replica-তে যায়। w যোগ r, n-এর বেশি হলে সাধারণত নতুন data মেলে, তবে এটা পাকা নিশ্চয়তা না।',
      fallbackSeconds: 12,
    },
  ],
};
