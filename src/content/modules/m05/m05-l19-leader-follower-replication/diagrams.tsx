import { useState } from 'react';
import { Choice, Readout, SimButton, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { createCluster, failover, lagOf, nd, tick, toggleNode, write, type Cluster, type Mode } from './repl-model';

const MODE_TEXT: Record<Mode, string> = {
  async: 'Leader লিখেই client-কে "সফল" বলে, follower-এর অপেক্ষা করে না।',
  sync: 'Leader আগে Node B-এর নিশ্চিতকরণের অপেক্ষা করে, তারপর "সফল"। B বন্ধ হলে সব লেখা আটকে যায়।',
  'semi-sync': 'একটা follower sync, অন্যটা async। Sync follower বন্ধ হলে অন্যটা sync হয়ে যায়।',
};

export function ReplicationLab() {
  const [mode, setMode] = useState<Mode>('async');
  const [delayB, setDelayB] = useState(1);
  const [delayC, setDelayC] = useState(3);
  const [c, setC] = useState<Cluster>(() => createCluster('async', [1, 3]));

  const reset = (m: Mode, b: number, cc: number) => setC(createCluster(m, [b, cc]));
  const lostKeys = new Set(c.lost.map((e) => `${e.id}:${e.term}`));
  const leaderDown = !nd(c, c.leader).up;

  return (
    <SimulationFrame
      title="Leader আর দুটো follower: লেখা, lag আর failover"
      instruction="নতুন order লেখো, তারপর সময় এক ধাপ করে এগিয়ে দেখো কোন follower কখন কপি পায়। একটা follower বন্ধ করে আবার চালু করো, বা leader crash করিয়ে দেখো কোন order হারায় আর কোন id আবার ব্যবহার হয়। Mode বদলে একই কাজ আবার করো।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Replication mode"
            value={mode}
            onChange={(v) => {
              setMode(v);
              reset(v, delayB, delayC);
            }}
            options={[
              { value: 'async', label: 'Async' },
              { value: 'sync', label: 'Sync (B)' },
              { value: 'semi-sync', label: 'Semi-sync' },
            ]}
          />
          <Slider
            label="Node B পর্যন্ত দেরি"
            value={delayB}
            min={0}
            max={4}
            unit="ধাপ"
            onChange={(v) => {
              setDelayB(v);
              reset(mode, v, delayC);
            }}
          />
          <Slider
            label="Node C পর্যন্ত দেরি"
            value={delayC}
            min={0}
            max={4}
            unit="ধাপ"
            onChange={(v) => {
              setDelayC(v);
              reset(mode, delayB, v);
            }}
          />
          <div className="flex flex-wrap gap-2">
            <SimButton variant="primary" onClick={() => setC(write(c))}>
              নতুন order লেখো
            </SimButton>
            <SimButton onClick={() => setC(tick(c))}>সময় এক ধাপ</SimButton>
          </div>
          <div className="flex flex-wrap gap-2">
            {c.nodes.map((n, i) =>
              i === c.leader ? null : (
                <SimButton key={n.name} onClick={() => setC(toggleNode(c, i))}>
                  {n.name} {n.up ? 'বন্ধ করো' : 'চালু করো'}
                </SimButton>
              ),
            )}
            <SimButton onClick={() => setC(failover(c))}>Leader crash</SimButton>
            <SimButton onClick={() => reset(mode, delayB, delayC)}>Reset</SimButton>
          </div>
        </div>
      }
      simplifications={[
        'সময় চলে ধাপে ধাপে; একটা change follower-এ পৌঁছাতে তার "দেরি"-র সমান ধাপ লাগে। আসল replication সাধারণত millisecond-এ, কিন্তু ভিড় বা network সমস্যায় সেকেন্ড বা মিনিটও লাগে।',
        'Failover তাৎক্ষণিক আর নিখুঁত: সবচেয়ে এগিয়ে থাকা চালু follower নতুন leader। বাস্তবে আগে timeout দিয়ে leader-এর মৃত্যু বুঝতে হয়, আর সেই সময় লেখা বন্ধ থাকে।',
        'Order-এর id আসে leader-এর auto-increment counter থেকে, তাই নতুন leader নিজের দেখা সবচেয়ে বড় id থেকে গোনে।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">{MODE_TEXT[mode]}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {c.nodes.map((n, i) => {
            const isLeader = i === c.leader;
            return (
              <div
                key={n.name}
                className="rounded-md border p-2"
                style={{
                  borderColor: !n.up ? 'var(--error)' : isLeader ? 'var(--c-database)' : 'var(--border)',
                  borderWidth: isLeader ? 2 : 1,
                  opacity: n.up ? 1 : 0.75,
                }}
              >
                <div className="flex flex-wrap items-center gap-1 text-sm font-semibold">
                  <span>{n.name}</span>
                  <span
                    className="rounded px-1 text-xs"
                    style={{ background: isLeader ? 'var(--c-database-soft)' : 'var(--surface-2)', color: isLeader ? 'var(--c-database)' : 'var(--text)' }}
                  >
                    {isLeader ? 'Leader' : 'Follower'}
                  </span>
                  {n.sync && !isLeader && (
                    <span className="rounded px-1 text-xs" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                      sync
                    </span>
                  )}
                  {!n.up && (
                    <span className="rounded px-1 text-xs" style={{ background: 'var(--error-soft)', color: 'var(--error)' }}>
                      বন্ধ
                    </span>
                  )}
                </div>
                <div className="mt-2 flex min-h-6 flex-wrap gap-1" aria-label={`${n.name}-এর log`}>
                  {n.log.length === 0 && <span className="text-xs text-muted">খালি</span>}
                  {n.log.map((e) => {
                    const lost = lostKeys.has(`${e.id}:${e.term}`);
                    return (
                      <span
                        key={`${e.id}:${e.term}`}
                        className="rounded px-1 font-mono text-xs"
                        style={{
                          background: lost ? 'var(--error-soft)' : e.term > 1 ? 'var(--accent-soft)' : 'var(--surface-2)',
                          color: lost ? 'var(--error)' : 'var(--text)',
                        }}
                        title={lost ? 'অন্য কোথাও পৌঁছায়নি' : undefined}
                      >
                        #{e.id}
                        {e.term > 1 ? '′' : ''}
                      </span>
                    );
                  })}
                </div>
                {!isLeader && n.up && !leaderDown && <p className="mt-1 text-xs text-muted">Leader থেকে পিছিয়ে: {lagOf(c, i)}টা</p>}
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label='"সফল" বলা order' value={String(c.acked.length)} />
          <Readout label="Follower-এর অপেক্ষায়" value={String(c.pending.length)} tone={c.pending.length > 0 ? 'warn' : 'ok'} />
          <Readout label="হারানো (সফল বলার পরেও)" value={c.lost.length === 0 ? '0' : c.lost.map((e) => `#${e.id}`).join(', ')} tone={c.lost.length > 0 ? 'error' : 'ok'} />
          <Readout label="আবার দেওয়া id" value={c.reused.length === 0 ? 'নেই' : c.reused.map((x) => `#${x}`).join(', ')} tone={c.reused.length > 0 ? 'error' : 'ok'} />
        </div>
        <div>
          <p className="text-xs font-semibold">ধাপ {c.tick}: সর্বশেষ ঘটনা</p>
          <ol className="mt-1 space-y-0.5 text-sm" aria-live="polite">
            {c.events.length === 0 && <li className="text-muted">এখনো কিছু হয়নি।</li>}
            {c.events.slice(-5).map((e, k) => (
              <li key={`${c.events.length}-${k}`}>{e}</li>
            ))}
          </ol>
          <p className="mt-1 text-xs text-muted">′ চিহ্ন = failover-এর পরের নতুন leader-এর লেখা (একই নম্বর হলেও আলাদা order)।</p>
        </div>
      </div>
    </SimulationFrame>
  );
}
