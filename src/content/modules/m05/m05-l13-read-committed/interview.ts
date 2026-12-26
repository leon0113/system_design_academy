import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-rc',
    level: 'beginner',
    question: 'What does the read committed isolation level guarantee?',
    spokenAnswer:
      'Two things. First, no dirty reads: a transaction only sees data that has been committed, so it never sees half of another transaction’s writes or values that are later rolled back. Second, no dirty writes: a transaction cannot overwrite a row that another transaction has written but not yet committed; it waits for that transaction to finish. It is the default in PostgreSQL, Oracle and SQL Server.',
    explanation:
      'দুটো নিশ্চয়তা: dirty read নেই (শুধু commit হওয়া data), dirty write নেই (অসমাপ্ত লেখার ওপর লেখা যায় না, অপেক্ষা করতে হয়)। PostgreSQL, Oracle, SQL Server-এর default।',
    followUp: 'What is the default in MySQL InnoDB?',
  },
  {
    id: 'dirty-write-example',
    level: 'beginner',
    question: 'Give an example of a dirty write and explain why it is harmful.',
    spokenAnswer:
      'Two people buy the last item at the same time, and buying needs two writes: the item’s buyer field and the invoice. Without protection, Alice writes the buyer, Bob overwrites the buyer, Bob writes the invoice, then Alice overwrites the invoice. The item goes to Bob but the invoice goes to Alice. Each transaction was correct on its own, but their writes got mixed. Read committed prevents this with row-level write locks held until commit, so Bob waits at his first write until Alice finishes.',
    explanation:
      'শেষ product, দুটো লেখা (buyer, invoice)। Lock ছাড়া দুজনের লেখা মিশে product একজনের, invoice আরেকজনের। Row lock commit পর্যন্ত থাকায় Bob প্রথম লেখাতেই অপেক্ষা করে।',
    followUp: 'Is a lost update on a counter also a dirty write?',
  },
  {
    id: 'implement',
    level: 'intermediate',
    question: 'How do databases implement read committed internally?',
    spokenAnswer:
      'For dirty writes, almost every database uses row-level locks: to modify a row a transaction must take its write lock and hold it until commit or abort. For dirty reads there are two options. One is read locks: a reader briefly takes the same lock, so it waits while a writer holds it. That works but a long write blocks all readers, which hurts latency and can exhaust the connection pool. The common approach is to keep the old committed value next to the new uncommitted one, and give readers the old value until the writer commits. That way readers never wait for writers. PostgreSQL, Oracle and MySQL work like this; SQL Server uses locks by default unless read committed snapshot is enabled.',
    explanation:
      'Dirty write: row lock, commit পর্যন্ত। Dirty read: read lock (লম্বা লেখা সব পড়া আটকায়) বনাম পুরোনো commit হওয়া মান রাখা (পড়া কখনো অপেক্ষা করে না)। বেশিরভাগ database দ্বিতীয়টা; SQL Server default-এ প্রথমটা।',
    followUp: 'What is the storage cost of keeping old values, and when does it become a problem?',
  },
  {
    id: 'deadlock',
    level: 'intermediate',
    question: 'What is a deadlock, how does the database handle it, and how do you reduce them?',
    spokenAnswer:
      'A deadlock happens when two transactions each hold a lock the other needs, for example one locks product 7 then wants product 9, while the other locks 9 then wants 7. Neither can continue. The database keeps a wait-for graph, and when it finds a cycle it aborts one transaction, which in PostgreSQL returns error 40P01; PostgreSQL only checks after waiting deadlock_timeout, one second by default. To reduce deadlocks, take locks in a consistent order, for example sort product ids before updating, keep transactions short, and avoid network calls inside them. Because some deadlocks still happen, the application should retry on 40P01 with backoff.',
    explanation:
      'দুজন দুজনের lock-এর জন্য অপেক্ষা। Database wait-for graph-এ চক্র পেলে একটাকে abort করে (40P01), PostgreSQL deadlock_timeout-এর পর খোঁজে। কমাতে: একই ক্রমে lock (id সাজানো), ছোট transaction, ভেতরে network call না; তবু retry রাখো।',
    followUp: 'How would you lock two bank accounts for a transfer without deadlocks?',
  },
  {
    id: 'not-prevented',
    level: 'intermediate',
    question: 'Which concurrency problems are still possible under read committed?',
    spokenAnswer:
      'The main ones are lost updates and read skew. A lost update happens with read-modify-write in the application: two transactions read the same value, and the second write lands after the first commits, so it is not a dirty write and nothing blocks it. Read skew happens because each statement sees the latest committed data: if a report reads two accounts in two statements while a transfer commits between them, it can see a total that never existed. Fixes are atomic updates or explicit locks for lost updates, and snapshot isolation for consistent reads.',
    explanation:
      'Lost update (দ্বিতীয় লেখা আসে commit-এর পরে, তাই আটকায় না) আর read skew (দুই statement দুই মুহূর্তের commit হওয়া data দেখে)। সমাধান atomic UPDATE বা lock, আর snapshot isolation।',
    followUp: 'Why is UPDATE … SET stock = stock - 1 WHERE stock > 0 safe under read committed in PostgreSQL?',
  },
  {
    id: 'hot-row',
    level: 'advanced',
    question: 'During a flash sale, checkouts on one product slow to a crawl even though the database CPU is low. What is happening and what would you do?',
    spokenAnswer:
      'All checkouts update the same stock row, so they queue on its write lock, which is held until each transaction commits. Throughput on that row is roughly one second divided by how long each transaction holds the lock: at 5 milliseconds that is about 200 per second, but if the transaction also calls the payment gateway for 300 milliseconds it drops to about 3. CPU is low because everyone is waiting, not working. First I would shrink the lock time: do the stock update last, right before commit, and move external calls out of the transaction. I would set a lock timeout so requests fail fast instead of piling up. If that is still not enough, I would change the design, for example split the stock into several rows or put purchases through a queue.',
    explanation:
      'সবাই একই row-এর lock-এর লাইনে; ক্ষমতা ≈ 1 s ÷ lock ধরে রাখার সময় (5 ms-এ 200/s, 300 ms-এর payment call থাকলে ≈ 3/s)। CPU কম কারণ সবাই অপেক্ষায়। Lock সময় কমাও (update শেষে, network call বাইরে), lock_timeout, তারপর design বদল (stock ভাগ, queue)।',
    followUp: 'How would you detect lock waits in PostgreSQL in production?',
  },
];
