import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l17-serializability',
  module: 'm05',
  title: 'Serializability: Serial Execution, 2PL, SSI',
  summary: 'Serializable isolation-এর মানে (ফল এমন যেন transaction-গুলো একটার পর একটা চলেছে) আর কেন সবাই এটা ব্যবহার করে না; তিনটা পদ্ধতি: (1) সত্যিই একটা thread-এ একটার পর একটা চালানো: কেন RAM সস্তা হওয়া আর ছোট OLTP transaction এটা সম্ভব করল, interactive transaction-এর round trip সমস্যা, stored procedure আর Redis-এর Lua script, ভালো-খারাপ দিক, partition করে প্রতি core-এ একটা loop আর cross-partition transaction-এর সীমা; (2) two-phase locking: shared আর exclusive lock, পাঠক লেখককে আটকায় আর লেখক পাঠককে, lock ধরে রাখার দুই ধাপ, deadlock, অস্থির latency, predicate lock আর index-range (next-key) lock, index না থাকলে পুরো table; (3) serializable snapshot isolation: pessimistic বনাম optimistic concurrency control, পুরোনো ভিত্তির ওপর সিদ্ধান্ত, stale MVCC read আর পরের লেখা ধরা, lock-এর বদলে tripwire, granularity-র trade-off, read-only query-র সুবিধা, ছোট read-write transaction-এর শর্ত; কোন database কোনটা ব্যবহার করে, আর app-এ retry।',
  level: 'advanced',
  prerequisites: ['m05-l16-write-skew-phantoms', 'm05-l15-lost-updates-locking', 'm05-l14-snapshot-isolation', 'm05-l13-read-committed'],
  recall: [
    { label: 'Serializable দিয়ে write skew আটকানো', lesson: 'm05-l16-write-skew-phantoms', section: '10. সমাধান 4: serializable isolation' },
    { label: 'Optimistic বনাম pessimistic', lesson: 'm05-l15-lost-updates-locking', section: '6. Optimistic না pessimistic: ভিড় দেখে' },
    { label: 'MVCC', lesson: 'm05-l14-snapshot-isolation', section: '3. MVCC: একই row-এর কয়েকটা version' },
    { label: 'Deadlock', lesson: 'm05-l13-read-committed', section: '8. Deadlock: দুজন দুজনের জন্য অপেক্ষা' },
  ],
  minutes: 20,
  hasVideo: false,
};
