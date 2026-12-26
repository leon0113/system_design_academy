import { useState } from 'react';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { simulateReads, type ReadResult, type Strategy } from './lag-model';

const STRATEGY: Record<Strategy, { label: string; how: string }> = {
  rotate: { label: 'Replica পালাক্রমে', how: 'Load balancer প্রতিটা read পালাক্রমে replica 1 আর 2-এ পাঠায়।' },
  'leader-own': { label: 'নিজের data leader থেকে', how: 'লেখার পর এক মিনিট user-এর নিজের data leader থেকে পড়া হয়।' },
  sticky: { label: 'User-কে এক replica-য় বাঁধা', how: 'hash(userId) দিয়ে এই user সবসময় replica 2-এ যায়।' },
  lsn: { label: 'LSN মিলিয়ে পড়া', how: 'Client নিজের শেষ লেখার LSN পাঠায়; replica সেখানে না পৌঁছালে 200 ms পর্যন্ত অপেক্ষা, নইলে leader।' },
};

const PROBLEM: Record<ReadResult['problem'], { word: string; color: string; bg: string }> = {
  none: { word: 'ঠিক আছে', color: 'var(--ok)', bg: 'var(--ok-soft)' },
  'own-write-missing': { word: 'নিজের review নেই', color: 'var(--error)', bg: 'var(--error-soft)' },
  'went-backward': { word: 'দেখা জিনিস হারাল', color: 'var(--error)', bg: 'var(--error-soft)' },
};

export function ReplicationLagLab() {
  const [strategy, setStrategy] = useState<Strategy>('rotate');
  const [lag1, setLag1] = useState(200);
  const [lag2, setLag2] = useState(1500);
  const [reloadEvery, setReloadEvery] = useState(300);
  const r = simulateReads({ strategy, lagMs: [lag1, lag2], firstReadMs: 100, reloadEveryMs: reloadEvery, reads: 6, waitLimitMs: 200, stickyReplica: 1 });

  return (
    <SimulationFrame
      title="Review লিখে page reload: কোন replica কী দেখায়"
      instruction="User 0 ms-এ একটা review লিখল। 100 ms পরে page খুলল, তারপর কয়েকবার reload করল। দুই replica-র lag আর read পাঠানোর নিয়ম বদলে দেখো কোন read-এ নিজের review নেই, আর কোথায় একবার দেখা review আবার হারায়।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Read কোথায় যাবে"
            value={strategy}
            onChange={setStrategy}
            options={(Object.keys(STRATEGY) as Strategy[]).map((s) => ({ value: s, label: STRATEGY[s].label }))}
          />
          <Slider label="Replica 1-এর lag" value={lag1} min={0} max={3000} step={50} unit="ms" onChange={setLag1} />
          <Slider label="Replica 2-এর lag" value={lag2} min={0} max={3000} step={50} unit="ms" onChange={setLag2} />
          <Slider label="Reload-এর ফাঁক" value={reloadEvery} min={100} max={1000} step={50} unit="ms" onChange={setReloadEvery} />
        </div>
      }
      simplifications={[
        'Lag স্থির ধরা; বাস্তবে lag সময়ের সাথে ওঠানামা করে, ভিড় বা network সমস্যায় হঠাৎ সেকেন্ড বা মিনিটে যায়।',
        '"নিজের data leader থেকে" নিয়মে app জানে কোনটা user-এর নিজের data; এখানে review-টা তাই।',
        'LSN নিয়মে replica-র অবস্থান তাৎক্ষণিক জানা যায় ধরা হয়েছে। এখানে একটাই user; অনেক user হলে leader-এ যাওয়া read-এর ভার যোগ হয়।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">{STRATEGY[strategy].how}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[360px] text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 pr-2 font-semibold">Read</th>
                <th className="py-1 pr-2 font-semibold">কোথা থেকে</th>
                <th className="py-1 pr-2 font-semibold">Review দেখা গেল?</th>
                <th className="py-1 pr-2 font-semibold">ফল</th>
              </tr>
            </thead>
            <tbody>
              {r.reads.map((x, k) => {
                const p = PROBLEM[x.problem];
                return (
                  <tr key={k} className="border-t" style={{ borderColor: 'var(--border)' }}>
                    <td className="whitespace-nowrap py-1 pr-2 font-mono tabular-nums">{x.at.toLocaleString('en-US')} ms</td>
                    <td className="whitespace-nowrap py-1 pr-2">
                      {x.node}
                      {x.waitedMs > 0 && <span className="text-xs text-muted"> (+{x.waitedMs} ms অপেক্ষা)</span>}
                    </td>
                    <td className="py-1 pr-2">{x.sees ? 'হ্যাঁ' : 'না'}</td>
                    <td className="py-1 pr-2">
                      <span className="whitespace-nowrap rounded px-1 text-xs font-semibold" style={{ background: p.bg, color: p.color }}>
                        {p.word}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="নিজের লেখা নেই" value={String(r.ownWriteMissing)} tone={r.ownWriteMissing > 0 ? 'error' : 'ok'} />
          <Readout label="সময় পিছিয়ে গেল" value={String(r.wentBackward)} tone={r.wentBackward > 0 ? 'error' : 'ok'} />
          <Readout label="Leader-এ যাওয়া read" value={`${r.leaderReads} / ${r.reads.length}`} tone={r.leaderReads > 3 ? 'warn' : 'ok'} />
          <Readout label="মোট অপেক্ষা" value={String(r.totalWaitMs)} unit="ms" />
        </div>
        <p className="text-sm">
          {r.ownWriteMissing + r.wentBackward === 0
            ? r.leaderReads === r.reads.length
              ? 'কোনো অদ্ভুত আচরণ নেই, কিন্তু সব read leader-এ গেছে। সব user-এর জন্য এটা করলে replica রাখার লাভই থাকে না।'
              : 'কোনো অদ্ভুত আচরণ নেই, আর বেশিরভাগ read replica-তেই থেকেছে।'
            : r.wentBackward > 0
              ? 'User একবার নিজের review দেখল, পরের reload-এ আবার দেখল না: পিছিয়ে থাকা replica থেকে পড়া হয়েছে।'
              : 'User review লিখে "সফল" দেখেছে, অথচ page-এ নেই। তার কাছে মনে হবে লেখা হারিয়ে গেছে।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
