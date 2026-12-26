import { useState } from 'react';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { contention, twoAdmins, type Method, type SaveMode } from './lock-model';

const fmt = (n: number) => n.toLocaleString('en-US');

const METHOD_TEXT: Record<Method, { label: string; code: string }> = {
  'read-modify-write': {
    label: 'পড়ো-হিসাব-লেখো',
    code: "SELECT stock …;  -- app: stock - 1\nUPDATE products SET stock = $1 WHERE id = 7;",
  },
  atomic: {
    label: 'Atomic UPDATE',
    code: 'UPDATE products SET stock = stock - 1\n WHERE id = 7 AND stock > 0;',
  },
  'for-update': {
    label: 'SELECT … FOR UPDATE',
    code: 'BEGIN;\nSELECT stock … FOR UPDATE;  -- lock now\n-- app logic, then UPDATE\nCOMMIT;',
  },
  'auto-detect': {
    label: 'Automatic detection',
    code: 'BEGIN ISOLATION LEVEL REPEATABLE READ;\nSELECT …; UPDATE …;  -- 40001 → retry\nCOMMIT;',
  },
  optimistic: {
    label: 'Version column',
    code: 'UPDATE products SET stock = $1, version = version + 1\n WHERE id = 7 AND version = $2;  -- 0 rows → retry',
  },
};

export function LockingLab() {
  const [method, setMethod] = useState<Method>('read-modify-write');
  const [buyers, setBuyers] = useState(10);
  const [stock, setStock] = useState(100);
  const [logicMs, setLogicMs] = useState(20);
  const r = contention({ method, buyers, stock, logicMs, writeMs: 1 });

  let verdict: string;
  if (!r.correct)
    verdict =
      r.expectedStock < 0
        ? `${fmt(r.orders)}টা order, কিন্তু stock ছিল ${fmt(stock)}: ${fmt(-r.expectedStock)}টা জিনিস বিক্রি হলো যা গুদামে নেই।`
        : `${fmt(r.orders)}টা order, কিন্তু stock কমেছে মাত্র ${fmt(stock - r.finalStock)}: ${fmt(r.lostUpdates)}টা update হারিয়েছে।`;
  else if (method === 'atomic') verdict = 'হিসাব ঠিক, আর শুধু ছোট লেখাটা লাইনে দাঁড়ায়, app-এর logic না। সম্ভব হলে এটাই সবচেয়ে সস্তা।';
  else if (method === 'for-update') verdict = 'হিসাব ঠিক, কেউ retry করে না, কিন্তু সবাই পুরো logic-এর সময় ধরে লাইনে দাঁড়ায়।';
  else verdict = `হিসাব ঠিক, কিন্তু database ${fmt(r.attempts)}টা attempt চালিয়েছে ${fmt(r.orders + r.rejected)} জনের জন্য: ${fmt(r.retries)}টা বাতিল কাজ।`;

  return (
    <SimulationFrame
      title="একই row-এ অনেকজন: পাঁচটা উপায়ের তুলনা"
      instruction="একই মুহূর্তে কতজন একই product কিনছে, stock কত আর app-এর logic কত সময় নেয়, বদলাও। তারপর উপায় বদলে দেখো ফল ঠিক কিনা, কে কতক্ষণ অপেক্ষা করে, আর database কত বাড়তি কাজ করে।"
      controls={
        <div className="space-y-3">
          <Choice
            label="উপায়"
            value={method}
            onChange={setMethod}
            options={(Object.keys(METHOD_TEXT) as Method[]).map((m) => ({ value: m, label: METHOD_TEXT[m].label }))}
          />
          <Slider label="একসাথে buyer" value={buyers} min={2} max={200} step={1} onChange={setBuyers} />
          <Slider label="শুরুর stock" value={stock} min={1} max={200} step={1} onChange={setStock} />
          <Slider label="App-এর logic (পড়া থেকে লেখা)" value={logicMs} min={1} max={300} step={1} unit="ms" onChange={setLogicMs} />
        </div>
      }
      simplifications={[
        'সবাই ঠিক একই মুহূর্তে শুরু করে; এটা সবচেয়ে খারাপ অবস্থা। প্রতিটা লেখা 1 ms।',
        'Optimistic আর automatic detection-এ প্রতি round-এ একজন জেতে, বাকিরা সাথে সাথে retry করে, backoff ছাড়া।',
        'সময়গুলো model-এর হিসাব, benchmark না।',
      ]}
    >
      <div className="space-y-3">
        <pre className="overflow-x-auto rounded-md bg-[var(--surface-2)] p-2 font-mono text-xs">{METHOD_TEXT[method].code}</pre>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Order হলো" value={fmt(r.orders)} tone={r.correct ? 'neutral' : 'error'} />
          <Readout label="শেষে stock" value={fmt(r.finalStock)} tone={r.correct ? 'ok' : 'error'} />
          <Readout label="হওয়ার কথা" value={fmt(r.expectedStock)} tone={r.expectedStock < 0 ? 'error' : 'neutral'} />
          <Readout label="শেষজনের অপেক্ষা" value={`${fmt(r.worstWaitMs)} ms`} tone={r.worstWaitMs > 1000 ? 'warn' : 'neutral'} />
          <Readout label="Database-এর attempt" value={fmt(r.attempts)} tone={r.retries > r.orders * 5 ? 'warn' : 'neutral'} />
          <Readout label="Retry (বাতিল কাজ)" value={fmt(r.retries)} />
        </div>
        <p className="text-sm" aria-live="polite">
          {verdict}
          {r.rejected > 0 && r.correct ? ` ${fmt(r.rejected)} জন ঠিকভাবে "stock শেষ" শুনল।` : ''}
        </p>
      </div>
    </SimulationFrame>
  );
}

export function AdminEditLab() {
  const [mode, setMode] = useState<SaveMode>('whole-row');
  const r = twoAdmins(mode);
  return (
    <SimulationFrame
      title="দুই admin, একই product form"
      instruction="A দাম 1,000 থেকে 900 করে, B বর্ণনা বদলায়, দুজনেই একই সময় form খুলেছিল। Save-এর ধরন বদলে দেখো কার বদল টিকে থাকে।"
      controls={
        <Choice
          label="Save কীভাবে হয়"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'whole-row', label: 'পুরো row লিখে দাও' },
            { value: 'version-check', label: 'Version মিলিয়ে লেখো' },
          ]}
        />
      }
      simplifications={['দুজনের save পরপর আসে, মাঝে কয়েক মিনিট। Conflict-এর পর B নিজের বদলটা নতুন data-র ওপর আবার বসায়; বাস্তবে UI user-কে দেখিয়ে জিজ্ঞেস করতে পারে।']}
    >
      <div className="space-y-3">
        <ol className="list-decimal space-y-1 pl-5 text-sm" aria-live="polite">
          {r.log.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
        <div className="grid grid-cols-3 gap-2">
          <Readout label="price" value={fmt(r.final.price)} tone={r.final.price === 900 ? 'ok' : 'error'} />
          <Readout label="description" value={r.final.description} tone={r.final.description === 'নতুন বর্ণনা' ? 'ok' : 'error'} />
          <Readout label="version" value={String(r.final.version)} />
        </div>
        <p className="text-sm">
          {r.lost.length > 0
            ? `হারিয়ে গেছে: ${r.lost.join(', ')}। কেউ কোনো error দেখেনি; A ভাবছে দাম 900।`
            : 'দুটো বদলই আছে। B-এর প্রথম save আটকে গিয়েছিল, কারণ সে পুরোনো version দেখে লিখছিল।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
