// Single-leader replication in discrete ticks: one leader, two followers.
// Pure functions that return a new state; used by the lesson's lab.

export type Mode = 'async' | 'sync' | 'semi-sync';

export type Entry = { id: number; term: number };
const same = (a: Entry, b: Entry) => a.id === b.id && a.term === b.term;
const has = (log: Entry[], e: Entry) => log.some((x) => same(x, e));

export type Node = {
  name: string;
  log: Entry[]; // writes applied, in order
  up: boolean;
  delay: number; // ticks for a change to reach this node from the leader
  sync: boolean; // the leader waits for this follower before acknowledging
};

export type InFlight = { to: number; entry: Entry; arrives: number };

export type Cluster = {
  mode: Mode;
  tick: number;
  term: number;
  leader: number; // index into nodes
  nodes: Node[];
  inFlight: InFlight[];
  nextId: number;
  acked: Entry[]; // writes the client was told succeeded
  pending: Entry[]; // written on the leader, waiting for the sync follower
  lost: Entry[]; // acknowledged writes missing after a failover
  reused: number[]; // ids handed out again after a failover
  events: string[];
};

export function createCluster(mode: Mode, delays: [number, number]): Cluster {
  return {
    mode,
    tick: 0,
    term: 1,
    leader: 0,
    nodes: [
      { name: 'Node A', log: [], up: true, delay: 0, sync: false },
      { name: 'Node B', log: [], up: true, delay: delays[0], sync: mode !== 'async' },
      { name: 'Node C', log: [], up: true, delay: delays[1], sync: false },
    ],
    inFlight: [],
    nextId: 1,
    acked: [],
    pending: [],
    lost: [],
    reused: [],
    events: [],
  };
}

/** Node by index; indexes always come from the cluster itself. */
export function nd(c: Cluster, i: number): Node {
  const n = c.nodes[i];
  if (!n) throw new Error(`no node ${i}`);
  return n;
}

const clone = (c: Cluster): Cluster => ({
  ...c,
  nodes: c.nodes.map((n) => ({ ...n, log: [...n.log] })),
  inFlight: c.inFlight.map((f) => ({ ...f })),
  reused: [...c.reused],
  acked: [...c.acked],
  pending: [...c.pending],
  lost: [...c.lost],
  events: [...c.events],
});

const followers = (c: Cluster) => c.nodes.map((_, i) => i).filter((i) => i !== c.leader);

/** Acknowledge pending writes whose sync follower has them (or that no longer need to wait). */
function settle(c: Cluster) {
  const syncIdx = followers(c).find((i) => nd(c, i).sync);
  const still: Entry[] = [];
  for (const e of c.pending) {
    const ok = syncIdx === undefined || has(nd(c, syncIdx).log, e);
    if (ok) {
      c.acked.push(e);
      c.events.push(`Order #${e.id}: client-কে "সফল" জানানো হলো`);
    } else still.push(e);
  }
  c.pending = still;
}

/** In semi-sync mode, if the sync follower is down, promote the other follower to sync. */
function fixSync(c: Cluster) {
  if (c.mode !== 'semi-sync') return;
  const fs = followers(c);
  const current = fs.find((i) => nd(c, i).sync);
  if (current !== undefined && nd(c, current).up) return;
  const other = fs.find((i) => i !== current && nd(c, i).up);
  if (other === undefined) return;
  if (current !== undefined) nd(c, current).sync = false;
  nd(c, other).sync = true;
  c.events.push(`${nd(c, other).name} এখন sync follower`);
}

export function write(prev: Cluster): Cluster {
  const c = clone(prev);
  const leader = nd(c, c.leader);
  if (!leader.up) {
    c.events.push('Leader বন্ধ: লেখা নেওয়ার কেউ নেই');
    return c;
  }
  const entry: Entry = { id: c.nextId++, term: c.term };
  leader.log.push(entry);
  for (const i of followers(c)) c.inFlight.push({ to: i, entry, arrives: c.tick + nd(c, i).delay });
  c.events.push(`Order #${entry.id} leader-এ লেখা হলো`);
  deliver(c);
  if (c.mode === 'async') {
    c.acked.push(entry);
    c.events.push(`Order #${entry.id}: client-কে "সফল" জানানো হলো (follower-এর অপেক্ষা ছাড়া)`);
  } else {
    c.pending.push(entry);
    settle(c);
  }
  return c;
}

