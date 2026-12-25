import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l01-rest-api',
  module: 'm03',
  title: 'REST API Design',
  summary: 'Server যখন HTML না দিয়ে data দেয়: API আর service, কেন database সরাসরি খোলা হয় না, API-র তিন রকম client; REST কী (resource, URL, method, status, stateless, cache) আর কী না; resource-এর নাম, collection আর একটা item, nested URL কতদূর; filter, sort আর query parameter; CRUD-এর বাইরের কাজ (cancel); PUT বনাম PATCH, 201 আর Location; একই আকারের error (problem details), validation; database row না, বেছে নেওয়া আকার; HATEOAS আর REST-এর স্তর; SOAP আর কাজের নামে endpoint; OpenAPI দিয়ে চুক্তি; বেশি request বনাম বেশি data।',
  level: 'beginner',
  prerequisites: ['m02-l04-http-basics'],
  recall: [
    { label: 'HTTP method, safe আর idempotent', lesson: 'm02-l04-http-basics', section: '2. Method: কী করতে চাও' },
    { label: 'Status code', lesson: 'm02-l04-http-basics', section: '3. Status code: কী হলো' },
  ],
  minutes: 16,
  hasVideo: false,
};
