import { useState } from 'react';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { MS_PER_UNIT, nPlusOne, plan, type OrdersIndex, type PlanNode } from './query-model';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d });

/* ------------------------------------------------------------------ */
/* Planner lab                                                         */
/* ------------------------------------------------------------------ */

function Node({ node, depth }: { node: PlanNode; depth: number }) {
  const ratio = Math.max(node.estRows, 1) / Math.max(node.actualRows, 1);
  const off = ratio > 10 || ratio < 0.1;
  return (
    <li>
      <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1" style={{ marginLeft: depth * 14 }}>
        <p className="text-sm">
          <span className="font-mono font-semibold">{depth > 0 ? '-> ' : ''}{node.op}</span> <span className="text-muted">{node.detail}</span>
        </p>
        <p className="font-mono text-xs">
          অনুমান rows={fmt(node.estRows)} · আসল rows={fmt(node.actualRows)}
          {off && (
            <span className="ml-1 rounded px-1 font-sans font-semibold" style={{ background: 'var(--warn-soft)', color: 'var(--warn)' }}>
              অনুমান অনেক ভুল
            </span>
          )}
        </p>
      </div>
      {node.children.length > 0 && (
        <ul className="mt-1 space-y-1">
          {node.children.map((c, i) => (
            <Node key={i} node={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function PlannerLab() {
  const [emailIndex, setEmailIndex] = useState(true);
  const [ordersIndex, setOrdersIndex] = useState<OrdersIndex>('user_id');
  const [freshStats, setFreshStats] = useState(true);
  const [userOrders, setUserOrders] = useState<'100' | '20000'>('100');
  const r = plan({ emailIndex, ordersIndex, freshStats, userOrders: Number(userOrders) });
  const chosenMs = r.chosen.actualCost * MS_PER_UNIT;
  const bestMs = r.bestActual.actualCost * MS_PER_UNIT;
  const wrong = r.chosen !== r.bestActual;

  return (
    <SimulationFrame
      title="Planner কোন plan বাছে, আর কেন ভুল করে"
      instruction="একটা join query: email দিয়ে user খুঁজে তার শেষ 20টা order। Index আর statistics বদলাও। দেখো planner কোন plan বেছে নিল, তার অনুমান কত row আর আসলে কত, আর আসল খরচ কত হলো।"
      controls={
        <div className="space-y-3">
          <Toggle label="users (email)-এ index" checked={emailIndex} onChange={setEmailIndex} description="না থাকলে email খুঁজতে পুরো users পড়া" />
          <Choice
            label="orders-এ index"
            value={ordersIndex}
            onChange={setOrdersIndex}
            options={[
              { value: 'none', label: 'নেই' },
              { value: 'user_id', label: '(user_id)' },
              { value: 'user_id_created_at', label: '(user_id, created_at)' },
            ]}
          />
          <Toggle label="Statistics টাটকা (ANALYZE চলেছে)" checked={freshStats} onChange={setFreshStats} description="বন্ধ করলে planner ভাবে একটা email-এ 5,000 user, প্রতিজনের গড় 10টা order" />
          <Choice
            label="এই user-এর আসল order"
            value={userOrders}
            onChange={setUserOrders}
            options={[
              { value: '100', label: '100টা' },
              { value: '20000', label: '20,000টা' },
            ]}
          />
        </div>
      }
      simplifications={[
        'খরচের একক PostgreSQL-এর ধাঁচে: পরপর page 1, এলোমেলো page 4, প্রতি row 0.01। আসল planner আরও অনেক কিছু হিসাব করে (cache, parallel worker, memory)।',
        'সময় = খরচ × 0.01 ms, শুধু তুলনার অনুভূতির জন্য; benchmark না।',
        'users 1 লাখ, orders 10 লাখ। শুধু দুটো plan তুলনা করা হয়েছে: nested loop আর hash join।',
      ]}
    >
      <div className="space-y-3">
        <pre className="overflow-x-auto rounded-md bg-[var(--surface-2)] p-2 font-mono text-xs">
          {`SELECT o.* FROM users u JOIN orders o ON o.user_id = u.id\nWHERE u.email = $1 ORDER BY o.created_at DESC LIMIT 20;`}
        </pre>
        <p className="text-sm font-semibold">Planner-এর বাছাই: {r.chosen.name}</p>
        <ul className="space-y-1" aria-label="বাছাই করা plan-এর গাছ">
          <Node node={r.chosen.tree} depth={0} />
        </ul>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="pb-1 text-left text-xs text-muted">সব সম্ভাব্য plan</caption>
            <thead>
              <tr>
                <th scope="col" className="py-1 pr-2">Plan</th>
                <th scope="col" className="py-1 pr-2">অনুমিত খরচ</th>
                <th scope="col" className="py-1">আসল খরচ</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {r.candidates.map((c) => (
                <tr key={c.name} style={{ background: c === r.chosen ? 'var(--accent-soft)' : undefined }}>
                  <td className="py-1 pr-2 font-sans text-sm">
                    {c.name}
                    {c === r.chosen ? ' (বাছাই)' : ''}
                  </td>
                  <td className="py-1 pr-2">{fmt(c.estCost)}</td>
                  <td className="py-1">{fmt(c.actualCost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="বাছাই করা plan-এ আসল সময়" value={`${fmt(chosenMs, 1)} ms`} tone={chosenMs > 100 ? 'error' : chosenMs > 10 ? 'warn' : 'ok'} />
          <Readout label="সবচেয়ে ভালো plan-এ" value={`${fmt(bestMs, 1)} ms`} />
          <Readout label="Planner-এর অনুমান: মেলানো user" value={fmt(r.estUsers)} tone={r.estUsers > 1 ? 'warn' : 'neutral'} />
        </div>
        <p className="text-sm" aria-live="polite">
          {wrong
            ? `ভুল অনুমানের কারণে planner ধীর plan বেছেছে: আসল সময় ${fmt(chosenMs / bestMs, 0)} গুণ বেশি। ANALYZE চালিয়ে statistics টাটকা করলেই ঠিক হয়।`
            : ordersIndex === 'none'
              ? 'orders-এ index না থাকায় একটাই উপায়: পুরো 10 লাখ order পড়া। এখানে index-ই সমাধান।'
              : 'Planner সবচেয়ে ভালো plan-টাই বেছেছে, কারণ তার অনুমান আসল সংখ্যার কাছাকাছি।'}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* N+1 lab                                                             */
/* ------------------------------------------------------------------ */

export function NPlusOneLab() {
  const [items, setItems] = useState(50);
  const [rtt, setRtt] = useState(1);
  const [queryMs, setQueryMs] = useState(0.2);
  const s = nPlusOne({ items, roundTripMs: rtt, queryMs, perRowMs: 0.01 });
  const max = Math.max(...s.map((x) => x.totalMs));

  return (
    <SimulationFrame
      title="N+1 query: একটা page-এ কয়টা round trip"
      instruction="Page-এ কয়টা order, app থেকে database-এ একবার যাওয়া-আসার সময় আর একটা ছোট query-র সময় বদলাও। তিন উপায়ে মোট সময় আর query-র সংখ্যা তুলনা করো।"
      controls={
        <div className="space-y-3">
          <Slider label="Page-এ order" value={items} min={10} max={200} step={10} onChange={setItems} />
          <Slider label="Round trip (app ↔ database)" value={rtt} min={0.1} max={5} step={0.1} unit="ms" format={(v) => v.toFixed(1)} onChange={setRtt} />
          <Slider label="এক query-র database-এর কাজ" value={queryMs} min={0.1} max={2} step={0.1} unit="ms" format={(v) => v.toFixed(1)} onChange={setQueryMs} />
        </div>
      }
      simplifications={['প্রতি row-এ বাড়তি 0.01 ms ধরা। Connection pool, parallel query আর cache বাদ।', 'একই data center-এ round trip সাধারণত 0.5 ms-এর কাছাকাছি; অন্য region-এ database থাকলে অনেক বেশি।']}
    >
      <div className="space-y-3">
        {s.map((x) => (
          <div key={x.name} className="space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
              <span className="font-semibold">{x.name}</span>
              <span className="font-mono text-xs">
                {fmt(x.queries)} query · {fmt(x.totalMs, 1)} ms
              </span>
            </div>
            <div className="h-3 w-full rounded bg-[var(--surface-2)]" role="img" aria-label={`${x.name}: ${fmt(x.totalMs, 1)} ms`}>
              <div className="h-3 rounded" style={{ width: `${(x.totalMs / max) * 100}%`, background: x.queries > 2 ? 'var(--error)' : 'var(--ok)' }} />
            </div>
          </div>
        ))}
        <div className="grid gap-2 sm:grid-cols-2">
          <Readout label="N+1 বনাম JOIN" value={`${fmt(s[0]!.totalMs / s[2]!.totalMs, 0)} গুণ ধীর`} tone="error" />
          <Readout label="100 জন একসাথে page খুললে N+1-এ query" value={fmt(s[0]!.queries * 100)} />
        </div>
        <p className="text-sm" aria-live="polite">
          N+1-এ সময়ের বেশিরভাগ যায় database-এর কাজে না, যাওয়া-আসার অপেক্ষায়: {fmt(items + 1)}বার × {rtt.toFixed(1)} ms। Round trip বাড়লে পার্থক্য আরও বাড়ে।
        </p>
      </div>
    </SimulationFrame>
  );
}