function deliver(c: Cluster) {
  const keep: InFlight[] = [];
  for (const f of c.inFlight) {
    const node = nd(c, f.to);
    if (f.arrives <= c.tick && node.up) {
      if (!has(node.log, f.entry)) node.log.push(f.entry);
    } else keep.push(f);
  }
  c.inFlight = keep;
}

export function tick(prev: Cluster): Cluster {
  const c = clone(prev);
  c.tick += 1;
  deliver(c);
  if (c.mode !== 'async') settle(c);
  return c;
}

export function toggleNode(prev: Cluster, index: number): Cluster {
  const c = clone(prev);
  const node = nd(c, index);
  node.up = !node.up;
  c.events.push(`${node.name} ${node.up ? 'আবার চালু' : 'বন্ধ হয়ে গেল'}`);
  if (node.up && index !== c.leader) {
    // catch-up recovery: ask the leader for everything after the last applied entry
    const leaderLog = nd(c, c.leader).log;
    // a returning old leader may hold writes the new leader never got: discard them
    const extra = node.log.filter((e) => !has(leaderLog, e));
    if (extra.length > 0) {
      node.log = node.log.filter((e) => has(leaderLog, e));
      c.events.push(`${node.name} এখন follower; তার replicate না হওয়া লেখা ${extra.map((e) => `#${e.id}`).join(', ')} বাদ দেওয়া হলো`);
    }
    const missing = leaderLog.filter((e) => !has(node.log, e));
    c.inFlight = c.inFlight.filter((f) => f.to !== index);
    for (const entry of missing) c.inFlight.push({ to: index, entry, arrives: c.tick + node.delay });
    if (missing.length > 0) c.events.push(`${node.name} নিজের log দেখে বাকি ${missing.length}টা change চাইল (catch-up)`);
  }
  fixSync(c);
  deliver(c);
  if (c.mode !== 'async') settle(c);
  return c;
}

/** The leader crashes; promote the most up-to-date live follower. Acknowledged writes it lacks are lost. */
export function failover(prev: Cluster): Cluster {
  const c = clone(prev);
  const old = c.leader;
  nd(c, old).up = false;
  c.events.push(`${nd(c, old).name} (leader) crash করল`);
  const candidates = followers(c).filter((i) => nd(c, i).up);
  if (candidates.length === 0) {
    c.events.push('কোনো চালু follower নেই, নতুন leader বানানো গেল না');
    return c;
  }
  candidates.sort((a, b) => nd(c, b).log.length - nd(c, a).log.length);
  const next = candidates[0] ?? c.leader;
  c.leader = next;
  for (const n of c.nodes) n.sync = false;
  c.inFlight = []; // changes still on the way from the dead leader never arrive
  c.term += 1;
  const newLog = nd(c, next).log;
  const newlyLost = c.acked.filter((e) => !has(newLog, e) && !has(c.lost, e));
  c.lost.push(...newlyLost);
  c.pending = [];
  c.events.push(`${nd(c, next).name} নতুন leader (সবচেয়ে এগিয়ে থাকা follower)`);
  if (newlyLost.length > 0) c.events.push(`হারাল: order ${newlyLost.map((e) => `#${e.id}`).join(', ')}, client আগেই "সফল" শুনেছিল`);
  // The remaining follower now follows the new leader and copies what it lacks
  for (const i of followers(c)) {
    if (!nd(c, i).up) continue;
    const missing = newLog.filter((e) => !has(nd(c, i).log, e));
    for (const entry of missing) c.inFlight.push({ to: i, entry, arrives: c.tick + nd(c, i).delay });
    if (c.mode !== 'async') nd(c, i).sync = true;
  }
  // New ids continue from what the new leader has seen, so lost ids get reused
  const before = c.nextId;
  c.nextId = (newLog.length > 0 ? Math.max(...newLog.map((e) => e.id)) : 0) + 1;
  for (let id = c.nextId; id < before; id++) if (!c.reused.includes(id)) c.reused.push(id);
  if (c.nextId < before) c.events.push(`নতুন leader-এর counter পিছিয়ে: পরের order আবার #${c.nextId} পাবে`);
  deliver(c);
  return c;
}

export function lagOf(c: Cluster, index: number): number {
  return nd(c, c.leader).log.length - nd(c, index).log.length;
}
