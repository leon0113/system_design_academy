import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'difference',
    level: 'beginner',
    question: 'What is the main difference between a relational database and a document database?',
    spokenAnswer:
      'A relational database stores data in tables with a fixed set of columns. Each fact lives in one place, and rows point to each other with foreign keys, so to read a whole object you join several tables. A document database stores everything about one thing, like an order with its items, together in one JSON-like document. That makes reading the whole object a single lookup and maps closely to objects in code, but data that is shared between many documents is either copied, which makes updates harder, or referenced by id, which pushes the join into the application.',
    explanation:
      'Relational: table, প্রতিটা তথ্য এক জায়গায়, foreign key আর JOIN। Document: একটা জিনিস একটা document-এ, এক lookup-এ পুরোটা। দাম: ভাগের তথ্য copy করলে বদল কঠিন, id রাখলে জোড়া app-এ।',
    followUp: 'When would reading an embedded document be slower than a join?',
  },
  {
    id: 'nosql-meaning',
    level: 'beginner',
    question: 'What does NoSQL mean, and is it one kind of database?',
    spokenAnswer:
      'NoSQL is an umbrella name for databases that are not relational. It started as a hashtag for a meetup and is now read as "not only SQL". It is not one technology: it covers document stores like MongoDB, key-value stores like Redis or DynamoDB, wide-column stores like Cassandra and graph databases like Neo4j. They solve very different problems, so "use NoSQL" is not a decision until you say which kind and for which workload.',
    explanation:
      'NoSQL একটা ছাতা নাম: document, key-value, wide-column, graph। একেকটা একেক সমস্যার জন্য, তাই "কোনটা আর কেন" না বললে সিদ্ধান্ত হয় না।',
    followUp: 'Which of those families would you use for user sessions, and why?',
  },
  {
    id: 'mismatch',
    level: 'intermediate',
    question: 'What is the object-relational impedance mismatch, and how do ORMs help or hurt?',
    spokenAnswer:
      'Application code works with nested objects, while a relational database returns flat rows. A join of an order with its items returns one row per item with the order columns repeated, and someone has to fold that back into an object. ORMs such as Prisma or TypeORM do this translation and save a lot of boilerplate. The risk is that they hide the queries: lazy loading a relation inside a loop sends one query per item, the N plus one problem, so you still need to know what SQL is being sent and ask for related data up front.',
    explanation:
      'Code-এ nested object, database-এ সমতল row; অনুবাদের কাজটাই mismatch। ORM কাজ কমায়, কিন্তু query লুকায়: loop-এ সম্পর্ক পড়লে N+1। তাই পাঠানো SQL দেখতে জানতে হয়।',
    followUp: 'How would you find N plus one queries in a running Node.js app?',
  },
  {
    id: 'denormalized-copy',
    level: 'intermediate',
    question: 'In a document model, you copy the seller name into every order. What problems can this cause?',
    spokenAnswer:
      'When the seller renames, every document holding the copy has to be rewritten, which can be thousands of writes instead of one. In MongoDB an updateMany changes each document atomically but not the whole set, so a crash halfway leaves some documents with the old name and some with the new one, and the application has to detect and finish the job. The alternative is to store only the seller id and look the name up, which keeps one source of truth but needs an extra query or a lookup stage on every read. The right choice depends on how often the data changes versus how often it is read.',
    explanation:
      'নাম বদলে হাজার document লিখতে হয়; updateMany পুরোটা একসাথে না, তাই crash-এ মিশ্র নাম। বিকল্প id রাখা, তখন প্রতি পড়ায় বাড়তি query। বদল কত ঘনঘন আর পড়া কত বেশি, তা দেখে বাছো।',
    followUp: 'Is there any data where keeping the old copy is actually correct, for example in an order?',
  },
  {
    id: 'myths',
    level: 'intermediate',
    question: 'Someone says "NoSQL scales and SQL does not". How would you respond?',
    spokenAnswer:
      'It is partly true historically: some NoSQL systems were designed from the start to spread data over many machines. But a single well-tuned PostgreSQL server handles a lot of traffic, read replicas spread reads, and relational databases can be sharded too. MongoDB also has to be sharded with a well-chosen key to scale writes, and a bad key causes hot spots. Modern databases have also converged: PostgreSQL has JSONB and MongoDB has multi-document transactions since version 4.0. So I would choose by data model and access patterns first, and scale is usually a later and solvable problem.',
    explanation:
      'আংশিক সত্যি। PostgreSQL এক server-এ অনেক ভার নেয়, replica আর sharding-ও আছে; MongoDB-ও ভুল key-তে আটকায়। দুই দিক কাছাকাছি এসেছে (JSONB, MongoDB 4.0 transaction)। আগে data model আর query দেখে বাছো।',
    followUp: 'What would make you actually pick a database mainly for its scaling model?',
  },
  {
    id: 'choose-shop',
    level: 'advanced',
    question: 'Which database would you pick for an e-commerce platform, and how would you model products whose attributes differ by category?',
    spokenAnswer:
      'I would use a relational database like PostgreSQL as the system of record, because the data is highly connected: products belong to sellers, orders reference customers and products, and reviews reference both. Money and stock also need constraints and transactions, and reporting needs joins and aggregates. For category-specific attributes I would keep common fields as normal columns and put the varying ones in a JSONB column, with an index on the fields we filter by. Around it I would add Redis for sessions and caching and later a search engine for full-text search. I would choose MongoDB instead if the core entities were self-contained and mostly read as a whole, like articles in a CMS, or if the team was much stronger with it.',
    explanation:
      'মূল database PostgreSQL: data জড়ানো, টাকা আর stock-এ constraint ও transaction, report-এ JOIN। Category ভেদে বৈশিষ্ট্য JSONB-তে, দরকারি field-এ index। পাশে Redis আর পরে search। MongoDB, যদি জিনিসগুলো নিজে-সম্পূর্ণ হতো।',
    followUp: 'How would you query all phones with at least 8 GB of RAM in that design?',
  },
];
