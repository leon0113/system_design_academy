import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'decl-vs-imp',
    level: 'beginner',
    question: 'What is the difference between a declarative and an imperative query?',
    spokenAnswer:
      'An imperative query tells the computer how to get the result step by step, like a loop that checks each row and adds totals into a map. A declarative query describes what result you want, such as the rows that match a condition, grouped and summed, and leaves the how to the database. SQL and the MongoDB aggregation pipeline are declarative. That lets the query optimizer choose indexes, join order and parallelism, and it lets the database improve without your queries changing.',
    explanation:
      'Imperative: ধাপে ধাপে কীভাবে। Declarative: কী চাই, কীভাবে তা database বাছে। SQL আর pipeline declarative; optimizer index, ক্রম আর ভাগ করে চালানো বাছে, query না বদলেই database উন্নত হতে পারে।',
    followUp: 'Can you name a declarative language you use in frontend work?',
  },
  {
    id: 'why-db',
    level: 'intermediate',
    question: 'Why is it usually better to aggregate in the database instead of in application code?',
    spokenAnswer:
      'Because the work happens next to the data. If I fetch two million orders to sum them in Node.js, I move hundreds of megabytes over the network and hold them in the app server memory, and I cannot use an index. If the database does the GROUP BY, it can read only the matching rows through an index and send back a few dozen result rows. It can also parallelize the scan across cores. The application should receive what it will display, not raw data to crunch.',
    explanation:
      'কাজ data-র কাছে হয়। সব এনে যোগ করলে শত MB network আর memory, index-এর লাভ নেই। Database-এ GROUP BY করলে index দিয়ে শুধু মেলা row, ফেরত অল্প কয়টা row, আর ভাগ করে চালানো যায়।',
    followUp: 'When would you still pull rows into the application?',
  },
  {
    id: 'sql-order',
    level: 'beginner',
    question: 'In what logical order does a SQL SELECT statement execute, and why does it matter?',
    spokenAnswer:
      'Logically it runs FROM and JOIN first, then WHERE to filter rows, then GROUP BY, then HAVING to filter groups, then SELECT to compute the output columns, then ORDER BY and finally LIMIT. That explains why you cannot use an aggregate like SUM in WHERE, because groups do not exist yet, and why a column alias from SELECT often cannot be used in WHERE. The actual physical plan the optimizer picks can be very different, and you see it with EXPLAIN.',
    explanation:
      'ধারণাগত ক্রম: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT। তাই WHERE-এ SUM চলে না, SELECT-এর alias WHERE-এ প্রায়ই চলে না। আসল plan আলাদা, দেখা যায় EXPLAIN দিয়ে।',
    followUp: 'What is the difference between WHERE and HAVING?',
  },
  {
    id: 'pipeline',
    level: 'intermediate',
    question: 'How does the MongoDB aggregation pipeline work, and how would you make one fast?',
    spokenAnswer:
      'Documents flow through a list of stages, and each stage takes the output of the previous one: $match filters, $group groups and computes sums or averages, $sort and $limit order and cut, $project reshapes, $lookup joins another collection and $unwind turns array elements into separate documents. To make it fast I put $match as early as possible on indexed fields, so the database reads only matching documents, then project away fields I do not need before heavy stages, and sort on an indexed field or after reducing the data.',
    explanation:
      'Document stage ধরে যায়, প্রতিটা আগেরটার output নেয়: $match, $group, $sort, $limit, $project, $lookup, $unwind। দ্রুত করতে $match শুরুতে index-ওয়ালা field-এ, ভারী stage-এর আগে অপ্রয়োজনীয় field বাদ, sort index-এ বা data কমানোর পরে।',
    followUp: 'What is the SQL equivalent of a $match that comes after a $group?',
  },
  {
    id: 'mapreduce',
    level: 'intermediate',
    question: 'What is MapReduce, and why did MongoDB move away from it?',
    spokenAnswer:
      'MapReduce is a model for processing data across many machines. A map function runs on each record and emits key and value pairs, the framework groups the values by key, and a reduce function combines the values for each key. Both functions must be pure, so the work can be split in any way, run anywhere and retried after failures. In MongoDB it was hard to use, because you write two coordinated JavaScript functions, and it gave the optimizer little room. The declarative aggregation pipeline does the same jobs more simply and faster, so mapReduce has been deprecated since MongoDB 5.0.',
    explanation:
      'Map প্রতিটা record থেকে (key, value), framework key ধরে দল, reduce প্রতিটা key-র value মেলায়। Pure হওয়ায় ভাগ, যেকোনো জায়গায় চালানো আর আবার চালানো যায়। MongoDB-তে লেখা কঠিন আর optimizer-এর সুযোগ কম, তাই 5.0 থেকে deprecated, pipeline ব্যবহার করো।',
    followUp: 'Why can a reduce function be applied to partial results from different machines?',
  },
  {
    id: 'orm',
    level: 'advanced',
    question: 'A dashboard built with an ORM became slow as data grew. How would you investigate and fix it?',
    spokenAnswer:
      'First I would turn on query logging to see the SQL the ORM actually sends, because ORMs hide it. Typical findings are fetching whole tables with findMany and then filtering and summing in JavaScript, N plus one queries inside loops, and selecting every column. I would push filtering and aggregation into the database with the ORM groupBy and aggregate features or with raw SQL, select only needed columns, and batch related lookups. Then I would run EXPLAIN on the remaining queries to check they use indexes, add a composite index such as seller id and date if needed, and measure before and after.',
    explanation:
      'আগে query log চালু করে আসল SQL দেখো। সাধারণ দোষ: findMany দিয়ে সব এনে JS-এ filter, loop-এ N+1, সব column। সমাধান: groupBy/aggregate বা raw SQL দিয়ে কাজ database-এ, দরকারি column, একসাথে আনা। তারপর EXPLAIN, দরকারে composite index, আগে-পরে মাপা।',
    followUp: 'How would you show the improvement to the team?',
  },
];
