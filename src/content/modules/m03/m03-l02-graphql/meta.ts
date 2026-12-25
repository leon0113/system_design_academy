import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l02-graphql',
  module: 'm03',
  title: 'GraphQL',
  summary: 'REST-এ অনেক request বা অকাজের data-র সমস্যা থেকে: client নিজে বলে কোন field লাগবে; schema আর type, query, mutation, subscription; একটা endpoint; resolver আর একটা query কীভাবে চলে (parse, validate, execute); N+1 সমস্যা আর DataLoader; error আর partial response; cache কেন কঠিন, persisted query আর client-এর cache; গভীর query, cost limit, introspection আর field-ভিত্তিক অনুমতি; version ছাড়া schema বদলানো (@deprecated); কখন GraphQL, কখন REST।',
  level: 'intermediate',
  prerequisites: ['m03-l01-rest-api'],
  recall: [
    { label: 'Under-fetching আর over-fetching', lesson: 'm03-l01-rest-api', section: '14. অনেক ছোট request, না একটা বড়' },
    { label: 'REST-এর নিয়ম', lesson: 'm03-l01-rest-api', section: '4. REST কী, আর কী না' },
  ],
  minutes: 15,
  hasVideo: false,
};
