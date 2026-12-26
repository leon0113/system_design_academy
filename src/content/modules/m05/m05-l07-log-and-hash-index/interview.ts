import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'index-cost',
    level: 'beginner',
    question: 'What is a database index, and what does it cost?',
    spokenAnswer:
      'An index is an extra data structure derived from the main data that tells the database where to find rows, so it does not have to scan everything. It does not change query results, only speed. The cost is on writes and storage: every insert or update must also update every index on that table. That is why databases do not index every column by default, and I choose indexes based on the queries my application actually runs.',
    explanation:
      'Index মূল data থেকে বানানো আলাদা গঠন, পুরো scan এড়ায়; উত্তর বদলায় না, শুধু গতি। দাম: প্রতিটা লেখায় প্রতিটা index update, আর জায়গা। তাই app-এর আসল প্রশ্ন দেখে index বাছা।',
    followUp: 'How would you find out which indexes your application needs?',
  },
  {
    id: 'hash-index',
    level: 'intermediate',
    question: 'How does a hash index over an append-only log work?',
    spokenAnswer:
      'Every write is appended to the end of a data file. In memory I keep a hash map from each key to the byte offset of its latest record in the file. On a write I note the current file size as the offset, append the record and update the map. On a read I look up the offset, seek there and read one record. Writes are sequential and very fast, and reads cost one disk read. Bitcask, the storage engine in Riak, works this way. It fits workloads with relatively few keys that are updated very often, like view counters.',
    explanation:
      'প্রতিটা লেখা file-এর শেষে; memory-তে key → শেষ record-এর byte offset। লেখায় offset নিয়ে append আর map update; পড়ায় offset দেখে seek করে একটা record। Bitcask এভাবে চলে; key কম কিন্তু ঘন ঘন বদল হলে আদর্শ।',
    followUp: 'What happens to the hash map when the server restarts?',
  },
  {
    id: 'compaction',
    level: 'intermediate',
    question: 'If the log is append-only, how do you keep it from filling the disk, and how do you delete keys?',
    spokenAnswer:
      'I split the log into segments. When a segment reaches a size limit it is frozen and writes go to a new one. A background process compacts and merges frozen segments: it keeps only the latest value for each key, writes the result to a new file, switches reads to it and deletes the old files. Reads continue during this. For deletes I append a tombstone record. A lookup finds the tombstone first and returns not found, and compaction later drops the tombstone together with the older values it hides.',
    explanation:
      'Log-কে segment-এ ভাগ; ভরে গেলে frozen। Background-এ compaction আর merge: প্রতিটা key-র শেষ মান নতুন file-এ, তারপর পুরোনো file মোছা, পড়া চলতেই থাকে। Delete মানে tombstone; compaction পরে tombstone আর পুরোনো মান দুটোই ফেলে।',
    followUp: 'Why is it safe to read old segments while compaction runs?',
  },
  {
    id: 'crash',
    level: 'advanced',
    question: 'What can go wrong in a log-structured store when the process crashes, and how is each problem handled?',
    spokenAnswer:
      'Three things. First, the in-memory hash maps are lost; rebuilding them means reading every segment, which can take minutes on large data, so engines like Bitcask also store a snapshot of each segment’s key-to-offset map that loads much faster. Second, a record may be half written; each record carries a checksum, so recovery detects the broken tail and truncates it. Third, concurrency: because records must be appended strictly in order, there is usually one writer thread, while frozen segments are immutable and can be read by many threads without locks.',
    explanation:
      'তিনটা: hash map হারায় (পুরো log পড়ে বানানো, বা snapshot থেকে দ্রুত); অর্ধেক লেখা record (checksum দিয়ে ধরে কেটে ফেলা); concurrency (এক writer, frozen segment অপরিবর্তনীয় তাই অনেক reader lock ছাড়া)।',
    followUp: 'Why would a corrupted record in the middle of the file be a different situation?',
  },
  {
    id: 'why-append',
    level: 'intermediate',
    question: 'Why do many storage engines append instead of overwriting data in place?',
    spokenAnswer:
      'Sequential writes are much faster than random ones, especially on spinning disks where each random write needs a seek of around ten milliseconds, and they are still better on SSDs. Append-only files are also safer on crash: you never end up with a record that is half old and half new, only possibly a broken last record, which a checksum catches. And merging segments rewrites data compactly, so files do not fragment over time. The cost is extra space for stale records until compaction.',
    explanation:
      'পরপর লেখা এলোমেলো লেখার চেয়ে অনেক দ্রুত (hard disk-এ প্রতিটা seek প্রায় 10 ms); crash-এ অর্ধেক পুরোনো অর্ধেক নতুন record হয় না; merge-এ file টুকরো হয় না। দাম: compaction পর্যন্ত বাতিল record-এর জায়গা।',
    followUp: 'Where else have you seen append-only logs used?',
  },
  {
    id: 'limits',
    level: 'advanced',
    question: 'What are the limits of an in-memory hash index, and what would you use instead?',
    spokenAnswer:
      'All keys must fit in memory. At around seventy-eight bytes per key, ten million keys take about seven hundred eighty megabytes, which is fine, but five hundred million take about thirty-nine gigabytes. Keeping the hash map on disk performs poorly because hashing causes random I/O, growing the table is expensive and collisions need extra logic. The second limit is range queries: hashing scatters neighbouring keys, so you cannot scan a key range. If keys were kept sorted inside each segment, you would need only a sparse index and could scan ranges, which is the idea behind SSTables and LSM-trees; the other main option is a B-tree.',
    explanation:
      'সব key memory-তে: 1 কোটিতে প্রায় 780 MB ঠিক আছে, 50 কোটিতে প্রায় 39 GB। Disk-এ hash map এলোমেলো I/O, বড় করা ব্যয়বহুল, collision-এর ঝামেলা। আর range query নেই। সমাধান: segment-এর ভেতরে key সাজানো (SSTable, LSM-tree), বা B-tree।',
    followUp: 'Which databases you know use LSM-trees, and which use B-trees?',
  },
];
