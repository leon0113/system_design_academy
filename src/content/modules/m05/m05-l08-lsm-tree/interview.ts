import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-sstable',
    level: 'beginner',
    question: 'What is an SSTable, and why is keeping keys sorted useful?',
    spokenAnswer:
      'An SSTable, a sorted string table, is an immutable file where records are sorted by key and each key appears once. Sorting gives three benefits. Merging files is cheap, like the merge step of merge sort, even when files are bigger than memory. You only need a sparse index, for example the first key of every four-kilobyte block, because any other key must lie between two indexed keys. And range queries become one seek plus a sequential read. Blocks can also be compressed.',
    explanation:
      'SSTable: অপরিবর্তনীয়, key ধরে সাজানো, প্রতি key একবার। লাভ: merge sort-এর মতো সস্তা মেলানো, sparse index যথেষ্ট, range মানে একবার গিয়ে পরপর পড়া, block compression।',
    followUp: 'How do you get sorted files if writes arrive in random order?',
  },
  {
    id: 'write-path',
    level: 'intermediate',
    question: 'Walk me through the write path of an LSM-tree database like Cassandra.',
    spokenAnswer:
      'A write is first appended to a commit log, the write-ahead log, on disk. Then it is inserted into the memtable, an in-memory structure that keeps keys sorted, such as a skip list or a balanced tree. When the memtable reaches a size threshold, it is flushed to disk as a new SSTable in one sequential write, and the corresponding log can be discarded. Writes continue into a fresh memtable. Deletes are written as tombstones. In the background, compaction merges SSTables and removes overwritten and deleted values.',
    explanation:
      'আগে commit log (WAL), তারপর memtable (সাজানো, memory-তে); ভরলে একটানা flush হয়ে নতুন SSTable, তারপর log ফেলা যায়। Delete মানে tombstone। Background-এ compaction।',
    followUp: 'What happens if the node crashes before the flush?',
  },
  {
    id: 'read-path',
    level: 'intermediate',
    question: 'How does a read work in an LSM-tree, and how is it kept fast?',
    spokenAnswer:
      'The read checks the memtable first, then SSTables from newest to oldest, because newer files hold newer values. For each SSTable it first asks the Bloom filter, which lives in memory. If the filter says the key is definitely not there, the file is skipped without a disk read. If it says maybe, the sparse index points to one block, which is read and searched. The first value found wins; a tombstone means not found. Compaction keeps the number of files small, which also bounds read cost.',
    explanation:
      'আগে memtable, তারপর নতুন থেকে পুরোনো SSTable। প্রতিটার আগে Bloom filter: "নেই" হলে disk না পড়ে বাদ, "হয়তো" হলে sparse index দিয়ে একটা block। প্রথম পাওয়া মান জেতে, tombstone মানে নেই। Compaction file কম রাখে।',
    followUp: 'Why is looking up a key that does not exist the expensive case?',
  },
  {
    id: 'bloom',
    level: 'intermediate',
    question: 'What is a Bloom filter and what trade-off does it make?',
    spokenAnswer:
      'A Bloom filter is a bit array plus several hash functions. To add a key you set the bits at the positions the hashes give. To check a key you look at the same positions: if any bit is zero, the key is definitely absent; if all are one, it is maybe present. So it has no false negatives but some false positives. It trades a little memory and a small error rate for skipping disk reads. With about ten bits per key and seven hash functions, the false-positive rate is under one percent.',
    explanation:
      'Bit array আর কয়েকটা hash। যোগ করতে bit-গুলো 1; খুঁজতে একটা 0 থাকলে নিশ্চিত নেই, সব 1 হলে হয়তো। ভুল "নেই" কখনো না, ভুল "হয়তো" মাঝে মাঝে। প্রতি key-তে প্রায় 10 bit আর k = 7-এ ভুল 1%-এর নিচে।',
    followUp: 'Can you delete a key from a basic Bloom filter?',
  },
  {
    id: 'compaction',
    level: 'advanced',
    question: 'Compare size-tiered and leveled compaction.',
    spokenAnswer:
      'Size-tiered compaction merges several SSTables of similar size into one larger file. It writes each piece of data fewer times, so it is good for write-heavy workloads, but a big merge needs temporary disk space close to the size of the data being merged, and a key may be spread over many files, so reads touch more files. Leveled compaction keeps data in levels, each about ten times larger than the previous, split into small non-overlapping SSTables. Reads touch at most one file per level and less extra space is needed, but data is rewritten more often, so it uses more disk bandwidth.',
    explanation:
      'Size-tiered: কাছাকাছি মাপের file মিলে বড় file; কম বার নতুন লেখা, লেখা-ভারী কাজে ভালো, কিন্তু বড় merge-এ অনেক বাড়তি disk আর পড়া বেশি file ছোঁয়। Leveled: দশ গুণ করে বড় স্তর, ছোট ছোট না-মেলা range; প্রতি স্তরে বড়জোর একটা file, বাড়তি জায়গা কম, কিন্তু বেশি বার নতুন লেখা।',
    followUp: 'What happens when writes come in faster than compaction can keep up?',
  },
  {
    id: 'why-fast-writes',
    level: 'advanced',
    question: 'Why can LSM-tree databases sustain much higher write throughput than in-place update designs, and what is the cost?',
    spokenAnswer:
      'Because every disk write is sequential: appends to the log, one long write per flush, and sequential reads and writes during compaction. There are no random in-place updates, which on spinning disks cost around ten milliseconds each and are less efficient on SSDs too. For example, flushing a sixty-four megabyte memtable takes under half a second, while writing the same records to random places could take hours on a hard disk. The cost is on reads, which may touch several files, and on background work: compaction rewrites data several times and competes with foreground requests for disk bandwidth, which can show up as latency spikes.',
    explanation:
      'সব লেখা পরপর: log-এ append, flush একটানা, compaction-এ একটানা। এলোমেলো জায়গায় বদল নেই। 64 MB flush 0.43 s বনাম এলোমেলো লেখায় প্রায় 1.9 ঘণ্টা। দাম: পড়া কয়েক file ছোঁয়, আর compaction একই data কয়েকবার লেখে ও সাধারণ request-এর সাথে disk ভাগ করে।',
    followUp: 'Which would you pick for an append-heavy event log, and which for a read-heavy product catalog?',
  },
];
