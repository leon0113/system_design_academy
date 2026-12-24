import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-happens',
    level: 'beginner',
    question: 'What happens when a user types your website’s address and presses Enter? Keep it high level.',
    spokenAnswer:
      'First the browser needs an IP address, so it asks DNS to turn the domain name into one, and it caches the answer for a while. Then it sends an HTTP request to that IP. Our server, a Node.js app, reads the request, queries the database if it needs data, and sends back a response with a status code. For the first page that is HTML, JavaScript and CSS. After that the React app makes API calls and gets JSON back. A mobile app skips the HTML and calls the same API directly.',
    explanation:
      'চারটা ধাপ ক্রমমতো বলো: DNS → HTTP request → server আর database → response। তারপর web আর mobile-এর পার্থক্য এক লাইনে। Interviewer সাধারণত এখান থেকে যেকোনো ধাপে গভীরে যেতে বলবে, তাই কোন ধাপে কী হয় তা পরিষ্কার রাখো। TCP, TLS-এর বিস্তারিত M02-এ আসবে।',
    followUp: 'Where along this path can the request become slow, and how would you find out which part is slow?',
  },
  {
    id: 'why-single-server',
    level: 'beginner',
    question: 'Why would you start a new product on a single server?',
    spokenAnswer:
      'Because at the start the biggest risk is that nobody uses the product, not that it cannot scale. One server is cheap, easy to deploy and easy to debug, and the app talks to the database without a network hop. A small machine can handle hundreds of requests per second, and a new shop with a hundred customers sends far less than one per second at peak. I would still keep backups off the machine and make sure the database address comes from config, so I can move things later.',
    explanation:
      'শুধু "সস্তা" বললে কম হয়। সংখ্যা দিয়ে বলো: traffic capacity-র কত কম। তারপর দেখাও তুমি ভবিষ্যৎ ভাবছ: backup বাইরে, config-এ database-এর ঠিকানা। এতে বোঝা যায় তুমি ইচ্ছা করে কম জটিলতা বেছে নিচ্ছ, না জেনে না।',
    followUp: 'What would make you move the database to its own machine?',
  },
  {
    id: 'single-server-risks',
    level: 'beginner',
    question: 'What are the main risks of running the app and the database on one machine?',
    spokenAnswer:
      'Three main ones. First, everything shares the same CPU, memory and disk, so a heavy query or a report can slow down every customer. Second, if the disk fills up with logs or uploads, the database cannot write, so orders stop. Third, the machine is a single point of failure: a hardware fault, a power cut or even a reboot for updates takes the whole site down. A fourth one is backups: if they sit on the same disk, losing the disk loses both.',
    explanation:
      'ঝুঁকিগুলো তিন ভাগে ভাবো: resource ভাগাভাগি, disk ভরা, আর একটা machine মানে সব বন্ধ। প্রতিটার সাথে একটা বাস্তব উদাহরণ দিলে উত্তর জোরালো হয়, যেমন সন্ধ্যার ভিড়ে report চালানো।',
    followUp: 'Which of these would you fix first, and what is the cheapest fix?',
  },
  {
    id: 'web-and-mobile',
    level: 'beginner',
    question: 'You have a React web app and a mobile app. How should the backend serve both?',
    spokenAnswer:
      'With one API that returns JSON. The web app first downloads its HTML and JavaScript bundle, then calls the API. The mobile app already has its screens built in, so it only calls the API. Both send the same requests and get the same data, so business rules like price, stock and discounts live in one place on the server. If the two clients need very different shapes of data, a backend-for-frontend layer can help, but that comes later.',
    explanation:
      'মূল কথা: একটা backend, একই API, নিয়ম এক জায়গায়। আলাদা backend বানালে দাম বা stock-এর নিয়ম দুই জায়গায় লিখতে হয়, আর দুটো একসময় আলাদা হয়ে যায়। BFF-এর কথা এক লাইনে বললে বোঝা যায় তুমি পরের ধাপও জানো (M11-এ আসবে)।',
    followUp: 'The mobile team says the product list response is too big for slow networks. What would you change?',
  },
  {
    id: 'building-blocks',
    level: 'intermediate',
    question: 'Most data-heavy applications are built from a few standard building blocks. What are they, and what does each one do?',
    spokenAnswer:
      'A database stores data so it can be found again later. A cache keeps the result of expensive work so the next read is fast. A search index lets users search by keyword or filter in flexible ways. A message queue or stream lets one process hand work to another to be done asynchronously, like sending an order email. Batch processing crunches large amounts of collected data on a schedule, like a monthly sales report. In a small app some of these live inside the main database or the app process at first, and they become separate systems as traffic grows.',
    explanation:
      'পাঁচটা নাম আর প্রতিটার এক লাইনের কাজ, সাথে দোকানের একটা উদাহরণ। শেষ লাইনটা গুরুত্বপূর্ণ: শুরুতে সব আলাদা system লাগে না। এতে বোঝা যায় তুমি দরকার বুঝে জিনিস যোগ করো।',
    followUp: 'Redis can work as a cache and as a queue. Does that make it a good choice for both in the same app?',
  },
  {
    id: 'keep-in-sync',
    level: 'intermediate',
    question: 'Your app uses a database, a cache and a search index. A product’s price changes. Who keeps the three in sync, and what can go wrong?',
    spokenAnswer:
      'The application does. Each tool only does its own job, so when the database changes, nothing tells the cache or the search index unless our code or some pipeline we build does it. If we forget, users see the old price in the cache or in search results. If we update the database and then crash before updating the others, they drift apart. Common fixes are to delete the cache entry on writes or give it a short expiry, and to feed changes to the search index from the database’s change stream instead of writing to both from the app.',
    explanation:
      'মূল কথা: কয়েকটা tool জুড়ে system বানালে সেগুলো মেলানোর দায়িত্ব তোমার, আর এখানেই অনেক bug হয়। দুটো ব্যর্থতার উদাহরণ দাও: ভুলে যাওয়া, আর মাঝপথে crash। সমাধান এক লাইনে বলো। বিস্তারিত cache invalidation (M06) আর CDC (M13)-এ।',
    followUp: 'Why is writing to the database and the search index from the same request handler risky?',
  },
  {
    id: 'when-to-split',
    level: 'intermediate',
    question: 'Your shop runs on one server. What signals would tell you it is time to change the setup?',
    spokenAnswer:
      'I would watch resource use and user-facing latency. If CPU or memory stays high at peak, say above seventy percent, or the database and the app clearly compete, for example pages slow down whenever a report runs, it is time to move the database to its own machine. If the disk keeps filling with uploads, I would move files to object storage. And if downtime starts costing real money, I need a second machine for availability even if load is low. I would decide from measurements, not guesses.',
    explanation:
      'তিন ধরনের সংকেত: resource ভরা (CPU, RAM, disk), অংশগুলোর মধ্যে কাড়াকাড়ি, আর downtime-এর দাম। প্রতিটার আলাদা সমাধান। "মেপে সিদ্ধান্ত নেব" কথাটা বলতে ভুলো না। কী মাপতে হয়, তা পরের কয়েকটা lesson-এ।',
    followUp: 'Load is low, but the owner says even ten minutes of downtime loses sales. What is the smallest change you would make?',
  },
];
