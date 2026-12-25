// Pure model of what a server does with repeated requests.
// It follows the code samples: keys.ts (atomic claim), race.ts (check-then-insert) and the crash case.

export type Mode = 'none' | 'checkThenInsert' | 'atomic';
export type Scenario = 'retry' | 'doubleClick' | 'differentBody' | 'crash';

export interface Outcome {
  charges: number;
  orders: number;
  /** What each request got back, in order */
  responses: string[];
  /** Step by step, in Bangla */
  timeline: string[];
  verdict: 'ok' | 'warn' | 'error';
  note: string;
}

export const MODES: { value: Mode; label: string }[] = [
  { value: 'none', label: 'কোনো key নেই' },
  { value: 'checkThenInsert', label: 'Key আছে: আগে পড়ি, পরে লিখি' },
  { value: 'atomic', label: 'Key আছে: atomic claim + fingerprint' },
];

export const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: 'retry', label: 'Response হারাল, app আবার পাঠাল' },
  { value: 'doubleClick', label: 'User একসাথে দুবার চাপল' },
  { value: 'differentBody', label: 'Bug: একই key, অন্য cart' },
  { value: 'crash', label: 'Charge-এর পর server crash' },
];

export function simulate(mode: Mode, scenario: Scenario, downstreamKey = false): Outcome {
  if (scenario === 'retry') {
    if (mode === 'none') {
      return {
        charges: 2,
        orders: 2,
        responses: ['201 order 1 (পথে হারাল)', '201 order 2'],
        timeline: ['প্রথম request: order 1 আর charge হলো।', 'Response পথে হারাল; app timeout দেখল।', 'App আবার পাঠাল। Server চেনে না এটা একই কাজ: order 2, আবার charge।'],
        verdict: 'error',
        note: 'User একটা জুতা চেয়েছিল, টাকা কাটল দুবার।',
      };
    }
    return {
      charges: 1,
      orders: 1,
      responses: ['201 order 1 (পথে হারাল)', '201 order 1 (replayed)'],
      timeline: ['প্রথম request key k1 নিয়ে: order 1, charge, ফল key-এর পাশে রাখা হলো।', 'Response পথে হারাল।', 'App একই key k1 দিয়ে আবার পাঠাল। Server রাখা ফলটাই ফেরত দিল, কাজ আবার করল না।'],
      verdict: 'ok',
      note: 'Retry একের পর এক এলে পড়ে-তারপর-লেখা পদ্ধতিও কাজ করে। সমস্যা হয় যখন দুটো একসাথে আসে।',
    };
  }

  if (scenario === 'doubleClick') {
    if (mode === 'atomic') {
      return {
        charges: 1,
        orders: 1,
        responses: ['201 order 1', '409 আগেরটা এখনো চলছে'],
        timeline: ['দুটো request একই key k2 নিয়ে একসাথে এল।', 'দুজনেই INSERT ... ON CONFLICT DO NOTHING চালাল। Database একজনকেই ঢুকতে দিল।', 'জয়ী কাজ করল। অন্যজন দেখল key "processing", পেল 409। App একটু পরে আবার চাইলে রাখা ফল পাবে।'],
        verdict: 'ok',
        note: 'Check আর claim এক ধাপে, তাই মাঝখানে কেউ ঢুকতে পারে না।',
      };
    }
    return {
      charges: 2,
      orders: 2,
      responses: ['201 order 1', '201 order 2'],
      timeline:
        mode === 'none'
          ? ['দুটো request একসাথে এল, কোনো key নেই।', 'দুটোই নতুন কাজ ধরে নিল।', 'দুটো order, দুটো charge।']
          : ['দুটো request একই key k2 নিয়ে একসাথে এল।', 'দুজনেই SELECT চালাল: key নেই। তারপর দুজনেই লিখল।', 'পড়া আর লেখার মাঝের ফাঁকে দুজনেই ঢুকে গেল: দুটো charge।'],
      verdict: 'error',
      note: mode === 'none' ? 'Key ছাড়া server দুটো আলাদা করতে পারে না।' : 'Key থাকলেও লাভ হলো না, কারণ পড়া আর লেখা দুই ধাপে। এটাই race condition।',
    };
  }

  if (scenario === 'differentBody') {
    if (mode === 'none') {
      return {
        charges: 2,
        orders: 2,
        responses: ['201 order 1 (1টা)', '201 order 2 (5টা)'],
        timeline: ['Cart: 1টা জুতা। Order হলো।', 'User cart বদলে 5টা করল, কিন্তু app-এর bug-এ পুরোনো key-ই গেল। Key ছাড়া server-এ এটা নতুন order।'],
        verdict: 'warn',
        note: 'এখানে ফল ঠিক দেখায়, কিন্তু শুধু কপালে। এই server-এ retry-ও দুটো order বানাত।',
      };
    }
    if (mode === 'checkThenInsert') {
      return {
        charges: 1,
        orders: 1,
        responses: ['201 order 1 (1টা)', '201 order 1 (replayed, 1টা)'],
        timeline: ['Cart: 1টা জুতা, key k3। Order হলো।', 'User 5টা চাইল, bug-এ একই key k3 গেল।', 'Server key দেখে আগের ফল দিল। App ভাবল 5টার order হয়েছে; আসলে 1টা।'],
        verdict: 'error',
        note: 'কোনো error নেই, কিন্তু user ভুল জিনিস বিশ্বাস করছে। Body মিলিয়ে না দেখলে এমন bug চুপচাপ থাকে।',
      };
    }
    return {
      charges: 1,
      orders: 1,
      responses: ['201 order 1 (1টা)', '422 এই key অন্য request-এ ব্যবহার হয়েছে'],
      timeline: ['Cart: 1টা জুতা, key k3, body-র fingerprint f1 রাখা হলো।', 'User 5টা চাইল, bug-এ একই key k3 গেল। নতুন body-র fingerprint f2।', 'f1 ≠ f2, তাই server 422 দিল। Bug সাথে সাথে চোখে পড়ল।'],
      verdict: 'ok',
      note: 'Fingerprint মানে body-র hash। একই key-তে body বদলালে সেটা ধরা পড়ে।',
    };
  }

  // crash: the server charged the card, then died before saving the result
  if (mode === 'none') {
    return {
      charges: 2,
      orders: 1,
      responses: ['(উত্তর নেই, server মরে গেল)', '201 order 1'],
      timeline: ['Server gateway-কে charge করাল, তারপর order লেখার আগেই crash।', 'App আবার পাঠাল। নতুন server আবার charge করাল, এবার order লেখা হলো।'],
      verdict: 'error',
      note: 'প্রথম charge-এর কোনো order নেই। Support-এ refund-এর ticket।',
    };
  }
  const t = [
    'Server key-টা "processing" হিসেবে claim করল, gateway-কে charge করাল, তারপর ফল রাখার আগেই crash।',
    'App আবার পাঠাল। Key "processing" দেখে 409। Server জানে না আগেরটা মরে গেছে না ধীর।',
    'Processing-এর সময়সীমা (ধরো 60 s) পেরোল। Server ধরে নিল আগেরটা মৃত, আবার কাজ শুরু করল।',
  ];
  if (downstreamKey) {
    return {
      charges: 1,
      orders: 1,
      responses: ['(উত্তর নেই, server মরে গেল)', '409 এখনো চলছে', '201 order 1'],
      timeline: [...t, 'Gateway-কে একই key পাঠানো হলো। Gateway চিনল: আগের charge-এর ফলই দিল, নতুন charge না।', 'Order লেখা হলো, key "done"।'],
      verdict: 'ok',
      note: 'নিজের key শুধু নিজের database বাঁচায়। বাইরের service-এর কাজ বাঁচাতে তাকেও key দিতে হয়।',
    };
  }
  return {
    charges: 2,
    orders: 1,
    responses: ['(উত্তর নেই, server মরে গেল)', '409 এখনো চলছে', '201 order 1'],
    timeline: [...t, 'Gateway কোনো key পায়নি, তাই আবার charge করল।'],
    verdict: 'error',
    note: 'Key ঠিক ছিল, কিন্তু gateway তো আমাদের database দেখে না। নিচের "Gateway-কেও key পাঠাও" চালু করে দেখো।',
  };
}

/** How much space the idempotency_keys table needs. */
export function keyStorage(requestsPerSecond: number, keepHours: number, bytesPerRow: number) {
  const rows = requestsPerSecond * 3600 * keepHours;
  const bytes = rows * bytesPerRow;
  return { rows, megabytes: bytes / 1_000_000 };
}

/** A retry that arrives after the key was deleted is treated as new work. */
export function retryAfterExpiry(keepHours: number, longestRetryHours: number) {
  return longestRetryHours > keepHours;
}
