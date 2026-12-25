import type { QuizQuestion } from '../../../../lib/content-types.ts';

export const quiz: QuizQuestion[] = [
  {
    id: 'resource-url',
    question: 'দোকানের API-তে একজন user-এর সব order দেখার জন্য কোন URL সবচেয়ে REST-সম্মত?',
    options: [
      { text: 'GET /api/users/5/orders (বা নিজের জন্য GET /api/orders, user আসে token থেকে)', correct: true, explanation: 'ঠিক। URL-এ জিনিসের নাম (noun), বহুবচনে, আর কাজটা বলে method। নিজের order হলে user-এর id token থেকে নেওয়াই নিরাপদ; URL-এর id বদলে কেউ অন্যের order দেখতে পারবে না, যদি server যাচাই করে।' },
      { text: 'GET /api/getOrdersOfUser?id=5', correct: false, explanation: 'কাজ করবে, কিন্তু URL-এ কাজের নাম। প্রতিটা নতুন কাজে নতুন নাম, আর HTTP-র method-এর অর্থ কাজে লাগে না।' },
      { text: 'POST /api/orders/list', correct: false, explanation: 'পড়ার কাজ POST-এ: browser বা CDN cache করবে না, link share করা যায় না, আর retry নিরাপদ কি না client বুঝতে পারে না।' },
      { text: 'GET /api/order/user/5/all', correct: false, explanation: 'একবচন আর বাড়তি শব্দ। Collection-এর নাম বহুবচন রাখা আর অপ্রয়োজনীয় অংশ বাদ দেওয়া প্রচলিত নিয়ম।' },
    ],
  },
  {
    id: 'filter',
    question: 'Shoes category-র, 3,000 টাকার নিচের product, দাম অনুযায়ী সাজানো চাই। কীভাবে চাইবে?',
    options: [
      { text: 'GET /api/products?category=shoes&max_price=3000&sort=price', correct: true, explanation: 'ঠিক। Resource একই (products); filter আর sort হলো একই collection-এর আলাদা দৃশ্য, তাই query parameter। URL-টা bookmark, share আর cache করা যায়।' },
      { text: 'GET /api/products/shoes/under-3000/sorted-by-price', correct: false, explanation: 'প্রতিটা filter-এর জোড়ার জন্য নতুন path বানাতে হবে। Path-এর অংশ কোনো নির্দিষ্ট জিনিস চেনায়, filter না।' },
      { text: 'POST /api/products/search, body-তে filter', correct: false, explanation: 'খুব জটিল search-এ (অনেক শর্ত, URL লম্বা হয়ে যায়) এটা মাঝে মাঝে ব্যবহার হয়, কিন্তু এই সাধারণ filter-এ cache আর link হারানোর কোনো কারণ নেই।' },
      { text: 'GET /api/shoesUnder3000', correct: false, explanation: 'একটা বিশেষ কাজের জন্য বিশেষ endpoint; কাল 2,000-এর নিচে চাইলে আরেকটা লাগবে।' },
    ],
  },
  {
    id: 'put-patch',
    question: 'PUT /api/products/42 পাঠানো হলো body {"price": 2199} নিয়ে, শুধু দাম বদলাতে। কী সমস্যা?',
    options: [
      { text: 'PUT মানে পুরো resource এভাবে বসিয়ে দাও; শুধু দাম পাঠালে বাকি field (name, category) হারিয়ে যাওয়ার কথা, বা server 422 দেবে। শুধু কিছু field বদলাতে PATCH', correct: true, explanation: 'ঠিক। Code sample 1-এ ঠিক এটাই: PUT-এ name আর category নেই বলে 422। PATCH-এ শুধু price পাঠালেই হয়।' },
      { text: 'কোনো সমস্যা নেই, PUT আর PATCH একই', correct: false, explanation: 'অর্থ আলাদা। PUT পুরোটা বদলায় আর idempotent; PATCH অংশ বদলায়।' },
      { text: 'PUT দিয়ে কিছু বদলানো যায় না', correct: false, explanation: 'PUT অবশ্যই বদলায়, কিন্তু পুরো জিনিসটা।' },
      { text: 'দাম বদলাতে DELETE করে আবার POST করতে হয়', correct: false, explanation: 'তাতে id বদলে যায় আর পুরোনো link ভাঙে। বদলানোর জন্যই PUT আর PATCH।' },
    ],
  },
  {
    id: 'cancel',
    question: 'Order cancel করা create, read, update, delete কোনোটার মধ্যে ঠিকঠাক পড়ে না (অনেক নিয়ম আছে: shipped হলে চলবে না, টাকা ফেরত)। ভালো design কোনটা?',
    options: [
      { text: 'POST /api/orders/1001/cancel; নিয়ম server-এ, না মানলে 409', correct: true, explanation: 'ঠিক। Resource-এর নিচে একটা action, POST দিয়ে, কারণ এতে কিছু বদলায়। PATCH {"status":"cancelled"}-ও চলে, কিন্তু তখন client যেকোনো status লিখতে চাইবে; আলাদা action-এ কোন বদল চলবে তা পরিষ্কার।' },
      { text: 'GET /api/orders/1001/cancel', correct: false, explanation: 'GET কখনো কিছু বদলাবে না। Link preview বা prefetch-এই order বাতিল হয়ে যেতে পারে।' },
      { text: 'DELETE /api/orders/1001', correct: false, explanation: 'Cancel মানে order মুছে ফেলা না; হিসাব, refund আর ইতিহাসের জন্য order থাকে, শুধু অবস্থা বদলায়।' },
      { text: 'PUT /api/orders/1001 পুরো order পাঠিয়ে status বদলে', correct: false, explanation: 'Client-কে পুরো order পাঠাতে হয়, আর ভুল করে total-ও বদলে দিতে পারে। কাজটার নিজস্ব নিয়ম হারিয়ে যায়।' },
    ],
  },
  {
    id: 'db-row',
    question: 'Order table-এ supplier_cost আর internal_note column আছে। API-র উত্তরে কী দেবে?',
    options: [
      { text: 'বেছে নেওয়া একটা আকার (id, status, total...); database row সরাসরি না', correct: true, explanation: 'ঠিক। Service database-এর মতো সব খুলে দেয় না; নির্দিষ্ট কাজ আর নির্দিষ্ট আকার দেয়। তাতে গোপন field বাইরে যায় না, আর পরে column-এর নাম বদলালেও client ভাঙে না।' },
      { text: 'পুরো row, client যা দরকার নেবে', correct: false, explanation: 'Browser-এ সব দেখা যায়: DevTools খুললেই supplier_cost। আর table বদলালে প্রতিটা client ভেঙে যায়।' },
      { text: 'Row দাও কিন্তু frontend-এ field লুকিয়ে রাখো', correct: false, explanation: 'Network-এ data চলে গেলে সেটা আর গোপন না। লুকাতে হবে server-এ।' },
      { text: 'Client-কে সরাসরি SQL চালাতে দাও, সে নিজে column বাছবে', correct: false, explanation: 'তখন যে কেউ যেকোনো query চালাতে পারবে, অন্যের data-ও। এই কারণেই database-এর সামনে API থাকে।' },
    ],
  },
  {
    id: 'errors',
    question: 'তোমার API কোথাও error-এ {"error":"bad"} দেয়, কোথাও {"message":"..."}, কোথাও 200-এর সাথে {"success":false}। কেন এটা সমস্যা?',
    options: [
      { text: 'Client প্রতিটা endpoint-এর জন্য আলাদা error কোড লিখতে হয়, আর 200-এর error monitoring, retry আর cache সবাইকে ভুল বোঝায়; সব জায়গায় ঠিক status আর একই আকার (যেমন problem details) দাও', correct: true, explanation: 'ঠিক। একটা নিয়ম: status code বলে কী হলো, body-র একই আকার বলে কেন। Validation-এ কোন field-এ কী ভুল, সেটাও একই জায়গায় (errors)।' },
      { text: 'কোনো সমস্যা নেই, message পড়লেই বোঝা যায়', correct: false, explanation: 'মানুষ বোঝে, code বোঝে না। Mobile app-কে প্রতিটা আকার আলাদা করে চিনতে হবে।' },
      { text: 'শুধু 200-এর ব্যাপারটা সমস্যা, বাকিগুলো ঠিক', correct: false, explanation: 'আলাদা আলাদা আকারও সমস্যা: client-এর code জটিল হয় আর ভুল হয়।' },
      { text: 'Error-এ body দেওয়াই উচিত না', correct: false, explanation: 'Body ছাড়া client জানবে না কোন field ভুল। Status-এর সাথে body দুটোই দরকার।' },
    ],
  },
  {
    id: 'chatty',
    question: 'Product page-এ প্রতিটা অংশের জন্য আলাদা request, একটার পর একটা: মোট 8টা। Round trip 60 ms, প্রতিটায় server 20 ms। মোট কত, আর প্রথম উন্নতি কী?',
    options: [
      { text: '8 × 80 = 640 ms; যেগুলো একে অন্যের ওপর নির্ভর করে না সেগুলো একসাথে পাঠাও (3 ধাপ, 240 ms), দরকার হলে ?include= বা page-এর জন্য endpoint', correct: true, explanation: 'ঠিক। সময় যায় অপেক্ষার ধাপে, request-এর সংখ্যায় না। একসাথে পাঠালে ধাপ 8 থেকে 3। এক উত্তরে সব দিলে 1 ধাপ, কিন্তু তখন বাড়তি data বা একটা screen-এর সাথে বাঁধা API-র দাম আছে।' },
      { text: '80 ms; HTTP/2 সব একসাথে পাঠায়', correct: false, explanation: 'HTTP/2 একসাথে পাঠাতে পারে, কিন্তু code যদি প্রতিটার জন্য await করে, তাহলে পরেরটা শুরুই হয় না।' },
      { text: '640 ms; server বড় করো', correct: false, explanation: 'Server-এর অংশ 8 × 20 = 160 ms; বাকি 480 ms round trip-এ, যা বড় server কমায় না।' },
      { text: '160 ms; শুধু server-এর সময় গোনে', correct: false, explanation: 'প্রতিটা অপেক্ষায় network-এর round trip-ও আছে।' },
    ],
  },
];
