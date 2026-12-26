import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-si',
    level: 'beginner',
    question: 'What is snapshot isolation and what problem does it solve?',
    spokenAnswer:
      'Snapshot isolation means each transaction reads from a consistent snapshot: it sees all data committed before its snapshot was taken, and nothing committed later, for its whole lifetime. It solves read skew, where a transaction reading data at different moments sees a state that never existed, for example a total balance that is off because a transfer committed between two reads. That matters most for long read-only work like backups, reports and integrity checks. Its big performance benefit is that readers do not block writers and writers do not block readers.',
    explanation:
      'পুরো transaction একটা স্থির ছবি দেখে। Read skew (দুই মুহূর্ত মিশে অসম্ভব অবস্থা) দূর করে, বিশেষ করে backup, report, integrity check-এ। পাঠক আর লেখক কেউ কাউকে আটকায় না।',
    followUp: 'When exactly is the snapshot taken in PostgreSQL?',
  },
  {
    id: 'mvcc',
    level: 'intermediate',
    question: 'How does MVCC work in PostgreSQL?',
    spokenAnswer:
      'Every writing transaction gets an increasing transaction ID. Each row version stores xmin, the transaction that created it, and xmax, the transaction that deleted it. An insert creates a version, a delete only sets xmax, and an update sets xmax on the old version and inserts a new version. When a transaction takes a snapshot, the database records the next transaction ID and the list of transactions still in progress. A version is visible if its creator committed before the snapshot, and its deleter is empty or had not committed before the snapshot. Writes from in-progress, aborted or later transactions are ignored. Old versions stay until VACUUM removes the ones no transaction can see anymore.',
    explanation:
      'txid, প্রতিটা version-এ xmin আর xmax; update = পুরোনোতে xmax + নতুন version। Snapshot-এ পরের txid আর চলমান তালিকা; চলমান, abort আর পরে শুরু হওয়াদের লেখা অদৃশ্য। পুরোনো version VACUUM মোছে।',
    followUp: 'How does InnoDB keep old versions differently?',
  },
  {
    id: 'rc-mvcc',
    level: 'intermediate',
    question: 'If the database uses MVCC for both, what is the difference between read committed and repeatable read in PostgreSQL?',
    spokenAnswer:
      'The mechanism is the same; the difference is when the snapshot is taken. Read committed takes a new snapshot at the start of every statement, so two queries in one transaction can see different committed data. Repeatable read, which is snapshot isolation in PostgreSQL, takes one snapshot at the first query and uses it for the whole transaction. A second difference is on writes: in repeatable read, if you update a row that another transaction changed and committed after your snapshot, PostgreSQL aborts you with a serialization failure, error 40001, and you must retry. In read committed, the update just proceeds on the latest version.',
    explanation:
      'একই MVCC, শুধু snapshot কখন: read committed প্রতি statement, repeatable read পুরো transaction। লেখায়ও পার্থক্য: repeatable read-এ snapshot-এর পরে বদলানো row update করলে 40001, retry লাগে।',
    followUp: 'What does MySQL do in the same repeatable read situation?',
  },
  {
    id: 'bloat',
    level: 'intermediate',
    question: 'A PostgreSQL table keeps growing although the row count is stable, and queries are getting slower. What would you check?',
    spokenAnswer:
      'That sounds like bloat from dead row versions that VACUUM cannot remove. I would first look for long-running or idle-in-transaction sessions in pg_stat_activity, because the oldest open transaction sets the horizon, and nothing deleted after it can be cleaned. I would also check pg_stat_user_tables for dead tuples and when autovacuum last ran, and whether autovacuum settings are too slow for the update rate. Fixes are to end or time out those sessions with idle_in_transaction_session_timeout, tune autovacuum for hot tables, and avoid long transactions. Regular VACUUM makes space reusable but does not shrink the file, so a badly bloated table may need a rewrite.',
    explanation:
      'Dead version-এর bloat। pg_stat_activity-তে লম্বা বা idle in transaction session খোঁজো (সবচেয়ে পুরোনো খোলা transaction-ই সীমা), pg_stat_user_tables-এ dead tuple আর autovacuum-এর সময়। সমাধান: session বন্ধ বা timeout, autovacuum tune, ছোট transaction; ফোলা file ছোট করতে rewrite লাগতে পারে।',
    followUp: 'Why can transaction ID wraparound become an outage?',
  },
  {
    id: 'naming',
    level: 'advanced',
    question: 'Why is the term repeatable read confusing across databases?',
    spokenAnswer:
      'The SQL standard defined isolation levels based on 1970s research, before snapshot isolation existed. So databases that implement snapshot isolation map it to standard names: PostgreSQL and MySQL call it repeatable read, Oracle calls it serializable, and SQL Server has a separate level called snapshot. The standard definitions are also ambiguous, so the same name gives different guarantees. For example, under repeatable read PostgreSQL aborts a transaction that updates a row changed by a concurrent committed transaction, while MySQL lets the update run on the latest version, so lost updates are still possible. And in DB2, repeatable read means serializable. In practice I describe the anomalies I need to prevent and test the actual behavior of the database.',
    explanation:
      'Standard snapshot isolation-এর আগের; তাই PostgreSQL আর MySQL-এ repeatable read, Oracle-এ serializable, SQL Server-এ snapshot। সংজ্ঞা অস্পষ্ট, আচরণও আলাদা (PostgreSQL 40001 দেয়, MySQL দেয় না)। DB2-তে repeatable read মানে serializable। তাই anomaly ধরে কথা বলো আর পরীক্ষা করো।',
    followUp: 'Which anomaly does snapshot isolation still allow, even in PostgreSQL?',
  },
  {
    id: 'indexes',
    level: 'advanced',
    question: 'How do indexes work with MVCC, and what is a HOT update?',
    spokenAnswer:
      'In PostgreSQL, the index points to every row version, and after finding entries through the index the database checks visibility and skips versions the transaction cannot see. VACUUM removes index entries for dead versions too. Because an update creates a new version at a new location, normally every index gets a new entry, even indexes on columns that did not change. A HOT update, heap-only tuple, avoids that: if no indexed column changes and the new version fits on the same page, the indexes are not touched and the old version links to the new one. Lowering fillfactor leaves room on pages for this. Another design is copy-on-write B-trees, as in LMDB, where each write creates a new root, so each root is a snapshot and no visibility filtering is needed, but old pages still need garbage collection.',
    explanation:
      'Index-এ সব version-এর entry, খুঁজে পেয়ে visibility দেখে বাদ। প্রতিটা update প্রতিটা index-এ নতুন entry, যদি না HOT: indexed column না বদলালে আর একই page-এ জায়গা থাকলে index ছোঁয়া লাগে না। fillfactor কমালে সুযোগ বাড়ে। Copy-on-write B-tree-তে প্রতিটা root একটা snapshot।',
    followUp: 'Why might you move a frequently updated counter out of a heavily indexed table?',
  },
];
