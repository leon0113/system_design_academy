import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'anatomy',
    level: 'beginner',
    question: 'What does an HTTP request and response look like?',
    spokenAnswer:
      'In HTTP/1.1 both are text messages sent over a TCP connection. A request starts with a request line, the method, the path and the version, for example GET /api/products HTTP/1.1. Then come headers, one per line, like Host, Accept and Authorization, then an empty line, then an optional body. A response starts with a status line, like HTTP/1.1 200 OK, then headers such as Content-Type and Content-Length, an empty line and the body. The empty line and Content-Length are how each side knows where a message ends on the byte stream.',
    explanation:
      'গঠনটা তিন অংশে বলো: প্রথম লাইন, header, body। শেষ বাক্যে framing-এর কথা বললে বোঝা যায় তুমি TCP-র সাথে সম্পর্কটাও জানো।',
    followUp: 'Why is the Host header required in HTTP/1.1?',
  },
  {
    id: 'methods',
    level: 'beginner',
    question: 'Which HTTP methods are safe and which are idempotent? Why does it matter?',
    spokenAnswer:
      'Safe methods should not change anything on the server: GET, HEAD and OPTIONS. Idempotent methods may change state, but doing them twice has the same effect as once: all safe methods plus PUT and DELETE. POST is neither, and PATCH is not guaranteed to be idempotent. It matters for retries: browsers, proxies and client libraries may retry idempotent requests automatically after a network error, but retrying a POST can create a duplicate order, so POST needs an idempotency key.',
    explanation:
      'একটা ছোট তালিকা আর একটা ব্যবহার: retry। "GET দিয়ে কিছু বদলানো উচিত না, কারণ crawler বা prefetch সেটা চালিয়ে দিতে পারে" বললে আরও ভালো।',
    followUp: 'How would you make POST /orders safe to retry?',
  },
  {
    id: 'status-classes',
    level: 'beginner',
    question: 'Explain the status code classes and give the codes you use most in an API.',
    spokenAnswer:
      '2xx means success: 200 OK, 201 Created with a Location header, 204 No Content. 3xx means look elsewhere or use your cached copy: 301 and 302 redirects, 304 Not Modified. 4xx means the client sent something wrong: 400 bad request, 401 not authenticated, 403 not allowed, 404 not found, 409 conflict, 422 validation failed, 429 too many requests. 5xx means the server side failed: 500 a bug, 502 and 504 from a proxy when the backend failed or timed out, 503 overloaded or in maintenance. A useful rule: retrying a 4xx unchanged will fail again, retrying a 5xx later might work.',
    explanation:
      'শ্রেণিগুলো আগে, তারপর প্রতিটায় দুই-তিনটা। 401 আর 403-এর পার্থক্য, আর 502/504 কে দেয়, এই দুটো প্রায় সবসময় follow-up হয়।',
    followUp: 'What is the difference between 401 and 403?',
  },
  {
    id: 'stateless',
    level: 'intermediate',
    question: 'HTTP is called stateless. What does that mean, and how do apps keep users logged in?',
    spokenAnswer:
      'Each request is understood on its own; the protocol does not remember earlier requests on that connection or from that client. So every request must carry what the server needs: the path, the body and the identity. Login state is carried by the client, usually in a cookie with a session ID that the server looks up in a shared session store, or in a signed token like a JWT in the Authorization header. This is what lets any server behind a load balancer handle any request.',
    explanation:
      'M01-এর stateless lesson-এর সাথে জুড়ে দাও: protocol নিজেই stateless, তাই app server-কে stateless রাখা এর সাথে মানানসই। Cookie আর token দুটোর নাম বলো।',
    followUp: 'Where would you store the session so that any server can read it?',
  },
  {
    id: 'http11-limits',
    level: 'intermediate',
    question: 'What are the main performance limits of HTTP/1.1?',
    spokenAnswer:
      'A connection carries one request at a time: the client must wait for a full response before sending the next. Pipelining was defined but browsers disabled it because a slow response blocks the ones behind it. So browsers open about six connections per host, each with its own handshake and slow start. Headers are plain text and repeated on every request, often with large cookies. Developers worked around it by bundling files, using sprites and spreading assets over several domains. HTTP/2 fixes most of this with multiplexing and header compression.',
    explanation:
      'তিনটা সীমা: এক connection-এ এক request, ছয় connection-এর খরচ, বারবার একই header। শেষে HTTP/2-এর নাম বললে পরের প্রশ্নে যাওয়ার রাস্তা খুলে যায়।',
    followUp: 'How does HTTP/2 multiplexing work, and what problem does it still not solve?',
  },
  {
    id: 'debug-status',
    level: 'advanced',
    question: 'Users report intermittent 502 errors. How do you narrow down the cause?',
    spokenAnswer:
      'A 502 usually comes from the load balancer or reverse proxy, so first I check its logs to see which backend and what error: connection refused, connection reset, or an invalid response. Refused suggests app instances restarting or crashing, for example during deploys or out-of-memory kills. Resets can come from keep-alive mismatches, where the app closes an idle connection just as the proxy reuses it; the fix is to make the app\'s keep-alive timeout longer than the proxy\'s. I would correlate the timing with deploys, restarts and memory graphs, and check health check settings so traffic is not sent to instances that are not ready.',
    explanation:
      'আগে বলো 502 কে দেয়, তারপর তিনটা সম্ভাব্য কারণ আর প্রত্যেকটার প্রমাণ কোথায় খুঁজবে। Keep-alive timeout-এর অমিল একটা বাস্তব আর প্রায়ই-দেখা কারণ; Node.js-এ server.keepAliveTimeout দিয়ে ঠিক করা হয়।',
    followUp: 'How would a rolling deploy cause 502s, and how do you avoid it?',
  },
];
