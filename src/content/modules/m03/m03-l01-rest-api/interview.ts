import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-rest',
    level: 'beginner',
    question: 'What is REST, and what makes an API RESTful?',
    spokenAnswer:
      'REST is not a protocol, it is a design style that builds on HTTP. You model your data as resources, each identified by a URL, like /products/42. You use the HTTP methods for what they mean: GET to read, POST to create or run an action, PUT to replace, PATCH to change part of it, DELETE to remove. The status code tells the client what happened. Every request carries everything the server needs, so the server keeps no session state between requests, and responses say whether they can be cached. The practical benefit is that browsers, CDNs, proxies and client libraries already understand these rules, so caching, retries and tooling work without extra effort.',
    explanation:
      'চারটা স্তম্ভ বলো: resource আর URL, method-এর অর্থ, status code, stateless আর cache। শেষে লাভটা: HTTP-র পুরো ecosystem বিনা খরচে কাজে লাগে। "REST মানে JSON" বলো না; format যা খুশি হতে পারে।',
    followUp: 'Is an API that uses JSON over HTTP automatically RESTful?',
  },
  {
    id: 'design-endpoints',
    level: 'beginner',
    question: 'Design the REST endpoints for a shopping cart.',
    spokenAnswer:
      'The cart belongs to the logged-in user, so I would use /carts/me, with the user taken from the token, not from the URL. GET /carts/me returns the cart with its items and total. POST /carts/me/items with a product id and quantity adds an item and returns 201 with a Location header. PUT /carts/me/items/7 sets the quantity of that item, which is idempotent, so a retry is safe. DELETE /carts/me/items/7 removes it and returns 204. Checkout is not a simple update, so POST /orders creates an order from the cart. Errors use one shape everywhere, for example 422 with the field that failed, and 409 if a product went out of stock.',
    explanation:
      'Collection আর item, ঠিক method, ঠিক status, আর একটা ছোট বিশেষ বিষয় (me, token থেকে user)। PUT দিয়ে qty "বসানো" কেন "বাড়ানো"-র চেয়ে নিরাপদ, সেটা বললে interviewer খুশি হয়।',
    followUp: 'How do you stop a double click on checkout from creating two orders?',
  },
  {
    id: 'non-crud',
    level: 'intermediate',
    question: 'How do you model an action that does not fit create, read, update or delete, such as cancelling an order?',
    spokenAnswer:
      'There are two common options. One is to treat it as a state change with PATCH, sending status cancelled. The other is an explicit action under the resource, POST /orders/1001/cancel. I prefer the explicit action when the change has business rules, such as refunds or not cancelling a shipped order, because the server owns the rules and the client cannot write arbitrary states. If the order cannot be cancelled, the API returns 409 Conflict with a clear reason. I would never use GET for it, because GET must not change anything. And I would not use DELETE, because the order still exists for accounting.',
    explanation:
      'দুটো উপায় বলো, একটা বেছে নাও আর কেন। 409 আর "GET কখনো না", "DELETE না কারণ order থেকে যায়" যোগ করো।',
    followUp: 'What happens if the client sends the cancel request twice?',
  },
  {
    id: 'errors',
    level: 'intermediate',
    question: 'How should a REST API report errors?',
    spokenAnswer:
      'With the right status code and one consistent body shape for every endpoint. The status class tells clients and infrastructure what happened: 4xx means the request is wrong and retrying it unchanged will fail again, 5xx means the server failed and a retry later may work. The body explains why. A standard shape such as problem details, defined in RFC 9457, has a title, the status, a detail message and can carry field errors for validation, for example price must be positive. I never return 200 with an error inside, because monitoring, caches and client libraries all decide based on the status code. And I do not put stack traces or SQL errors in responses.',
    explanation:
      'Status + একই আকারের body, 4xx বনাম 5xx-এর retry অর্থ, 200-এ error কেন না, আর ভেতরের খবর বাইরে না দেওয়া।',
    followUp: 'Should a validation error be 400 or 422?',
  },
  {
    id: 'rest-vs-others',
    level: 'intermediate',
    question: 'When would you not use REST?',
    spokenAnswer:
      'REST fits public APIs and most web and mobile backends, because it is simple and everything understands HTTP. I would look elsewhere in a few cases. For internal service-to-service calls with strict types and high volume, gRPC with Protocol Buffers is faster and generates clients. When many different screens need different shapes of data and the round trips add up, GraphQL lets the client ask for exactly what it needs in one request. For real-time updates from server to client, WebSockets or server-sent events fit better. And older enterprise systems may require SOAP, which is XML based with a formal contract, but I would not choose it for something new.',
    explanation:
      'REST কখন ভালো, তারপর তিন-চারটা বিকল্প আর প্রতিটার একটা কারণ। এগুলো পরের lesson-গুলোতে আসছে: GraphQL, gRPC, real-time।',
    followUp: 'What is over-fetching and under-fetching?',
  },
  {
    id: 'contract',
    level: 'advanced',
    question: 'Your API is used by a web app, two mobile apps and a partner company. How do you keep it from breaking them?',
    spokenAnswer:
      'Treat the API as a contract. I describe it in OpenAPI, so every client knows the paths, fields and errors, and clients or tests can be generated from it. I return a chosen response shape instead of database rows, so internal changes do not leak out. Changes are additive by default: new optional fields and new endpoints are fine, while removing or renaming a field, or changing its type or meaning, is a breaking change. Breaking changes need a new version and a period where both versions run, because old mobile app versions stay installed for months. In CI I check that the code and the contract still match.',
    explanation:
      'মূল শব্দ: contract, OpenAPI, row না বেছে নেওয়া আকার, শুধু যোগ করা নিরাপদ, ভাঙা বদলে version আর দুটো একসাথে চালানো। Version আর schema evolution-এর বিস্তারিত পরের lesson-গুলোতে।',
    followUp: 'Is adding a new value to an enum field a breaking change?',
  },
];
