import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'lww',
    level: 'beginner',
    question: 'What is last write wins, and why is it risky?',
    spokenAnswer:
      'Last write wins attaches a timestamp to each write and keeps only the one with the highest timestamp; every other concurrent write is discarded. All replicas converge, but at the cost of durability: several clients can be told their write succeeded, and only one survives, silently. With clock skew it can even drop a write that really happened later. It is fine for caches or metrics. The safe way to use an LWW store such as Cassandra is to write each key only once, for example a new row with a UUID key per event.',
    explanation:
      'Timestamp-এ বড়টা টেকে, বাকিরা চুপচাপ বাদ। সবাই মেলে, কিন্তু লেখা হারায়, ঘড়ির ভুলেও। নিরাপদ শুধু একবার লেখা key-তে।',
    followUp: 'How would you model a shopping cart in Cassandra then?',
  },
  {
    id: 'happens-before',
    level: 'beginner',
    question: 'What does "concurrent" mean for two writes? Is it about time?',
    spokenAnswer:
      'Operation A happens before B if B knows about A, depends on it or builds on it, like an update to a row that an insert created. Two operations are concurrent if neither happens before the other, meaning neither knew about the other. It is not about physical time: two writes a few seconds apart can be concurrent if the network between them was down, and two writes a millisecond apart are ordered if one read the other first. If one happened before the other, the later can overwrite; if they are concurrent, it is a conflict to resolve.',
    explanation:
      'B, A-কে জানলে A আগে; কেউ কাউকে না জানলে concurrent। সময়ের কাছাকাছি হওয়া না, জানা-না-জানা।',
    followUp: 'How can a database detect that, without trusting clocks?',
  },
  {
    id: 'versions',
    level: 'intermediate',
    question: 'How can a single-replica server detect concurrent writes with version numbers?',
    spokenAnswer:
      'The server keeps a version number per key and increments it on every write. A read returns all values that have not been overwritten plus the latest version. A client must read before writing, merge the values it got, and send back the version from that read. On a write with version v, the server overwrites all values with version v or lower, since the client has seen them, and keeps values with a higher version as siblings, because they are concurrent. A write without a version overwrites nothing. Nothing is lost, but the client has to merge siblings.',
    explanation:
      'প্রতি key একটা version; লেখার আগে পড়ো, মেলাও, version ফেরত দাও। ≤ v overwrite, > v sibling। কিছু হারায় না, client মেলায়।',
    followUp: 'What goes wrong when merging carts by union?',
  },
  {
    id: 'merge',
    level: 'intermediate',
    question: 'How do you merge siblings, and what about deletions?',
    spokenAnswer:
      'It depends on the data. For a cart, a union of items is reasonable. But if one sibling removed an item and another still has it, a union brings the deleted item back. So deletions must leave a tombstone, a marker that says this item was removed at this version, and tombstones are garbage collected only once all replicas have seen them; in Cassandra that window is gc_grace_seconds, ten days by default. Because hand-written merges are error-prone, CRDTs such as counters and observed-remove sets merge automatically and preserve deletions.',
    explanation:
      'Cart-এ union, কিন্তু মোছা ফিরে আসে; tombstone লাগে, সব replica দেখলে তবেই ফেলা যায়। CRDT নিজে মেলায় আর মোছা রক্ষা করে।',
    followUp: 'How does an observed-remove set avoid resurrecting items?',
  },
  {
    id: 'vectors',
    level: 'advanced',
    question: 'Explain version vectors. How do you compare two of them?',
    spokenAnswer:
      'With several replicas accepting writes, one number per key is not enough, so each key carries one counter per replica. A replica increments its own counter when it accepts a write and remembers the counters it has seen from others. The vector goes to the client on read and comes back on write. To compare A and B: if every entry of A is less than or equal to B and at least one is smaller, A happened before B and can be overwritten. If A is bigger in some entries and B in others, they are concurrent and both are kept as siblings. Merging takes the maximum per entry, and a write of the merged value bumps one counter, so it supersedes both. It is often called a vector clock; the difference is that version vectors track replica state, which is what you compare here.',
    explanation:
      'প্রতি replica একটা counter; পড়ায় যায়, লেখায় ফেরে। সব ঘর ≤ আর একটা < হলে আগে; মিশ্র হলে concurrent। মেলানো মানে ঘর-প্রতি সর্বোচ্চ।',
    followUp: 'What if the vector grows too large?',
  },
  {
    id: 'design',
    level: 'advanced',
    question: 'Users edit a shared shopping list on phones that are often offline. How do you avoid losing or resurrecting items?',
    spokenAnswer:
      'Each device is effectively a leader, so concurrent edits are normal. Last write wins on the whole list would lose items. I would model the list as a CRDT, specifically an observed-remove set or a list CRDT from a library like Automerge or Yjs: every add gets a unique tag, a remove cancels only the tags it has seen, so a concurrent add on another device survives and a deleted item does not come back. Sync sends operations or state, and merging in any order gives the same result. I would plan for metadata growth and compact tombstones once all devices have synced. For a field with no natural merge, like the list title, I would keep both versions and ask the user.',
    explanation:
      'প্রতিটা device leader; LWW-এ হারায়। OR-set বা list CRDT (Automerge, Yjs): যোগে tag, মোছা শুধু দেখা tag বাতিল করে। Tombstone পরিষ্কার; title-এর মতো field-এ user-কে জিজ্ঞেস।',
    followUp: 'How would you handle two people editing the same text note at the same time?',
  },
];
