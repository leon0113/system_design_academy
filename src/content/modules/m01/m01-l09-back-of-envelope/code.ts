/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const estimateCode = `// Every number here is an assumption. Say it aloud, write it down, change it freely.
const a = {
  mau: 10_000_000,
  dauRatio: 0.3,
  readsPerUser: 40,
  writesPerUser: 2,
  peakFactor: 5,
  responseKB: 20,
  recordKB: 1,
  retentionYears: 5,
  replication: 3,
  serverRps: 500,
  targetUtil: 0.6,
};

const DAY = 86_400;
const dau = a.mau * a.dauRatio;
const readQps = (dau * a.readsPerUser) / DAY;
const writeQps = (dau * a.writesPerUser) / DAY;
const peakQps = (readQps + writeQps) * a.peakFactor;
const storageTB = (dau * a.writesPerUser * a.recordKB * 365 * a.retentionYears * a.replication) / 1e9;
const egressGbps = (readQps * a.peakFactor * a.responseKB * 8) / 1e6;
const servers = Math.ceil(peakQps / (a.serverRps * a.targetUtil)) + 1;

const row = (label: string, value: number, unit: string) =>
  console.log(label.padEnd(18), value.toLocaleString('en-US', { maximumFractionDigits: 1 }).padStart(12), unit);

row('DAU', dau, 'users');
row('read QPS (avg)', readQps, 'req/s');
row('write QPS (avg)', writeQps, 'req/s');
row('peak QPS', peakQps, 'req/s');
row('storage, 5 years', storageTB, 'TB (3 copies)');
row('peak egress', egressGbps, 'Gbps');
row('app servers', servers, '(incl. 1 spare)');`;

export const estimateInput = `$ npx tsx estimate.ts`;

export const estimateOutput = `DAU                   3,000,000 users
read QPS (avg)          1,388.9 req/s
write QPS (avg)            69.4 req/s
peak QPS                7,291.7 req/s
storage, 5 years           32.9 TB (3 copies)
peak egress                 1.1 Gbps
app servers                  26 (incl. 1 spare)`;

export const estimatePython = {
  code: `import math

# Every number here is an assumption. Say it aloud, write it down, change it freely.
a = dict(
    mau=10_000_000,
    dau_ratio=0.3,
    reads_per_user=40,
    writes_per_user=2,
    peak_factor=5,
    response_kb=20,
    record_kb=1,
    retention_years=5,
    replication=3,
    server_rps=500,
    target_util=0.6,
)

DAY = 86_400
dau = a["mau"] * a["dau_ratio"]
read_qps = dau * a["reads_per_user"] / DAY
write_qps = dau * a["writes_per_user"] / DAY
peak_qps = (read_qps + write_qps) * a["peak_factor"]
storage_tb = dau * a["writes_per_user"] * a["record_kb"] * 365 * a["retention_years"] * a["replication"] / 1e9
egress_gbps = read_qps * a["peak_factor"] * a["response_kb"] * 8 / 1e6
servers = math.ceil(peak_qps / (a["server_rps"] * a["target_util"])) + 1


def row(label: str, value: float, unit: str) -> None:
    text = f"{value:,.1f}".removesuffix(".0")
    print(f"{label:<18} {text:>12} {unit}")


row("DAU", dau, "users")
row("read QPS (avg)", read_qps, "req/s")
row("write QPS (avg)", write_qps, "req/s")
row("peak QPS", peak_qps, "req/s")
row("storage, 5 years", storage_tb, "TB (3 copies)")
row("peak egress", egress_gbps, "Gbps")
row("app servers", servers, "(incl. 1 spare)")`,
  input: `$ python estimate.py`,
  output: `DAU                   3,000,000 users
read QPS (avg)          1,388.9 req/s
write QPS (avg)            69.4 req/s
peak QPS                7,291.7 req/s
storage, 5 years           32.9 TB (3 copies)
peak egress                 1.1 Gbps
app servers                  26 (incl. 1 spare)`,
};

