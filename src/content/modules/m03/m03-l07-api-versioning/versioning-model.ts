/**
 * Which API changes break clients, how a request picks a version, and how
 * long an old version keeps getting traffic.
 */

export type Verdict = 'safe' | 'risk' | 'breaking';

export interface ApiChange {
  id: string;
  label: string;
  verdict: Verdict;
  why: string;
  instead: string;
}

export const CHANGES: ApiChange[] = [
  { id: 'add-field', label: 'Response-এ নতুন field', verdict: 'safe', why: 'যে client field-টা চেনে না, সে উপেক্ষা করে (tolerant reader)।', instead: 'সরাসরি করো; document-এ লেখো।' },
  { id: 'add-param', label: 'নতুন ঐচ্ছিক query parameter', verdict: 'safe', why: 'পুরোনো client পাঠায় না, server default ধরে।', instead: 'সরাসরি করো; default আগের আচরণের মতো রাখো।' },
  { id: 'add-endpoint', label: 'নতুন endpoint', verdict: 'safe', why: 'কেউ আগে থেকে এটা ব্যবহার করত না।', instead: 'সরাসরি করো।' },
  { id: 'remove-field', label: 'Response থেকে field বাদ', verdict: 'breaking', why: 'যে client field-টা পড়ে, সে undefined পায় আর ভাঙে।', instead: 'নতুন version-এ বাদ দাও; পুরোনোতে রেখে দাও।' },
  { id: 'rename', label: 'Field-এর নাম বদল', verdict: 'breaking', why: 'JSON-এ নাম data-র অংশ; পুরোনো নাম হারায়।', instead: 'কিছুদিন দুটো নামই পাঠাও (expand আর contract), বা নতুন version।' },
  { id: 'type', label: 'Field-এর type বদল (number থেকে object)', verdict: 'breaking', why: 'price.toFixed() বা price * qty হঠাৎ ভুল বা crash।', instead: 'নতুন নামে নতুন field যোগ করো, বা নতুন version।' },
  { id: 'required', label: 'ঐচ্ছিক parameter বাধ্যতামূলক করা', verdict: 'breaking', why: 'পুরোনো client পাঠায় না, এখন 400 পায়।', instead: 'না পেলে আগের মতো default ধরো।' },
  { id: 'enum', label: 'Response-এর enum-এ নতুন মান (status: "partially_shipped")', verdict: 'risk', why: 'যে client সব মানের জন্য switch লিখেছে, সে অচেনা মানে আটকে যেতে পারে।', instead: 'আগে থেকে document-এ বলো "নতুন মান আসতে পারে", আর অচেনা মান সামলাতে বলো।' },
  { id: 'default', label: 'Default sort বা page size বদল', verdict: 'breaking', why: 'Format একই, কিন্তু ফল আলাদা; যে client প্রথম item-কে "সবচেয়ে নতুন" ধরত সে ভুল দেখায়।', instead: 'নতুন আচরণ parameter দিয়ে চাইতে দাও; default পুরোনো থাকুক।' },
  { id: 'validation', label: 'Validation কড়া করা (name 100 থেকে 50 অক্ষর)', verdict: 'breaking', why: 'কাল যে request চলত, আজ 422।', instead: 'নতুন version-এ, বা আগে warning দিয়ে মাপো কতজন সীমা পেরোয়।' },
  { id: 'error', label: 'একই error-এ অন্য status code (404 থেকে 410)', verdict: 'breaking', why: 'Client status দেখে সিদ্ধান্ত নেয়; অচেনা status-এ ভুল পথে যায়।', instead: 'Error-এর আকার আর code স্থির রাখো; নতুনটা নতুন version-এ।' },
  { id: 'bugfix', label: 'Bug fix যাতে output বদলায়', verdict: 'risk', why: 'কেউ না কেউ পুরোনো, ভুল আচরণের ওপর নির্ভর করছে; যথেষ্ট user থাকলে যেকোনো দেখা আচরণই চুক্তি।', instead: 'কে ব্যবহার করে মেপে দেখো; বড় হলে version বা ঘোষণা দিয়ে।' },
];

/* ------------------------------------------------------------------ */
/* Dated versions with downgrade steps                                  */
/* ------------------------------------------------------------------ */

export type Body = Record<string, unknown>;

export const VERSIONS: { date: string; note: string; downgrade?: (b: Body) => Body }[] = [
  { date: '2025-01-15', note: 'প্রথম version' },
  {
    date: '2025-06-01',
    note: 'price এখন object',
    downgrade: ({ price, ...rest }) => ({ ...rest, price: (price as { amount: number }).amount }),
  },
  { date: '2026-03-10', note: 'name-এর নাম এখন title', downgrade: ({ title, ...rest }) => ({ ...rest, name: title }) },
];

export const LATEST = VERSIONS.at(-1)?.date ?? '2026-03-10';

export const latestProduct = (): Body => ({ id: 42, title: 'Running shoe', price: { amount: 2499, currency: 'BDT' } });

/** Undo every change newer than the client's version, newest first. Returns the steps applied too. */
export function forVersion(body: Body, clientVersion: string): { body: Body; steps: string[] } {
  let out = body;
  const steps: string[] = [];
  for (let i = VERSIONS.length - 1; i > 0; i--) {
    const v = VERSIONS[i];
    if (v?.downgrade && v.date > clientVersion) {
      out = v.downgrade(out);
      steps.push(`${v.date}-এর বদল ফেরানো: ${v.note}`);
    }
  }
  return { body: out, steps };
}

/* ------------------------------------------------------------------ */
/* Retiring an old version                                              */
/* ------------------------------------------------------------------ */

/** Weeks until daily calls on the old version fall below `threshold`, if `weeklyMove` of the rest move each week. */
export function weeksToSunset(dailyCalls: number, weeklyMove: number, threshold: number): number {
  if (weeklyMove <= 0 || weeklyMove >= 1) throw new Error('weeklyMove must be between 0 and 1');
  if (dailyCalls <= threshold) return 0;
  return Math.ceil(Math.log(threshold / dailyCalls) / Math.log(1 - weeklyMove));
}

export const callsAfter = (dailyCalls: number, weeklyMove: number, weeks: number) => Math.round(dailyCalls * (1 - weeklyMove) ** weeks);
