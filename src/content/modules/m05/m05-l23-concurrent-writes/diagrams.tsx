import { useState } from 'react';
import { Choice, Readout, SimButton, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { CART_SCRIPT, compareVectors, mergeVectors, runCartScript, unionMerge, type Relation, type VersionVector } from './vv-model';

type Mode = 'lww' | 'versions';

const DEVICE: Record<'phone' | 'laptop', string> = { phone: 'Phone', laptop: 'Laptop' };

export function CartSiblingsLab() {
  const [mode, setMode] = useState<Mode>('versions');
  const [step, setStep] = useState(1);
  const results = runCartScript(mode);
  const total = CART_SCRIPT.length;
  const now = results[step - 1];
  if (!now) return null;
  const alive = unionMerge(now.state.siblings);

  return (
    <SimulationFrame
      title="একই cart, দুই device: version নম্বর বনাম last write wins"
      instruction="একজন user phone আর laptop থেকে পালা করে cart-এ item যোগ করে, কিন্তু কোনো device-ই অন্যটার শেষ লেখা দেখেনি। প্রতিটা device শেষবার server যা ফেরত দিয়েছিল তার ওপর নিজের item যোগ করে পাঠায়। ধাপে ধাপে এগিয়ে দেখো server-এ কী থাকে।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Server-এর নিয়ম"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'versions', label: 'Version নম্বর আর sibling' },
              { value: 'lww', label: 'Last write wins' },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <SimButton onClick={() => setStep((s) => Math.max(1, s - 1))}>আগের ধাপ</SimButton>
            <SimButton variant="primary" onClick={() => setStep((s) => Math.min(total, s + 1))}>
              পরের ধাপ
            </SimButton>
            <SimButton onClick={() => setStep(1)}>আবার শুরু</SimButton>
          </div>
          <p className="text-sm text-muted">
            ধাপ {step} / {total}
          </p>
        </div>
      }
      simplifications={[
        'একটাই replica; কয়েকটা replica হলে প্রতিটা version নম্বরের জায়গায় version vector লাগে।',
        'User কিছু মোছে না; মোছা যোগ হলে sibling-এর union-এ মোছা item ফিরে আসে, যার প্রতিকার tombstone বা CRDT।',
      ]}
    >
      <div className="space-y-3">
        <ol className="space-y-1 text-sm">
          {results.slice(0, step).map((r, k) => (
            <li key={k} className={k === step - 1 ? 'font-semibold' : 'text-muted'}>
              {k + 1}. {DEVICE[r.step.device]} যোগ করল <span className="font-mono">{r.step.add}</span>, পাঠাল{' '}
              <span className="font-mono">[{r.sent.join(', ')}]</span>
              {mode === 'versions' && <span> (base {r.baseVersion === null ? 'নেই' : `v${r.baseVersion}`})</span>}
            </li>
          ))}
        </ol>
        <div className="space-y-2">
          <div className="text-xs font-semibold text-muted">Server-এ এখন (v{now.state.version})</div>
          {now.state.siblings.map((s) => (
            <div key={s.version} className="rounded-lg border p-2 text-sm" style={{ borderColor: 'var(--c-database)', background: 'var(--c-database-soft)' }}>
              <span className="font-semibold">v{s.version}</span> <span className="font-mono">[{s.items.join(', ')}]</span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Sibling" value={String(now.state.siblings.length)} tone={now.state.siblings.length > 1 ? 'warn' : 'ok'} />
          <Readout label="হারানো item" value={now.lost.length === 0 ? 'নেই' : now.lost.join(', ')} tone={now.lost.length > 0 ? 'error' : 'ok'} />
        </div>
        <p className="text-sm">
          {now.lost.length > 0
            ? `Server শেষ লেখাটা রেখে বাকিটা ফেলে দিয়েছে। ${now.lost.join(', ')} user "যোগ হয়েছে" দেখেছিল, এখন নেই, কোনো error ছাড়াই।`
            : now.state.siblings.length > 1
              ? `কিছু হারায়নি। Server জানে কোন লেখা কোনটা দেখে হয়েছে, তাই একসাথে হওয়া লেখাগুলো sibling হিসেবে রেখেছে। User দেখবে union: ${alive.join(', ')}।`
              : 'এখনো একটাই মান।'}
        </p>
      </div>
    </SimulationFrame>
  );
}

const RELATION: Record<Relation, { text: string; tone: 'ok' | 'warn' }> = {
  equal: { text: 'দুটো একই অবস্থা', tone: 'ok' },
  before: { text: 'A আগে, B পরে: B দিয়ে A overwrite', tone: 'ok' },
  after: { text: 'B আগে, A পরে: A দিয়ে B overwrite', tone: 'ok' },
  concurrent: { text: 'Concurrent: দুটোই sibling হিসেবে রাখো', tone: 'warn' },
};

const REPLICAS = ['r1', 'r2', 'r3'] as const;

export function VectorLab() {
  const [a, setA] = useState<VersionVector>({ r1: 1, r2: 1, r3: 0 });
  const [b, setB] = useState<VersionVector>({ r1: 1, r2: 0, r3: 1 });
  const rel = compareVectors(a, b);
  const merged = mergeVectors(a, b);
  const fmt = (v: VersionVector) => REPLICAS.map((r) => `${r}:${v[r] ?? 0}`).join(', ');

  return (
    <SimulationFrame
      title="Version vector: কোনটা নতুন, নাকি দুটোই একসাথে"
      instruction="একটা key-এর দুটো version, A আর B। প্রতিটার vector-এ তিন replica-র counter। Counter বদলে দেখো কখন একটা অন্যটাকে overwrite করতে পারে আর কখন দুটোই রাখতে হয়।"
      controls={
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="text-sm font-semibold">Version A</div>
            {REPLICAS.map((r) => (
              <Slider key={r} label={`A-তে ${r}`} value={a[r] ?? 0} min={0} max={4} step={1} onChange={(v) => setA((x) => ({ ...x, [r]: v }))} />
            ))}
          </div>
          <div className="space-y-2">
            <div className="text-sm font-semibold">Version B</div>
            {REPLICAS.map((r) => (
              <Slider key={r} label={`B-তে ${r}`} value={b[r] ?? 0} min={0} max={4} step={1} onChange={(v) => setB((x) => ({ ...x, [r]: v }))} />
            ))}
          </div>
        </div>
      }
      simplifications={['Counter সর্বোচ্চ 4 পর্যন্ত। বাস্তবে counter শুধু বাড়ে, আর replica সংখ্যা n-এর সমান থাকে বলে vector ছোট থাকে।']}
    >
      <div className="space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[300px] text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 pr-2 font-semibold">Replica</th>
                <th className="py-1 pr-2 font-semibold">A</th>
                <th className="py-1 pr-2 font-semibold">B</th>
                <th className="py-1 pr-2 font-semibold">কে বড়</th>
              </tr>
            </thead>
            <tbody>
              {REPLICAS.map((r) => {
                const x = a[r] ?? 0;
                const y = b[r] ?? 0;
                return (
                  <tr key={r} className="border-t" style={{ borderColor: 'var(--border)' }}>
                    <td className="py-1 pr-2 font-mono">{r}</td>
                    <td className="py-1 pr-2 font-mono tabular-nums">{x}</td>
                    <td className="py-1 pr-2 font-mono tabular-nums">{y}</td>
                    <td className="py-1 pr-2">{x > y ? 'A' : y > x ? 'B' : 'সমান'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Readout label="সম্পর্ক" value={RELATION[rel].text} tone={RELATION[rel].tone} />
          <Readout label="মেলানোর পর vector" value={fmt(merged)} />
        </div>
        <p className="text-sm">
          {rel === 'concurrent'
            ? 'কিছু ঘরে A বড়, কিছু ঘরে B বড়: কেউ কারো লেখা দেখেনি। App দুটো মিলিয়ে নতুন লেখা দিলে তার vector হবে মেলানো vector-এর ওপর এক replica-র counter এক বাড়িয়ে, যা দুটোরই পরে।'
            : rel === 'equal'
              ? 'সব ঘর সমান: একই version।'
              : 'একটা vector-এর প্রতিটা ঘর অন্যটার সমান বা বড়: সেই লেখাটা অন্যটা দেখে হয়েছে, তাই পুরোনোটা নিরাপদে ফেলা যায়।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
