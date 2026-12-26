import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What are normalization and denormalization, and why would you choose either?',
    spokenAnswer:
      'Normalization means organizing data so each fact is stored in exactly one place and everything else refers to it by id. It prevents anomalies: you cannot update one copy and forget another, deleting a row does not lose unrelated facts, and you can store an entity before anything refers to it. Denormalization is deliberately storing copies or precomputed results, like a review count on the product row, to make reads cheaper. You pay for it with extra writes and the job of keeping copies in sync. I start normalized and denormalize only where a measured read cost justifies it.',
    explanation:
      'Normalization: প্রতিটা তথ্য এক জায়গায়, anomaly নেই। Denormalization: পড়া সস্তা করতে copy বা আগে-হিসাব রাখা, দাম বাড়তি লেখা আর মিলিয়ে রাখা। শুরু normalized, মাপের পরে denormalize।',
    followUp: 'Give an example of each anomaly.',
  },
  {
    id: 'normal-forms',
    level: 'intermediate',
    question: 'Explain first, second and third normal form with an example.',
    spokenAnswer:
      'First normal form means every cell holds a single value, so a comma-separated list of categories breaks it; you move it into a junction table. Second normal form applies to composite keys: every non-key column must depend on the whole key, so a product description in an order items table keyed by order id and product id breaks it, because it depends only on the product. Third normal form says non-key columns must not depend on other non-key columns, so a seller phone in the products table breaks it, because it depends on seller id. The short rule is: every column depends on the key, the whole key, and nothing but the key.',
    explanation:
      '1NF: এক ঘরে এক মান। 2NF: composite key হলে পুরো key-এর ওপর নির্ভর। 3NF: সাধারণ column আরেক সাধারণ column-এর ওপর নির্ভর করবে না। সূত্র: key, পুরো key, আর key ছাড়া কিছু না।',
    followUp: 'Is it ever acceptable to store data in a JSON column that violates first normal form?',
  },
  {
    id: 'counter',
    level: 'intermediate',
    question: 'How would you show the average rating of a product with 50,000 reviews on a page that gets 200 views per second?',
    spokenAnswer:
      'Computing AVG and COUNT on every view would read about ten million rows per second, so I would store review_count and rating_sum on the product row and compute the average from those. I would update them in the same transaction as the review insert, using atomic increments like review_count = review_count + 1 so concurrent writes are not lost. If the product gets very hot and many reviews hit the same row, I would switch to a background worker or a queue that batches the updates, accepting a few seconds of staleness. Either way I would keep a periodic job that recounts from the reviews table and fixes any drift.',
    explanation:
      'প্রতিবার হিসাবে সেকেন্ডে এক কোটি row। তাই product-এ count আর sum, একই transaction-এ atomic increment দিয়ে। খুব গরম হলে worker বা queue দিয়ে একসাথে। সাথে পুনর্গণনার কাজ।',
    followUp: 'What happens if you read the count, add one in the application and write it back?',
  },
  {
    id: 'snapshot',
    level: 'beginner',
    question: 'Should an order item store the product price, or look it up from the products table?',
    spokenAnswer:
      'It should store the price, name and any discount at the moment of purchase. That is not really denormalization, because it is a different fact: what the customer paid on that date, which must never change. If the invoice joined to the current product price, a later price change would silently change past invoices and refunds. The same goes for the delivery address on an order. I would still keep the product id, so we can link back to the product.',
    explanation:
      'কেনার মুহূর্তের দাম, নাম, ছাড় রাখো। এটা snapshot, আলাদা তথ্য, কখনো বদলাবে না। JOIN করলে দাম বদলে পুরোনো invoice আর refund বদলে যায়। ঠিকানাও তাই। product_id-ও রাখো।',
    followUp: 'How do you decide if a duplicated field is a snapshot or a denormalized copy?',
  },
  {
    id: 'sync',
    level: 'advanced',
    question: 'What are the ways to keep denormalized data in sync, and what are their trade-offs?',
    spokenAnswer:
      'If the copy lives in the same database, the safest way is to update it in the same transaction as the source, so both change or neither does; the cost is heavier writes and contention on hot rows. Updating it in a separate statement from application code is the weakest option, because a crash between the two leaves permanent drift. A background worker or a change stream can update copies asynchronously, which keeps writes light and can repair itself if it recomputes from the source, but readers see stale values for a while. Database features like materialized views refresh on demand or on a schedule. Whatever I choose, I treat the copy as derived data and keep a job that recomputes it from the system of record and alerts on mismatches.',
    explanation:
      'একই database-এ হলে একই transaction (নিরাপদ, কিন্তু লেখা ভারী)। আলাদা statement সবচেয়ে দুর্বল। Worker বা change stream: লেখা হালকা, কিছুক্ষণ পুরোনো। Materialized view refresh। সবসময় পুনর্গণনা আর সতর্কতা।',
    followUp: 'How would this change if the copy lived in a different database or a search index?',
  },
  {
    id: 'sharding',
    level: 'advanced',
    question: 'Why does denormalization become more common after a database is sharded?',
    spokenAnswer:
      'After sharding, related rows can live on different machines, so a join may need to talk to several shards and combine results in the application, which is slow and complex. A common workaround is to copy the fields a query needs onto the rows that live together, for example storing the seller name with each product on the product shard, or keeping a separate read model keyed the way the query looks things up. The trade-off is the same as before, but harder: the copies span machines, so they are usually kept in sync asynchronously and must be rebuildable from the source.',
    explanation:
      'Shard-এর পর সম্পর্কিত row আলাদা machine-এ; JOIN-এ কয়েকটা shard ডেকে app-এ জোড়া, ধীর আর জটিল। তাই দরকারি field copy বা আলাদা read model। Copy machine জুড়ে, তাই সাধারণত পরে মিলানো, আর আবার বানানোর ব্যবস্থা লাগে।',
    followUp: 'What is a read model in CQRS, and how is it related to this?',
  },
];
