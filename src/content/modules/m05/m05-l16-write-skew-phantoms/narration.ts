import type { LessonNarration } from '../../../../lib/narration-types.ts';

/** One audio file per scene. Scene length in the video comes from the measured audio. */
export const narration: LessonNarration = {
  lessonId: 'm05-l16-write-skew-phantoms',
  language: 'bn',
  scenes: [
    {
      id: 'intro',
      text: 'Delivery-র নিয়ম: একটা slot-এ সর্বোচ্চ তিনটা order। শুক্রবার সন্ধ্যা ছয়টার slot-এ এখন দুটো। ঠিক একই মুহূর্তে দুজন customer checkout করল।',
      fallbackSeconds: 10,
    },
    {
      id: 'read',
      text: 'দুটো transaction-ই আগে গুনে দেখে: দুটো order, জায়গা আছে। দুজনেই একই snapshot দেখছে, কেউ কারো জন্য অপেক্ষা করে না।',
      fallbackSeconds: 9,
    },
    {
      id: 'write',
      text: 'তারপর দুজনেই নিজের নতুন order row লেখে আর commit করে। আলাদা row, তাই কোনো lock সংঘাত নেই, কোনো error নেই। Slot-এ এখন চারটা order। এর নাম write skew।',
      fallbackSeconds: 12,
    },
    {
      id: 'phantom',
      text: 'এখানে কেউ একই row বদলায়নি। দুজনের সিদ্ধান্ত ছিল একটা খোঁজার ফলের ওপর, আর অন্যজনের নতুন row সেই ফল বদলে দিল। এমন row-কে বলে phantom। যে row তখনো নেই, তাকে lock করা যায় না।',
      fallbackSeconds: 14,
    },
    {
      id: 'fix',
      text: 'সমাধান: সংঘাতটাকে একটা row-তে নিয়ে আসো। প্রতিটা slot-এর একটা row, তাতে কয়টা booked। শর্তসহ একটা atomic update চালাও। দ্বিতীয়জনের update শূন্য row বদলায়, তাই slot full।',
      fallbackSeconds: 13,
    },
    {
      id: 'recap',
      text: 'মনে রাখো: দুজন একই data পড়ে আলাদা row লিখলে snapshot isolation ধরে না। Lock করার row বানাও, constraint দাও, নয়তো serializable isolation ব্যবহার করো।',
      fallbackSeconds: 11,
    },
  ],
};
