// Pure model of what the gateway in code sample 1 does with one request,
// and of the page-load numbers in code sample 2.

export type RequestKind = 'public' | 'noToken' | 'valid' | 'forgedHeader' | 'direct' | 'burst' | 'slow';

export interface Features {
  auth: boolean;
  stripHeaders: boolean;
  privateNetwork: boolean;
  rateLimit: boolean;
  timeout: boolean;
}

export const ALL_ON: Features = { auth: true, stripHeaders: true, privateNetwork: true, rateLimit: true, timeout: true };

export const REQUESTS: { value: RequestKind; label: string }[] = [
  { value: 'public', label: 'GET /api/products/42, token ছাড়া' },
  { value: 'noToken', label: 'GET /api/orders, token ছাড়া' },
  { value: 'valid', label: 'GET /api/orders, user_7-এর ঠিক token' },
  { value: 'forgedHeader', label: 'user_7-এর token + নিজে লেখা X-User-Id: admin' },
  { value: 'direct', label: 'Gateway এড়িয়ে সরাসরি orders service-এ, X-User-Id: admin' },
  { value: 'burst', label: 'এক মিনিটে 10টা request' },
  { value: 'slow', label: 'Orders service আজ 30 s নিচ্ছে' },
];

export interface Trace {
  steps: string[];
  status: string;
  verdict: 'ok' | 'warn' | 'error';
  note: string;
}

export function runGateway(kind: RequestKind, f: Features): Trace {
  if (kind === 'direct') {
    if (f.privateNetwork) {
      return {
        steps: ['Attacker orders service-এর address-এ সরাসরি connect করতে চাইল।', 'Service শুধু ভেতরের network-এ; বাইরে থেকে পথ নেই।'],
        status: 'connection refused',
        verdict: 'ok',
        note: 'Service-গুলো X-User-Id বিশ্বাস করে, তাই gateway ছাড়া অন্য পথ বন্ধ রাখা বাধ্যতামূলক।',
      };
    }
    return {
      steps: ['Attacker সরাসরি orders service-এ পৌঁছে গেল।', 'Service দেখল X-User-Id: admin, আর বিশ্বাস করল, কারণ সে ভাবে এই header শুধু gateway লেখে।'],
      status: '200, admin-এর সব order',
      verdict: 'error',
      note: 'Gateway-এর সব যাচাই এড়ানো গেল একটা খোলা port দিয়ে।',
    };
  }

  const steps = ['Request id দেওয়া হলো (req-…), সব log-এ এটাই থাকবে।', 'Path দেখে route: ' + (kind === 'public' ? '/api/products → catalog' : '/api/orders → orders') + '।'];

  if (kind === 'forgedHeader') {
    if (f.stripHeaders) {
      steps.push('বাইরে থেকে আসা X-User-Id মুছে ফেলা হলো।', 'Token যাচাই: user_7। নিজে X-User-Id: user_7 বসাল।');
      return { steps, status: '200, user_7-এর order', verdict: 'ok', note: 'Identity শুধু gateway লেখে, token দেখে।' };
    }
    steps.push('Client-এর X-User-Id: admin রয়ে গেল। Token যাচাই করে gateway আরেকটা X-User-Id: user_7 যোগ করল।', 'Service দুটো header পেল, প্রথমটা পড়ল: admin।');
    return { steps, status: '200, admin-এর order', verdict: 'error', note: 'বাইরের identity header না মুছলে token যাচাইয়ের কোনো মানে থাকে না।' };
  }

  if (kind === 'noToken') {
    if (f.auth) {
      steps.push('এই route-এ token বাধ্যতামূলক। Token নেই।');
      return { steps, status: '401', verdict: 'ok', note: 'Service পর্যন্ত request পৌঁছায়ইনি।' };
    }
    steps.push('Gateway-এ auth বন্ধ, request সোজা orders service-এ।', 'Service-কে এখন নিজে যাচাই করতে হবে; না করলে কার order দেখাবে?');
    return { steps, status: '200, user: অজানা', verdict: 'error', note: 'Auth কোথাও না কোথাও হতেই হবে। এক জায়গায় করলে পাঁচ service-এ পাঁচবার লিখতে হয় না।' };
  }

  if (kind === 'public') {
    steps.push('এই route public, token লাগে না।', 'Catalog service-এ পাঠানো হলো।');
    return { steps, status: '200', verdict: 'ok', note: 'সব route-এ auth লাগে না; route table-এ প্রতিটার নিয়ম আলাদা।' };
  }

  steps.push('Token যাচাই: user_7। X-User-Id: user_7 বসানো হলো।');

  if (kind === 'burst') {
    if (f.rateLimit) {
      steps.push('প্রতি user-এর জন্য মিনিটে 3টা। প্রথম 3টা পাঠানো হলো, বাকি 7টা gateway-তেই থামল।');
      return { steps, status: '3টা 200, 7টা 429', verdict: 'ok', note: 'Service এই চাপ টেরই পেল না। Retry-After header বলে দেয় কখন আবার চেষ্টা করবে।' };
    }
    steps.push('সীমা নেই: 10টাই orders service-এ।');
    return { steps, status: '10টা 200', verdict: 'warn', note: 'একটা bug-ওয়ালা script বা একজন user একাই service-এর capacity খেয়ে ফেলতে পারে।' };
  }

  if (kind === 'slow') {
    if (f.timeout) {
      steps.push('Orders service-এ পাঠানো হলো, 500 ms অপেক্ষা।', 'উত্তর নেই। Gateway অপেক্ষা ছেড়ে দিল।');
      return { steps, status: '504 (500 ms পরে)', verdict: 'ok', note: 'User দ্রুত জানল, আর gateway-এর connection আটকে রইল না।' };
    }
    steps.push('Orders service-এ পাঠানো হলো। কোনো সীমা নেই, 30 s অপেক্ষা।');
    return { steps, status: '200 (30 s পরে)', verdict: 'warn', note: 'এই সময়ে আরও হাজার request এসে অপেক্ষায় জমে; gateway-এর connection আর memory ফুরায়, তখন অন্য route-ও ধীর।' };
  }

  steps.push('Orders service-এ পাঠানো হলো, path /api/orders থেকে /orders।');
  return { steps, status: '200, user_7-এর order', verdict: 'ok', note: 'Service-এর code-এ token, rate limit বা CORS-এর কিছু নেই; সে শুধু order জানে।' };
}

/* ------------------------------------------------------------------ */
/* Page load: the app calls each service vs one aggregated call         */
/* ------------------------------------------------------------------ */

export const SERVICE_MS = { product: 100, stock: 150, reviews: 200, recommendations: 50 };
export const INSIDE_RTT = 2;

/**
 * dependent = stock needs the variant ids from product first (two rounds).
 * Matches code sample 2 when mobileRtt = 300 and dependent = true.
 */
export function pageLoad(mobileRtt: number, dependent: boolean) {
  const { product, stock, reviews, recommendations } = SERVICE_MS;
  const rest = [stock, reviews, recommendations];
  const app = dependent ? mobileRtt + product + Math.max(...rest.map((ms) => mobileRtt + ms)) : Math.max(...[product, ...rest].map((ms) => mobileRtt + ms));
  const gateway = dependent
    ? mobileRtt + INSIDE_RTT + product + Math.max(...rest.map((ms) => INSIDE_RTT + ms))
    : mobileRtt + Math.max(...[product, ...rest].map((ms) => INSIDE_RTT + ms));
  return { app, gateway, appRequests: 4, gatewayRequests: 1 };
}
