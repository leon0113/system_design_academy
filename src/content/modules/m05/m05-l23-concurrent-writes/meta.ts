import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l23-concurrent-writes',
  module: 'm05',
  title: 'Concurrent Write: LWW আর Version Vector',
  summary: 'Quorum থাকলেও একই key-তে একসাথে লেখা কেন conflict আনে (node-ভেদে আলাদা ক্রম, read repair আর hinted handoff-এর সময়ও); last write wins: মনগড়া ক্রম, convergence-এর বদলে durability হারানো, Cassandra-য় একমাত্র উপায়, নিরাপদ ব্যবহার শুধু একবার লেখা key-তে; happens-before আর concurrency-র সংজ্ঞা (একই সময়ে হওয়া জরুরি না, জানা-না-জানাই আসল); এক replica-য় version নম্বর দিয়ে কোন লেখা overwrite আর কোনটা sibling; sibling মেলানো, union আর মুছে ফেলা item ফেরার সমস্যা, tombstone; স্বয়ংক্রিয় মেলানো: CRDT (counter, set, register), mergeable data structure (three-way merge), operational transformation; কয়েকটা replica-য় version vector, তুলনা আর মেলানো, dotted version vector, causal context, version vector বনাম vector clock, vector বড় হয়ে যাওয়া।',
  level: 'advanced',
  prerequisites: ['m05-l22-leaderless-quorum', 'm05-l21-multi-leader-replication'],
  recall: [
    { label: 'Quorum-এর সীমা', lesson: 'm05-l22-leaderless-quorum', section: '7. w + r > n হলেও পুরোনো data: quorum-এর সীমা' },
    { label: 'Conflict মেলানোর উপায়', lesson: 'm05-l21-multi-leader-replication', section: '6. Conflict হলে: শেষে সবাইকে মিলতেই হবে' },
    { label: 'নিজের conflict logic', lesson: 'm05-l21-multi-leader-replication', section: '7. নিজের conflict logic: লেখার সময় না পড়ার সময়' },
  ],
  minutes: 18,
  hasVideo: false,
};