export const peakCode = `// Peak factor from an access log: count requests per minute, compare with the daily average.
function perMinute(timestamps: string[]): Map<string, number> {
  const buckets = new Map<string, number>();
  for (const ts of timestamps) {
    const minute = ts.slice(0, 16); // "2026-12-20T21:03"
    buckets.set(minute, (buckets.get(minute) ?? 0) + 1);
  }
  return buckets;
}

function peakReport(buckets: Map<string, number>) {
  const counts = [...buckets.values()];
  const total = counts.reduce((a, b) => a + b, 0);
  const avgPerSec = total / 86_400;
  const busiestMinute = Math.max(...counts);

  const hours = new Map<string, number>();
  for (const [minute, c] of buckets) {
    const hour = minute.slice(0, 13);
    hours.set(hour, (hours.get(hour) ?? 0) + c);
  }
  const busiestHour = Math.max(...hours.values());

  return {
    total,
    avgPerSec: avgPerSec.toFixed(2),
    busiestHourPerSec: (busiestHour / 3600).toFixed(2),
    busiestMinutePerSec: (busiestMinute / 60).toFixed(2),
    hourPeakFactor: (busiestHour / 3600 / avgPerSec).toFixed(1),
    minutePeakFactor: (busiestMinute / 60 / avgPerSec).toFixed(1),
  };
}

// Demo data: a quiet night, a busy evening, and a 5-minute spike at 21:00 (a push notification).
const timestamps: string[] = [];
for (let m = 0; m < 1440; m++) {
  const h = m / 60;
  const curve = Math.max(0, Math.sin((Math.PI * (h - 8)) / 14));
  let count = Math.floor(20 + 180 * curve);
  if (m >= 1260 && m < 1265) count += 900;
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  for (let i = 0; i < count; i++) timestamps.push(\`2026-12-20T\${hh}:\${mm}:00Z\`);
}

console.log(peakReport(perMinute(timestamps)));`;

export const peakInput = `$ npx tsx peak.ts`;

export const peakOutput = `{
  total: 129125,
  avgPerSec: '1.49',
  busiestHourPerSec: '3.30',
  busiestMinutePerSec: '16.00',
  hourPeakFactor: '2.2',
  minutePeakFactor: '10.7'
}`;

export const peakPython = {
  code: `import math
from collections import Counter

# Peak factor from an access log: count requests per minute, compare with the daily average.


def per_minute(timestamps: list[str]) -> Counter[str]:
    return Counter(ts[:16] for ts in timestamps)  # "2026-12-20T21:03"


def peak_report(buckets: Counter[str]) -> dict[str, object]:
    total = sum(buckets.values())
    avg_per_sec = total / 86_400
    busiest_minute = max(buckets.values())

    hours: Counter[str] = Counter()
    for minute, c in buckets.items():
        hours[minute[:13]] += c
    busiest_hour = max(hours.values())

    return {
        "total": total,
        "avg_per_sec": f"{avg_per_sec:.2f}",
        "busiest_hour_per_sec": f"{busiest_hour / 3600:.2f}",
        "busiest_minute_per_sec": f"{busiest_minute / 60:.2f}",
        "hour_peak_factor": f"{busiest_hour / 3600 / avg_per_sec:.1f}",
        "minute_peak_factor": f"{busiest_minute / 60 / avg_per_sec:.1f}",
    }


# Demo data: a quiet night, a busy evening, and a 5-minute spike at 21:00 (a push notification).
timestamps: list[str] = []
for m in range(1440):
    h = m / 60
    curve = max(0.0, math.sin(math.pi * (h - 8) / 14))
    count = math.floor(20 + 180 * curve)
    if 1260 <= m < 1265:
        count += 900
    timestamps += [f"2026-12-20T{m // 60:02d}:{m % 60:02d}:00Z"] * count

print(peak_report(per_minute(timestamps)))`,
  input: `$ python peak.py`,
  output: `{'total': 129125, 'avg_per_sec': '1.49', 'busiest_hour_per_sec': '3.30', 'busiest_minute_per_sec': '16.00', 'hour_peak_factor': '2.2', 'minute_peak_factor': '10.7'}`,
  note: 'Counter প্রতিটা key কতবার এসেছে গোনে, Node-এর Map-এর কাজটাই এক লাইনে করে। লাখ লাখ line-এর আসল log-এ পুরো list memory-তে না রেখে file line by line পড়ে গোনা ভালো।',
};

