/**
 * Rough operation costs for estimation. These are orders of magnitude on typical current
 * hardware, not benchmarks: real values vary several times between machines and clouds.
 * Values that follow from a simple formula (bandwidth, speed of light) say so in `derivation`.
 */

export interface Operation {
  id: string;
  label: string;
  ns: number;
  derivation?: string;
}

/** Light in optical fiber covers about 200,000 km per second, so 1 km takes 5 µs one way. */
export const FIBER_KM_PER_SECOND = 200_000;

/** Lowest possible round trip over fiber for a straight-line distance; real routes are longer. */
export function minRoundTripMs(km: number): number {
  return ((2 * km) / FIBER_KM_PER_SECOND) * 1000;
}

/** Time to move `bytes` at `bytesPerSecond`, in ns. */
export function transferNs(bytes: number, bytesPerSecond: number): number {
  return (bytes / bytesPerSecond) * 1e9;
}

export const OPERATIONS: Operation[] = [
  { id: 'l1', label: 'CPU cache থেকে পড়া', ns: 1 },
  { id: 'ram', label: 'RAM থেকে একটা মান পড়া', ns: 100 },
  { id: 'net1k', label: '1 KB পাঠানো, 1 Gbps network-এ', ns: transferNs(1000, 125_000_000), derivation: '1,000 byte × 8 bit ÷ 10⁹ bit/সেকেন্ড' },
  { id: 'ssd4k', label: 'SSD থেকে এলোমেলো 4 KB পড়া', ns: 100_000 },
  { id: 'ram1m', label: 'RAM থেকে পরপর 1 MB পড়া', ns: transferNs(1_000_000, 10_000_000_000), derivation: '10 GB/সেকেন্ড ধরে' },
  { id: 'dc', label: 'একই data center-এ আরেক machine, যাওয়া-আসা', ns: 500_000 },
  { id: 'ssd1m', label: 'SSD থেকে পরপর 1 MB পড়া', ns: transferNs(1_000_000, 1_000_000_000), derivation: '1 GB/সেকেন্ড ধরে' },
  { id: 'hddseek', label: 'Hard disk-এ এক জায়গা খোঁজা (seek)', ns: 10_000_000 },
  { id: 'sg', label: 'Dhaka থেকে Singapore, যাওয়া-আসা (সর্বনিম্ন)', ns: minRoundTripMs(2_900) * 1e6, derivation: 'সোজা দূরত্ব প্রায় 2,900 km, আলোর গতিতে fiber-এ' },
  { id: 'us', label: 'Dhaka থেকে US East, যাওয়া-আসা (সর্বনিম্ন)', ns: minRoundTripMs(12_500) * 1e6, derivation: 'সোজা দূরত্ব প্রায় 12,500 km, আলোর গতিতে fiber-এ' },
];

/** If 1 ns lasted 1 second: a human-scale version of a duration. */
export function humanScale(ns: number): string {
  const s = ns; // 1 ns -> 1 s
  if (s < 60) return `${Math.round(s)} সেকেন্ড`;
  if (s < 3600) return `${(s / 60).toFixed(1)} মিনিট`;
  if (s < 86_400) return `${(s / 3600).toFixed(1)} ঘণ্টা`;
  if (s < 86_400 * 60) return `${(s / 86_400).toFixed(1)} দিন`;
  if (s < 86_400 * 365) return `${(s / (86_400 * 30)).toFixed(1)} মাস`;
  return `${(s / (86_400 * 365)).toFixed(1)} বছর`;
}

/** 1500 -> "1.5 µs" style label in real units. */
export function formatNs(ns: number): string {
  if (ns < 1_000) return `${Number(ns.toFixed(1))} ns`;
  if (ns < 1_000_000) return `${Number((ns / 1_000).toFixed(1))} µs`;
  if (ns < 1_000_000_000) return `${Number((ns / 1_000_000).toFixed(1))} ms`;
  return `${Number((ns / 1e9).toFixed(2))} s`;
}

export interface PageWork {
  redisGets: number;
  dbQueries: number;
  remoteCalls: number;
  /** Run independent calls at the same time instead of one after another. */
  parallel: boolean;
}

/** Assumed cost of one call of each kind, in ms, including the network round trip. */
export const COST_MS = { redisGet: 0.5, dbQuery: 2, remoteCall: 180, appWork: 10 } as const;

/** Server time for one page: app work plus the calls, sequential or parallel per kind group. */
export function pageTime(w: PageWork): { totalMs: number; parts: { label: string; ms: number }[] } {
  const redis = w.redisGets * COST_MS.redisGet;
  const db = w.dbQueries * COST_MS.dbQuery;
  const remote = w.remoteCalls * COST_MS.remoteCall;
  if (!w.parallel) {
    const parts = [
      { label: 'App-এর নিজের কাজ', ms: COST_MS.appWork },
      { label: 'Redis', ms: redis },
      { label: 'Database', ms: db },
      { label: 'বাইরের API', ms: remote },
    ];
    return { totalMs: parts.reduce((a, p) => a + p.ms, 0), parts };
  }
  // Parallel: each group waits only for one call; groups also overlap, so the slowest call decides.
  const slowest = Math.max(w.redisGets ? COST_MS.redisGet : 0, w.dbQueries ? COST_MS.dbQuery : 0, w.remoteCalls ? COST_MS.remoteCall : 0);
  return { totalMs: COST_MS.appWork + slowest, parts: [{ label: 'App-এর নিজের কাজ', ms: COST_MS.appWork }, { label: 'সবচেয়ে ধীর call', ms: slowest }] };
}

/** Bytes of a string in UTF-8: ASCII is 1 byte a character, Bangla letters 3. */
export function utf8Bytes(text: string): number {
  return new TextEncoder().encode(text).length;
}
