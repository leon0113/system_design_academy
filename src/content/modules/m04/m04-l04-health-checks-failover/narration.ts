import type { LessonNarration } from '../../../../lib/narration-types.ts';

/** One audio file per scene. Scene length in the video comes from the measured audio. */
export const narration: LessonNarration = {
  lessonId: 'm04-l04-health-checks-failover',
  language: 'bn',
  scenes: [
    {
      id: 'intro',
      text: 'Load balancer-এর পেছনে তিনটা server, প্রতিটা সেকেন্ডে 100টা করে request পাচ্ছে। হঠাৎ app-3-এর process crash করল। এখন কী হবে?',
      fallbackSeconds: 9,
    },
    {
      id: 'blind',
      text: 'Load balancer নিজে থেকে কিছুই জানে না। সে আগের মতোই প্রতি তিনটা request-এর একটা app-3-এ পাঠায়। প্রতিটাই ব্যর্থ হয়। প্রতি সেকেন্ডে 100জন customer error দেখে।',
      fallbackSeconds: 11,
    },
    {
      id: 'active',
      text: 'তাই load balancer প্রতি 10 সেকেন্ডে প্রতিটা server-কে একটা ছোট request পাঠায়: /health। এটাই health check। একবার ব্যর্থ হলেই বাদ দেয় না, কারণ network-এর ক্ষণিক সমস্যাও হতে পারে। পরপর তিনবার ব্যর্থ হলে তবেই app-3 pool থেকে বাদ। টের পেতে লাগল 23 সেকেন্ড, আর এর মধ্যে 2,300টা request ব্যর্থ হলো।',
      fallbackSeconds: 20,
    },
    {
      id: 'passive',
      text: 'আরও দ্রুত উপায় আছে: আসল request-এর ফল দেখা। পরপর পাঁচটা request ব্যর্থ হলেই বাদ। 100 request প্রতি সেকেন্ডে সেটা মাত্র 50 millisecond। কিন্তু server যদি আটকে যায় আর উত্তরই না দেয়, তাহলে timeout পর্যন্ত অপেক্ষা করতে হয়।',
      fallbackSeconds: 16,
    },
    {
      id: 'deep',
      text: 'Health check-এ কী দেখবে, সেটাও জরুরি। ধরো প্রতিটা server-এর check database-ও দেখে। Database একটু ধীর হলো। তিনটা server-এর check একসাথে ব্যর্থ, আর load balancer সবাইকে বাদ দিল। পুরো দোকান বন্ধ, অথচ server-গুলো ঠিকই ছিল। তাই check-এ শুধু server-এর নিজের অবস্থা দেখো।',
      fallbackSeconds: 19,
    },
    {
      id: 'recover',
      text: 'এবার app-3 restart হলো। বাদ দেওয়া server-কেও load balancer check করতে থাকে। পরপর দুটো check সফল হলে তবেই ফেরত, আর প্রথমে অল্প traffic, যাতে ঠান্ডা server ডুবে না যায়।',
      fallbackSeconds: 13,
    },
    {
      id: 'drain',
      text: 'Deploy-এর সময় server ইচ্ছা করেই বন্ধ করা হয়। আগে load balancer থেকে বাদ, তারপর চলমান request-গুলো শেষ হতে দাও, শেষে process বন্ধ। একে বলে connection draining। তাহলে কোনো checkout মাঝপথে কাটে না।',
      fallbackSeconds: 14,
    },
    {
      id: 'recap',
      text: 'মনে রাখো: নিয়মিত check, পরপর কয়েকবার ব্যর্থ হলে বাদ, আসল traffic-ও দেখো, check-এ ভাগের জিনিস না, আর বন্ধের আগে drain।',
      fallbackSeconds: 10,
    },
  ],
};
