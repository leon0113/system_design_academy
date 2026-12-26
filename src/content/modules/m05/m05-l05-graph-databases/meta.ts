import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l05-graph-databases',
  module: 'm05',
  title: 'Graph Database: সম্পর্ক ধরে হাঁটা',
  summary: 'Graph-এর vertex আর edge; property graph model (id, label, properties) আর দুটো relational table-এ তাকে রাখা, tail আর head-এ index; যেকোনো vertex-কে যেকোনোটার সাথে জোড়া, নতুন edge-এর ধরন migration ছাড়া; Cypher-এর pattern (CREATE, MATCH, -[:WITHIN*0..]->); একই প্রশ্ন SQL-এর WITH RECURSIVE দিয়ে, cycle আর depth-এর সীমা; hop প্রতি fan-out আর supernode; triple-store আর SPARQL-এর সংক্ষিপ্ত তুলনা; পুরোনো pointer-ভিত্তিক network model থেকে পার্থক্য; কখন graph database, কখন PostgreSQL-ই যথেষ্ট।',
  level: 'intermediate',
  prerequisites: ['m05-l04-query-languages', 'm05-l02-data-relationships'],
  recall: [
    { label: 'Declarative query কেন জেতে', lesson: 'm05-l04-query-languages', section: '2. Declarative কেন জেতে: চারটা কারণ' },
    { label: 'Junction table আর দুই দিকের প্রশ্ন', lesson: 'm05-l02-data-relationships', section: '4. Many-to-many: মাঝে একটা table' },
  ],
  minutes: 17,
  hasVideo: false,
};
