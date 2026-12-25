import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'why',
    level: 'beginner',
    question: 'Why do APIs paginate list endpoints?',
    spokenAnswer:
      'Because lists grow without limit. If GET products returns fifty thousand products of half a kilobyte each, that is twenty-five megabytes per request: slow on mobile, heavy on server memory and on the database, and the user only looks at the first twenty anyway. Pagination returns a small page plus a way to get the next one. The server should also enforce a maximum page size, so a client cannot ask for a million rows and undo the whole point.',
    explanation:
      'কারণ (তালিকা বাড়তেই থাকে), একটা হিসাব (25 MB), আর একটা নিয়ম (সর্বোচ্চ limit)।',
    followUp: 'What page size would you pick and why?',
  },
  {
    id: 'offset-vs-cursor',
    level: 'intermediate',
    question: 'Compare offset and cursor pagination.',
    spokenAnswer:
      'Offset pagination uses limit and offset, like page three of twenty. It is simple, lets you jump to any page and show page numbers. But the database must walk and discard all skipped rows, so deep pages get slower in proportion to the offset, and if items are inserted or deleted between requests, users see duplicates or miss items. Cursor pagination, also called keyset, returns a cursor that encodes the sort key of the last item, and the next query asks for items after that key using an index. Every page costs about the same, and inserts or deletes do not shift the results. The trade-off is that you cannot jump to page thirty-seven, and the sort key must be unique and indexed.',
    explanation:
      'দুটোর কাজের ধরন, offset-এর দুই সমস্যা (গভীর page, তালিকা সরে যাওয়া), cursor-এর লাভ, আর তার দাম (লাফানো যায় না, unique sort key আর index)।',
    followUp: 'How would you support a "previous page" button with cursors?',
  },
  {
    id: 'implement',
    level: 'intermediate',
    question: 'How would you implement cursor pagination for products sorted by newest first?',
    spokenAnswer:
      'I sort by created_at descending and id descending, so the order is unique, and I create an index on those two columns. The first page is just ORDER BY with LIMIT. For the next page the query is WHERE (created_at, id) is less than the last seen pair, same ORDER BY, same LIMIT. I fetch limit plus one rows: if the extra row exists, hasMore is true. The cursor is the last row’s created_at and id, encoded as base64url so clients treat it as opaque. The server validates the cursor and returns 400 if it is invalid, caps the limit, and keeps the same filters and sort for the whole walk.',
    explanation:
      'Unique sort (created_at, id), দুটো নিয়ে index, tuple comparison, limit + 1, opaque cursor, যাচাই আর সর্বোচ্চ limit।',
    followUp: 'How would the same query look in MongoDB?',
  },
  {
    id: 'count',
    level: 'intermediate',
    question: 'The product team wants "showing 1–20 of 1,284,532 results". What is the problem and what would you do?',
    spokenAnswer:
      'An exact count usually means the database has to count every matching row, which on a large filtered table can cost more than the page itself, on every request. I would ask whether exact matters. Often an estimate is fine, like "about 1.2 million", from the database’s statistics, or a count cached for a few minutes. For filtered searches I might cap it, showing "10,000+" beyond a limit. Many products with cursor pagination show no total at all, only whether there is more.',
    explanation:
      'COUNT(*) দামি, প্রতিটা request-এ। উপায়: আনুমানিক সংখ্যা, কয়েক মিনিটের cache, "10,000+" সীমা, বা মোট সংখ্যা না দেখানো।',
    followUp: 'How does search engine style pagination avoid this?',
  },
  {
    id: 'consistency',
    level: 'advanced',
    question: 'Does cursor pagination give a perfectly consistent view of the list?',
    spokenAnswer:
      'Not completely. It guarantees no duplicates and no skips relative to the sort order, because each page starts strictly after the last seen key. But it is not a snapshot. Items inserted after the user passed that point will not appear in this walk, items updated so their sort key moves can appear twice or not at all, and a deleted item simply disappears. If you sort by a field that changes, like price or popularity, those effects are more visible. If you truly need a snapshot, for example an export, you can paginate within one database transaction or snapshot, or record a fixed upper bound like created_at at the start of the walk.',
    explanation:
      'Cursor duplicate আর skip থামায়, কিন্তু snapshot না। বদলানো sort key-তে সমস্যা থাকে। দরকার হলে শুরুতে একটা সীমা ঠিক করো, বা একটা snapshot-এর ভেতরে পড়ো।',
    followUp: 'How would you paginate a list sorted by number of likes?',
  },
  {
    id: 'shapes',
    level: 'beginner',
    question: 'What does a good paginated response look like?',
    spokenAnswer:
      'A data array with the items, and paging information: for cursor pagination a next cursor, or null on the last page, and a hasMore flag; for offset pagination the page, the limit and maybe a total if it is cheap. Some APIs put the next link in an HTTP Link header instead, like GitHub does with rel next. Stripe uses a has_more flag and a starting_after parameter with the last object’s ID. In GraphQL the common pattern is the connection shape, with edges, a cursor per edge and pageInfo with hasNextPage and endCursor. Whatever the shape, it should be the same across all list endpoints.',
    explanation:
      'data + পরের পথ (nextCursor বা Link header) + hasMore। কয়েকটা বাস্তব উদাহরণ, আর সবচেয়ে জরুরি: সব list endpoint-এ একই আকার।',
    followUp: 'Should the client build the next URL itself or follow a link from the server?',
  },
];
