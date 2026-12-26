import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-write-skew',
    level: 'beginner',
    question: 'What is write skew? Give an example.',
    spokenAnswer:
      'Write skew is a race where two transactions read the same data, each checks a rule, and then each writes a different row. Each transaction alone would keep the rule, but together they break it. For example, a shop must always have at least one active owner. Two owners remove themselves at the same time. Both count two active owners, both decide it is fine, and each deactivates their own row. No row is written twice, so nothing conflicts, and the shop ends up with zero owners.',
    explanation:
      'দুজন একই data পড়ে নিয়ম যাচাই করে, তারপর আলাদা row লেখে; একা চললে ঠিক, একসাথে ভুল। উদাহরণ: শেষ owner, delivery slot-এর সীমা, hotel room।',
    followUp: 'How is it different from a lost update?',
  },
  {
    id: 'why-si-misses',
    level: 'intermediate',
    question: 'Why does snapshot isolation not prevent write skew, even though it prevents lost updates in PostgreSQL?',
    spokenAnswer:
      'Snapshot isolation only checks write-write conflicts: if two concurrent transactions write the same row, the second one to commit is aborted. That catches a lost update, because both write the same row. In write skew the transactions read the same rows but write different rows, so there is no write-write conflict. Each one made its decision from a snapshot that was true when it started but is no longer true when it commits, and the database does not check that.',
    explanation:
      'Snapshot isolation শুধু একই row-এ দুটো লেখা ধরে। Write skew-এ লেখার row আলাদা। যা পড়েছিল তা commit-এর সময় সত্য কিনা, সেটা যাচাই হয় না।',
    followUp: 'What would the database have to track to catch it?',
  },
  {
    id: 'phantom',
    level: 'intermediate',
    question: 'What is a phantom, and why does SELECT FOR UPDATE not help with it?',
    spokenAnswer:
      'A phantom is when a write in one transaction changes the result of a search query in another transaction, usually by inserting a row that matches the search. The typical pattern is: check that no booking exists for this room and these dates, then insert one. If both transactions find zero rows, there is nothing to lock, because SELECT FOR UPDATE only locks rows it actually returns. So both insert, and the room is double booked. FOR UPDATE works only when the decision is based on rows that already exist. MySQL InnoDB is a partial exception, since in repeatable read it takes gap locks on an indexed range.',
    explanation:
      'অন্যজনের নতুন row খোঁজার ফল বদলায়। খোঁজায় 0 row এলে FOR UPDATE কিছু lock করে না। আগে থেকে থাকা row-এর সিদ্ধান্তেই FOR UPDATE খাটে; MySQL-এর gap lock ব্যতিক্রম।',
    followUp: 'How does MySQL’s next-key locking change this, and what does it cost?',
  },
  {
    id: 'hotel-design',
    level: 'intermediate',
    question: 'How would you prevent double booking of a hotel room in PostgreSQL?',
    spokenAnswer:
      'The cleanest way is an exclusion constraint: with the btree_gist extension, I add a constraint that no two rows may have the same room id and overlapping date ranges, using daterange of check-in and check-out with the overlap operator. The database then enforces the rule for every write, including concurrent ones, and the second insert fails with error 23P01, which the app turns into a "room not available" message. If the database had no such constraint, I would materialize the conflict with one row per room per night and lock those rows with SELECT FOR UPDATE before checking, or run the booking in serializable isolation with retries.',
    explanation:
      'PostgreSQL-এ exclusion constraint (room =, daterange &&), error 23P01। না থাকলে room-night row lock, নয়তো serializable আর retry।',
    followUp: 'Why is the date range half-open, and why does that matter for back-to-back stays?',
  },
  {
    id: 'slot-limit',
    level: 'advanced',
    question: 'A delivery slot allows at most three orders. Orders are inserted after counting existing orders. How do you make this safe under concurrency, and how do you choose between the options?',
    spokenAnswer:
      'Counting then inserting is write skew, because the new orders are new rows. I would materialize the conflict: keep a slot row with booked and capacity, and inside the same transaction run an atomic update that increments booked only where booked is below capacity. If it changes one row, I insert the order; if zero, the slot is full. Now the conflict is on one row, so it becomes an ordinary lost-update case handled by row locks, with no retries. Serializable isolation would also work without the extra table, but a popular slot causes many aborts and retries, roughly one over one minus the abort rate in extra work. An advisory lock per slot is another option, but every code path must remember to take it.',
    explanation:
      'Slot row-এ শর্তসহ atomic counter: সংঘাত এক row-এ, retry নেই। Serializable-ও চলে কিন্তু hot slot-এ abort বেশি। Advisory lock-এ সব code path-কে মনে রাখতে হয়।',
    followUp: 'What happens to the counter when an order is cancelled or the transaction rolls back?',
  },
  {
    id: 'trigger-trap',
    level: 'advanced',
    question: 'A teammate enforces a multi-row rule with a trigger that counts rows before insert. Is that safe? What do you recommend?',
    spokenAnswer:
      'Not by itself. The trigger runs inside the inserting transaction and its count query sees the same snapshot, so two concurrent inserts can both pass the check, which is the same write skew. Triggers are safe only if they take a lock, such as locking a parent row or an advisory lock, before counting, or if the database runs at serializable. My recommendation is to use a real constraint when the rule fits one, like unique, partial unique or exclusion, because index-based constraints see concurrent writes. For counting rules I would lock a natural parent row or keep an atomic counter, and add a test that runs two transactions concurrently to prove it.',
    explanation:
      'Trigger-এর count-ও একই snapshot দেখে, তাই lock ছাড়া একই race। পারলে constraint; গোনার নিয়মে parent row lock বা atomic counter; আর concurrency test।',
    followUp: 'How would you write a test that reliably reproduces this race?',
  },
];
