import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'three-parts',
    question: 'একজন নতুন developer দুই সপ্তাহ ধরে code পড়েও বুঝতে পারছে না order কীভাবে তৈরি হয়। Maintainability-র কোন অংশে সমস্যা?',
    options: [
      { text: 'Simplicity: system বোঝা কঠিন, অদরকারি জটিলতা বেশি', correct: true, explanation: 'ঠিক। Simplicity মানে নতুন মানুষ কত দ্রুত system বুঝতে পারে। বোঝা না গেলে বদলানোও ঝুঁকির।' },
      { text: 'Operability', correct: false, explanation: 'Operability চালু রাখার কাজ নিয়ে: monitoring, deploy, সমস্যা সারানো। এখানে সমস্যা বোঝায়।' },
      { text: 'Scalability', correct: false, explanation: 'Scalability load বাড়লে কী হয়, সেটা নিয়ে। এখানে কোনো load-এর কথা নেই।' },
      { text: 'Availability', correct: false, explanation: 'System চালু আছে কি না, সেটা এখানে প্রশ্ন না। প্রশ্ন হলো মানুষ বুঝতে পারছে কি না।' },
    ],
  },
  {
    id: 'accidental',
    question: 'কোনটা accidental complexity-র উদাহরণ?',
    options: [
      { text: 'Order-এর status তিনটা আলাদা field-এ রাখা (isPaid, isShipped, state), যেগুলো কখনো কখনো একে অপরের সাথে মেলে না', correct: true, explanation: 'ঠিক। Business-এর দরকার একটাই status। তিনটা field আমাদের বানানোর ধরন থেকে এসেছে, আর এখন সবাইকে মনে রাখতে হয় কোনটা সত্যি।' },
      { text: 'একটা order-এ অনেক product, প্রতিটার আলাদা দাম আর discount থাকতে পারে', correct: false, explanation: 'এটা সমস্যার নিজের জটিলতা: দোকানের ব্যবসাই এমন। এটা সরানো যায় না, শুধু পরিষ্কারভাবে সাজানো যায়।' },
      { text: 'VAT-এর হিসাব সরকারের নিয়ম মেনে করতে হয়', correct: false, explanation: 'আইনের দাবি সমস্যার অংশ, আমাদের তৈরি না।' },
      { text: 'Payment ব্যর্থ হলে customer-কে জানাতে হয়', correct: false, explanation: 'এটা user-এর দিক থেকে দরকারি আচরণ, অদরকারি জটিলতা না।' },
    ],
  },
  {
    id: 'abstraction-early',
    question: 'তোমার দোকানে এখন একটাই payment provider। এখনই একটা PaymentProvider interface আর adapter বানানো কি ঠিক?',
    options: [
      { text: 'সাধারণত না; একটা provider-এ এটা বাড়তি স্তর। দ্বিতীয় provider আসার সম্ভাবনা স্পষ্ট হলে তখন বানানো ভালো', correct: true, explanation: 'ঠিক। Change lab-এ দেখেছ, 1 provider-এ abstraction-এ একটা test বেশি লাগে। কখন লাভ শুরু হয়, তা জেনে সিদ্ধান্ত নাও।' },
      { text: 'হ্যাঁ, সবসময় শুরু থেকেই সব কিছুর abstraction বানানো উচিত', correct: false, explanation: 'অদরকারি abstraction নিজেই accidental complexity। নতুন developer-কে বাড়তি স্তর পড়তে হয়, আর ভবিষ্যৎ ভুল আন্দাজ হলে interface-টাও ভুল আকারের হয়।' },
      { text: 'না, abstraction কখনো কাজে আসে না', correct: false, explanation: 'অনেক provider হলে abstraction খরচ feature × provider থেকে feature + provider-এ নামায়। ঠিক সময়ে খুব কাজের।' },
      { text: 'হ্যাঁ, কারণ এতে payment দ্রুত হয়', correct: false, explanation: 'Abstraction গতি বাড়ায় না। এটা বদলানো আর বোঝার কষ্ট কমাতে, runtime-এর জন্য না।' },
    ],
  },
  {
    id: 'operability',
    question: 'কোনটা operability-র জন্য সবচেয়ে কাজের?',
    options: [
      { text: 'প্রতিটা request-এর log-এ request id, যাতে একটা ব্যর্থ checkout-এর সব লাইন এক search-এ পাওয়া যায়', correct: true, explanation: 'ঠিক। রাত 3টায় কারণ খুঁজতে সময় বাঁচায়। ভালো visibility operability-র প্রথম শর্ত।' },
      { text: 'Code-এ বেশি comment', correct: false, explanation: 'Comment বোঝায় সাহায্য করে (simplicity), কিন্তু চালু system-এ কী হচ্ছে তা দেখায় না।' },
      { text: 'নতুন framework-এ সব আবার লেখা', correct: false, explanation: 'নতুন framework নিজে operability আনে না, বরং নতুন অচেনা আচরণ আনে।' },
      { text: 'একটা নির্দিষ্ট server-এ গুরুত্বপূর্ণ কাজ রাখা, যাতে সবাই জানে কোথায় আছে', correct: false, explanation: 'একটা machine-এর ওপর নির্ভরতা উল্টো। ভালো operability মানে যেকোনো machine maintenance-এ নামানো গেলেও system চলে।' },
    ],
  },
  {
    id: 'self-healing',
    question: 'Process manager crash করা worker নিজে থেকে চালু করে দেয়। এরপরও কী করা উচিত?',
    options: [
      { text: 'Crash-এর log দেখে কারণ খোঁজা, আর বারবার crash হলে alert পাঠানো; চাইলে মানুষ যেন নিজে হাতে থামাতে পারে', correct: true, explanation: 'ঠিক। Self-healing ভালো, কিন্তু কারণ লুকিয়ে রাখলে সমস্যা বাড়ে। আর নিয়ন্ত্রণ মানুষের হাতে ফেরার পথ থাকা দরকার।' },
      { text: 'কিছুই না, সমস্যা মিটে গেছে', correct: false, explanation: 'Restart লক্ষণ মেটায়, কারণ না। একই bug আবার crash ঘটাবে, হয়তো সবচেয়ে ব্যস্ত সময়ে।' },
      { text: 'Auto restart বন্ধ করে দেওয়া', correct: false, explanation: 'তাহলে প্রতিটা crash-এ কেউ জেগে উঠে হাতে চালু করা পর্যন্ত বন্ধ থাকবে।' },
      { text: 'Server বড় করা', correct: false, explanation: 'Crash-এর কারণ জানা না থাকলে বড় server কিছু বদলায় না।' },
    ],
  },
  {
    id: 'evolvability',
    question: 'Feed pull থেকে push-এ নিতে হবে, কিন্তু দোকান চালু রেখে। কোন পদ্ধতি সবচেয়ে কম ঝুঁকির?',
    options: [
      { text: 'Feature flag দিয়ে আগে 1%, তারপর 10%, 50%, 100% customer-কে নতুন feed দেওয়া, সমস্যা হলে config বদলে সাথে সাথে বন্ধ', correct: true, explanation: 'ঠিক। ধাপে ধাপে বদল, প্রতিটা ধাপে মেপে দেখা, আর deploy ছাড়াই ফেরার পথ। Evolvability আর operability একসাথে।' },
      { text: 'এক রাতে সব customer-এর জন্য বদলে দেওয়া', correct: false, explanation: 'সমস্যা থাকলে সবাই একসাথে ভোগে, আর ফেরত যেতে নতুন deploy লাগে।' },
      { text: 'পুরো app নতুন করে লেখা', correct: false, explanation: 'সবচেয়ে বড় ঝুঁকি আর সময়। পুরনো system-এর লুকানো নিয়মগুলো প্রায়ই হারিয়ে যায়।' },
      { text: 'বদলানো যাবে না, শুরুর design-ই চিরকাল', correct: false, explanation: 'প্রয়োজন বদলায়। ভালো system বদলের জন্য তৈরি থাকে।' },
    ],
  },
  {
    id: 'incident-time',
    question: 'Incident lab-এ কোনো tool ছাড়া ভুল deploy-এ 85 মিনিট লাগল। শুধু একটা জিনিস যোগ করতে পারলে কোনটায় সবচেয়ে বেশি সময় বাঁচে?',
    options: [
      { text: 'Alert: টের পাওয়া 30 থেকে 2 মিনিট, 28 মিনিট বাঁচে', correct: true, explanation: 'ঠিক। একা alert যোগ করলে 85 থেকে 57। এক command-এ rollback একা যোগ করলে 23 মিনিট বাঁচে (25 থেকে 2), dashboard একা 15।' },
      { text: 'Runbook', correct: false, explanation: 'Runbook একা কারণ খোঁজার সময় 30 থেকে 18-তে নামায়, 12 মিনিট বাঁচে।' },
      { text: 'Auto restart', correct: false, explanation: 'ভুল deploy-এ auto restart কাজে আসে না: নতুন process-এও একই ভুল code চলে।' },
      { text: 'Structured log', correct: false, explanation: 'একা 15 মিনিট বাঁচায় (30 থেকে 15)। ভালো, কিন্তু alert-এর চেয়ে কম।' },
    ],
  },
];
