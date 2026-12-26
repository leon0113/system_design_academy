import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm05-l11-query-optimization',
  module: 'm05',
  title: 'Query Optimization আর EXPLAIN',
  summary: 'ধীর query খোঁজা: মোট সময় বনাম একবারের সময়, pg_stat_statements, log_min_duration_statement, MySQL slow query log, MongoDB profiler, ORM query log; parse-plan-execute আর cost-based query planner, খরচের একক আর random_page_cost; statistics, selectivity, pg_stats আর ANALYZE; EXPLAIN-এর গাছ পড়া (cost, rows, width); EXPLAIN ANALYZE (actual time, rows, loops, buffers), অনুমান বনাম আসল, write query-তে সাবধানতা, MongoDB explain; Seq Scan, Index Scan, Index Only Scan, Bitmap Heap Scan; nested loop, hash join, merge join; সাধারণ ধীর ধরন (index নেই, column-এ function আর expression index, শুরুতে wildcard, SELECT *, গভীর OFFSET, পুরোনো statistics, type mismatch); N+1 query আর JOIN বা IN দিয়ে সমাধান; একবারে একটা বদলের প্রক্রিয়া আর অব্যবহৃত index।',
  level: 'intermediate',
  prerequisites: ['m05-l10-index-types'],
  recall: [
    { label: 'Composite index-এর নিয়ম', lesson: 'm05-l10-index-types', section: '11. কয়েক column একসাথে: multi-column index' },
    { label: 'Covering index আর index-only', lesson: 'm05-l10-index-types', section: '10. Covering index: দরকারি column-গুলো index-এই রেখে দাও' },
  ],
  minutes: 20,
  hasVideo: false,
};
