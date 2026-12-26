import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'compare',
    level: 'intermediate',
    question: 'Compare B-trees and LSM-trees. When would you pick each?',
    spokenAnswer:
      'As a rule of thumb, LSM-trees are faster for writes and B-trees are more predictable for reads. LSM-trees turn every write into sequential I/O: an append to the log, a memtable flush and background compaction, and they often write fewer bytes and compress better. The cost is that reads may check several files, and compaction competes with foreground requests, which shows up in tail latency. B-trees keep each key in exactly one place, which makes reads predictable and makes it easy to attach range locks for transactions, but every small change rewrites a whole page. I would pick an LSM engine like Cassandra or RocksDB for write-heavy event or metric data, and a B-tree database like PostgreSQL for general transactional workloads, and I would benchmark with my own workload before a big decision.',
    explanation:
      'মোটা দাগে LSM লেখায়, B-tree পড়ায়। LSM: সব লেখা পরপর, প্রায়ই কম byte আর ভালো compression; দাম: পড়া কয়েক file, compaction-এ p99। B-tree: প্রতিটা key এক জায়গায়, পড়া অনুমানযোগ্য, range lock সুবিধা; দাম: ছোট বদলে পুরো page। লেখা-ভারী event-এ LSM, সাধারণ transaction-এ B-tree, আর বড় সিদ্ধান্তের আগে মেপে দেখা।',
    followUp: 'What metrics would you watch on an LSM database in production?',
  },
  {
    id: 'write-amp',
    level: 'intermediate',
    question: 'What is write amplification and why does it matter?',
    spokenAnswer:
      'Write amplification is the ratio between the bytes the storage engine writes to disk over time and the bytes the application actually wrote. In a B-tree it comes from writing both the write-ahead log and the page, rewriting a whole page for a small change, and page splits. In an LSM-tree it comes from the log, the flush and repeated compaction. It matters for two reasons: disk write bandwidth is limited, so higher amplification means fewer writes per second before the disk saturates, and SSDs wear out after a limited number of writes, so it shortens their life.',
    explanation:
      'Disk-এ আসলে লেখা ÷ app-এর আসল লেখা। B-tree-তে WAL + পুরো page + split; LSM-এ WAL + flush + বারবার compaction। গুরুত্ব: disk-এর লেখার গতি সীমিত, তাই প্রতি সেকেন্ডে কম লেখা ধরে; আর SSD-র আয়ু কমে।',
    followUp: 'How can a B-tree database reduce its write amplification?',
  },
  {
    id: 'heap-clustered',
    level: 'intermediate',
    question: 'Explain the difference between a heap table with secondary indexes and a clustered index.',
    spokenAnswer:
      'With a heap, as in PostgreSQL, rows live in a heap file in no particular order, and every index, including the primary key, stores a pointer to the row location. Data is stored once, but each index lookup needs an extra hop to the heap, and if a row moves, indexes must be updated or a forwarding pointer left behind. With a clustered index, as in MySQL InnoDB, the rows are stored inside the primary key B-tree itself, sorted by primary key. Primary key lookups and ranges are very fast, but secondary indexes store the primary key, so a secondary lookup walks two trees, and a long or random primary key bloats every index and makes inserts scattered.',
    explanation:
      'Heap (PostgreSQL): row আলাদা file-এ, সব index ঠিকানা রাখে; data একবার, কিন্তু heap-এ বাড়তি লাফ, row সরলে index বদলাও বা forwarding pointer। Clustered (InnoDB): row primary key-র B-tree-র ভেতরে; primary key খোঁজা দ্রুত, কিন্তু secondary index primary key রাখে, তাই দুটো tree, আর লম্বা বা এলোমেলো primary key সব index মোটা করে।',
    followUp: 'Why is a random UUID a poor primary key in InnoDB, and what would you use instead?',
  },
  {
    id: 'covering',
    level: 'intermediate',
    question: 'What is a covering index and what does it cost?',
    spokenAnswer:
      'A covering index stores, besides the search key, the other columns a query needs, for example with INCLUDE in PostgreSQL. Then the query can be answered from the index alone, without visiting the table; PostgreSQL shows it as an index-only scan. It saves the random reads to the table, which can be most of the cost. The price is duplicated data: the index is bigger, every write has more work, and the database must keep the copies consistent. So I use it only for a few very frequent, slow queries that need a small set of columns.',
    explanation:
      'Key ছাড়াও query-র দরকারি column index-এ রাখা (PostgreSQL-এ INCLUDE), তাই table-এ না গিয়ে শুধু index থেকে উত্তর (index-only scan)। দাম: duplicate data, বড় index, প্রতিটা লেখায় বেশি কাজ। শুধু কয়েকটা ঘন ঘন চলা ধীর query-র জন্য।',
    followUp: 'How do you confirm a query is using an index-only scan?',
  },
  {
    id: 'composite',
    level: 'advanced',
    question: 'A query filters by user_id and sorts by created_at with a limit of 20. Which index would you create and why?',
    spokenAnswer:
      'A composite index on user_id then created_at. Inside the index, all entries for one user are adjacent and already sorted by created_at, so the database jumps to that user, reads the last twenty entries and stops. No sort and no reading of the user’s other rows. Separate indexes on user_id and created_at do not give this: the user_id index returns all the user’s rows unsorted, and the created_at index orders every user’s rows together. In general I order columns as equality first, then the sort column, then range conditions, because columns after a range cannot be used for searching. This index also serves queries on user_id alone, but not queries on created_at alone.',
    explanation:
      '(user_id, created_at)। Index-এ একজন user-এর entry পাশাপাশি আর created_at ধরে সাজানো, তাই নেমে শেষ 20টা পড়লেই শেষ; sort নেই। আলাদা দুটো index এটা দেয় না। সাধারণ নিয়ম: equality, তারপর sort, তারপর range। শুধু user_id-তেও কাজ করে, শুধু created_at-এ না।',
    followUp: 'Would you put a low-cardinality column like status first or second in a composite index?',
  },
  {
    id: 'not-btree',
    level: 'advanced',
    question: 'Which queries cannot be served well by a standard B-tree index, and what would you use?',
    spokenAnswer:
      'Three common cases. First, multi-dimensional range queries, like all restaurants inside a map rectangle: a composite index on latitude and longitude only uses the first range, so you scan a whole band. You use a spatial index such as an R-tree, for example PostGIS on PostgreSQL, or encode the location into one value with a geohash. Second, fuzzy text search, like matching misspelled words or ranking documents by relevance: you use a full-text inverted index such as Elasticsearch or PostgreSQL full-text search. Third, very low-selectivity filters, like a boolean flag, where an index returns a large fraction of the table and a sequential scan is cheaper; there a partial or composite index usually works better.',
    explanation:
      'তিনটা: (1) দুই মাত্রার range, যেমন map-এর আয়তক্ষেত্র: R-tree (PostGIS) বা geohash; (2) বানান ভুল বা relevance-এর text খোঁজা: inverted index (Elasticsearch, PostgreSQL full-text); (3) খুব কম selectivity-র filter: index-এর চেয়ে full scan সস্তা, তাই partial বা composite index।',
    followUp: 'How does a geohash turn a two-dimensional search into a B-tree range scan?',
  },
];
