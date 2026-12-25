/**
 * Compatibility rules for common schema changes, a rolling-deploy mix and the
 * "old code rewrites a newer record" problem. Rules follow Protocol Buffers (proto3),
 * Avro schema resolution and plain JSON read by a tolerant reader.
 */

export type Format = 'protobuf' | 'avro' | 'json';
export type Change = 'add-default' | 'add-required' | 'remove-default' | 'remove-required' | 'rename' | 'widen' | 'reuse';
export type Verdict = 'ok' | 'risk' | 'break';

export interface Rule {
  backward: Verdict; // new code reads old data
  forward: Verdict; // old code reads new data
  why: string;
}

export const CHANGE_LABELS: Record<Change, string> = {
  'add-default': 'নতুন field, default সহ',
  'add-required': 'নতুন field, default নেই (বাধ্যতামূলক)',
  'remove-default': 'Field বাদ, যার default ছিল',
  'remove-required': 'Field বাদ, যা পুরোনো code-এ বাধ্যতামূলক',
  rename: 'Field-এর নাম বদল',
  widen: 'Type বড় করা (32-bit থেকে 64-bit)',
  reuse: 'পুরোনো number বা নাম নতুন অর্থে',
};

export const RULES: Record<Format, Record<Change, Rule>> = {
  protobuf: {
    'add-default': { backward: 'ok', forward: 'ok', why: 'পুরোনো data-য় field নেই, নতুন code default (0, "") দেখে; পুরোনো code অচেনা number বাদ দেয়।' },
    'add-required': { backward: 'break', forward: 'ok', why: 'proto3-এ required নেই, কিন্তু নতুন code যদি field-টা না পেলে ভুল ধরে, পুরোনো data সেখানে আটকায়।' },
    'remove-default': { backward: 'ok', forward: 'ok', why: 'পুরোনো code field না পেয়ে default দেখে। Number-টা reserved রাখো।' },
    'remove-required': { backward: 'ok', forward: 'break', why: 'পুরোনো code field-টা আশা করে; নতুন data-য় নেই, তাই পুরোনো code ভুল বা খালি মানে চলে।' },
    rename: { backward: 'ok', forward: 'ok', why: 'Wire-এ নাম যায় না, শুধু number।' },
    widen: { backward: 'ok', forward: 'risk', why: 'int32 আর int64 wire-এ একই varint। কিন্তু পুরোনো code বড় মান 32-bit-এ কেটে ফেলে।' },
    reuse: { backward: 'break', forward: 'break', why: 'পুরোনো byte-এ সেই number-এর পুরোনো অর্থ; নতুন code ভুল মান পড়ে, কোনো error ছাড়া।' },
  },
  avro: {
    'add-default': { backward: 'ok', forward: 'ok', why: 'নতুন reader পুরোনো data-য় default বসায়; পুরোনো reader নতুন field বাদ দেয়।' },
    'add-required': { backward: 'break', forward: 'ok', why: 'নতুন reader পুরোনো data-য় field পায় না, default-ও নেই: পড়া যায় না।' },
    'remove-default': { backward: 'ok', forward: 'ok', why: 'পুরোনো reader field না পেয়ে নিজের default বসায়।' },
    'remove-required': { backward: 'ok', forward: 'break', why: 'পুরোনো reader-এর schema-য় field-টার default নেই; নতুন data পড়া যায় না।' },
    rename: { backward: 'ok', forward: 'break', why: 'নতুন reader alias দিয়ে পুরোনো নাম চেনে; পুরোনো reader নতুন নাম চেনে না।' },
    widen: { backward: 'ok', forward: 'break', why: 'Avro reader int-কে long-এ তুলতে পারে, কিন্তু long-কে int-এ নামাতে পারে না।' },
    reuse: { backward: 'break', forward: 'break', why: 'নাম মিলবে কিন্তু type বা অর্থ মিলবে না।' },
  },
  json: {
    'add-default': { backward: 'ok', forward: 'ok', why: 'Tolerant reader অচেনা key বাদ দেয়; নতুন code না-থাকা key-তে নিজের default দেয়।' },
    'add-required': { backward: 'break', forward: 'ok', why: 'পুরোনো document-এ key নেই; নতুন code-এর validation আটকায়।' },
    'remove-default': { backward: 'ok', forward: 'ok', why: 'পুরোনো code না-থাকা key-তে default দিলে চলে।' },
    'remove-required': { backward: 'ok', forward: 'break', why: 'পুরোনো code key-টা চায়।' },
    rename: { backward: 'break', forward: 'break', why: 'JSON-এ নাম data-র অংশ; দুই পাশেই একটা key হারায়, যদি না code দুটো নামই পড়ে।' },
    widen: { backward: 'ok', forward: 'risk', why: 'JSON-এ একটাই number; কিন্তু JavaScript-এ 2^53-এর বেশি মান বদলে যায়।' },
    reuse: { backward: 'break', forward: 'break', why: 'একই key, অন্য অর্থ: পুরোনো data নতুন code ভুল বোঝে।' },
  },
};

/** Which side must be upgraded first for this change to be safe. */
export function deployOrder(rule: Rule): string {
  const b = rule.backward !== 'break';
  const f = rule.forward === 'ok';
  if (b && f) return 'যেকোনো ক্রমে deploy করা যায়';
  if (b) return 'আগে সব reader (যারা পড়ে) update, তারপর writer';
  if (f) return 'আগে সব writer (যারা লেখে) update, তারপর reader; পুরোনো data থাকলে migrate করতে হবে';
  return 'এক ধাপে নিরাপদ না: নতুন field বা নতুন version দিয়ে ধাপে ধাপে (expand, তারপর contract)';
}

/* ------------------------------------------------------------------ */
/* Rolling deploy                                                       */
/* ------------------------------------------------------------------ */

export interface DeployMix {
  oldReadsOld: number;
  oldReadsNew: number;
  newReadsOld: number;
  newReadsNew: number;
}

/**
 * Requests whose data was written by one random server and read by another random server,
 * while `upgraded` of `servers` run the new version.
 */
export function deployMix(servers: number, upgraded: number, requests: number): DeployMix {
  if (servers <= 0 || upgraded < 0 || upgraded > servers) throw new Error('invalid deploy state');
  const pNew = upgraded / servers;
  const pOld = 1 - pNew;
  const r = (p: number) => Math.round(requests * p);
  return {
    oldReadsOld: r(pOld * pOld),
    oldReadsNew: r(pOld * pNew),
    newReadsOld: r(pNew * pOld),
    newReadsNew: r(pNew * pNew),
  };
}

/* ------------------------------------------------------------------ */
/* Old code rewriting a newer record                                    */
/* ------------------------------------------------------------------ */

export type WriteMode = 'replace-known' | 'keep-unknown' | 'set-field';

export type Doc = Record<string, string | number>;

/** What the record looks like after old code (which knows only `known`) changes one field. */
export function oldCodeUpdate(doc: Doc, known: string[], field: string, value: string | number, mode: WriteMode): Doc {
  if (mode === 'replace-known') {
    const out: Doc = {};
    for (const k of known) {
      const v = doc[k];
      if (v !== undefined) out[k] = v;
    }
    out[field] = value;
    return out;
  }
  // keep-unknown and set-field give the same document; they differ in what goes over the wire
  return { ...doc, [field]: value };
}

export const lostFields = (before: Doc, after: Doc) => Object.keys(before).filter((k) => !(k in after));
