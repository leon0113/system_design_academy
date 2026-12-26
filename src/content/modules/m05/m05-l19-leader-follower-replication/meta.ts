import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l19-leader-follower-replication',
  module: 'm05',
  title: 'Replication: Leader আর Follower',
  summary: 'Data বেশি machine-এ ছড়ানোর দুই পথ (replication আর partitioning) আর replication-এর তিন কারণ (ব্যবহারকারীর কাছে data, machine নষ্ট হলেও চালু, বেশি read); leader-based replication: লেখা শুধু leader-এ, follower-রা replication log থেকে একই ক্রমে কপি করে, read যেকোনো জায়গায়; sync, async আর semi-sync replication, durability বনাম availability; নতুন follower বানানো (consistent snapshot + log position, LSN বা binlog coordinates, catch-up); follower নষ্ট হলে catch-up recovery; leader নষ্ট হলে failover: timeout দিয়ে মৃত্যু বোঝা, নতুন leader বাছাই, client-দের নতুন ঠিকানা, আর বিপদ: async-এ হারানো লেখা, পুরোনো leader-এর লেখা বাদ, auto-increment id আবার দেওয়া, split brain আর fencing (STONITH), timeout কত হবে; replication log-এর চার রকম: statement-based, WAL shipping, logical (row-based), trigger-based; PostgreSQL, MySQL, MongoDB, Redis-এ কীভাবে।',
  level: 'intermediate',
  prerequisites: ['m05-l12-transactions-acid', 'm01-l13-single-point-of-failure', 'm05-l09-btree-index'],
  recall: [
    { label: 'Copy আর failover', lesson: 'm01-l13-single-point-of-failure', section: '7. Failover-এর সময়' },
    { label: 'WAL', lesson: 'm05-l09-btree-index', section: '7. জায়গায় লেখার ঝুঁকি: crash আর WAL' },
    { label: 'Durability', lesson: 'm05-l12-transactions-acid', section: '8. D: Durability মানে commit হলে আর হারাবে না' },
  ],
  minutes: 20,
  hasVideo: false,
};
