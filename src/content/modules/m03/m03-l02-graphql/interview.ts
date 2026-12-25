import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What is GraphQL and how is it different from REST?',
    spokenAnswer:
      'GraphQL is a query language for APIs with a typed schema. Instead of many endpoints that each return a fixed shape, there is usually one endpoint, and the client sends a query that lists exactly the fields it needs, including related objects. The server checks the query against the schema and runs a resolver for each field, then returns JSON in the same shape as the query. Compared to REST, it removes most over-fetching and under-fetching, which helps mobile clients and pages that combine many resources. The costs are that HTTP caching is harder, the server must protect itself from expensive queries, and resolvers can cause N+1 database queries if you are not careful.',
    explanation:
      'সংজ্ঞা, একটা endpoint আর client-এর বাছাই, schema আর resolver, তারপর লাভ আর দাম। "GraphQL সবসময় ভালো" বলো না।',
    followUp: 'When would you still choose REST?',
  },
  {
    id: 'nplus1',
    level: 'intermediate',
    question: 'What is the N+1 problem in GraphQL and how do you solve it?',
    spokenAnswer:
      'Resolvers run per object. If a query asks for 50 products and each product resolves its seller with its own database query, you get one query for the list and 50 more for the sellers. That is N plus one. It wastes database connections and, once the pool is busy, it adds latency for everyone. The standard fix is a DataLoader: within one request, it collects all the seller ids asked for in the same tick and loads them with one batched query, like WHERE id IN, then hands each resolver its row. It also caches by id within the request. You create a new loader per request, so data never leaks between users.',
    explanation:
      'কারণ (resolver per object), সংখ্যা (1 + N), ক্ষতি (connection pool), সমাধান (একসাথে জমিয়ে একটা query), আর একটা সতর্কতা (প্রতি request-এ নতুন loader)।',
    followUp: 'Can the same problem happen in a REST API?',
  },
  {
    id: 'security',
    level: 'intermediate',
    question: 'How do you protect a public GraphQL API from expensive queries?',
    spokenAnswer:
      'Because one request can ask for a huge nested tree, request-based rate limiting is not enough. I would limit query depth and compute a cost before execution, for example by multiplying list sizes, and reject anything above a budget. I would cap list arguments like first at a maximum. I would set a timeout on execution. For my own apps I would use persisted queries, where the server only runs queries it already knows by hash, which also helps caching. I would consider disabling introspection in production for private APIs, and I would do authorization in the resolvers or a layer below them, field by field, not only at the endpoint.',
    explanation:
      'Depth, cost, first-এর সর্বোচ্চ, timeout, persisted query, introspection, আর field-ভিত্তিক অনুমতি। Rate limit-কে cost অনুযায়ী করার কথাও বলা যায়।',
    followUp: 'How would you rate limit a GraphQL API fairly?',
  },
  {
    id: 'caching',
    level: 'intermediate',
    question: 'How does caching work with GraphQL?',
    spokenAnswer:
      'HTTP caching is harder because queries usually go as POST to a single URL, and every query has a different shape, so a CDN cannot build a cache key from the URL. There are three levels to work with. On the client, libraries like Apollo or Relay keep a normalized cache by type and id, so data fetched by one query can fill another screen. On the network, persisted queries let you send a hash with GET, which a CDN can cache for public data. On the server, resolvers can use a data cache like Redis, and DataLoader caches within a request.',
    explanation:
      'তিন স্তর: client-এর normalized cache, persisted query দিয়ে HTTP cache, server-এর ভেতরের cache। Cache lesson-গুলো M06-এ।',
    followUp: 'Why does a normalized client cache need a stable id on every object?',
  },
  {
    id: 'errors',
    level: 'intermediate',
    question: 'How are errors handled in GraphQL compared to REST?',
    spokenAnswer:
      'In REST the status code carries the outcome. In GraphQL a request that is valid usually returns HTTP 200, and the body has data and an errors array. If one resolver fails, that field becomes null and the error lists a message and the path to the field, while the rest of the data still arrives. That is a partial response. If the query itself is invalid, there is no data at all. So clients must always check the errors array, and monitoring has to count GraphQL errors, not only HTTP status codes. For expected business errors, many teams return them as typed results in the schema, for example an OutOfStock type, instead of putting them in errors.',
    explanation:
      'HTTP 200 + errors, partial response আর path, invalid query-তে data নেই, monitoring-এর ফাঁদ, আর ব্যবসার error-কে schema-র type বানানো।',
    followUp: 'Which HTTP status should a GraphQL server return when authentication fails?',
  },
  {
    id: 'choose',
    level: 'advanced',
    question: 'Your company has a web app, two mobile apps and a public partner API. Would you use GraphQL, REST or both?',
    spokenAnswer:
      'I would likely use both. For the web and mobile apps that my own teams build, GraphQL fits well: screens change often, each app needs different fields, and mobile networks are slow, so one request with exactly the needed data helps. I would use persisted queries for those apps, so the server only runs known queries. For the public partner API, I would use REST: partners expect it, it is easy to document with OpenAPI, HTTP caching and rate limiting are straightforward, and the cost of each request is predictable. Both can sit on the same domain services underneath, so business rules live in one place.',
    explanation:
      'নিজের client-দের জন্য GraphQL (persisted query সহ), বাইরের partner-দের জন্য REST, আর নিচে একই business layer। কারণগুলো নির্দিষ্ট করে বলো।',
    followUp: 'Where would a backend-for-frontend fit into this design?',
  },
];
