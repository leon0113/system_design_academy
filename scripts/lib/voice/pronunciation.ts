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
