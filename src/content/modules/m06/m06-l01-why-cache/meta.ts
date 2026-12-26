import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm06-l01-why-cache',
  module: 'm06',
  title: 'Cache কেন, আর কোথায় কোথায় থাকে',
  summary: 'একই product হাজারবার database থেকে পড়ার অপচয়; cache মানে দামি কাজের ফল কাছে, memory-তে রাখা: key, hit, miss, আর database-ই আসল সত্য; cache কেন কাজ করে: memory আর database-এর গতির ফারাক, অল্প কয়েকটা জিনিসই বেশি পড়া হয় (temporal locality, Zipf ধাঁচের জনপ্রিয়তা), পড়া বেশি লেখা কম; hit ratio থেকে গড় latency আর database-এর চাপ, miss ratio কেন আসল সংখ্যা; cache-এর স্তর: browser, CDN, reverse proxy, app-এর memory, Redis বা Memcached-এর মতো shared cache, database-এর buffer pool আর OS page cache; in-process বনাম shared cache; কী cache করবে আর কী না; cache-এর দাম: পুরোনো data, সীমিত memory, ঠান্ডা cache আর নতুন একটা জিনিস চালানো; M06-এর পরিকল্পনা।',
  level: 'beginner',
  prerequisites: ['m01-l08-estimation-numbers', 'm02-l09-cdn', 'm05-l19-leader-follower-replication'],
  recall: [
    { label: 'Latency ladder', lesson: 'm01-l08-estimation-numbers', section: '5. Latency ladder: কোন কাজে কত সময়' },
    { label: 'CDN-এ hit, miss আর TTL', lesson: 'm02-l09-cdn', section: '3. Pull CDN: miss, hit আর TTL' },
    { label: 'Read replica', lesson: 'm05-l19-leader-follower-replication', section: '2. Leader আর follower' },
  ],
  minutes: 15,
  hasVideo: false,
};
