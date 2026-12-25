import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'tcp-vs-udp',
    level: 'beginner',
    question: 'What is the difference between TCP and UDP?',
    spokenAnswer:
      'TCP is connection-oriented and reliable. It opens a connection with a handshake, numbers every byte, waits for acknowledgements, resends what is lost, removes duplicates and delivers data in order. It also slows down when the network or the receiver is overloaded. UDP just sends separate datagrams with a port number and a checksum: no connection, no resend, no ordering. So TCP gives correctness at the cost of extra delay, and UDP gives low, predictable delay at the cost of possible loss.',
    explanation:
      'দুই লাইনে শেষ করো: TCP = নির্ভরযোগ্য কিন্তু দেরি হতে পারে; UDP = দ্রুত কিন্তু কথা দেয় না। তারপর একটা করে উদাহরণ: HTTP আর database-এ TCP, DNS আর video call-এ UDP।',
    followUp: 'Give an example where losing data is better than receiving it late.',
  },
  {
    id: 'handshake',
    level: 'beginner',
    question: 'Explain the TCP three-way handshake. Why does it matter for performance?',
    spokenAnswer:
      'The client sends SYN with its starting sequence number, the server replies SYN-ACK with its own, and the client sends ACK. After that both sides know each other\'s numbers and data can flow. The cost is one full round trip before any data. On a 70 millisecond path that is 70 milliseconds added to every new connection, plus TLS on top for HTTPS. That is why we reuse connections with keep-alive and connection pools.',
    explanation:
      'তিন ধাপ বলো, তারপর আসল কথা: এক round trip খরচ। শেষে keep-alive আর connection pool-এর কথা বললে interviewer বোঝে তুমি এর ব্যবহারিক দিক জানো।',
    followUp: 'What else happens on a new connection that makes the first few round trips slow?',
  },
  {
    id: 'reliability',
    level: 'intermediate',
    question: 'How does TCP provide reliable delivery over an unreliable network?',
    spokenAnswer:
      'Every byte has a sequence number. The receiver sends acknowledgements saying which byte it expects next. If the sender sees repeated acknowledgements for the same byte, or gets no acknowledgement within a timeout based on the measured round trip time, it resends. The receiver buffers out-of-order data, drops duplicates, checks a checksum, and hands bytes to the application only in order. But TCP cannot remove delay: a lost packet costs at least a round trip, and everything behind it waits.',
    explanation:
      'Sequence number, ACK, resend, buffer: চারটা শব্দে পুরো ব্যবস্থা। শেষ বাক্যটা জরুরি: নির্ভরযোগ্যতার দাম দেরি, আর head-of-line blocking।',
    followUp: 'What is head-of-line blocking and how does HTTP/3 deal with it?',
  },
  {
    id: 'flow-congestion',
    level: 'intermediate',
    question: 'What is the difference between flow control and congestion control?',
    spokenAnswer:
      'Flow control protects the receiver: the receiver advertises how much buffer space it has, and the sender never sends more than that. Congestion control protects the network: the sender keeps a congestion window, starts small with slow start, grows it every round trip while things go well, and cuts it when it sees loss. The actual sending rate is limited by the smaller of the two. Both are forms of backpressure, and both add waiting on the sender side.',
    explanation:
      'একটা receiver-কে বাঁচায়, আরেকটা network-কে। Slow start-এর সংখ্যা বলো: শুরু 10টা packet, প্রতি round trip-এ দ্বিগুণ। Backpressure শব্দটা পরে queue-এর lesson-এও আসবে।',
    followUp: 'Why is a freshly opened connection slower than a warm one for a 200 KB response?',
  },
  {
    id: 'when-udp',
    level: 'intermediate',
    question: 'When would you choose UDP over TCP?',
    spokenAnswer:
      'When late data is worthless or when I want control over reliability myself. Voice and video calls use UDP because a resent audio packet would arrive after its time to play; it is better to skip it. Online games send frequent state updates where only the latest matters. DNS uses UDP because a query and answer fit in one packet and a simple retry is enough. And QUIC, which HTTP/3 runs on, is built on UDP so it can implement its own reliability per stream without TCP\'s head-of-line blocking.',
    explanation:
      'নিয়মটা বলো: "দেরিতে আসা data মূল্যহীন হলে UDP"। তারপর তিনটা উদাহরণ। QUIC-এর কথা বললে বোঝা যায় তুমি আধুনিক ব্যবহারও জানো।',
    followUp: 'If you use UDP for a game, how do you handle the messages that must arrive, like a purchase?',
  },
  {
    id: 'ack-not-success',
    level: 'advanced',
    question: 'A client sends a payment request and gets a connection reset. Did the payment happen?',
    spokenAnswer:
      'We cannot know. A TCP acknowledgement only means the remote operating system received the bytes, not that the application processed them. The server might have crashed before processing, or after charging the card but before replying. A connection refused error is different: it means nothing was listening, so the request was never received. For the reset case, the safe approach is an idempotency key: the client retries with the same key, and the server returns the original result instead of charging twice.',
    explanation:
      'মূল কথা: TCP-র ACK ≠ app-এর সাফল্য। Refused আর reset-এর পার্থক্য বললে বাড়তি নম্বর। সমাধান হিসেবে idempotency key, যা M03-এ বিস্তারিত।',
    followUp: 'How would you design the server so the retry with the same key is safe?',
  },
  {
    id: 'connection-reuse',
    level: 'advanced',
    question: 'Your service makes many outbound HTTP calls and starts failing under load with connection errors on the client side. What would you check?',
    spokenAnswer:
      'First, whether it opens a new TCP connection per request. Each closed connection stays in TIME_WAIT for a while on the side that closed it and holds an ephemeral port. Towards one destination IP and port there are only around 28 thousand ephemeral ports by default on Linux, so with a 60 second TIME_WAIT the sustainable rate is only a few hundred new connections per second. The fix is connection reuse: a keep-alive agent or a pooled HTTP client, with a sensible pool size. I would also check timeouts, DNS lookups per request and file descriptor limits.',
    explanation:
      'হিসাবটা মুখে করো: 28,000 ÷ 60 ≈ 470 প্রতি সেকেন্ড। তারপর সমাধান: keep-alive / pool। Node-এ fetch আর নতুন version-এর http agent default-এ keep-alive দেয়; Python-এ একটা httpx.Client বা requests.Session বারবার ব্যবহার করো।',
    followUp: 'How do you choose the size of a connection pool?',
  },
];
