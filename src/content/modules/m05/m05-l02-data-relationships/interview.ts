import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'three-kinds',
    level: 'beginner',
    question: 'Explain one-to-many, many-to-one and many-to-many relationships with examples, and how each is stored in a relational database.',
    spokenAnswer:
      'One-to-many means one owner has many parts, like an order with its items; the child table stores the owner id as a foreign key. Many-to-one is the same link seen from the many side, but usually means many rows refer to a shared entity, like many customers in one district; each row stores the shared entity id instead of copying its name. Many-to-many means both sides have many, like customers and wishlist products; you add a junction table where each row is a pair of ids, with a composite primary key and an index for the reverse direction.',
    explanation:
      'One-to-many: অংশের table-এ মালিকের id। Many-to-one: অনেকে একটা ভাগের জিনিস দেখায়, নাম না রেখে id। Many-to-many: junction table, composite primary key আর উল্টো দিকে index।',
    followUp: 'Why does the junction table need an extra index on the second column?',
  },
  {
    id: 'embed-or-ref',
    level: 'intermediate',
    question: 'In MongoDB, how do you decide whether to embed related data or reference it?',
    spokenAnswer:
      'I ask three questions. Does the related data belong only to this parent? Is the number of items small and bounded? Is it almost always read together with the parent? If all three are yes, like items in an order or a few addresses on a user, I embed. If the data is shared by many parents, changes often, or can grow without limit, like reviews on a product or a seller referenced by thousands of products, I store it in its own collection with the parent id and index that field. Unbounded arrays are the classic mistake, because documents have a 16 megabyte limit and large documents make every read and write slower.',
    explanation:
      'তিন প্রশ্ন: শুধু এই মালিকের? অল্প আর সীমিত? সবসময় একসাথে পড়া? তিনটাতেই হ্যাঁ হলে embed। ভাগের, ঘনঘন বদলানো বা সীমাহীন হলে আলাদা collection, মালিকের id আর index। সীমাহীন array বড় ভুল।',
    followUp: 'Would you store an array of review ids inside the product document?',
  },
  {
    id: 'ids',
    level: 'beginner',
    question: 'Why store a district id instead of the district name in the customer record?',
    spokenAnswer:
      'Because anything meaningful to humans eventually changes, and if it is copied everywhere, every copy has to change. With an id from a fixed list you get consistent spelling, no ambiguity between places with the same name, a single place to rename, easy translation because the list can hold names in several languages, and better queries because the list can also know which division the district belongs to. The id itself has no meaning, so it never needs to change. The cost is a join or lookup, which for a small list can be done in application memory.',
    explanation:
      'মানুষের কাছে অর্থপূর্ণ জিনিস বদলায়, copy থাকলে সব জায়গায় বদলাতে হয়। Id-তে এক বানান, দ্ব্যর্থতা নেই, এক জায়গায় বদল, অনুবাদ, বিভাগ ধরে খোঁজ। দাম একটা lookup, ছোট তালিকা app-এ রাখা যায়।',
    followUp: 'When would you deliberately store the name as well as the id?',
  },
  {
    id: 'connected',
    level: 'intermediate',
    question: 'A team picked a document database because their data looked like a tree. A year later it is painful. What usually happened?',
    spokenAnswer:
      'Data tends to become more connected as features are added. The first version may really be a tree, like customer, orders and items. Then come sellers with their own pages, reviews that reference both products and customers, wishlists, recommendations and categories. Each feature adds a many-to-one or many-to-many link. In a document database those links are either copied, which makes updates spread across many documents, or referenced, which moves joins into application code with extra round trips. So when choosing, I look at where the product is likely to go, not only at the first version of the data.',
    explanation:
      'Feature বাড়লে data জাল হয়: seller, review, wishlist, category প্রতিটা নতুন সম্পর্ক। Document-এ সেগুলো হয় copy (বদল অনেক জায়গায়), নয় reference (জোড়া app-এ)। তাই এক বছর পরের data দেখে বাছো।',
    followUp: 'How would you migrate such a system gradually without stopping it?',
  },
  {
    id: 'schema-read-write',
    level: 'intermediate',
    question: 'What is the difference between schema-on-write and schema-on-read? Is a document database really schemaless?',
    spokenAnswer:
      'With schema-on-write the database knows the structure and rejects writes that do not match, like a relational table with typed and not-null columns. With schema-on-read the database accepts any shape and the reading code interprets it. Document databases are not really schemaless; the schema is implicit in the code that reads the documents. It is similar to static versus dynamic typing. When changing the shape, schema-on-write needs a migration, while schema-on-read lets you write the new shape immediately but the code must handle old documents until they are rewritten. Schema-on-read fits heterogeneous data or data whose shape is controlled by external systems; schema-on-write fits records that should all look the same.',
    explanation:
      'Schema-on-write: database লেখার সময় যাচাই করে। Schema-on-read: যেকোনো আকার নেয়, code পড়ার সময় বোঝে। "Schemaless" ভুল নাম, schema code-এ লুকানো। নানা আকারের বা বাইরের data-তে read, একই আকারের record-এ write।',
    followUp: 'How can you get database-side validation in MongoDB?',
  },
  {
    id: 'big-migration',
    level: 'advanced',
    question: 'You must split a name column into first and last name on a PostgreSQL table with 200 million rows, with no downtime. How do you do it?',
    spokenAnswer:
      'Adding nullable columns is a fast, metadata-only change in PostgreSQL, so I add first_name and last_name first. Then I deploy code that writes both the old and new columns, and reads the new columns falling back to splitting the old one when they are null. Next I backfill in small batches, for example ten thousand rows by primary key range per transaction, with a pause between batches so I do not create long locks, huge replication lag or a burst of dead rows. When the backfill is done and verified, I switch reads to the new columns only, stop writing the old column, and finally drop it in a later release. Each step can be rolled back on its own.',
    explanation:
      'আগে nullable column যোগ (প্রায় সাথে সাথে)। Code দুই জায়গায় লেখে, পড়ে নতুন থেকে, না থাকলে পুরোনোটা ভাঙে। তারপর ছোট ছোট ভাগে backfill, মাঝে বিরতি। শেষে শুধু নতুন column পড়া, পরের release-এ পুরোনো column বাদ।',
    followUp: 'Why not run one UPDATE over all 200 million rows at night?',
  },
];
