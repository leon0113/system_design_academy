/**
 * Spoken forms for technical words. Applied only to text sent to the voice provider.
 * Captions keep the normal spelling. Add a word here when a provider mispronounces it.
 * Longer keys are applied first so "Load Balancer" wins over "Load".
 */
export const pronunciationMap: Readonly<Record<string, string>> = {
  Redis: 'রেডিস',
  Nginx: 'এনজিনএক্স',
  PostgreSQL: 'পোস্টগ্রেস কিউ এল',
  MongoDB: 'মঙ্গো ডিবি',
  'Node.js': 'নোড জে এস',
  Kafka: 'কাফকা',
  RabbitMQ: 'র‍্যাবিট এম কিউ',
  BullMQ: 'বুল এম কিউ',
  WebSocket: 'ওয়েবসকেট',
  'Load Balancer': 'লোড ব্যালান্সার',
  CDN: 'সি ডি এন',
  DNS: 'ডি এন এস',
  API: 'এ পি আই',
  QPS: 'কিউ পি এস',
  CPU: 'সি পি ইউ',
  RAM: 'র‍্যাম',
  p95: 'পি নাইনটি ফাইভ',
  p99: 'পি নাইনটি নাইন',
  TCP: 'টি সি পি',
  'TLS 1.3': 'টি এল এস ওয়ান পয়েন্ট থ্রি',
  TLS: 'টি এল এস',
  'HTTP/2': 'এইচ টি টি পি টু',
  HTML: 'এইচ টি এম এল',
  'index.html': 'ইনডেক্স ডট এইচ টি এম এল',
  CSS: 'সি এস এস',
  JSON: 'জেসন',
  TLD: 'টি এল ডি',
  'shop.example.com': 'শপ ডট এক্সাম্পল ডট কম',
  '/health': 'স্ল্যাশ হেলথ',
  SIGTERM: 'সিগ টার্ম',
  SSTable: 'এস এস টেবিল',
  memtable: 'মেমটেবিল',
  WAL: 'ওয়াল',
  LSM: 'এল এস এম',
  'Bloom filter': 'ব্লুম ফিল্টার',
  'B-tree': 'বি ট্রি',
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function applyPronunciation(text: string, map: Readonly<Record<string, string>> = pronunciationMap): string {
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);
  let result = text;
  for (const key of keys) {
    const spoken = map[key];
    if (spoken === undefined) continue;
    // Match whole words only, any letter case; Bangla script characters are not \w, so use explicit boundaries.
    const pattern = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(key)}(?![A-Za-z0-9])`, 'gi');
    result = result.replace(pattern, spoken);
  }
  return result;
}
