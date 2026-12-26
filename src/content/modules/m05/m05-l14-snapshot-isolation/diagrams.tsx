import { useState } from 'react';
import { Choice, Readout, SimButton, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { bloat, walletScenario, type Mode } from './mvcc-model';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d });

/* ------------------------------------------------------------------ */
/* MVCC lab                                                            */
/* ------------------------------------------------------------------ */

const ACTOR_TEXT = { report: 'Report', transfer: 'Transfer', vacuum: 'VACUUM' } as const;

export function MvccLab() {
  const [mode, setMode] = useState<Mode>('per-statement');
  const [shown, setShown] = useState(1);
  const sc = walletScenario(mode);
  const step = sc.steps[Math.max(0, shown - 1)]!;
  const done = shown >= sc.steps.length;
  const total = step.reportSaw.w1 !== null && step.reportSaw.w2 !== null ? step.reportSaw.w1 + step.reportSaw.w2 : null;

  return (
    <SimulationFrame
      title="MVCC: একই row-এর কয়েকটা version, কে কোনটা দেখে"
      instruction="একটা report দুটো wallet-এর balance পড়ছে, মাঝে একটা transfer w2 থেকে 100 টাকা w1-এ নিচ্ছে। Snapshot কখন নেওয়া হয় বেছে নাও, তারপর Next চেপে দেখো table-এ কোন version আসে, কোনটা report দেখে, আর VACUUM কখন কী মুছতে পারে।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Report-এর snapshot"
            value={mode}
            onChange={(v) => {
              setMode(v);
              setShown(1);
            }}
            options={[
              { value: 'per-statement', label: 'প্রতিটা SELECT-এ নতুন (read committed)' },
              { value: 'per-transaction', label: 'পুরো transaction-এ একটা (snapshot isolation)' },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <SimButton onClick={() => setShown((s) => Math.max(1, s - 1))}>Previous</SimButton>
            <SimButton variant="primary" onClick={() => setShown((s) => Math.min(sc.steps.length, s + 1))}>
              Next
            </SimButton>
            <SimButton onClick={() => setShown(1)}>Reset</SimButton>
          </div>
        </div>
      }
      simplifications={[
        'Txid, xmin, xmax PostgreSQL-এর ধারণা অনুযায়ী, কিন্তু অনেক সরল: আসল PostgreSQL-এ hint bit, commit log, page আর আরও অনেক কিছু আছে।',
        'VACUUM এখানে শুধু সবচেয়ে পুরোনো খোলা transaction দেখে সিদ্ধান্ত নেয়। Read committed-এ দুই statement-এর মাঝে আসল PostgreSQL কখনো আগেই মুছতে পারে।',
      ]}
    >
      <div className="space-y-3">
        <p className="rounded px-2 py-1 text-sm" style={{ background: 'var(--accent-soft)' }} aria-live="polite">
          <span className="font-semibold">
            ধাপ {shown} / {sc.steps.length} · {ACTOR_TEXT[step.actor]}:
          </span>{' '}
          {step.text}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="pb-1 text-left text-xs text-muted">wallets table-এর ভেতরের সব version</caption>
            <thead>
              <tr>
                <th scope="col" className="py-1 pr-2">Row</th>
                <th scope="col" className="py-1 pr-2">balance</th>
                <th scope="col" className="py-1 pr-2">xmin</th>
                <th scope="col" className="py-1 pr-2">xmax</th>
                <th scope="col" className="py-1">অবস্থা</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {step.versions.map((v, i) => {
                const label = v.dead ? 'dead: কেউ আর দেখবে না' : v.visibleToReport === true ? 'report দেখে' : v.visibleToReport === false ? 'report দেখে না' : '—';
                const bg = v.dead ? 'var(--surface-2)' : v.visibleToReport ? 'var(--ok-soft)' : undefined;
                return (
                  <tr key={i} style={{ background: bg, opacity: v.dead ? 0.7 : 1 }}>
                    <td className="py-1 pr-2">{v.key}</td>
                    <td className="py-1 pr-2">{v.value}</td>
                    <td className="py-1 pr-2">
                      {v.xmin} <span className="font-sans text-muted">({step.status[v.xmin] === 'committed' ? 'commit' : step.status[v.xmin] === 'active' ? 'চলছে' : 'বাতিল'})</span>
                    </td>
                    <td className="py-1 pr-2">
                      {v.xmax ?? '—'}
                      {v.xmax !== null && <span className="font-sans text-muted"> ({step.status[v.xmax] === 'committed' ? 'commit' : 'চলছে'})</span>}
                    </td>
                    <td className="py-1 font-sans">{label}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Readout label="Report দেখল w1" value={step.reportSaw.w1 === null ? '—' : String(step.reportSaw.w1)} />
          <Readout label="Report দেখল w2" value={step.reportSaw.w2 === null ? '—' : String(step.reportSaw.w2)} />
          <Readout label="মোট" value={total === null ? '—' : String(total)} tone={total === null ? 'neutral' : total === 1000 ? 'ok' : 'error'} />
        </div>
        {done && (
          <p className="text-sm">
            {sc.total === 1000
              ? `Report পুরো সময় txid ${sc.reportTx} শুরুর মুহূর্তের database দেখেছে: মোট 1,000, যা সত্যিই কোনো এক মুহূর্তে ছিল। Transfer-এর লেখা তার চোখে পড়েনি, যদিও মাঝেই commit হয়েছে।`
              : `Report একটা পুরোনো আর একটা নতুন মান মিশিয়ে মোট ${sc.total} দেখেছে, যে অবস্থা database-এ কখনো ছিল না: read skew। প্রতিটা মান commit হওয়া ছিল, তাই read committed-এর কোনো নিয়ম ভাঙেনি।`}
          </p>
        )}
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Bloat lab                                                           */
/* ------------------------------------------------------------------ */

const OPEN_OPTIONS = [
  { value: '60', label: '1 মিনিট' },
  { value: '600', label: '10 মিনিট' },
  { value: '7200', label: '2 ঘণ্টা' },
  { value: '86400', label: '1 দিন' },
];

export function BloatLab() {
  const [rate, setRate] = useState(500);
  const [bytes, setBytes] = useState(200);
  const [open, setOpen] = useState('7200');
  const r = bloat({ updatesPerSecond: rate, versionBytes: bytes, openSeconds: Number(open) });
  const mb = r.bytes / 1_000_000;
  const tone = mb > 1000 ? 'error' : mb > 100 ? 'warn' : 'ok';

  return (
    <SimulationFrame
      title="একটা খোলা transaction কত dead version আটকে রাখে"
      instruction="প্রতি সেকেন্ডে কতগুলো UPDATE, একটা version কত byte, আর সবচেয়ে পুরোনো transaction কতক্ষণ খোলা, বদলাও। দেখো VACUUM মুছতে না পারা version কত জমে।"
      controls={
        <div className="space-y-3">
          <Slider label="প্রতি সেকেন্ডে UPDATE" value={rate} min={50} max={5000} step={50} onChange={setRate} />
          <Slider label="একটা version-এর আকার" value={bytes} min={100} max={2000} step={100} unit="B" onChange={setBytes} />
          <Choice label="সবচেয়ে পুরোনো transaction খোলা" value={open} onChange={setOpen} options={OPEN_OPTIONS} />
        </div>
      }
      simplifications={[
        'ধরা হয়েছে প্রতিটা UPDATE একটা dead version রেখে যায় আর খোলা transaction শেষ না হওয়া পর্যন্ত কিছুই মোছা যায় না।',
        'Index-এর বাড়তি entry, page-এর ফাঁকা জায়গা আর HOT update-এর সুবিধা বাদ।',
      ]}
    >
      <div className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Readout label="জমে থাকা dead version" value={fmt(r.deadVersions)} />
          <Readout label="বাড়তি জায়গা" value={mb >= 1000 ? `${fmt(mb / 1000, 1)} GB` : `${fmt(mb, 1)} MB`} tone={tone} />
        </div>
        <p className="text-sm" aria-live="polite">
          {fmt(rate)} × {fmt(Number(open))} s = {fmt(r.deadVersions)}টা version, প্রতিটা {fmt(bytes)} B।{' '}
          {tone === 'error'
            ? 'Table আর index ফুলে উঠছে, query ধীর হচ্ছে, আর transaction বন্ধ হওয়ার পরও ফোলা জায়গা disk-এ থেকে যায় (VACUUM জায়গা পুনর্ব্যবহারযোগ্য করে, file ছোট করে না)।'
            : tone === 'warn'
              ? 'লক্ষণীয় পরিমাণ। কোন transaction এত লম্বা খোলা থাকছে খুঁজে দেখো।'
              : 'অল্প। ছোট transaction-এ MVCC-র বাড়তি খরচ সামান্য।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
