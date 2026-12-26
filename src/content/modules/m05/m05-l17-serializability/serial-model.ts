// Serializability techniques side by side: actual serial execution, two-phase locking (2PL)
// and serializable snapshot isolation (SSI). Pure functions, used by the lesson's labs.

export type Technique = 'serial' | '2pl' | 'ssi';
export type TimelineScenario = 'slot' | 'report';

export type TimelineStep = {
  actor: 'A' | 'B' | 'DB';
  kind: 'read' | 'write' | 'wait' | 'commit' | 'abort' | 'refuse' | 'note';
  text: string;
};

export type Timeline = { steps: TimelineStep[]; ok: boolean; waitedMs: number; aborts: number; verdict: string };

/** Two concurrent transactions under each technique, step by step. */
export function timeline(scenario: TimelineScenario, tech: Technique): Timeline {
  const steps: TimelineStep[] = [];
  const s = (actor: TimelineStep['actor'], kind: TimelineStep['kind'], text: string) => steps.push({ actor, kind, text });

  if (scenario === 'slot') {
    // Slot fri-18 allows 3 orders and has 2. A and B each count, then insert.
    if (tech === 'serial') {
      s('A', 'read', 'A: count(slot = fri-18) → 2');
      s('A', 'write', 'A: INSERT order (fri-18)');
      s('A', 'commit', 'A: COMMIT (পুরো transaction এক টানে, মাঝে কেউ নেই)');
      s('B', 'wait', 'B: queue-তে ছিল, A শেষ হওয়া পর্যন্ত শুরুই হয়নি');
      s('B', 'read', 'B: count(slot = fri-18) → 3');
      s('B', 'refuse', 'B: slot full, কিছু লেখে না');
      return { steps, ok: true, waitedMs: 1, aborts: 0, verdict: 'একটার পর একটা চলায় race-এর সুযোগই নেই। দাম: সব transaction এক লাইনে, একটা CPU core-এ।' };
    }
    if (tech === '2pl') {
      s('A', 'read', 'A: count(slot = fri-18) → 2, "slot = fri-18" শর্তে shared lock');
      s('B', 'read', 'B: একই count → 2, shared lock (shared-এ shared চলে)');
      s('A', 'wait', 'A: INSERT চায় exclusive lock, কিন্তু B-এর shared lock আছে → অপেক্ষা');
      s('B', 'wait', 'B: INSERT চায় exclusive lock, কিন্তু A-এর shared lock আছে → অপেক্ষা');
      s('DB', 'note', 'Database: A অপেক্ষা করছে B-এর জন্য, B অপেক্ষা করছে A-এর জন্য → deadlock');
      s('B', 'abort', 'B: ABORT (deadlock-এর শিকার), সব lock ছাড়ল');
      s('A', 'write', 'A: lock পেল, INSERT order (fri-18)');
      s('A', 'commit', 'A: COMMIT');
      s('B', 'read', 'B: retry → count → 3');
      s('B', 'refuse', 'B: slot full');
      return { steps, ok: true, waitedMs: 1, aborts: 1, verdict: 'পড়ার lock লেখাকে আটকায়, তাই write skew অসম্ভব। কিন্তু দুজনেই পড়ে তারপর লিখলে deadlock, আর একজনকে retry করতে হয়।' };
    }
    s('A', 'read', 'A: count → 2 (snapshot থেকে; "A পড়েছে fri-18" লিখে রাখা হলো, কোনো lock না)');
    s('B', 'read', 'B: count → 2 ("B পড়েছে fri-18" লিখে রাখা হলো)');
    s('A', 'write', 'A: INSERT → database দেখে B এটা পড়েছিল: "B-এর পড়া এখন পুরোনো" দাগ দিল');
    s('B', 'write', 'B: INSERT → একইভাবে A-এর পড়ায় দাগ');
    s('A', 'commit', 'A: COMMIT → ঠিক আছে, B এখনো commit করেনি');
    s('B', 'abort', 'B: COMMIT → ERROR 40001: যা পড়ে সিদ্ধান্ত নিয়েছিলে, A সেটা বদলে commit করেছে');
    s('B', 'read', 'B: retry, নতুন snapshot → count → 3');
    s('B', 'refuse', 'B: slot full');
    return { steps, ok: true, waitedMs: 0, aborts: 1, verdict: 'কেউ কারো জন্য অপেক্ষা করেনি। শেষে database দেখল B পুরোনো তথ্যের ওপর লিখেছে, তাই B-কে abort করল।' };
  }

  // A long report (3 s) reads all orders; B is a checkout that writes one order.
  if (tech === 'serial') {
    s('A', 'read', 'A (report): read-only, তাই serial loop-এর বাইরে একটা snapshot-এ চলে');
    s('B', 'write', 'B (checkout): loop-এ INSERT order');
    s('B', 'commit', 'B: COMMIT, কোনো অপেক্ষা ছাড়া');
    s('A', 'commit', 'A: 3 s পরে report শেষ, পুরোনো snapshot-এ যা ছিল তাই দেখাল');
    return { steps, ok: true, waitedMs: 0, aborts: 0, verdict: 'Read-only লম্বা কাজ loop-এর বাইরে snapshot-এ রাখলে লেখার লাইন আটকায় না। Report-টা loop-এর ভেতরে চালালে 3 s সব লেখা বন্ধ থাকত।' };
  }
  if (tech === '2pl') {
    s('A', 'read', 'A (report): সব order পড়ছে, পড়া প্রতিটা row আর range-এ shared lock');
    s('B', 'wait', 'B (checkout): INSERT চায় exclusive lock, report-এর shared lock আছে → অপেক্ষা');
    s('A', 'commit', 'A: 3 s পরে COMMIT, সব lock ছাড়ল');
    s('B', 'write', 'B: এবার INSERT order');
    s('B', 'commit', 'B: COMMIT, 3 s দেরিতে');
    return { steps, ok: true, waitedMs: 3000, aborts: 0, verdict: '2PL-এ পাঠক লেখককে আটকায়। একটা লম্বা report চলাকালীন সব checkout লাইনে: p99 latency 3 s ছাড়িয়ে যায়।' };
  }
  s('A', 'read', 'A (report): snapshot থেকে সব order পড়ছে, কোনো lock নেই');
  s('B', 'write', 'B (checkout): INSERT order, কোনো অপেক্ষা নেই');
  s('B', 'commit', 'B: COMMIT');
  s('A', 'commit', 'A: 3 s পরে report শেষ; read-only, তাই abort-এর প্রশ্নই নেই');
  return { steps, ok: true, waitedMs: 0, aborts: 0, verdict: 'SSI-তে পাঠক আর লেখক কেউ কাউকে আটকায় না। Read-only report কখনো write skew ঘটাতে পারে না, তাই তাকে abort করার দরকারও নেই।' };
}

