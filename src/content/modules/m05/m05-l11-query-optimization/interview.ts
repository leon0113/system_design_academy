import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'find-slow',
    level: 'beginner',
    question: 'Users say the app is slow and the database CPU is high. How do you find the problem queries?',
    spokenAnswer:
      'I measure before changing anything. In PostgreSQL I would enable pg_stat_statements, which groups queries by shape and records calls, total time and mean time, and I would look at the top queries by total time and by mean time. I would also set log_min_duration_statement to log slow statements. In MySQL I would use the slow query log, and in MongoDB the profiler. On the application side I would turn on the ORM query log and count queries per request, because N+1 problems hide there: each query is fast, but there are hundreds of them.',
    explanation:
      'আগে মাপা। PostgreSQL-এ pg_stat_statements (calls, মোট আর গড় সময়), log_min_duration_statement; MySQL-এ slow query log; MongoDB-তে profiler। App-এ ORM log চালু করে request প্রতি query গোনা, কারণ N+1 সেখানেই লুকায়।',
    followUp: 'Would you fix the query with the highest total time or the highest mean time first?',
  },
  {
    id: 'explain',
    level: 'intermediate',
    question: 'What is the difference between EXPLAIN and EXPLAIN ANALYZE, and what do you look for?',
    spokenAnswer:
      'EXPLAIN shows the plan the planner chose with estimated costs and estimated row counts, without running the query. EXPLAIN ANALYZE actually runs it and adds actual time, actual rows and loops for each node, and with BUFFERS it shows how many pages came from cache or disk. I look for the most expensive node, sequential scans on big tables that return few rows, sort nodes that an index could avoid, and above all large differences between estimated and actual rows, because that means the planner made its decision on wrong information. Since ANALYZE executes the statement, I wrap writes in a transaction and roll back.',
    explanation:
      'EXPLAIN শুধু plan আর অনুমান, চালায় না। EXPLAIN ANALYZE সত্যিই চালিয়ে আসল সময়, rows, loops; BUFFERS দিয়ে cache বনাম disk। খুঁজি: সবচেয়ে দামি node, বড় table-এ অল্প row-এর Seq Scan, অপ্রয়োজনীয় Sort, আর অনুমান বনাম আসল rows-এর বড় ফারাক। Write query transaction-এ রেখে ROLLBACK।',
    followUp: 'What does loops=1000 on an inner node tell you?',
  },
  {
    id: 'planner',
    level: 'intermediate',
    question: 'How does a cost-based query planner decide between an index scan and a sequential scan?',
    spokenAnswer:
      'It estimates how many rows the condition will match using column statistics, such as the number of distinct values, the most common values and a histogram, which ANALYZE collects. Then it estimates the cost of each option: an index scan costs roughly a few page reads to descend plus one random page read per matching row, while a sequential scan costs reading every page in order plus a small per-row CPU cost. Random reads are weighted more heavily, four times by default in PostgreSQL. If only a small fraction of rows match, the index wins; above roughly one percent in a typical setup, the sequential scan is often cheaper, and that is a correct decision.',
    explanation:
      'ANALYZE-এর statistics (আলাদা মানের সংখ্যা, সবচেয়ে বেশি মান, histogram) দিয়ে row অনুমান। তারপর খরচ: index = নামা + প্রতি row-এ এলোমেলো page; seq = সব page পরপর + প্রতি row-এ CPU। এলোমেলো page default-এ 4 গুণ দামি। অল্প ভাগ মিললে index, প্রায় 1%-এর বেশি মিললে প্রায়ই seq scan, আর সেটা ঠিক।',
    followUp: 'Why do people lower random_page_cost on SSDs?',
  },
  {
    id: 'joins',
    level: 'intermediate',
    question: 'Explain nested loop, hash join and merge join. When is each a good choice?',
    spokenAnswer:
      'A nested loop takes each row from the outer input and looks up matches in the inner input, ideally through an index; it is best when the outer side has few rows. A hash join reads the smaller input into an in-memory hash table and then scans the larger input once, probing the table; it is good when both sides are large and there is no useful index. A merge join walks two inputs that are sorted on the join key side by side, like merging sorted lists; it is good when both sides are already sorted, for example by indexes. Since the best choice depends on row counts, wrong estimates often lead to the wrong join type.',
    explanation:
      'Nested loop: বাইরের প্রতিটা row-এ ভেতরে খোঁজা (index দিয়ে); বাইরে অল্প row হলে সেরা। Hash join: ছোট দিক memory-তে hash table, বড় দিক একবার পড়ে মেলানো; দুই দিকেই অনেক row, index নেই। Merge join: দুই সাজানো দিক পাশাপাশি হাঁটা; আগে থেকেই সাজানো থাকলে। ভুল row অনুমানে প্রায়ই ভুল join বাছে।',
    followUp: 'What happens to a hash join if the hash table does not fit in memory?',
  },
  {
    id: 'nplusone',
    level: 'intermediate',
    question: 'What is the N+1 query problem and how do you fix it?',
    spokenAnswer:
      'It happens when you load a list with one query and then run one more query per item to load related data, for example the product of each order. Each query is fast, so it does not show up in the slow query log, but every query pays a network round trip, so fifty items cost fifty-one round trips. It is common with ORMs that lazily load relations. The fix is to load related data in bulk: either a JOIN in one query, or a second query with WHERE id IN the list of ids and then matching in the application, which is what GraphQL DataLoader does. I detect it by counting queries per request.',
    explanation:
      'তালিকা এক query-তে, তারপর প্রতিটা item-এর জন্য আরেকটা query। প্রতিটা দ্রুত বলে slow log-এ আসে না, কিন্তু প্রতিটায় round trip। ORM-এর lazy loading-এ সাধারণ। সমাধান: JOIN, বা দ্বিতীয় query-তে IN দিয়ে সব একসাথে (DataLoader)। ধরার উপায় request প্রতি query গোনা।',
    followUp: 'When would you prefer the IN batch approach over a JOIN?',
  },
  {
    id: 'not-using-index',
    level: 'advanced',
    question: 'You created an index but the query still does not use it. What are the possible reasons?',
    spokenAnswer:
      'Several. The query may wrap the column in a function or cast, like LOWER of email or a date function, so the plain index does not match; I would rewrite the condition or create an expression index. The column order of a composite index may not match: the query filters on the second column only. A leading wildcard LIKE cannot use a B-tree. Comparing with a different type can force a conversion. The condition may match so many rows that a sequential scan is genuinely cheaper. Or statistics may be stale, so the planner misestimates; running ANALYZE fixes that. I confirm each hypothesis with EXPLAIN ANALYZE rather than guessing.',
    explanation:
      'কারণ: column-এ function বা cast (expression index বা query বদলাও); composite index-এর ক্রম মেলে না; শুরুতে wildcard LIKE; ভিন্ন type-এ তুলনা; এত row মেলে যে seq scan সত্যিই সস্তা; পুরোনো statistics (ANALYZE)। প্রতিটা অনুমান EXPLAIN ANALYZE দিয়ে যাচাই।',
    followUp: 'How would you search for a word in the middle of a product name efficiently?',
  },
];
