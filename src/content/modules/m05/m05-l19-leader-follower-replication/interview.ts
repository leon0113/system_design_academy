import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'how-leader',
    level: 'beginner',
    question: 'How does leader-follower replication work, and why would you use it?',
    spokenAnswer:
      'One node is the leader and accepts all writes. It applies each write locally and sends the change to the followers through a replication log, and every follower applies the changes in the same order. Clients can read from the leader or any follower, but write only to the leader. We use it for three reasons: to survive a machine failure without losing data or going down, to spread read traffic over several machines, and to keep a copy close to users in another region. It does not scale writes, because every replica still applies every write.',
    explanation:
      'লেখা শুধু leader-এ, follower-রা log থেকে একই ক্রমে বসায়, read যেকোনো জায়গায়। কারণ: নষ্ট হলেও চালু, বেশি read, কাছে data। লেখা বাড়ায় না।',
    followUp: 'How would you route reads and writes in a Node.js app?',
  },
  {
    id: 'sync-async',
    level: 'intermediate',
    question: 'Compare synchronous and asynchronous replication.',
    spokenAnswer:
      'With synchronous replication the leader waits for the follower to confirm before telling the client the write succeeded, so an acknowledged write exists on at least two machines. The cost is latency, one more round trip per write, and availability: if the synchronous follower is down, writes stop. With asynchronous replication the leader acknowledges immediately, which is fast and keeps working when followers lag, but if the leader dies, recent acknowledged writes that never reached a follower are lost. In practice people use semi-synchronous: one synchronous follower nearby and the rest asynchronous, with another follower taking over the synchronous role if needed.',
    explanation:
      'Sync: "সফল" মানে দুই জায়গায়, কিন্তু round trip আর follower আটকালে লেখা বন্ধ। Async: দ্রুত, কিন্তু leader মরলে শেষ লেখা হারায়। বাস্তবে semi-sync।',
    followUp: 'How does MongoDB’s write concern relate to this?',
  },
  {
    id: 'new-replica',
    level: 'intermediate',
    question: 'How do you add a new follower without downtime?',
    spokenAnswer:
      'You cannot just copy the data files, because writes keep changing them and the copy would mix different moments. Instead you take a consistent snapshot of the leader without locking it, and the snapshot is tied to an exact position in the replication log, the log sequence number in PostgreSQL or binlog coordinates in MySQL. You copy the snapshot to the new node, then it asks the leader for every change after that position and applies the backlog. Once it has caught up, it keeps streaming changes like any other follower. The catch-up only works if the follower can apply changes faster than the leader produces them.',
    explanation:
      'File copy না; consistent snapshot + log-এর অবস্থান (LSN), তারপর জমা change replay, তারপর caught up। Follower-কে leader-এর চেয়ে দ্রুত বসাতে হবে।',
    followUp: 'What happens to the leader if a follower is offline for days?',
  },
  {
    id: 'failover',
    level: 'intermediate',
    question: 'Walk me through a leader failover and what can go wrong.',
    spokenAnswer:
      'First the system decides the leader is dead, usually by a timeout on heartbeats. Then it chooses a new leader, ideally the most up-to-date follower, by election or by a controller. Then clients and the other followers are pointed at the new leader, and the old leader must accept that it is now a follower. What can go wrong: with async replication the new leader may lack recent writes, which are usually discarded; discarded writes can conflict with other systems, for example reused auto-increment ids; two nodes may both believe they are leader, which is split brain; and choosing the timeout is a trade-off between slow recovery and unnecessary failovers under load.',
    explanation:
      'Timeout দিয়ে মৃত্যু, নতুন leader বাছাই, নতুন ঠিকানা। বিপদ: হারানো লেখা, id আবার দেওয়া, split brain, timeout-এর দোটানা।',
    followUp: 'How would you prevent the old leader from accepting writes after it comes back?',
  },
  {
    id: 'log-formats',
    level: 'advanced',
    question: 'What are the ways to implement a replication log, and their trade-offs?',
    spokenAnswer:
      'Statement-based replication sends the SQL statements; it is compact, but nondeterministic functions like NOW or RANDOM, order-dependent statements and side effects can make replicas diverge. WAL shipping sends the storage engine’s write-ahead log, which gives an exact copy but ties replication to the storage format, so leader and follower usually must run the same version, which makes zero-downtime upgrades hard. Logical or row-based replication sends row-level changes, decoupled from storage, so versions can differ and external systems can consume it for change data capture. Trigger-based replication runs in the application layer, flexible for partial or cross-database replication, but slower and more error-prone.',
    explanation:
      'Statement: ছোট কিন্তু NOW/RANDOM-এ বিচ্যুতি। WAL: নিখুঁত কিন্তু version-এ বাঁধা। Logical: row-স্তর, version আলাদা চলে, CDC। Trigger: নমনীয় কিন্তু ধীর।',
    followUp: 'Which of these would you use for a major-version database upgrade, and how?',
  },
  {
    id: 'design',
    level: 'advanced',
    question: 'Design the database replication for an e-commerce site with heavy reads during sales and strict rules about not losing orders.',
    spokenAnswer:
      'I would use one leader with a synchronous standby in another availability zone, so every confirmed order exists on two machines, and automatic failover through a managed service or a tool like Patroni. For reads I would add asynchronous read replicas sized from the expected read load, for example four replicas for about seven thousand reads per second if each handles three thousand queries and we keep thirty percent headroom. Reads that must see the user’s own latest writes, like order confirmation, go to the leader. I would avoid exposing auto-increment ids to other systems, monitor replication lag and the leader’s disk, add replicas well before a sale because catch-up takes time, and test failover regularly.',
    explanation:
      'Leader + অন্য zone-এ sync standby + automatic failover; read-এর জন্য async replica, সংখ্যা হিসাব করে; নিজের লেখা পড়া leader থেকে; id নকশা, lag নজর, আগে replica, failover পরীক্ষা।',
    followUp: 'What would change if you also needed a copy in another country?',
  },
];
