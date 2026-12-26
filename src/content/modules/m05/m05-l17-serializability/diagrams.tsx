import { useState } from 'react';
import { Choice, Readout, SimButton, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { timeline, workload, type Technique, type TimelineScenario, type TimelineStep } from './serial-model';

const TECH_LABEL: Record<Technique, string> = {
  serial: 'Serial execution',
  '2pl': 'Two-phase locking',
  ssi: 'SSI',
};

const KIND_STYLE: Record<TimelineStep['kind'], { bg: string; fg: string; word: string }> = {
  read: { bg: 'var(--surface-2)', fg: 'var(--text)', word: 'পড়া' },
  write: { bg: 'var(--accent-soft)', fg: 'var(--accent)', word: 'লেখা' },
  wait: { bg: 'var(--warn-soft)', fg: 'var(--warn)', word: 'অপেক্ষা' },
  commit: { bg: 'var(--ok-soft)', fg: 'var(--ok)', word: 'Commit' },
  abort: { bg: 'var(--error-soft)', fg: 'var(--error)', word: 'Abort' },
  refuse: { bg: 'var(--ok-soft)', fg: 'var(--ok)', word: 'নিয়ম রক্ষা' },
  note: { bg: 'var(--warn-soft)', fg: 'var(--warn)', word: 'Database' },
};

const SCENARIO_TEXT: Record<TimelineScenario, { rule: string; who: [string, string] }> = {
  slot: {
    rule: 'Delivery slot fri-18: সর্বোচ্চ 3টা order, এখন 2টা। A আর B একসাথে গুনে তারপর insert করে (গত lesson-এর write skew)।',
    who: ['A (checkout)', 'B (checkout)'],
  },
  report: {
    rule: 'A একটা 3 সেকেন্ডের report, সব order পড়ে। ঠিক তখন B একটা নতুন order লিখতে চায়।',
    who: ['A (report)', 'B (checkout)'],
  },
};

export function SerializableTimelineLab() {
  const [scenario, setScenario] = useState<TimelineScenario>('slot');
  const [tech, setTech] = useState<Technique>('serial');
  const [shown, setShown] = useState(0);
  const r = timeline(scenario, tech);
  const visible = r.steps.slice(0, shown);
  const done = shown >= r.steps.length;
  const sc = SCENARIO_TEXT[scenario];

  return (
    <SimulationFrame
      title="একই দুটো transaction, serializable-এর তিন পদ্ধতি"
      instruction="একটা ঘটনা আর একটা পদ্ধতি বেছে নাও, তারপর Next চেপে ধাপগুলো দেখো। কে অপেক্ষা করল, কে abort হলো, আর কেউ কাউকে আটকাল কিনা খেয়াল করো।"
      controls={
        <div className="space-y-3">
          <Choice
            label="ঘটনা"
            value={scenario}
            onChange={(v) => {
              setScenario(v);
              setShown(0);
            }}
            options={[
              { value: 'slot', label: 'Slot-এর write skew' },
              { value: 'report', label: 'লম্বা report আর checkout' },
            ]}
          />
          <Choice
            label="পদ্ধতি"
            value={tech}
            onChange={(v) => {
              setTech(v);
              setShown(0);
            }}
            options={(['serial', '2pl', 'ssi'] as const).map((t) => ({ value: t, label: TECH_LABEL[t] }))}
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
        'ধাপের ক্রম আগে থেকে ঠিক করা। 2PL-এ lock-টা "slot = fri-18" শর্তের ওপর দেখানো, যেন index-range lock।',
        'SSI-এর যাচাই খুব সরল করে দেখানো: PostgreSQL দুটো read-write নির্ভরতার ছক খোঁজে, তাই কোনো কোনো ক্ষেত্রে এখানে যেখানে abort, সেখানে commit করতে দেয়।',
        'Serial execution-এ report-কে loop-এর বাইরে snapshot-এ চালানো ধরা হয়েছে, যেমনটা এই ধরনের database-এ করার কথা।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">{sc.rule}</p>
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
            const place = st.actor === 'DB' ? 'col-span-2' : st.actor === 'B' ? 'col-start-2' : '';
            const last = i === visible.length - 1;
            return (
              <li key={i} className="grid grid-cols-2 gap-2">
                <div className={place}>
                  <div
                    className="rounded-md border p-2 text-sm"
                    style={{ borderColor: last ? 'var(--accent)' : 'var(--border)', borderWidth: last ? 2 : 1 }}
                  >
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
            <div className="grid grid-cols-2 gap-2">
              <Readout label="কেউ অপেক্ষা করল?" value={r.waitedMs === 0 ? 'না' : r.waitedMs === 1 ? 'হ্যাঁ, লাইনে' : `${r.waitedMs.toLocaleString('en-US')} ms`} tone={r.waitedMs > 1 ? 'warn' : 'ok'} />
              <Readout label="Abort" value={String(r.aborts)} tone={r.aborts > 0 ? 'warn' : 'ok'} />
            </div>
            <p className="text-sm">{r.verdict}</p>
          </div>
        )}
      </div>
    </SimulationFrame>
  );
}

const fmtMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 })} s` : `${ms.toLocaleString('en-US', { maximumFractionDigits: 1 })} ms`);

export function WorkloadLab() {
  const [txCount, setTxCount] = useState(100);
  const [hotPercent, setHotPercent] = useState(10);
  const [connections, setConnections] = useState(10);
  const [storedProcedure, setStoredProcedure] = useState(false);
  const [report, setReport] = useState(false);
  const common = { txCount, hotPercent, roundTrips: 4, rttMs: 1, workMs: 1, storedProcedure, connections, report, reportMs: 2000 };
  const rows = (['serial', '2pl', 'ssi'] as const).map((tech) => ({ tech, r: workload({ tech, ...common }) }));
  const best = Math.min(...rows.map((x) => x.r.totalMs));
  const ssiResult = workload({ tech: 'ssi', ...common });

  return (
    <SimulationFrame
      title="ভিড়ে কোন পদ্ধতি কত দ্রুত"
      instruction="Transaction-এর সংখ্যা, একই hot data-য় কত ভাগ, আর database একসাথে কয়টা চালায় বদলাও। Stored procedure আর লম্বা report চালু-বন্ধ করে দেখো তিন পদ্ধতির মোট সময়, abort আর নষ্ট কাজ কীভাবে বদলায়।"
      controls={
        <div className="space-y-3">
          <Slider label="একসাথে আসা transaction" value={txCount} min={10} max={500} step={10} onChange={setTxCount} />
          <Slider label="একই hot data-য় (যেমন একটা slot)" value={hotPercent} min={0} max={100} step={5} unit="%" onChange={setHotPercent} />
          <Slider label="একসাথে চলা transaction (2PL, SSI)" value={connections} min={1} max={50} onChange={setConnections} />
          <Toggle
            label="Stored procedure"
            checked={storedProcedure}
            onChange={setStoredProcedure}
            description="পুরো transaction একবারে পাঠাও: 4টা round trip (প্রতিটা 1 ms) বাদ, শুধু 1 ms কাজ"
          />
          <Toggle label="পাশে 2 s-এর report চলছে" checked={report} onChange={setReport} description="সব order পড়া একটা read-only query" />
        </div>
      }
      simplifications={[
        'খুব মোটা দাগের মডেল: সব transaction একসাথে আসে, প্রতিটার সময় সমান। Interactive transaction = 4 round trip × 1 ms + 1 ms কাজ।',
        '2PL-এ transaction শুরুতেই দরকারি exclusive lock নেয় ধরা হয়েছে, তাই deadlock নেই; shared থেকে upgrade-এর deadlock উপরের timeline lab-এ।',
        'SSI-তে hot data-র প্রতি round-এ একজন commit করে, বাকিরা abort হয়ে আবার চেষ্টা করে; abort হওয়া চেষ্টাও একটা জায়গা দখল করে।',
        'Serial-এ একটাই thread, আর report loop-এর বাইরে snapshot-এ চলে। কোনো সংখ্যাই আসল benchmark না।',
      ]}
    >
      <div className="space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 pr-2 font-semibold">পদ্ধতি</th>
                <th className="py-1 pr-2 font-semibold">মোট সময়</th>
                <th className="py-1 pr-2 font-semibold">tx/s</th>
                <th className="py-1 pr-2 font-semibold">Abort</th>
                <th className="py-1 pr-2 font-semibold">সবচেয়ে লম্বা অপেক্ষা</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ tech, r }) => (
                <tr key={tech} className="border-t" style={{ borderColor: 'var(--border)' }}>
                  <td className="py-1 pr-2 font-semibold">
                    {TECH_LABEL[tech]}
                    {r.totalMs === best && (
                      <span className="ml-1 rounded px-1 text-xs" style={{ background: 'var(--ok-soft)', color: 'var(--ok)' }}>
                        দ্রুততম
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap py-1 pr-2 font-mono tabular-nums">{fmtMs(r.totalMs)}</td>
                  <td className="whitespace-nowrap py-1 pr-2 font-mono tabular-nums">{Math.round(r.throughput).toLocaleString('en-US')}</td>
                  <td className="whitespace-nowrap py-1 pr-2 font-mono tabular-nums" style={{ color: r.aborts > 0 ? 'var(--warn)' : undefined }}>
                    {r.aborts.toLocaleString('en-US')}
                  </td>
                  <td className="whitespace-nowrap py-1 pr-2 font-mono tabular-nums">{fmtMs(r.longestWaitMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="একটা transaction" value={fmtMs(ssiResult.txMs)} />
          <Readout label="SSI-এর নষ্ট কাজ" value={fmtMs(ssiResult.wastedMs)} tone={ssiResult.wastedMs > 0 ? 'warn' : 'ok'} />
        </div>
        <p className="text-sm">
          {hotPercent === 0
            ? 'কোনো সংঘাত নেই: 2PL আর SSI দুটোই সব connection একসাথে ব্যবহার করে। Serial একটা thread-এ, তাই transaction ছোট না হলে পিছিয়ে।'
            : report
              ? 'Report চলাকালীন 2PL-এ প্রতিটা লেখা report-এর shared lock-এর পেছনে দাঁড়ায়। SSI আর serial-এ report কাউকে আটকায় না।'
              : hotPercent >= 40
                ? 'বেশি ভিড়ে SSI প্রচুর চেষ্টা ফেলে দেয়: database কাজের চেয়ে বাতিল কাজে ব্যস্ত। 2PL লাইনে দাঁড় করায়, কাজ নষ্ট করে না।'
                : 'অল্প ভিড়ে দুটোই কাছাকাছি; SSI-এর কিছু abort হয়, 2PL-এর কিছু অপেক্ষা। Stored procedure চালু করে serial-এর সময় দেখো।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
