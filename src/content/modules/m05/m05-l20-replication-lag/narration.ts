import type { LessonNarration } from '../../../../lib/narration-types.ts';

/** One audio file per scene. Scene length in the video comes from the measured audio. */
export const narration: LessonNarration = {
  lessonId: 'm05-l20-replication-lag',
  language: 'bn',
  scenes: [
    {
      id: 'intro',
      text: 'তোমার app-এ লেখা যায় leader-এ, আর পড়া ভাগ হয় কয়েকটা replica-তে। Async replica একটু পিছিয়ে থাকে, একে বলে replication lag। সাধারণত কয়েক millisecond, কিন্তু ভিড়ে কয়েক মিনিটও হতে পারে।',
      fallbackSeconds: 12,
    },
    {
      id: 'own',
      text: 'User review লিখল, screen-এ দেখাল saved। Page খুলতেই read গেল পিছিয়ে থাকা replica-তে, সেখানে review এখনো আসেনি। User ভাবল review হারিয়ে গেছে, তাই আবার দিল।',
      fallbackSeconds: 8,
    },
    {
      id: 'backward',
      text: 'এবার reload। প্রথম request গেল দ্রুত replica-তে, নতুন comment দেখা গেল। পরের request গেল ধীর replica-তে, comment উধাও। User-এর চোখে সময় পিছনের দিকে গেল।',
      fallbackSeconds: 8,
    },
    {
      id: 'prefix',
      text: 'প্রশ্ন গেল এক partition-এ, seller-এর উত্তর গেল আরেকটায়। প্রশ্নের partition বেশি পিছিয়ে থাকলে পাঠক আগে উত্তর দেখে, প্রশ্ন তখনো নেই।',
      fallbackSeconds: 7,
    },
    {
      id: 'fix',
      text: 'তিন সমস্যার তিন প্রতিকার। নিজের লেখা দেখাতে, নিজের data leader থেকে পড়ো, বা LSN মিলিয়ে এমন replica থেকে পড়ো যে লেখাটা পেয়েছে। সময় পিছিয়ে না যেতে, user-কে hash দিয়ে এক replica-য় বাঁধো। ক্রম ঠিক রাখতে, সম্পর্কিত লেখা এক partition-এ রাখো।',
      fallbackSeconds: 10,
    },
    {
      id: 'recap',
      text: 'মনে রাখো: async replica একসময় মিলে যায়, কিন্তু কবে, তার কোনো নিশ্চয়তা নেই। Lag মাপো, সীমা ছাড়ালে replica বাদ দাও, আর কোন read-এ পুরোনো data চলবে না, আগেই ঠিক করো।',
      fallbackSeconds: 9,
    },
  ],
};
