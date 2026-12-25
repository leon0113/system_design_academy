import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What is a webhook, and when would you use one instead of polling?',
    spokenAnswer:
      'A webhook is an HTTP callback: when something happens in another system, it sends a POST request to a URL I registered, with the event in the body. Polling means I keep asking "has anything changed?" on a timer. Polling wastes requests when nothing changes and adds delay up to the polling interval. Webhooks are near real time and only send when there is news. I use them for things like payment results, shipping updates or repository pushes. The cost is that I now run a public endpoint that must be secure, fast and tolerant of duplicates, and I still keep a slower polling or reconciliation job as a safety net.',
    explanation:
      'অন্য system ঘটনা ঘটলে আমাদের URL-এ POST করে। Polling-এ অপচয় আর দেরি। খরচ: public endpoint, নিরাপত্তা, duplicate, আর একটা reconciliation।',
    followUp: 'How would you develop and test a webhook receiver on your laptop?',
  },
  {
    id: 'verify',
    level: 'intermediate',
    question: 'How do you verify that a webhook really came from the provider?',
    spokenAnswer:
      'The provider and I share a secret. The provider computes an HMAC SHA-256 over the timestamp and the raw request body and puts it in a header with the timestamp. On my side I take the raw bytes, before any JSON parsing, recompute the HMAC with my secret and compare in constant time. If it does not match I return 400. I also reject timestamps older than a few minutes, which stops someone from replaying a captured request. The secret lives in an environment variable or a secrets manager, and during rotation I accept signatures from both the old and new secret for a short time.',
    explanation:
      'Shared secret, timestamp + raw body-র HMAC, constant-time তুলনা, সময়ের সীমা, secret rotation-এ দুটো একসাথে।',
    followUp: 'Why compare in constant time instead of with a normal string comparison?',
  },
  {
    id: 'fast',
    level: 'intermediate',
    question: 'Your webhook handler is slow. What problems does that cause, and how do you design around it?',
    spokenAnswer:
      'Providers wait only a few seconds; GitHub, for example, expects a response within 10 seconds. If my handler takes longer, the provider marks the delivery as failed and retries, even though my work may have finished, so the work runs again. The fix is to do the minimum in the request: verify the signature, save the event durably with its ID, and return 200. A background worker then processes saved events. If saving fails I return a 5xx so the provider retries. I never return 200 before the event is safely stored.',
    explanation:
      'ধীর handler মানে timeout, retry, দুবার কাজ। Request-এ শুধু যাচাই আর save, তারপর 200; কাজ worker-এ।',
    followUp: 'What should the worker do when processing an event fails?',
  },
  {
    id: 'dup',
    level: 'intermediate',
    question: 'Webhooks can arrive more than once and out of order. How do you handle that?',
    spokenAnswer:
      'Delivery is at least once, so I deduplicate by event ID: the events table has a unique constraint on the ID, and inserting a duplicate does nothing. Business updates are also conditional, like only moving an order from pending to paid. For ordering, I do not trust arrival order. Either I keep a per-object version or timestamp and ignore events older than the state I already applied, or, often simpler, I treat the webhook as a signal and fetch the current state of the object from the provider API. Then the order of events does not matter.',
    explanation:
      'Event id-তে unique key, শর্তসহ UPDATE। ক্রম: পুরোনো event নতুন অবস্থা মুছবে না, বা API থেকে বর্তমান অবস্থা আনো।',
    followUp: 'What if two different events describe the same change?',
  },
  {
    id: 'missed',
    level: 'advanced',
    question: 'How do you make sure you never miss a payment event, even if your service was down for days?',
    spokenAnswer:
      'Webhooks alone are not enough, because providers stop retrying after some window, for example three days for Stripe in live mode, and they can have bugs too. So I add reconciliation: a scheduled job that lists recent payments or events from the provider API and compares them with my orders, fixing any that are still pending. It runs every hour or so. Webhooks give me speed, reconciliation gives me correctness. I also alert when the webhook endpoint returns errors or when reconciliation finds many mismatches, because that means the main path is broken.',
    explanation:
      'Provider-এর retry একটা সময় পরে থামে। নিয়মিত reconciliation job API থেকে মিলিয়ে নেয়। Webhook দ্রুততা, reconciliation সঠিকতা।',
    followUp: 'How would you avoid the reconciliation job and the webhook worker updating the same order at the same time?',
  },
  {
    id: 'send',
    level: 'advanced',
    question: 'Design the webhook sending side for a platform that notifies thousands of customer endpoints.',
    spokenAnswer:
      'When an event happens I write it to an outbox in the same transaction as the business change, so no event is lost. Delivery workers read from a queue per endpoint, sign each request with that endpoint\'s secret, and send with a short timeout. Failures are retried with exponential backoff and jitter for a few days. I retry on timeouts, 5xx, 408 and 429, but not on other 4xx, and a 410 disables the endpoint. Each endpoint is isolated, so one slow customer does not delay others. I block private and internal IP addresses after DNS resolution to prevent SSRF, keep a delivery log customers can see, and offer a redeliver button. After many consecutive failures I disable the endpoint and email the owner.',
    explanation:
      'Outbox, endpoint-প্রতি queue, signature, ছোট timeout, backoff + jitter, কোন উত্তরে থামবে, isolation, SSRF, log আর redeliver, বারবার ব্যর্থ হলে বন্ধ।',
    followUp: 'How do you rotate a customer\'s signing secret without breaking their verification?',
  },
];
