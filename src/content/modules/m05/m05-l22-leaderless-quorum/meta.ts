import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l22-leaderless-quorum',
  module: 'm05',
  title: 'Leaderless Replication আর Quorum',
  summary: 'Leader ছাড়া replication (Dynamo-ধাঁচ): client বা coordinator সব replica-তে লেখে আর পড়ে, লেখার ক্রম কেউ ঠিক করে না; একটা node বন্ধ থাকলে failover ছাড়াই লেখা চলে; পুরোনো copy ঠিক করার দুই উপায়: read repair আর anti-entropy (Merkle tree দিয়ে পার্থক্য খোঁজা); quorum n, w, r আর w + r > n কেন overlap দেয়; প্রচলিত মান, দ্রুত read বা দ্রুত write-এর জন্য বদলানো, কয়টা node নষ্ট সহ্য হয়, latency কেন সবচেয়ে ধীর দরকারি node-এ আটকায়; w + r ≤ n-এর দাম; w + r > n হলেও কোথায় পুরোনো data আসে (sloppy quorum, একসাথে লেখা, লেখা চলার সময় পড়া, ব্যর্থ লেখার rollback নেই, পুরোনো copy থেকে restore, সময়ের দুর্ভাগ্য); staleness মাপা কেন কঠিন; sloppy quorum আর hinted handoff; কয়েকটা data center-এ leaderless; Cassandra-র consistency level।',
  level: 'advanced',
  prerequisites: ['m05-l21-multi-leader-replication', 'm05-l20-replication-lag', 'm05-l19-leader-follower-replication'],
  recall: [
    { label: 'Conflict মেলানো', lesson: 'm05-l21-multi-leader-replication', section: '6. Conflict হলে: শেষে সবাইকে মিলতেই হবে' },
    { label: 'Lag মাপা', lesson: 'm05-l20-replication-lag', section: '8. Lag মাপো, সীমা ঠিক করো' },
    { label: 'Failover', lesson: 'm05-l19-leader-follower-replication', section: '6. Leader নষ্ট হলে: failover' },
  ],
  minutes: 18,
  hasVideo: true,
};