export const shortenerCode = `// URL shortener estimate: assumptions first, then each number, then the design decision it forces.
const NEW_LINKS_PER_DAY = 100_000_000;
const READS_PER_WRITE = 10;
const PEAK_FACTOR = 3;
const BYTES_PER_LINK = 200; // long URL + short code + owner + created time
const YEARS = 5;
const REPLICAS = 3;
const ALPHABET = 62; // a-z, A-Z, 0-9

const writeQps = NEW_LINKS_PER_DAY / 86_400;
const readQps = writeQps * READS_PER_WRITE;
const totalLinks = NEW_LINKS_PER_DAY * 365 * YEARS;
const storageTB = (totalLinks * BYTES_PER_LINK * REPLICAS) / 1e12;

let length = 1;
while (ALPHABET ** length < totalLinks) length++;

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
console.log('write QPS avg / peak  ', fmt(writeQps), '/', fmt(writeQps * PEAK_FACTOR));
console.log('read  QPS avg / peak  ', fmt(readQps), '/', fmt(readQps * PEAK_FACTOR));
console.log('links in', YEARS, 'years      ', fmt(totalLinks));
console.log('storage with replicas ', storageTB.toFixed(1), 'TB');
console.log(\`62^\${length - 1} =\`, fmt(ALPHABET ** (length - 1)), '(too few)');
console.log(\`62^\${length} =\`, fmt(ALPHABET ** length), \`-> short code needs \${length} characters\`);`;

export const shortenerInput = `$ npx tsx shortener.ts`;

export const shortenerOutput = `write QPS avg / peak   1,157 / 3,472
read  QPS avg / peak   11,574 / 34,722
links in 5 years       182,500,000,000
storage with replicas  109.5 TB
62^6 = 56,800,235,584 (too few)
62^7 = 3,521,614,606,208 -> short code needs 7 characters`;

export const shortenerPython = {
  code: `# URL shortener estimate: assumptions first, then each number, then the design decision it forces.
NEW_LINKS_PER_DAY = 100_000_000
READS_PER_WRITE = 10
PEAK_FACTOR = 3
BYTES_PER_LINK = 200  # long URL + short code + owner + created time
YEARS = 5
REPLICAS = 3
ALPHABET = 62  # a-z, A-Z, 0-9

write_qps = NEW_LINKS_PER_DAY / 86_400
read_qps = write_qps * READS_PER_WRITE
total_links = NEW_LINKS_PER_DAY * 365 * YEARS
storage_tb = total_links * BYTES_PER_LINK * REPLICAS / 1e12

length = 1
while ALPHABET**length < total_links:
    length += 1


def fmt(n: float) -> str:
    return f"{round(n):,}"


print("write QPS avg / peak  ", fmt(write_qps), "/", fmt(write_qps * PEAK_FACTOR))
print("read  QPS avg / peak  ", fmt(read_qps), "/", fmt(read_qps * PEAK_FACTOR))
print("links in", YEARS, "years      ", fmt(total_links))
print("storage with replicas ", f"{storage_tb:.1f}", "TB")
print(f"62^{length - 1} =", fmt(ALPHABET ** (length - 1)), "(too few)")
print(f"62^{length} =", fmt(ALPHABET**length), f"-> short code needs {length} characters")`,
  input: `$ python shortener.py`,
  output: `write QPS avg / peak   1,157 / 3,472
read  QPS avg / peak   11,574 / 34,722
links in 5 years       182,500,000,000
storage with replicas  109.5 TB
62^6 = 56,800,235,584 (too few)
62^7 = 3,521,614,606,208 -> short code needs 7 characters`,
  note: 'Python-এর int যত বড়ই হোক নির্ভুল থাকে, তাই 62**7-এর মতো বড় সংখ্যায় কোনো ভুল হয় না। JavaScript-এ number 2⁵³ পর্যন্ত নির্ভুল, এখানে তার অনেক নিচে আছি।',
};
