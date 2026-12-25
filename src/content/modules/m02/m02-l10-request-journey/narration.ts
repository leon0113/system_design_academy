import type { LessonNarration } from '../../../../lib/narration-types.ts';

/** One audio file per scene. Scene length in the video comes from the measured audio. */
export const narration: LessonNarration = {
  lessonId: 'm02-l10-request-journey',
  language: 'bn',
  scenes: [
    {
      id: 'enter',
      text: 'Dhaka থেকে একজন customer browser-এ লিখল shop.example.com, তারপর Enter চাপল। কয়েকশো millisecond পরে page চলে এল। এই অল্প সময়ের মধ্যে পাঁচটা আলাদা ধাপ ঘটে। চলো একটা একটা করে দেখি।',
      fallbackSeconds: 11,
    },
    {
      id: 'dns',
      text: 'প্রথম ধাপ DNS। Browser-এর cache-এ IP নেই, তাই সে resolver-কে জিজ্ঞেস করে। Resolver root, TLD আর authoritative server ঘুরে জানতে পারে যে নামটা আসলে CDN-এর একটা নামের দিকে দেখায়। শেষে সে কাছের edge-এর IP ফেরত দেয়। এতে লাগল 130 millisecond।',
      fallbackSeconds: 16,
    },
    {
      id: 'connect',
      text: 'এবার সেই edge-এর সাথে connection খুলতে হবে। TCP handshake-এ এক round trip, TLS 1.3-এ আরও এক round trip। Edge মাত্র 10 millisecond দূরে, তাই দুটো মিলে লাগে 20 millisecond। এই সময়েই দুই পক্ষ ঠিক করে নেয় যে HTTP/2 চলবে।',
      fallbackSeconds: 15,
    },
    {
      id: 'html',
      text: 'Browser home page-এর HTML চাইল। HTML প্রায়ই বদলায়, তাই edge সেটা বেশিক্ষণ রাখে না। Edge আগে থেকে খোলা একটা connection দিয়ে Singapore-এর origin-এ যায়। সেখানে Nginx index.html পাঠিয়ে দেয়। এই ধাপে মোট লাগল 75 millisecond।',
      fallbackSeconds: 15,
    },
    {
      id: 'assets',
      text: 'HTML পড়ে browser দেখে যে CSS আর JavaScript লাগবে। সে সবগুলো একই connection-এ একসাথে চায়। File-গুলো edge-এর cache-এ আছে, তাই মাত্র 10 millisecond-এ চলে আসে।',
      fallbackSeconds: 11,
    },
    {
      id: 'api',
      text: 'JavaScript চালু হয়ে product-এর list চায়। এই উত্তর user ভেদে আলাদা হতে পারে, তাই edge এটা cache করে না, সরাসরি origin-এ পাঠায়। Nginx request-টা Node.js-কে দেয়, Node.js database থেকে পড়ে JSON ফেরত পাঠায়। এতে লাগল 110 millisecond।',
      fallbackSeconds: 16,
    },
    {
      id: 'total',
      text: 'এবার সব যোগ করো: 130, 20, 75, 10 আর 110। মোট 345 millisecond। খেয়াল করো, সবচেয়ে বড় দুটো অংশ হলো DNS আর origin পর্যন্ত যাওয়া-আসা।',
      fallbackSeconds: 12,
    },
    {
      id: 'second-visit',
      text: 'পরের দিন সে আবার এল। এবার DNS-এর উত্তর resolver-এর cache-এই আছে, লাগে 10 millisecond। CSS আর JavaScript browser-এর নিজের cache-এ আছে, তাই request-ই যায় না। মোট সময় নেমে আসে 215 millisecond-এ।',
      fallbackSeconds: 14,
    },
    {
      id: 'recap',
      text: 'মনে রাখো পাঁচটা ধাপ: নাম থেকে IP, কাছের edge-এর সাথে connection, HTML, CSS আর JavaScript, তারপর API। Page দ্রুত করতে হলে প্রতিটা ধাপে হয় অপেক্ষা কমাও, নয়তো ধাপটাই বাদ দাও।',
      fallbackSeconds: 12,
    },
  ],
};
