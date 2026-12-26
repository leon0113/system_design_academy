import { useState } from 'react';
import { Choice, Readout, SimButton, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { raceOutcome, raceSteps, runCheckout, type RaceMode } from './tx-model';

/* ------------------------------------------------------------------ */
/* Checkout lab                                                        */
/* ------------------------------------------------------------------ */

type Crash = '0' | '1' | '2' | '3';

export function CheckoutLab() {
  const [useTx, setUseTx] = useState(false);
  const [crash, setCrash] = useState<Crash>('2');
  const [ackLost, setAckLost] = useState(false);
  const [retry, setRetry] = useState(false);
  const [idem, setIdem] = useState(false);
  const r = runCheckout({ useTx, crashAfter: Number(crash) as 0 | 1 | 2 | 3, ackLost, retry, idempotencyKey: idem });
  const broken = r.invariants.filter((i) => !i.ok);
  const last = r.attempts[r.attempts.length - 1]!;

  let verdict: string;
  if (broken.length === 0 && r.state.orders.length === 1) verdict = 'সব নিয়ম ঠিক আছে, আর customer ঠিক একটা order পেয়েছে।';
  else if (broken.length === 0) verdict = 'Database-এর নিয়ম ভাঙেনি, কিন্তু কোনো order হয়নি: customer error দেখেছে। Transaction অন্তত অর্ধেক কাজ রেখে যায়নি, তাই নিরাপদে আবার চেষ্টা করা যায়।';
  else if (!useTx) verdict = 'Transaction ছাড়া প্রতিটা statement আলাদাভাবে save হয়েছে। Crash-এর পর অর্ধেক কাজ থেকে গেছে, আর কোনটা হয়েছে কোনটা হয়নি সেটা খুঁজে বের করার উপায় নেই।';
  else verdict = 'Transaction নিজের কাজ ঠিকমতো করেছে, তবু ভুল হয়েছে: প্রথম চেষ্টা আসলে commit হয়েছিল, retry আরেকটা order বানিয়েছে। এটা transaction-এর বাইরের সমস্যা; idempotency key চালু করে দেখো।';

  return (
    <SimulationFrame
      title="Checkout-এর চারটা লেখা: transaction থাকলে আর না থাকলে"
      instruction="একটা checkout-এ চারটা লেখা: stock কমানো, order, payment, user-এর order_count। Transaction চালু বা বন্ধ করো, মাঝপথে crash ঘটাও, উত্তর হারিয়ে যাক, retry করো। নিচে দেখো database-এ কী থাকল আর কোন নিয়ম ভাঙল।"
      controls={
        <div className="space-y-3">
          <Toggle label="Transaction (BEGIN … COMMIT)" checked={useTx} onChange={setUseTx} description="বন্ধ থাকলে প্রতিটা statement নিজে নিজে save হয়" />
          <Choice
            label="প্রথম চেষ্টায় app crash"
            value={crash}
            onChange={setCrash}
            options={[
              { value: '0', label: 'হবে না' },
              { value: '1', label: '1টা লেখার পর' },
              { value: '2', label: '2টার পর' },
              { value: '3', label: '3টার পর' },
            ]}
          />
          <Toggle label="Commit হলো, কিন্তু উত্তর হারাল" checked={ackLost} onChange={setAckLost} description="Crash না হলে তবেই কাজ করে; app ভাবে ব্যর্থ" />
          <Toggle label="Error হলে app একবার retry করে" checked={retry} onChange={setRetry} />
          <Toggle label="Retry-তে একই idempotency key" checked={idem} onChange={setIdem} description="orders.idem_key UNIQUE, আগে থাকলে নতুন order না" />
        </div>
      }
      simplifications={[
        'একজন customer, একটা product, শুরুতে stock 10। একসাথে অন্য কোনো customer নেই; সেটা নিচের race lab-এ।',
        'Crash মানে app process মরে গেল বা connection কেটে গেল। Database server নিজে ঠিক আছে।',
        'Retry সবসময় একবার, অপেক্ষা ছাড়া। বাস্তবের backoff নিচের code sample-এ।',
      ]}
    >
      <div className="space-y-3">
        <ol className="space-y-2" aria-label="প্রতিটা চেষ্টায় কী ঘটল">
          {r.attempts.map((a) => (
            <li key={a.n} className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-2">
              <p className="text-sm font-semibold">
                চেষ্টা {a.n}:{' '}
                <span style={{ color: a.clientSaw === 'success' ? 'var(--ok)' : 'var(--error)' }}>app দেখল {a.clientSaw === 'success' ? 'সফল' : 'error'}</span>
              </p>
              <ul className="mt-1 space-y-0.5 text-sm">
                {a.events.map((e, i) => (
                  <li key={i} className={e === 'BEGIN' || e === 'COMMIT' ? 'font-mono text-xs' : ''}>
                    {e}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="products.stock" value={String(r.state.stock)} />
          <Readout label="orders" value={String(r.state.orders.length)} tone={r.state.orders.length > 1 ? 'error' : 'neutral'} />
          <Readout label="payments" value={String(r.state.payments)} />
          <Readout label="users.order_count" value={String(r.state.orderCount)} />
        </div>
        <ul className="space-y-1 text-sm" aria-label="Invariant: সবসময় সত্য থাকার কথা">
          {r.invariants.map((i) => (
            <li key={i.label} className="flex items-center gap-2">
              <span
                className="inline-block min-w-14 rounded px-1 text-center text-xs font-semibold"
                style={{ background: i.ok ? 'var(--ok-soft)' : 'var(--error-soft)', color: i.ok ? 'var(--ok)' : 'var(--error)' }}
              >
                {i.ok ? 'ঠিক' : 'ভাঙা'}
              </span>
              {i.label}
            </li>
          ))}
        </ul>
        <p className="text-sm" aria-live="polite">
          শেষ চেষ্টায় app দেখল {last.clientSaw === 'success' ? 'সফল' : 'error'}। {verdict}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Race lab                                                            */
/* ------------------------------------------------------------------ */

export function RaceLab() {
  const [mode, setMode] = useState<RaceMode>('read-modify-write');
  const [start, setStart] = useState<'5' | '1'>('5');
  const [shown, setShown] = useState(0);
  const startStock = Number(start);
  const steps = raceSteps(mode, startStock);
  const visible = steps.slice(0, shown);
  const done = shown >= steps.length;
  const out = raceOutcome(steps, startStock);
  const current = visible[visible.length - 1];
  const stockNow = current ? current.stock : startStock;
  const ordersNow = current ? current.orders : 0;

  const reset = () => setShown(0);

  return (
    <SimulationFrame
      title="দুজন একসাথে কিনছে: হারানো update"
      instruction="A আর B একই মুহূর্তে Buy চাপল। Next চেপে তাদের statement এক এক করে চালাও। পদ্ধতি বা শুরুর stock বদলালে আবার শুরু থেকে।"
      controls={
        <div className="space-y-3">
          <Choice
            label="App কীভাবে stock কমায়"
            value={mode}
            onChange={(v) => {
              setMode(v);
              reset();
            }}
            options={[
              { value: 'read-modify-write', label: 'পড়ো, app-এ হিসাব, লেখো' },
              { value: 'atomic', label: 'এক atomic UPDATE' },
            ]}
          />
          <Choice
            label="শুরুর stock"
            value={start}
            onChange={(v) => {
              setStart(v);
              reset();
            }}
            options={[
              { value: '5', label: '5টা' },
              { value: '1', label: 'শেষ 1টা' },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <SimButton onClick={() => setShown((s) => Math.max(0, s - 1))}>Previous</SimButton>
            <SimButton variant="primary" onClick={() => setShown((s) => Math.min(steps.length, s + 1))}>
              Next
            </SimButton>
            <SimButton onClick={reset}>Reset</SimButton>
          </div>
        </div>
      }
      simplifications={[
        'খারাপ ক্রমটা ইচ্ছা করে বেছে নেওয়া: দুজনেই লেখার আগে পড়ে। বাস্তবে এটা মাঝে মাঝে ঘটে, প্রতিবার না।',
        'Transaction থাকলেও প্রথম পদ্ধতিতে একই ফল হতে পারে, database-এর isolation level-এর ওপর নির্ভর করে (পরের lesson-গুলো)।',
      ]}
    >
      <div className="space-y-3">
        <pre className="overflow-x-auto rounded-md bg-[var(--surface-2)] p-2 font-mono text-xs">
          {mode === 'read-modify-write'
            ? `const { stock } = await db.one('SELECT stock FROM products WHERE id = 7');\nif (stock > 0) await db.none('UPDATE products SET stock = $1 WHERE id = 7', [stock - 1]);`
            : `const r = await db.result('UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0');\nif (r.rowCount === 0) throw new Error('out of stock');`}
        </pre>
        <div className="grid grid-cols-2 gap-2">
          {(['A', 'B'] as const).map((who) => {
            const sees = current ? (who === 'A' ? current.aSees : current.bSees) : null;
            return (
              <div key={who} className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-2" style={{ borderColor: current?.actor === who ? 'var(--accent)' : undefined }}>
                <p className="text-sm font-semibold">Buyer {who}</p>
                <p className="text-xs text-muted">{mode === 'read-modify-write' ? `app-এর memory-তে stock: ${sees ?? '—'}` : 'app কিছু পড়ে না; database নিজেই দেখে'}</p>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-md p-2" style={{ background: 'var(--c-database-soft)' }}>
          <span className="text-sm font-semibold" style={{ color: 'var(--c-database)' }}>
            Database
          </span>
          <span className="font-mono text-sm">products(7).stock = {stockNow}</span>
          <span className="font-mono text-sm">orders = {ordersNow}</span>
        </div>
        <ol className="space-y-1 text-sm" aria-live="polite" aria-label="চালানো statement">
          {visible.length === 0 && <li className="text-muted">এখনো কিছু চলেনি। Next চাপো।</li>}
          {visible.map((s, i) => (
            <li key={i} className="rounded px-2 py-1" style={{ background: i === visible.length - 1 ? 'var(--accent-soft)' : undefined }}>
              <span className="font-semibold">ধাপ {i + 1}</span> ({s.actor}): {s.text}
            </li>
          ))}
        </ol>
        <p className="text-xs text-muted">
          ধাপ {shown} / {steps.length}
        </p>
        {done && (
          <div className="grid gap-2 sm:grid-cols-3">
            <Readout label="Order হলো" value={String(out.orders)} tone={out.oversold ? 'error' : 'neutral'} />
            <Readout label="শেষে stock" value={String(out.finalStock)} tone={out.lostUpdate ? 'error' : 'ok'} />
            <Readout label="হওয়ার কথা ছিল" value={String(out.expectedStock)} tone={out.expectedStock < 0 ? 'error' : 'neutral'} />
          </div>
        )}
        {done && (
          <p className="text-sm">
            {out.oversold
              ? `শেষ 1টা product দুজনকে বিক্রি হয়েছে: oversell। Database-এ stock ${out.finalStock} দেখাচ্ছে, কিন্তু দুটো order-এর একটা পাঠানোর মতো জিনিস গুদামে নেই।`
              : out.lostUpdate
                ? `দুটো order, কিন্তু stock কমেছে মাত্র 1। B-এর লেখা A-এর লেখার ওপর চেপে বসেছে: lost update। গুদামে আসলে ${out.expectedStock}টা, খাতায় দেখাবে ${out.finalStock}টা।`
                : 'Database নিজে পড়া আর লেখা এক ধাপে করেছে, শর্তসহ। দুজন একসাথে এলেও একজন আরেকজনের লেখা দেখে, তাই হিসাব ঠিক।'}
          </p>
        )}
      </div>
    </SimulationFrame>
  );
}
