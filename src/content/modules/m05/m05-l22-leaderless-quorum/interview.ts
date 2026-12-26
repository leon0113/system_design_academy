import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'How does leaderless replication work, and how is it different from leader-based replication?',
    spokenAnswer:
      'There is no leader. The client, or a coordinator node acting for it, sends each write to all n replicas in parallel and treats it as successful once w of them acknowledge. Reads also go to several replicas, and the client takes the value with the highest version. Because no node decides the order of writes, there is no failover: if one replica is down, the others still accept writes. Cassandra and ScyllaDB work this way, inspired by Amazon\'s Dynamo.',
    explanation:
      'Leader নেই; সব replica-তে লেখা, w-টা ack-এ সফল; পড়া কয়েকটা থেকে, বড় version জেতে। ক্রম কেউ ঠিক করে না, failover নেই।',
    followUp: 'How does a replica that was down catch up?',
  },
  {
    id: 'catch-up',
    level: 'beginner',
    question: 'What are read repair and anti-entropy?',
    spokenAnswer:
      'Read repair happens during a read: the client sees that one replica returned an older version and writes the newer value back to it. It works well for data that is read often. Anti-entropy is a background process that compares replicas and copies missing data. It does not follow any order and can be slow. To compare efficiently it uses Merkle trees: compare root hashes, walk down only where they differ, and transfer just the differing buckets. Without anti-entropy, rarely read values can stay stale for a long time.',
    explanation:
      'Read repair: পড়ার সময় পুরোনো copy ঠিক। Anti-entropy: background-এ তুলনা, Merkle tree দিয়ে শুধু পার্থক্য পাঠানো। শুধু read repair থাকলে কম পড়া data পুরোনো থাকে।',
    followUp: 'How much data does a Merkle tree comparison transfer?',
  },
  {
    id: 'quorum',
    level: 'intermediate',
    question: 'Explain quorums with n, w and r. What happens when you change them?',
    spokenAnswer:
      'n is the number of replicas for a value, w is how many must acknowledge a write, and r is how many we wait for on a read. If w plus r is greater than n, the write set and the read set overlap in at least one replica, so a read usually sees the latest write. A common choice is n equals 3 with w and r equal to 2, which tolerates one failed node. w equals n with r equals 1 makes reads fast but any node failure blocks writes. Lower values, where w plus r is n or less, give lower latency and higher availability but more stale reads: with n 3, w 1, r 1 the stale chance is about two thirds. Latency is set by the w-th fastest replica, so one slow node does not hurt with w equals 2.',
    explanation:
      'w + r > n হলে overlap। প্রচলিত 3/2/2। w = n, r = 1: পড়া দ্রুত, লেখা ভঙ্গুর। কম মানে দ্রুত আর বেশি available, কিন্তু পুরোনো data বেশি (3/1/1-এ ≈ 67%)।',
    followUp: 'Do the reads only go to r nodes?',
  },
  {
    id: 'limits',
    level: 'advanced',
    question: 'If w + r > n, is a read guaranteed to return the latest write?',
    spokenAnswer:
      'Not strictly. There are edge cases: with a sloppy quorum the write may be on nodes outside the usual n; concurrent writes have no clear order and last write wins can drop one; a read concurrent with a write may see old or new; a write that failed overall is not rolled back on the replicas where it succeeded; restoring a failed node from a stale replica can bring the new value below w; and timing edge cases break linearizability. So I treat quorums as tuning the probability of staleness, not as strong consistency. Read-your-writes and monotonic reads are not given either.',
    explanation:
      'না: sloppy quorum, একসাথে লেখা, লেখা চলার সময় পড়া, ব্যর্থ লেখার rollback নেই, পুরোনো copy থেকে restore, সময়ের দুর্ভাগ্য। Quorum সম্ভাবনা বদলায়, নিশ্চয়তা দেয় না।',
    followUp: 'How would you get stronger guarantees if you needed them?',
  },
  {
    id: 'sloppy',
    level: 'advanced',
    question: 'What are sloppy quorums and hinted handoff? What do they trade off?',
    spokenAnswer:
      'In a large cluster, a network problem can cut a client off from the home replicas of a key while other nodes are reachable. A sloppy quorum accepts the write on any w reachable nodes, even outside the home n. Those nodes keep a hint saying who the data belongs to, and when the home replica is reachable again they hand it over; that is hinted handoff. It improves write availability, but it is only a durability guarantee: even with w plus r greater than n, a read may not see the value until handoff completes. Cassandra keeps hints for a down replica for up to three hours by default, but they do not count toward the consistency level.',
    explanation:
      'নিজের replica নাগালে না থাকলে অন্য node-এ লেখা, নোটসহ; ফিরলে ফেরত। লেখার availability বাড়ে, কিন্তু overlap যায়, শুধু durability থাকে।',
    followUp: 'What happens if a node is down longer than the hint window?',
  },
  {
    id: 'design',
    level: 'advanced',
    question: 'You are designing the storage for a shopping cart that must never reject an "add to cart". How would you configure a leaderless store?',
    spokenAnswer:
      'I would use n equals 3 with replicas in different racks or zones, and LOCAL_QUORUM for writes and reads, so w and r are 2 within the local datacenter and the cross-region link does not add latency. With 99 percent node availability, needing 2 of 3 gives about 99.97 percent write availability versus 97 percent for all three. Hinted handoff covers short outages, and I would schedule regular repair so stale replicas converge. Because concurrent adds from two devices can conflict, I would not use last write wins on the whole cart; I would store items so concurrent adds merge, and record removals explicitly so deleted items do not come back. Retries must be idempotent because a failed write can still be visible later.',
    explanation:
      'n = 3 আলাদা zone-এ, LOCAL_QUORUM, hinted handoff আর নিয়মিত repair। হিসাব: 99.97% বনাম 97%। Cart-এ LWW না; যোগ মেলাও, মোছা আলাদা রাখো; retry idempotent।',
    followUp: 'How would you detect that two cart versions are concurrent rather than one replacing the other?',
  },
];
