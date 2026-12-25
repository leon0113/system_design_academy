import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What does idempotent mean, and why does it matter for APIs?',
    spokenAnswer:
      'An operation is idempotent if doing it once or many times leaves the system in the same state. It matters because requests get repeated all the time: a client times out and retries, a user double clicks, a proxy or a queue delivers something twice. If the operation is idempotent, the repeat is harmless. GET, PUT and DELETE are idempotent by definition in HTTP. POST usually is not, so creating an order or a payment twice is a real risk, and for those we add an idempotency key.',
    explanation:
      'একবার আর দশবারের ফল একই। Retry আসবেই, তাই এটা বিলাসিতা না। POST-এ নিজে থেকে নেই, তাই key লাগে।',
    followUp: 'DELETE returns 204 the first time and 404 the second time. Is it still idempotent?',
  },
  {
    id: 'design',
    level: 'intermediate',
    question: 'How would you design an idempotency key for a create-order endpoint?',
    spokenAnswer:
      'The client generates a random key, like a UUID, when the user starts the action, and sends it in an Idempotency-Key header on every retry of that action. On the server I keep a table with the user, the key, a hash of the request body, a status, and the saved response. The primary key is user plus key. When a request arrives, I try to insert a row with status processing. If the insert succeeds, I do the work and then save the response and mark it done. If the row already exists, I compare the body hash: if it differs I return 422, if the first request is still processing I return 409, otherwise I return the saved response. A missing key on this endpoint gets a 400.',
    explanation:
      'Client key বানায়; server (user, key)-এ row রাখে; atomic claim; fingerprint; 422, 409, replay, 400।',
    followUp: 'Why scope the key per user instead of making it globally unique?',
  },
  {
    id: 'race',
    level: 'intermediate',
    question: 'Two requests with the same key arrive at the same time. How do you make sure only one runs?',
    spokenAnswer:
      'The check and the claim must be one atomic step. If I first select to see whether the key exists and then insert, both requests can see nothing and both proceed. Instead I rely on a unique constraint: insert the key with status processing, using ON CONFLICT DO NOTHING in PostgreSQL or SQLite, and check how many rows were inserted. Only one request gets one row; the other sees the conflict. In Redis the same idea is SET with NX, which only sets the key if it does not exist. The losing request gets a 409 and can retry later to fetch the saved result.',
    explanation:
      'আগে পড়ে পরে লেখা মানে race। Unique key-সহ INSERT বা Redis-এর SET NX দিয়ে এক ধাপে claim।',
    followUp: 'Would a lock in your Node.js process be enough?',
  },
  {
    id: 'where',
    level: 'intermediate',
    question: 'Where should you store idempotency keys, and for how long?',
    spokenAnswer:
      'The safest place is the same database as the business data, so I can save the key result and the order in one transaction. Then either both exist or neither does. Redis is faster and has built-in expiry, but the order and the key can go out of sync if one write succeeds and the other fails. For how long: longer than the longest time any client might retry. Stripe, for example, keeps keys for at least 24 hours. I publish that window in the API docs, and a background job deletes old rows. Storage is usually small: five requests per second for a day is about 430 thousand rows, roughly 200 megabytes at 500 bytes each.',
    explanation:
      'একই database-এ, এক transaction-এ: সবচেয়ে নিরাপদ। Redis দ্রুত কিন্তু দুই জায়গায় মিল রাখা কঠিন। মেয়াদ: client-এর সবচেয়ে দেরির retry-র চেয়ে বেশি।',
    followUp: 'What happens if a retry arrives after the key has expired?',
  },
  {
    id: 'crash',
    level: 'advanced',
    question: 'Your server charges the card and crashes before saving the result. What happens on retry, and how do you handle it?',
    spokenAnswer:
      'The key is stuck in processing. Retries get a 409 because the server cannot tell a dead request from a slow one. So I store when processing started, and after a timeout, say a minute, another request is allowed to take over and redo the work. Redoing the work is only safe if every external side effect is also idempotent. So I pass the same idempotency key, or a key derived from it, to the payment gateway. The gateway sees the duplicate and returns the original charge instead of charging again. Another option is to split the work into recorded steps, so a retry continues from the last finished step instead of starting over.',
    explanation:
      'Processing আটকে থাকে; সময়সীমা পেরোলে অন্য কেউ নেয়। আবার করা নিরাপদ শুধু যদি gateway-ও key পায়।',
    followUp: 'What if the external service does not support idempotency keys?',
  },
  {
    id: 'natural',
    level: 'advanced',
    question: 'Can you make operations idempotent without an idempotency key?',
    spokenAnswer:
      'Often, yes, and it is simpler when it works. Set a value instead of incrementing it: PUT quantity equals two instead of add one. Make state changes conditional: update the order to paid only where its status is still pending, so a second payment event changes zero rows. Use natural unique constraints, like one payment per order ID, so a duplicate insert fails. And for messages, record processed event IDs. Keys are needed when the operation creates something new and there is nothing natural to deduplicate on, like a user placing an order.',
    explanation:
      'মান বসানো, শর্তসহ UPDATE, স্বাভাবিক unique constraint, processed event id। নতুন কিছু বানানোর বেলায় key।',
    followUp: 'How would a webhook receiver avoid processing the same event twice?',
  },
];
