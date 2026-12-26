import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-lag',
    level: 'beginner',
    question: 'What is replication lag, and what does eventual consistency mean?',
    spokenAnswer:
      'With asynchronous replication, the leader confirms a write before the followers have it, so a follower is always a little behind. That delay is replication lag. Usually it is a fraction of a second, but under heavy load, network problems or after a follower restarts it can grow to seconds or minutes. Eventual consistency means that if writes stop, all replicas will converge to the same state eventually, but it gives no bound on how long that takes or what you see in the meantime.',
    explanation:
      'Async-এ follower একটু পিছিয়ে, সেই দেরিই lag। সাধারণত millisecond, চাপে মিনিট। Eventual মানে একসময় মিলবে, কিন্তু কখন, তার সীমা নেই।',
    followUp: 'Is this only a NoSQL problem?',
  },
  {
    id: 'ryw',
    level: 'beginner',
    question: 'A user posts a review and does not see it after the page reloads. Why, and how do you fix it?',
    spokenAnswer:
      'The write went to the leader, but the read went to a replica that had not applied it yet. We need read-your-writes consistency. Options: read data the user can modify, like their own profile or orders, from the leader; or route all reads of a user to the leader for a short window after they write; or, better, remember the log position of their last write and only read from a replica that has replayed past it, otherwise wait briefly or fall back to the leader. In PostgreSQL that is pg_current_wal_lsn on the primary and pg_last_wal_replay_lsn on the replica.',
    explanation:
      'লেখা leader-এ, পড়া পিছিয়ে থাকা replica থেকে। প্রতিকার: নিজের data leader থেকে, লেখার পর সময়-জানালা, বা LSN মিলিয়ে replica নয়তো leader।',
    followUp: 'What if the same user switches from laptop to phone?',
  },
  {
    id: 'cost',
    level: 'intermediate',
    question: 'Why not just send all reads after any write to the leader for a minute?',
    spokenAnswer:
      'It works, but it can send a big share of reads back to the leader. For example, 300 users per second write and each does 10 reads in the next minute: that is 3,000 reads per second on the leader out of 7,200 total, about 42 percent. Half the benefit of the replicas is gone, and in a sale the leader is already busy. Checking the LSN instead sends only the reads that actually hit a lagging replica to the leader, which with 200 milliseconds of lag is around 10 per second.',
    explanation:
      'হিসাব: 300 × 10 = 3,000/s, 7,200-এর 42%। LSN মিলালে শুধু সত্যিই পিছিয়ে থাকা read, প্রায় 10/s।',
    followUp: 'Where would you store the LSN so it works across servers?',
  },
  {
    id: 'monotonic',
    level: 'intermediate',
    question: 'What are monotonic reads and how do you provide them?',
    spokenAnswer:
      'Monotonic reads means a user never sees time go backwards: once they have seen newer data, a later read will not show older data. It breaks when successive reads go to replicas with different lag. The fix is to pin each user to one replica, for example by hashing the user ID. A single replica only moves forward, so the user never goes back. If that replica fails, the user moves to another one, so you should remember the highest position they have seen. Note that pinning does not give read-your-writes; the pinned replica can still be behind.',
    explanation:
      'সময় পিছিয়ে যাবে না। ভাঙে আলাদা lag-এর replica-তে পরপর পড়লে। প্রতিকার: hash(userId) দিয়ে এক replica। এটা read-your-writes দেয় না।',
    followUp: 'What happens to pinned users when you go from 3 replicas to 2 with hash mod N?',
  },
  {
    id: 'prefix',
    level: 'advanced',
    question: 'Explain consistent prefix reads with an example. When does the problem appear?',
    spokenAnswer:
      'If writes happen in a certain order, anyone reading should see them in that order. Imagine a product question and the seller answer stored in different partitions, each replicated independently. If the question partition lags more, a reader sees the answer without the question. A single-log database does not have this problem, because a replica always holds a prefix of the log. It appears in partitioned databases with no global order of writes. The usual fix is to keep causally related writes in the same partition, for example partitioning by thread ID instead of message ID. When that is not possible, you need to track causal dependencies explicitly.',
    explanation:
      'ক্রম উল্টাবে না। সমস্যা partition-এ ভাগ করা database-এ, কারণ সব লেখার একক ক্রম নেই। প্রতিকার: সম্পর্কিত লেখা এক partition-এ।',
    followUp: 'How would you order messages in a group chat?',
  },
  {
    id: 'operate',
    level: 'advanced',
    question: 'How do you monitor and operate read replicas safely in production?',
    spokenAnswer:
      'First, measure lag: pg_stat_replication with replay_lag in PostgreSQL, Seconds_Behind_Source in MySQL, the replica set status in MongoDB. Set a threshold and remove a replica from the read pool when it exceeds it, then add it back when it catches up. Alert on lag growth, because during a traffic spike the leader can write faster than a replica applies; at 1,200 writes per second against 1,000 applied, the backlog after ten minutes is 120,000 changes, about two minutes of lag. Then design for it: decide which reads need read-your-writes, which need monotonic reads, and ask what the app does if lag becomes minutes. Never write code that assumes async replication is synchronous.',
    explanation:
      'Lag মাপো, সীমা ছাড়ালে replica বাদ, বৃদ্ধিতে alert। হিসাব: 200/s জমা × 600 s = 1,20,000, lag 120 s। কোন read-এ কোন নিশ্চয়তা লাগে, আগে ঠিক করো।',
    followUp: 'How long does that replica take to catch up if writes drop to 300 per second?',
  },
];
