import { useState } from 'react';
import { Choice, Readout, SimButton } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { METHODS, runSkew, type Method, type Scenario, type SkewStep } from './skew-model';

const METHOD_LABEL: Record<Method, string> = {
  snapshot: 'Snapshot isolation',
  'for-update': 'SELECT … FOR UPDATE',
  materialize: 'Lock-এর row বানানো',
  constraint: 'Exclusion constraint',
  serializable: 'Serializable',
};

const KIND_STYLE: Record<SkewStep['kind'], { bg: string; fg: string; word: string }> = {
  read: { bg: 'var(--surface-2)', fg: 'var(--text)', word: 'পড়া' },
  write: { bg: 'var(--accent-soft)', fg: 'var(--accent)', word: 'লেখা' },
  wait: { bg: 'var(--warn-soft)', fg: 'var(--warn)', word: 'অপেক্ষা' },
  commit: { bg: 'var(--ok-soft)', fg: 'var(--ok)', word: 'Commit' },
  abort: { bg: 'var(--error-soft)', fg: 'var(--error)', word: 'Abort' },
  refuse: { bg: 'var(--ok-soft)', fg: 'var(--ok)', word: 'নিয়ম রক্ষা' },
};

const SCENARIO_TEXT: Record<Scenario, { title: string; rule: string; who: [string, string]; count: string }> = {
  owners: { title: 'দোকানের owner', rule: 'নিয়ম: দোকানে অন্তত একজন active owner থাকবে। এখন আছে Alice আর Bob, দুজনেই একসাথে নিজেকে সরাচ্ছে।', who: ['Alice (A)', 'Bob (B)'], count: 'শেষে active owner' },
  room: { title: 'Hotel room 101', rule: 'নিয়ম: একই room একই রাতে দুজনকে না। Guest A চায় 20-22 Dec, Guest B চায় 21-23 Dec; 21 Dec রাত দুজনেরই।', who: ['Guest A', 'Guest B'], count: '21 Dec রাতে booking' },
};

export function WriteSkewLab() {
  const [scenario, setScenario] = useState<Scenario>('owners');
  const [method, setMethod] = useState<Method>('snapshot');
  const [shown, setShown] = useState(0);
  const r = runSkew(scenario, method);
  const visible = r.steps.slice(0, shown);
  const done = shown >= r.steps.length;
  const sc = SCENARIO_TEXT[scenario];

  return (
    <SimulationFrame
      title="Write skew: দুজনেই নিয়ম মানল, তবু নিয়ম ভাঙল"
      instruction="একটা ঘটনা আর একটা উপায় বেছে নাও, তারপর Next চেপে দুই transaction-এর ধাপগুলো সময়ের ক্রমে দেখো। কে কী পড়ল, কী লিখল, কে অপেক্ষা করল বা abort হলো, আর শেষে নিয়ম টিকল কিনা।"
      controls={
        <div className="space-y-3">
          <Choice
            label="ঘটনা"
            value={scenario}
            onChange={(v) => {
              setScenario(v);
              if (!METHODS[v].includes(method)) setMethod('snapshot');
              setShown(0);
            }}
            options={[
              { value: 'owners', label: 'দোকানের owner' },
              { value: 'room', label: 'Hotel room' },
            ]}
          />
          <Choice
            label="উপায়"
            value={method}
            onChange={(v) => {
              setMethod(v);
              setShown(0);
            }}
            options={METHODS[scenario].map((m) => ({ value: m, label: METHOD_LABEL[m] }))}
          />
          <div className="flex flex-wrap gap-2">
            <SimButton onClick={() => setShown((s) => Math.max(0, s - 1))}>Previous</SimButton>
            <SimButton variant="primary" onClick={() => setShown((s) => Math.min(r.steps.length, s + 1))}>
              Next
            </SimButton>
            <SimButton onClick={() => setShown(0)}>Reset</SimButton>
          </div>
        </div>
      }
      simplifications={[
        'ধাপের ক্রম আগে থেকে ঠিক করা, যাতে race প্রতিবার দেখা যায়। "Snapshot isolation" মানে PostgreSQL-এর repeatable read বা MySQL-এর default।',
        'Serializable-এ abort কখন আসে (UPDATE-এ না COMMIT-এ) database-ভেদে আলাদা; এখানে COMMIT-এ দেখানো।',
        'Exclusion constraint PostgreSQL-এর বৈশিষ্ট্য (range type আর btree_gist লাগে)।',
        'FOR UPDATE-এর ফল PostgreSQL-এর মতো দেখানো। MySQL InnoDB-র repeatable read-এ indexed range-এর ওপর FOR UPDATE ফাঁকগুলোও lock করে (gap lock), তাই সেখানে এই phantom insert অপেক্ষা করত।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">
          <span className="font-semibold">{sc.title}।</span> {sc.rule}
        </p>
        <div className="grid grid-cols-2 gap-2 text-sm font-semibold">
          <div className="rounded px-2 py-1" style={{ background: 'var(--surface-2)' }}>
            {sc.who[0]}
          </div>
          <div className="rounded px-2 py-1" style={{ background: 'var(--surface-2)' }}>
            {sc.who[1]}
          </div>
        </div>
        <ol className="space-y-1" aria-live="polite" aria-label="সময়ের ক্রমে ধাপ">
          {visible.length === 0 && <li className="text-sm text-muted">এখনো কিছু চলেনি। Next চাপো।</li>}
          {visible.map((st, i) => {
            const k = KIND_STYLE[st.kind];
            return (
              <li key={i} className="grid grid-cols-2 gap-2">
                <div className={st.actor === 'A' ? '' : 'col-start-2'}>
                  <div className="rounded-md border p-2 text-sm" style={{ borderColor: i === visible.length - 1 ? 'var(--accent)' : 'var(--border)', borderWidth: i === visible.length - 1 ? 2 : 1 }}>
                    <span className="mr-1 inline-block rounded px-1 text-xs font-semibold" style={{ background: k.bg, color: k.fg }}>
                      {i + 1}. {k.word}
                    </span>
                    {st.text}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="text-xs text-muted">
          ধাপ {shown} / {r.steps.length}
        </p>
        {done && (
          <div className="space-y-2">
            <Readout label={sc.count} value={String(r.finalCount)} tone={r.ok ? 'ok' : 'error'} />
            <p className="text-sm">{r.verdict}</p>
          </div>
        )}
      </div>
    </SimulationFrame>
  );
}
