import { useState } from 'react';
import { Choice, SimButton, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { SCENARIOS, run, type Level, type RunResult, type ScenarioId, type Step } from './rc-model';

type Pick = 'dirty-read' | 'dirty-write' | 'lost-update' | 'deadlock';

const LEVEL_LABEL: Record<Level, string> = {
  none: 'কোনো isolation নেই',
  'read-uncommitted': 'Read uncommitted',
  'read-committed': 'Read committed',
};

const STATUS_STYLE: Record<Step['status'], { bg: string; fg: string; word: string }> = {
  ran: { bg: 'var(--surface-2)', fg: 'var(--text)', word: 'চলল' },
  resumed: { bg: 'var(--ok-soft)', fg: 'var(--ok)', word: 'আবার চলল' },
  waits: { bg: 'var(--warn-soft)', fg: 'var(--warn)', word: 'অপেক্ষা' },
  deadlock: { bg: 'var(--error-soft)', fg: 'var(--error)', word: 'Deadlock' },
  skipped: { bg: 'var(--surface-2)', fg: 'var(--muted)', word: 'বাদ' },
};

function verdict(pick: Pick, level: Level, r: RunResult): { tone: 'ok' | 'error' | 'warn'; text: string } {
  if (pick === 'dirty-read') {
    const dirty = r.reads.some((x) => x.dirty);
    return dirty
      ? { tone: 'error', text: `T2 দাম দেখেছে ${r.reads[0]!.value}, যেটা কখনো commit হয়নি। Customer 900 টাকায় order পেল, অথচ সেই দাম database-এ কোনোদিন ছিলই না।` }
      : { tone: 'ok', text: `T2 দেখেছে ${r.reads[0]!.value}, শেষ commit হওয়া দাম। T1-এর অসমাপ্ত লেখা তার চোখে পড়েনি, তাই ROLLBACK-এর পরও কিছু গোলমাল নেই।` };
  }
  if (pick === 'dirty-write') {
    const mixed = r.final.buyer !== r.final.invoice;
    return mixed
      ? { tone: 'error', text: `Product গেল ${r.final.buyer}-এর কাছে, invoice গেল ${r.final.invoice}-এর কাছে। দুজনের লেখা মিশে গেছে: dirty write।` }
      : { tone: 'ok', text: `Product আর invoice দুটোই ${r.final.buyer}-এর। T2 প্রথম row-এর lock-এ আটকে ছিল, T1 শেষ হওয়ার পর পুরোটা একসাথে লিখেছে।` };
  }
  if (pick === 'lost-update') {
    return {
      tone: 'error',
      text: `দুটো order, কিন্তু stock ${r.final.stock} (হওয়ার কথা 3)। ${level === 'none' ? 'Lock ছাড়া তো বটেই,' : `${LEVEL_LABEL[level]}-এও`} এটা ঘটে: T2-এর লেখা আসে T1-এর commit-এর পরে, তাই এটা dirty write না, আর কোনো lock-এ আটকায় না।`,
    };
  }
  if (r.aborted.length > 0) return { tone: 'warn', text: `${r.aborted.join(', ')} deadlock-এ abort হলো। Database নিজেই চক্রটা ভেঙেছে; app-কে এখন পুরো transaction আবার চালাতে হবে।` };
  if (level === 'none') return { tone: 'warn', text: 'Lock নেই, তাই deadlock-ও নেই। কিন্তু dirty write থেকেও কোনো সুরক্ষা নেই।' };
  return { tone: 'ok', text: 'একই ক্রমে lock নেওয়ায় T2 শুধু একবার অপেক্ষা করল, তারপর দুজনেই commit। কোনো চক্র তৈরি হয়নি।' };
}

export function ReadCommittedLab() {
  const [pick, setPick] = useState<Pick>('dirty-read');
  const [level, setLevel] = useState<Level>('read-uncommitted');
  const [sorted, setSorted] = useState(false);
  const [shown, setShown] = useState(0);

  const id: ScenarioId = pick === 'deadlock' && sorted ? 'deadlock-sorted' : pick;
  const scenario = SCENARIOS[id];
  const r = run(level, scenario.initial, scenario.schedule);
  const visible = r.steps.slice(0, shown);
  const current = visible[visible.length - 1];
  const rows = current ? current.rows : Object.entries(scenario.initial).map(([name, committed]) => ({ name, committed, pending: null }));
  const locks = current ? current.locks : {};
  const done = shown >= r.steps.length;
  const v = verdict(pick, level, r);
  const reset = () => setShown(0);

  return (
    <SimulationFrame
      title="দুটো transaction, এক এক ধাপে"
      instruction="একটা ঘটনা আর একটা isolation level বেছে নাও, তারপর Next চেপে T1 আর T2-এর প্রতিটা ধাপ চালাও। দেখো কোন row-এ কার lock, কে অপেক্ষা করছে, আর কে কোন মান দেখছে।"
      controls={
        <div className="space-y-3">
          <Choice
            label="ঘটনা"
            value={pick}
            onChange={(x) => {
              setPick(x);
              reset();
            }}
            options={[
              { value: 'dirty-read', label: 'Dirty read' },
              { value: 'dirty-write', label: 'Dirty write' },
              { value: 'lost-update', label: 'Lost update' },
              { value: 'deadlock', label: 'Deadlock' },
            ]}
          />
          <Choice
            label="Isolation level"
            value={level}
            onChange={(x) => {
              setLevel(x);
              reset();
            }}
            options={[
              { value: 'none', label: LEVEL_LABEL.none },
              { value: 'read-uncommitted', label: LEVEL_LABEL['read-uncommitted'] },
              { value: 'read-committed', label: LEVEL_LABEL['read-committed'] },
            ]}
          />
          {pick === 'deadlock' && (
            <Toggle
              label="Product id সাজিয়ে তারপর লেখা"
              checked={sorted}
              onChange={(x) => {
                setSorted(x);
                reset();
              }}
              description="দুই transaction একই ক্রমে lock নেয়"
            />
          )}
          <div className="flex flex-wrap gap-2">
            <SimButton onClick={() => setShown((s) => Math.max(0, s - 1))}>Previous</SimButton>
            <SimButton variant="primary" onClick={() => setShown((s) => Math.min(r.steps.length, s + 1))}>
              Next
            </SimButton>
            <SimButton onClick={reset}>Reset</SimButton>
          </div>
        </div>
      }
      simplifications={[
        'ধাপগুলোর ক্রম আগে থেকে ঠিক করা, যাতে সমস্যাটা প্রতিবার দেখা যায়। বাস্তবে ক্রম নির্ভর করে কোন request কখন আসে তার ওপর।',
        '"কোনো isolation নেই" বাস্তবের কোনো database-এর level না; তুলনার জন্য রাখা। Read uncommitted-ও lock দিয়ে dirty write আটকায়।',
        'Deadlock-এ এখানে দ্বিতীয় অনুরোধকারী abort হয়; আসল database-ভেদে কাকে abort করবে সেটা আলাদা।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">
          <span className="font-semibold">{scenario.title}।</span> {scenario.story}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="pb-1 text-left text-xs text-muted">Database-এর row</caption>
            <thead>
              <tr>
                <th scope="col" className="py-1 pr-2">Row</th>
                <th scope="col" className="py-1 pr-2">Commit হওয়া মান</th>
                <th scope="col" className="py-1 pr-2">অসমাপ্ত লেখা</th>
                <th scope="col" className="py-1">Lock</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {rows.map((row) => (
                <tr key={row.name} style={{ background: 'var(--c-database-soft)' }}>
                  <td className="py-1 pr-2">{row.name}</td>
                  <td className="py-1 pr-2">{String(row.committed)}</td>
                  <td className="py-1 pr-2">{row.pending ? `${row.pending.value} (${row.pending.tx})` : '—'}</td>
                  <td className="py-1">{locks[row.name] ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ol className="space-y-1 text-sm" aria-live="polite" aria-label="চালানো ধাপ">
          {visible.length === 0 && <li className="text-muted">এখনো কিছু চলেনি। Next চাপো।</li>}
          {visible.map((s, i) => {
            const st = STATUS_STYLE[s.status];
            return (
              <li key={i} className="flex items-start gap-2 rounded px-2 py-1" style={{ outline: i === visible.length - 1 ? '2px solid var(--accent)' : undefined }}>
                <span className="shrink-0 whitespace-nowrap rounded px-1 text-xs font-semibold" style={{ background: st.bg, color: st.fg }}>
                  {s.tx} · {st.word}
                </span>
                <span>{s.text}</span>
              </li>
            );
          })}
        </ol>
        <p className="text-xs text-muted">
          ধাপ {shown} / {r.steps.length}
        </p>
        {done && (
          <p
            className="rounded-md p-2 text-sm"
            style={{ background: `var(--${v.tone}-soft)`, borderLeft: `4px solid var(--${v.tone})` }}
          >
            <span className="font-semibold">{v.tone === 'ok' ? 'ঠিক আছে: ' : v.tone === 'warn' ? 'সামলানো গেল: ' : 'সমস্যা: '}</span>
            {v.text}
          </p>
        )}
      </div>
    </SimulationFrame>
  );
}
