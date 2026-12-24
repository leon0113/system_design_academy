import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'latency-vs-throughput',
    level: 'beginner',
    question: 'What is the difference between latency and throughput?',
    spokenAnswer:
      'Latency is how long one request takes, from the moment it is sent until the answer arrives. Throughput is how many requests the system finishes per second. They are related but not the same: a system can have high throughput and still give some users slow answers, for example when requests wait in a long queue. For online systems we usually care most about latency; for batch jobs, about throughput.',
    explanation:
      'দুটো সংজ্ঞা এক বাক্যে করে, তারপর একটা জায়গা যেখানে দুটো আলাদা গল্প বলে: throughput বেশি কিন্তু queue লম্বা। শেষে কোন ধরনের system-এ কোনটা জরুরি।',
    followUp: 'How do latency and throughput change as a server gets close to full capacity?',
  },
  {
    id: 'response-time-parts',
    level: 'beginner',
    question: 'What does response time consist of, and where should you measure it?',
    spokenAnswer:
      'Response time is what the client sees. It includes network time to the server, time waiting in a queue because the server is busy, the service time when the server actually does the work, and the network time back. Server logs usually measure only the service time, so they can say 30 milliseconds while the user waits a second. That is why you should also measure on the client side, for example with real user monitoring in the browser.',
    explanation:
      'চারটা অংশ নাম ধরে বলো। তারপর মূল কথা: server-এর log অপেক্ষা দেখে না, তাই client-এর দিক থেকেও মাপতে হয়। কিছু বইয়ে "latency" শব্দটা শুধু অপেক্ষার অংশের জন্য, এটা জানলে বলতে পারো।',
    followUp: 'Some people use latency to mean only the waiting part. How would you avoid confusion in a team?',
  },
  {
    id: 'why-percentiles',
    level: 'beginner',
    question: 'Why do we use percentiles instead of the average response time?',
    spokenAnswer:
      'Because response times are a distribution with a long tail, and the average hides it. A few very slow requests pull the mean up, so it describes nobody\'s real experience. The median, p50, tells you what a typical user sees. p95 and p99 tell you how bad it is for the slowest few percent. For example, if p99 is 3 seconds, one request in a hundred takes 3 seconds or more, which on a busy site is thousands of people a day.',
    explanation:
      '"Distribution" আর "long tail" শব্দ দুটো ব্যবহার করো। একটা উদাহরণ দাও যেখানে গড় কারও অভিজ্ঞতা না। শেষে p99-কে মানুষের সংখ্যায় বলো।',
    followUp: 'Why do companies usually stop at p99 or p99.9 rather than optimizing p99.99?',
  },
  {
    id: 'queueing',
    level: 'intermediate',
    question: 'Why does latency rise sharply when a server is near full utilization?',
    spokenAnswer:
      'Because of queueing. Requests arrive randomly, so even below capacity they sometimes bunch up and have to wait. The closer you get to full utilization, the less idle time there is to drain those bursts, so waits grow very fast. In a simple single-queue model, mean response time is one over capacity minus arrival rate: with capacity 100 per second, 50 per second gives 20 milliseconds, 90 gives 100 milliseconds. That is why we keep headroom and alert well before 100 percent CPU.',
    explanation:
      'মূল কারণ: এলোমেলো আসা আর খালি সময় কমে যাওয়া। একটা সূত্র আর দুটো সংখ্যা দিলে উত্তর খুব শক্ত হয়। শেষে বাস্তব শিক্ষা: headroom রাখা।',
    followUp: 'What is head-of-line blocking, and how does it affect tail latency?',
  },
  {
    id: 'tail-amplification',
    level: 'intermediate',
    question: 'What is tail latency amplification?',
    spokenAnswer:
      'When one user request needs several backend calls, it has to wait for the slowest one. So even if each backend is slow only one percent of the time, a page that makes ten calls is slow about ten percent of the time, and with a hundred calls about sixty-three percent. The tail of each service becomes the typical experience of the user. It is a strong reason to keep the number of calls per request low and to watch p99 of internal services, not just their averages.',
    explanation:
      'সূত্রটা: 1 − (1 − p)ⁿ। দুটো সংখ্যা মনে রাখো: 10 call-এ প্রায় 9.6%, 100 call-এ প্রায় 63%। শেষে এটা থেকে design-এর শিক্ষা।',
    followUp: 'What techniques can reduce the impact of a slow backend call?',
  },
  {
    id: 'aggregate',
    level: 'advanced',
    question: 'You have p99 latency from 20 servers. How do you get the p99 for the whole service?',
    spokenAnswer:
      'You cannot average them; averaging percentiles is mathematically meaningless and usually understates the tail. Instead each server keeps a histogram of response times, counts per time bucket, and you add the histograms together and compute the percentile from the combined one. Tools like HdrHistogram or t-digest, and Prometheus histograms, are built for this: they are small, cheap to update, and can be merged across servers and time windows.',
    explanation:
      'প্রথমে "গড় করা যায় না" বলো, তারপর সমাধান: histogram যোগ। এক-দুটো tool-এর নাম বললে বোঝা যায় তুমি বাস্তবে এটা দেখেছ।',
    followUp: 'What are the trade-offs of choosing histogram bucket boundaries?',
  },
  {
    id: 'load-testing',
    level: 'advanced',
    question: 'What mistake can make a load test report latencies that are much better than reality?',
    spokenAnswer:
      'A closed-loop load generator that waits for each response before sending the next request. When the server slows down, the generator slows down with it, so queues never build up and the measured latency stays low. Real users do not wait for each other. A correct test sends requests at a fixed rate, independent of response times, so queueing shows up just as it would in production. Tools like k6 support this with arrival-rate executors.',
    explanation:
      'সমস্যাটা: test client server-এর সাথে নিজেও ধীর হয়ে যায়। সমাধান: নির্দিষ্ট হারে পাঠানো (open loop)। k6-এর মতো tool-এর নাম দিতে পারো, যেটা M09-এ আবার আসবে।',
    followUp: 'How would you choose the request rate for a load test of your shop before Eid?',
  },
];
