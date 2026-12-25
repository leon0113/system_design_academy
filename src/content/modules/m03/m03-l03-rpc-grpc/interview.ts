import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What is RPC, and what is gRPC?',
    spokenAnswer:
      'RPC means remote procedure call: calling a function that runs in another process, usually on another machine, as if it were a normal function call. The framework turns the arguments into bytes, sends them over the network, runs the function on the server and sends the result back. gRPC is a popular open source RPC framework. You describe the service and its messages in a .proto file, generate client and server code for each language, and the messages are encoded with Protocol Buffers, which is a compact binary format. It runs over HTTP/2, so one connection can carry many calls at the same time, and it supports streaming in both directions.',
    explanation:
      'আগে সাধারণ সংজ্ঞা (অন্য machine-এর function ডাকা), তারপর gRPC-র তিনটা অংশ: .proto চুক্তি আর code generation, Protocol Buffers, HTTP/2 আর streaming।',
    followUp: 'Why is gRPC usually not used directly from the browser?',
  },
  {
    id: 'transparency',
    level: 'intermediate',
    question: 'Why is it dangerous to treat a remote call exactly like a local function call?',
    spokenAnswer:
      'Because the network adds failures that a local call never has. A local call either returns or throws. A remote call can time out, and then I do not know whether the work was done: the request may be lost, or the server may have done it and the reply was lost. If I simply retry, I might charge a customer twice. Latency is also thousands of times higher and varies a lot, so a loop that makes one remote call per item becomes very slow. And arguments must be encoded into bytes, so I cannot pass a pointer or an object with methods, and types differ across languages, for example large 64-bit numbers in JavaScript. Modern frameworks make the remote call explicit with async calls, deadlines and status codes.',
    explanation:
      'চারটা পার্থক্য বলো: অজানা ফল আর retry-র ঝুঁকি, latency, encoding, ভাষার type। শেষে বলো এখনকার framework এগুলো লুকায় না।',
    followUp: 'How would you make that payment call safe to retry?',
  },
  {
    id: 'retry',
    level: 'intermediate',
    question: 'A gRPC call to the payment service hit its deadline. Should the caller retry?',
    spokenAnswer:
      'Only if the operation is safe to repeat. A deadline means the outcome is unknown. For a read like GetProduct, retrying is fine. For a charge, I would make it idempotent first: the client generates a request ID once per payment and sends the same ID on every retry, and the server stores the result per ID, so a second call returns the stored result instead of charging again. Then I can retry a limited number of times with backoff, and only for retryable status codes like UNAVAILABLE or DEADLINE_EXCEEDED, not for INVALID_ARGUMENT. I would also propagate the deadline to downstream calls so the whole chain gives up together.',
    explanation:
      'মূল কথা: timeout = অজানা ফল। পড়ায় retry ঠিক, লেখায় আগে request_id। তারপর সীমিত retry, কোন status-এ retry, আর deadline পরের call-এ পাঠানো।',
    followUp: 'Where would you store the request IDs, and for how long?',
  },
  {
    id: 'rest-vs-grpc',
    level: 'intermediate',
    question: 'When would you choose gRPC over REST?',
    spokenAnswer:
      'I would choose gRPC for internal service-to-service calls where my teams own both sides: there are many calls, latency matters, I want a strict typed contract with generated clients in several languages, and I may need streaming. I would choose REST for public APIs and browser clients, because anyone can call it with curl, every language has an HTTP client, it works with browser and CDN caching, and the tooling and knowledge are everywhere. Many companies do both: REST or GraphQL at the edge, gRPC between services behind it.',
    explanation:
      'দুটোর জায়গা আলাদা: ভেতরে gRPC, বাইরে REST। কারণগুলো বলো (typed চুক্তি, দ্রুত, streaming বনাম curl, browser, cache, পরিচিতি)।',
    followUp: 'What do you lose in debugging and observability when you switch to gRPC?',
  },
  {
    id: 'lb',
    level: 'advanced',
    question: 'You scaled a gRPC service from 2 to 4 instances, but the new ones get almost no traffic. What is happening?',
    spokenAnswer:
      'gRPC clients open one HTTP/2 connection and keep it open, sending all calls over it. If the load balancer works at layer 4, it only balances new TCP connections. The existing clients stay connected to the old two instances, so the new ones only get clients that connect later. The fix is to balance per request instead of per connection: use a layer 7 proxy that understands HTTP/2, like Envoy, or use client-side load balancing where the client knows all instances from service discovery and spreads calls across them. A simpler mitigation is a maximum connection age on the server, so clients reconnect regularly and spread out.',
    explanation:
      'কারণ: long-lived HTTP/2 connection + L4 শুধু connection ভাগ করে। তিনটা সমাধান: L7 proxy, client-side balancing, max connection age।',
    followUp: 'What are the trade-offs of client-side load balancing?',
  },
  {
    id: 'evolution',
    level: 'advanced',
    question: 'How do you change a gRPC API without breaking existing clients?',
    spokenAnswer:
      'Servers are usually updated before clients, so new servers must accept old requests, and old clients must be able to read new responses. With Protocol Buffers that means: add new fields with new field numbers, and old code simply ignores fields it does not know. Never change the number or type of an existing field. When you remove a field, reserve its number and name so nobody reuses them. Treat new fields as optional, because old clients will not send them. For a change that cannot be compatible, add a new method or a new package version like shop.v2 and run both until clients move.',
    explanation:
      'নিয়ম: server আগে বদলায়, তাই request-এ backward আর response-এ forward compatibility। নতুন number-এ নতুন field, পুরোনো number কখনো বদলাবে না, সরালে reserved, বড় বদলে v2।',
    followUp: 'What happens if someone reuses an old field number for a new field?',
  },
];
