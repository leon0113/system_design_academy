import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What is multi-leader replication and when would you use it?',
    spokenAnswer:
      'More than one node accepts writes, and each leader replicates its changes to the others asynchronously, so each leader is also a follower of the others. It makes sense in three cases: several datacenters, where each region writes locally and keeps working if the link between regions breaks; clients that must work offline, where each device is a leader and syncs later; and real-time collaborative editing. Inside a single datacenter it is rarely worth it, because the benefit is small and the conflicts are a big cost.',
    explanation:
      'কয়েকটা node লেখা নেয়, async-এ একে অপরকে পাঠায়। মানায় কয়েকটা data center, offline app আর একসাথে editing-এ। এক data center-এ প্রায় কখনো না।',
    followUp: 'What do you lose compared to single-leader?',
  },
  {
    id: 'vs-single',
    level: 'intermediate',
    question: 'Compare single-leader and multi-leader across two regions.',
    spokenAnswer:
      'With one leader in Singapore, every write from Europe crosses the internet. With four sequential round trips of 160 milliseconds, that is about 640 milliseconds versus 4 locally. If the Singapore datacenter fails you need a failover, and if the link breaks Europe cannot write. With a leader per region, writes are local, each region keeps working on its own, and a link outage only increases lag. The price is write conflicts, plus trouble with auto-increment keys, triggers and constraints, because many databases added multi-leader later.',
    explanation:
      'এক leader: দূরের লেখা ধীর (4 × 160 = 640 ms), link গেলে লেখা বন্ধ। Multi-leader: লেখা কাছে, স্বাধীন; দাম conflict আর auto-increment, constraint-এর ঝামেলা।',
    followUp: 'How would you generate unique IDs on two leaders?',
  },
  {
    id: 'avoid',
    level: 'intermediate',
    question: 'How do you avoid write conflicts, and when does that break down?',
    spokenAnswer:
      'Route all writes for a given record to the same leader. For user data, give each user a home region, so from that user\'s point of view it is single-leader. It breaks when a datacenter fails and its users move to another region while some of their writes have not replicated yet, when a user moves and changes home region, and for shared data like product stock that users in every region update. For that kind of data I would pick one home region too and accept slower writes from far away.',
    explanation:
      'একটা record-এর লেখা এক leader-এ: user-এর home region। ভাঙে failover-এ, জায়গা বদলে, আর ভাগের data-য় (stock)।',
    followUp: 'What happens to the unreplicated writes when the failed region comes back?',
  },
  {
    id: 'resolve',
    level: 'intermediate',
    question: 'What are the ways to resolve write conflicts?',
    spokenAnswer:
      'The result must converge, meaning every replica ends with the same value. Options: last write wins, which keeps the highest timestamp and silently drops the others, and with clock skew can even drop the write that really came later; replica priority, which also loses data; merging the values; or storing all conflicting versions and letting the application resolve them. Custom logic can run on write, as a fast background handler, or on read, where the app receives all versions and writes back the merged result, like CouchDB. Resolution is usually per row or document, not per transaction.',
    explanation:
      'সবাইকে মিলতে হবে। LWW (চুপচাপ হারায়, ঘড়ির ভুলেও), replica অগ্রাধিকার, মেলানো, বা রেখে দিয়ে app-এ। Logic on write বা on read; সমাধান row ধরে।',
    followUp: 'Why is last write wins dangerous for a shopping cart?',
  },
  {
    id: 'subtle',
    level: 'advanced',
    question: 'Give an example of a conflict that field-level detection will not catch.',
    spokenAnswer:
      'A booking system where each pickup slot can have one customer. Two customers book the same slot on two different leaders. Each leader checks that the slot is free and inserts a new booking row. There is no conflict on any field, because they are different rows, but the invariant is broken. It is write skew across machines. Serializable isolation or materializing the conflict works on one leader, but not across leaders. So data with invariants like bookings or stock should be written through one designated leader.',
    explanation:
      'এক slot-এ দুই booking, দুই leader-এ। আলাদা row, field-এ সংঘাত নেই, তবু নিয়ম ভাঙা: machine-জুড়ে write skew। এমন data এক leader-এ লেখো।',
    followUp: 'How would you handle stock for a flash sale across two regions?',
  },
  {
    id: 'topology',
    level: 'advanced',
    question: 'Compare multi-leader topologies and the problems of each.',
    spokenAnswer:
      'In circular, each node forwards to the next; in star, a root forwards to everyone; in all-to-all, every leader sends to every other. Circular and star need forwarding, so each write carries the IDs of nodes it has passed, and a node ignores a write tagged with its own ID to prevent loops. Their weakness is that one failed node stops the flow to others until someone reconfigures it. All-to-all avoids that single point of failure, but links have different speeds, so an update can arrive before the insert it depends on. Timestamps do not fix that because clocks drift; you need something like version vectors. Also, links grow as n times n minus one: 90 for ten leaders.',
    explanation:
      'Circular, star: forward লাগে, id দিয়ে loop ঠেকানো, একটা node নষ্টে প্রবাহ থামে। All-to-all: single point of failure নেই, কিন্তু লেখা আগে-পরে পৌঁছায়; লাগে version vector। Link n(n−1)।',
    followUp: 'How would you make leader 2 apply the update only after the insert?',
  },
];