export type WorkloadInput = {
  tech: Technique;
  txCount: number; // transactions arriving together
  hotPercent: number; // share that touch the same hot data (0-100)
  roundTrips: number; // app <-> database round trips per transaction (interactive style)
  rttMs: number; // one round trip
  workMs: number; // database work per transaction
  storedProcedure: boolean; // send the whole transaction at once (no round trips inside)
  connections: number; // concurrent transactions the database runs (2PL, SSI)
  report: boolean; // a long read-only report runs at the same time
  reportMs: number;
};

export type WorkloadResult = {
  txMs: number; // duration of one transaction
  totalMs: number; // until the last transaction commits
  throughput: number; // committed tx per second
  attempts: number;
  aborts: number;
  wastedMs: number; // database time spent on attempts that were thrown away
  longestWaitMs: number; // the unluckiest transaction's wait before its successful run
};

/**
 * A deliberately coarse model.
 * - serial: one thread, every transaction in line; the report runs outside the loop on a snapshot.
 * - 2pl: hot transactions queue behind each other's locks; cold ones run in parallel; a report's
 *   shared locks make every writer wait for it.
 * - ssi: everyone runs in parallel; among concurrent hot transactions one commits per round and the
 *   rest abort and retry; aborted attempts still use connections.
 */
export function workload(i: WorkloadInput): WorkloadResult {
  const txMs = i.storedProcedure ? i.workMs : i.roundTrips * i.rttMs + i.workMs;
  const n = Math.max(0, Math.round(i.txCount));
  const hot = Math.round((n * i.hotPercent) / 100);
  const c = Math.max(1, Math.round(i.connections));

  let totalMs: number;
  let attempts = n;
  let longestWaitMs: number;

  if (i.tech === 'serial') {
    totalMs = n * txMs;
    longestWaitMs = Math.max(0, n - 1) * txMs;
  } else if (i.tech === '2pl') {
    const reportDelay = i.report ? i.reportMs : 0;
    totalMs = Math.max(hot * txMs, Math.ceil(n / c) * txMs) + reportDelay;
    longestWaitMs = Math.max(Math.max(0, hot - 1) * txMs, (Math.ceil(n / c) - 1) * txMs) + reportDelay;
  } else {
    let remaining = hot;
    let hotAttempts = 0;
    while (remaining > 0) {
      hotAttempts += Math.min(remaining, c);
      remaining -= 1;
    }
    attempts = n - hot + hotAttempts;
    totalMs = Math.max(hot * txMs, Math.ceil(attempts / c) * txMs);
    longestWaitMs = Math.max(Math.max(0, hot - 1) * txMs, (Math.ceil(attempts / c) - 1) * txMs);
  }

  const aborts = attempts - n;
  return {
    txMs,
    totalMs,
    throughput: totalMs > 0 ? (n / totalMs) * 1000 : 0,
    attempts,
    aborts,
    wastedMs: aborts * txMs,
    longestWaitMs,
  };
}

/** Upper bound on total throughput for partitioned serial execution when some transactions cross partitions. */
export function partitionedSerialLimit(perCore: number, cores: number, crossShare: number, crossLimit: number): number {
  const allLocal = perCore * cores;
  if (crossShare <= 0) return allLocal;
  return Math.min(allLocal, crossLimit / crossShare);
}
