import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l14-snapshot-isolation',
  module: 'm05',
  title: 'Isolation ২: Snapshot Isolation আর MVCC',
  summary: 'Read skew (nonrepeatable read) আর কেন backup, report আর integrity check-এ এটা মারাত্মক; snapshot isolation: পুরো transaction একটা স্থির ছবি দেখে, পাঠক লেখককে আটকায় না আর লেখক পাঠককে না; MVCC: txid, প্রতিটা version-এ xmin আর xmax, update মানে delete + insert; visibility-র চার নিয়ম আর snapshot-এ কী থাকে (pg_current_snapshot); read committed-এ প্রতিটা statement-এ snapshot বনাম snapshot isolation-এ transaction প্রতি একটা, snapshot কখন নেওয়া হয়; পুরোনো version মোছা: VACUUM, autovacuum, xmin horizon, লম্বা আর idle in transaction-এর কারণে bloat, txid wraparound আর freeze; InnoDB-র পদ্ধতি: জায়গায় লেখা + undo log, purge, history list length; MVCC-তে index: সব version-এ index entry, HOT update আর fillfactor, copy-on-write B-tree-তে প্রতিটা root একটা snapshot; নামের গোলমাল: PostgreSQL আর MySQL-এ repeatable read, Oracle-এ serializable, SQL standard-এর ইতিহাস; PostgreSQL বনাম MySQL repeatable read-এ একসাথে update; MongoDB-র snapshot; কোথায় ব্যবহার (pg_dump, report) আর কী সমাধান করে না।',
  level: 'advanced',
  prerequisites: ['m05-l13-read-committed', 'm05-l10-index-types', 'm05-l09-btree-index'],
  recall: [
    { label: 'Read skew-এর সূচনা', lesson: 'm05-l13-read-committed', section: '10. Read committed যা আটকায় না' },
    { label: 'পুরোনো মান রাখা', lesson: 'm05-l13-read-committed', section: '5. ভেতরে কীভাবে: dirty read আটকানো' },
    { label: 'Heap file আর index', lesson: 'm05-l10-index-types', section: '8. Index-এ মান হিসেবে কী থাকে: heap file' },
    { label: 'Copy-on-write B-tree', lesson: 'm05-l09-btree-index', section: '10. বছরের পর বছর ধরে আসা উন্নতি' },
  ],
  minutes: 20,
  hasVideo: false,
};
