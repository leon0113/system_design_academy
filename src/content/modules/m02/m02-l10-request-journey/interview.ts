import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-happens',
    level: 'beginner',
    question: 'What happens when you type a URL into the browser and press Enter?',
    spokenAnswer:
      'First the browser checks its own caches and HSTS, so it knows to use HTTPS. Then it resolves the name with DNS: the resolver walks from the root to the TLD to the authoritative server, and for a site behind a CDN the answer is a CNAME that ends in the IP of a nearby edge. The browser opens a TCP connection to port 443, then does a TLS 1.3 handshake where SNI picks the certificate, the browser verifies it, and ALPN picks HTTP/2. It sends GET for the page. The edge serves cached files itself and forwards the HTML or API calls to the origin, where a reverse proxy like Nginx passes them to the app and the database. The browser parses the HTML, fetches CSS and JavaScript over the same connection, runs the JavaScript, which calls the API, and finally renders the page.',
    explanation:
      'সবচেয়ে বেশি জিজ্ঞেস করা প্রশ্নগুলোর একটা। ক্রম ধরে বলো: cache আর HSTS, DNS, TCP, TLS, HTTP request, CDN আর origin, render। প্রতিটা ধাপে একটা করে বিশেষ শব্দ বলো (CNAME, SYN, SNI, ALPN, reverse proxy), তাতে বোঝা যায় তুমি ভেতরটা জানো।',
    followUp: 'Which of these steps disappear on a second visit?',
  },
  {
    id: 'where-time',
    level: 'intermediate',
    question: 'A page takes 345 milliseconds before the product list appears. How would you break down where that time goes?',
    spokenAnswer:
      'I would split it into phases: DNS, connection setup, the HTML request, the static files, and the API call. With example numbers for a user in Dhaka behind a CDN: a full DNS lookup is about 130 milliseconds, TCP plus TLS 1.3 to an edge ten milliseconds away is two round trips, so 20, the HTML goes through the edge to the origin in Singapore, so 10 plus 60 plus 5 is 75, the cached CSS and JavaScript take one round trip to the edge, 10, and the API call goes to the origin and the database, 10 plus 60 plus 40 is 110. The total is 345. The biggest parts are DNS and the two trips to the origin, so that is where I would optimize first.',
    explanation:
      'মুখস্থ সংখ্যা না, ভাঙার পদ্ধতিটা দেখাও: প্রতিটা ধাপ = round trip × কতগুলো + server-এর সময়। তারপর সবচেয়ে বড় অংশ চিহ্নিত করো। Lab-এ সংখ্যাগুলো বদলে নিজে দেখে নাও।',
    followUp: 'How would the numbers change for a user in London, and what would you do about it?',
  },
  {
    id: 'repeat-visit',
    level: 'intermediate',
    question: 'How do you make the second visit to a site much faster than the first?',
    spokenAnswer:
      'Let caches do their work at every step. DNS answers are cached by the resolver and the browser for their TTL. Static files get a content hash in their name and a long immutable Cache-Control, so the browser does not even send a request for them. The HTML gets no-cache with an ETag, so the browser revalidates and usually gets a 304 with no body. Keep-alive and HTTP/2 reuse connections, so later requests on the same page skip the handshakes. In the example, the second visit drops from 345 to about 215 milliseconds and from 268 kilobytes to 46 bytes downloaded, because only the API data is new.',
    explanation:
      'প্রতিটা ধাপের নিজের cache: DNS-এর TTL, file-এর immutable, HTML-এর ETag আর 304, connection-এর keep-alive। Interview-তে এই চারটা ভাগ করে বললে উত্তর গোছানো শোনায়।',
    followUp: 'Why do you not give the HTML file a long cache time as well?',
  },
  {
    id: 'cdn-not-enough',
    level: 'intermediate',
    question: 'You put a CDN in front of your site, but users far from your origin still say the page is slow. Why, and what can you do?',
    spokenAnswer:
      'A CDN only brings cached content closer. The HTML and the API calls still travel to the origin, so a user in London pays the long round trip to Singapore twice on every page view, about 220 milliseconds more than a user in Dhaka. Options are to cache more at the edge where it is safe, such as public API responses for a few seconds or HTML with stale-while-revalidate, to reduce the number of origin calls a page needs, for example by including initial data in the HTML, and for a global audience to run the origin in more than one region, which brings data consistency problems that need their own design.',
    explanation:
      'মূল কথা: CDN দূরত্ব কমায় শুধু cache হওয়া জিনিসে। তারপর তিনটা রাস্তা: edge-এ আরও cache, কম API call, আরেকটা region। শেষেরটার জটিলতা (data কোথায় থাকবে) M10 আর M12-এ।',
    followUp: 'What can go wrong if you cache API responses at the edge?',
  },
  {
    id: 'debug-slow',
    level: 'intermediate',
    question: 'A user reports that your site is slow. How do you find out which part is slow?',
    spokenAnswer:
      'I would look at the timing of each phase instead of guessing. In the browser DevTools the Network tab shows DNS, connection, TLS, waiting for the server and download for every request. If DNS or connection setup is large, the problem is the network path or a missing CDN. If waiting for the server is large, the problem is on the origin, and a Server-Timing header from the app shows how much was the database and how much was application code. From servers, I would compare the app\'s own timing with what the proxy logs. If the app is fast but the proxy sees slow responses, the time is lost between them.',
    explanation:
      'পদ্ধতিটা: ধাপ ভাগ করো, সবচেয়ে বড়টা ধরো, তারপর সেই ধাপের ভেতরে ঢোকো। Code sample 1 আর 3 ঠিক এই দুটো মাপ। Tracing নিয়ে পুরো আলোচনা M15-এ।',
    followUp: 'What is the difference between time to first byte and total download time?',
  },
  {
    id: 'http3-gain',
    level: 'advanced',
    question: 'Would switching to HTTP/3 make this page load much faster?',
    spokenAnswer:
      'It saves one round trip on a new connection, because QUIC sets up transport and encryption together. With an edge ten milliseconds away that is only ten milliseconds out of 345, so the gain is small here. It matters more on long or lossy paths, like mobile networks, where a round trip may be much longer and where TCP head of line blocking hurts. Also, on the very first visit the browser usually does not know HTTP/3 is available until it sees an Alt-Svc header or a DNS HTTPS record, so the first connection often still uses TCP. Bigger wins here come from caching and from reducing trips to the origin.',
    explanation:
      'সংখ্যা দিয়ে উত্তর দাও: কত ms বাঁচে আর মোটের কত ভাগ। তারপর কখন বেশি লাভ (দূরের বা loss-ওয়ালা mobile network) আর প্রথম visit-এর সীমা। এটা দেখায় তুমি প্রতিটা optimization-এর আসল লাভ মেপে দেখো।',
    followUp: 'What is TLS session resumption and how does it help repeat connections?',
  },
];
