import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'why-index',
    level: 'beginner',
    question: 'What happens when you query a column without an index, and how does an index help?',
    spokenAnswer:
      'Without an index the database does a full table scan: it reads every row and checks the condition, so the cost grows with the table size. On ten million rows of two hundred bytes that is about two gigabytes per query. An index is a separate, sorted structure built from the column, usually a B-tree, so the database can jump to the matching entries in three or four page reads and then fetch only the matching rows. The trade-off is that every insert and update must also update each index, and indexes use disk and memory.',
    explanation:
      'Index না থাকলে full table scan: প্রতিটা row পড়া, খরচ table-এর মাপের সমান হারে বাড়ে। Index হলো column থেকে বানানো আলাদা সাজানো গঠন (সাধারণত B-tree), 3-4 page পড়েই মেলানো row পাওয়া যায়। দাম: প্রতিটা লেখায় প্রতিটা index বদলায়, জায়গাও লাগে।',
    followUp: 'How would you check whether a query actually uses the index?',
  },
  {
    id: 'structure',
    level: 'intermediate',
    question: 'Explain how a B-tree is organized and how a lookup works.',
    spokenAnswer:
      'A B-tree splits data into fixed-size pages, typically four to sixteen kilobytes, matching how disks read blocks. Pages refer to each other by address and form a tree. The root and internal pages contain keys that act as boundaries between child ranges. Leaf pages contain the actual keys with the values or row pointers. To look up a key you start at the root, pick the child whose range contains the key, and repeat until you reach a leaf. Each step is one page read; inside a page the search is in memory.',
    explanation:
      'সমান মাপের page (4-16 KB), ঠিকানা দিয়ে জোড়া tree। Root আর internal page-এ key শুধু সীমানা, leaf-এ আসল key আর মান বা row-এর ঠিকানা। খুঁজতে root থেকে সঠিক child ধরে leaf পর্যন্ত; প্রতি ধাপে এক page পড়া।',
    followUp: 'What is the difference between a B-tree and a B+ tree?',
  },
  {
    id: 'branching',
    level: 'intermediate',
    question: 'Why are B-trees only three or four levels deep even for very large tables?',
    spokenAnswer:
      'Because of the high branching factor. A page holds hundreds of child references. With eight-kilobyte pages and sixteen-byte entries at seventy percent fill, that is about three hundred fifty-eight children per page. So ten million keys need about twenty-eight thousand leaf pages, seventy-nine internal pages and one root: three levels. Depth grows logarithmically with base equal to the branching factor. Also, the upper levels are tiny, a few hundred kilobytes here, so they stay in memory and a lookup usually costs a single disk read for the leaf.',
    explanation:
      'Branching factor কয়েকশো। 8 KB page, 16 byte entry, 70% ভরা → 358টা child। 1 কোটি key → 27,933 leaf, 79 internal, 1 root = 3 level। উপরের level মাত্র 640 KB, memory-তে থাকে, তাই প্রায়ই disk read 1টা।',
    followUp: 'How does key size affect the depth of an index?',
  },
  {
    id: 'insert',
    level: 'intermediate',
    question: 'How does a B-tree stay balanced when you insert keys?',
    spokenAnswer:
      'A new key always goes into the leaf whose range covers it. If the leaf has room, the page is rewritten with the key in sorted position. If it is full, the page splits into two half-full pages and the parent gets a new boundary and a reference to the new page. If the parent overflows, it splits too, and so on up the tree. If the root splits, a new root is created above it. Since the tree only grows at the top, all leaves stay at the same depth, so every lookup reads the same number of pages.',
    explanation:
      'নতুন key সবসময় নিজের range-এর leaf-এ। জায়গা থাকলে page আবার লেখা; ভরা হলে দুই ভাগ, parent-এ নতুন সীমানা; parent ভরলে সেটাও ভাগ; root ভাগ হলে উপরে নতুন root। Tree শুধু উপরে বাড়ে, তাই সব leaf একই গভীরতায়।',
    followUp: 'Why do sequentially increasing keys leave half-empty pages with a naive split, and how do databases avoid it?',
  },
  {
    id: 'crash',
    level: 'advanced',
    question: 'B-trees overwrite pages in place. How do databases keep them consistent after a crash?',
    spokenAnswer:
      'A single insert can require writing several pages, for example during a split: the old page, the new page and the parent. If the process crashes halfway, you can get an orphan page that no parent points to, and keys become unreachable. Databases prevent this with a write-ahead log: every change is appended to the log and flushed before the pages themselves are modified. On restart the log is replayed to redo changes that did not reach the pages. Torn pages, where only part of a page was written, are handled by logging a full page image after a checkpoint, as PostgreSQL does, or with a doublewrite buffer in InnoDB. Some engines like LMDB use copy-on-write instead, so the old tree is always intact.',
    explanation:
      'Split-এ কয়েকটা page লেখা; মাঝপথে crash হলে orphan page, হারানো key। সমাধান WAL: আগে log-এ লিখে flush, তারপর page; restart-এ replay। আধখানা লেখা page-এর জন্য পুরো page-এর copy log-এ (PostgreSQL) বা doublewrite buffer (InnoDB)। LMDB copy-on-write দিয়ে পুরোনো tree অক্ষত রাখে।',
    followUp: 'What does synchronous commit or a journaled write concern trade off?',
  },
  {
    id: 'concurrency-range',
    level: 'advanced',
    question: 'How do B-trees handle concurrent access, and how do they serve range queries efficiently?',
    spokenAnswer:
      'Many threads read and modify pages at once, so a reader could see a page in the middle of a split. B-trees protect pages with latches, which are lightweight short-lived locks held only while a page is being read or changed. They are internal to the engine and different from transaction locks. For range queries, leaf pages keep a pointer to their right sibling. The database descends once to the first key in the range, then walks sideways through the leaves until it passes the upper bound, without going back up the tree. The weakness is that adjacent leaves may not be adjacent on disk, so large scans can turn into many random reads.',
    explanation:
      'একসাথে অনেক thread: page-কে অর্ধেক-ভাগ অবস্থায় দেখা ঠেকাতে latch, হালকা আর এক মুহূর্তের, transaction lock থেকে আলাদা। Range: leaf পাশের leaf-এর ঠিকানা রাখে, তাই একবার নেমে পাশে পাশে এগোনো। দুর্বলতা: পাশের leaf disk-এ পাশাপাশি না-ও থাকতে পারে।',
    followUp: 'Why is cursor pagination with an indexed column faster than a large OFFSET?',
  },
];
