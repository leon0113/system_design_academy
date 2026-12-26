import { useState } from 'react';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { NODES, links, propagate, regionName, resolveConflict, type Region, type Resolution, type Topology } from './ml-model';

const RESOLUTION: Record<Resolution, { label: string; how: string }> = {
  arrival: { label: 'যে আগে আসে', how: 'প্রতিটা leader লেখা যে ক্রমে পায় সেই ক্রমে বসায়; শেষে যেটা এল সেটাই থাকে।' },
  lww: { label: 'Last write wins', how: 'প্রতিটা লেখায় তার leader-এর clock-এর timestamp; সব leader-এ বড় timestamp জেতে।' },
  priority: { label: 'Singapore অগ্রাধিকার', how: 'Conflict ধরা পড়লে সবসময় Singapore-এর লেখা জেতে।' },
  'keep-both': { label: 'দুটোই রাখো', how: 'Conflict হলে দুটো মানই রাখা হয়; app বা মানুষ পরে বেছে নেবে বা মেলাবে।' },
};

function signed(ms: number): string {
  return `${ms > 0 ? '+' : ''}${ms.toLocaleString('en-US')}`;
}

export function ConflictLab() {
  const [resolution, setResolution] = useState<Resolution>('arrival');
  const [bOffset, setBOffset] = useState(100);
  const [delay, setDelay] = useState(150);
  const [skew, setSkew] = useState(0);
  const r = resolveConflict({ bOffsetMs: bOffset, linkDelayMs: delay, fraClockSkewMs: skew, resolution });

  const story = !r.converged
    ? 'দুই leader দুই রকম title দেখাচ্ছে, আর কখনো মিলবে না। এটা গ্রহণযোগ্য না: প্রতিটা replication নকশাকে শেষে সব copy এক করতেই হবে।'
    : r.laterLostToClock
      ? 'যে লেখা আসলে পরে হয়েছিল সেটাই হারাল, কারণ Frankfurt-এর ঘড়ি পিছিয়ে। কেউ কোনো error দেখেনি।'
      : r.needsResolution
        ? 'কিছু হারায়নি, কিন্তু product-এর এখন দুটো title। App-কে ঠিক করতে হবে কোনটা থাকবে, বা admin-কে জিজ্ঞেস করতে হবে।'
        : r.lost
          ? `দুই leader মিলেছে, কিন্তু ${r.lost === 'A' ? 'Singapore-এর admin A' : 'Frankfurt-এর admin B'}-এর লেখা চুপচাপ হারিয়েছে। সে "saved" দেখেছিল।`
          : r.concurrent
            ? 'দুই leader মিলেছে।'
            : 'দুটো লেখা একসাথে হয়নি: পরের admin আগের লেখা দেখেই বদলেছে। এটা সাধারণ update, conflict না।';

  return (
    <SimulationFrame
      title="দুই region, একই product title: conflict আর তার সমাধান"
      instruction="Singapore-এ admin A 0 ms-এ title লেখে। Frankfurt-এ admin B একই product-এর title লেখে। B কখন লিখবে, দুই leader-এর মাঝের দেরি, Frankfurt-এর ঘড়ির ভুল আর conflict সমাধানের নিয়ম বদলে দেখো কোথায় কী থাকে।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Conflict সমাধানের নিয়ম"
            value={resolution}
            onChange={setResolution}
            options={(Object.keys(RESOLUTION) as Resolution[]).map((x) => ({ value: x, label: RESOLUTION[x].label }))}
          />
          <Slider label="Admin B কখন লেখে (A-এর তুলনায়)" value={bOffset} min={-600} max={600} step={50} unit="ms" format={signed} onChange={setBOffset} />
          <Slider label="Leader থেকে leader-এ দেরি" value={delay} min={50} max={500} step={25} unit="ms" onChange={setDelay} />
          <Slider label="Frankfurt-এর ঘড়ির ভুল" value={skew} min={-600} max={600} step={50} unit="ms" format={signed} onChange={setSkew} />
        </div>
      }
      simplifications={[
        'দুটো leader, একটা record, দুটো লেখা। বাস্তবে প্রতি সেকেন্ডে হাজারো লেখা, আর conflict হয় প্রতিটা record আলাদাভাবে।',
        '"একসাথে" মানে এখানে: একজন লেখার সময় অন্যজনের লেখা তার leader-এ পৌঁছায়নি। Database এটা কীভাবে ধরে, দুই lesson পরে।',
        'Singapore-এর ঘড়ি নির্ভুল ধরা হয়েছে; শুধু Frankfurt-এর ঘড়ি সরানো যায়।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">{RESOLUTION[resolution].how}</p>
        <ol className="space-y-1 text-sm">
          {r.events.map((e, k) => (
            <li key={k} className="flex gap-2">
              <span className="w-20 shrink-0 text-right font-mono tabular-nums">{e.atMs.toLocaleString('en-US')} ms</span>
              <span className="w-24 shrink-0 font-semibold" style={{ color: 'var(--c-database)' }}>
                {regionName(e.leader)}
              </span>
              <span>{e.text}</span>
            </li>
          ))}
        </ol>
        <div className="grid gap-2 sm:grid-cols-2">
          {(['sg', 'fra'] as Region[]).map((leader) => (
            <div
              key={leader}
              className="rounded-lg border p-3"
              style={{ borderColor: r.converged ? 'var(--ok)' : 'var(--error)', background: r.converged ? 'var(--ok-soft)' : 'var(--error-soft)' }}
            >
              <div className="text-xs font-semibold text-muted">{regionName(leader)}-এর শেষ মান</div>
              <div className="font-mono text-sm">{r.final[leader]}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="একসাথে লেখা?" value={r.concurrent ? 'হ্যাঁ' : 'না'} tone={r.concurrent ? 'warn' : 'ok'} />
          <Readout label="দুই leader মিলল?" value={r.converged ? 'হ্যাঁ' : 'না'} tone={r.converged ? 'ok' : 'error'} />
          <Readout
            label="হারানো লেখা"
            value={!r.converged ? 'মেলেনি' : (r.lost ?? 'নেই')}
            tone={!r.converged || r.lost ? 'error' : 'ok'}
          />
          <Readout label="Timestamp A / B" value={`${r.stamps.A} / ${r.stamps.B}`} unit="ms" />
        </div>
        <p className="text-sm">{story}</p>
      </div>
    </SimulationFrame>
  );
}

const TOPOLOGY: Record<Topology, { label: string; how: string }> = {
  circular: { label: 'Circular', how: 'প্রতিটা node পরের node-কে পাঠায়, শেষেরটা প্রথমটাকে।' },
  star: { label: 'Star', how: 'Singapore কেন্দ্রে; বাকিরা তাকে পাঠায়, সে সবাইকে পাঠায়।' },
  all: { label: 'All-to-all', how: 'প্রতিটা node সরাসরি বাকি সবাইকে পাঠায়।' },
};

export function TopologyLab() {
  const [topology, setTopology] = useState<Topology>('circular');
  const [origin, setOrigin] = useState(0);
  const [down, setDown] = useState<number[]>([]);
  const n = NODES.length;
  const failed = down.filter((d) => d !== origin);
  const r = propagate(topology, n, origin, failed);
  const graph = links(topology, n);
  const linkCount = graph.reduce((s, l) => s + l.length, 0);

  return (
    <SimulationFrame
      title="Multi-leader topology: লেখা কোন পথে সবার কাছে যায়"
      instruction="চারটা leader। কোন node থেকে লেখা শুরু হবে বেছে নাও, topology বদলাও, আর কোনো node-এর switch বন্ধ করে দেখো লেখা কোথায় থেমে যায়।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Topology"
            value={topology}
            onChange={setTopology}
            options={(Object.keys(TOPOLOGY) as Topology[]).map((t) => ({ value: t, label: TOPOLOGY[t].label }))}
          />
          <Choice
            label="লেখা শুরু হয় কোথায়"
            value={String(origin)}
            onChange={(v) => setOrigin(Number(v))}
            options={NODES.map((name, i) => ({ value: String(i), label: name }))}
          />
          {NODES.map((name, i) =>
            i === origin ? null : (
              <Toggle
                key={name}
                label={name}
                checked={!down.includes(i)}
                onChange={(on) => setDown((d) => (on ? d.filter((x) => x !== i) : [...d, i]))}
              />
            ),
          )}
        </div>
      }
      simplifications={[
        'প্রতিটা hop-এ সমান সময় ধরা। বাস্তবে কিছু link দ্রুত, কিছু ধীর, আর all-to-all-এ সেজন্য পরের লেখা আগে পৌঁছাতে পারে।',
        'বন্ধ node-কে ঘুরিয়ে পথ বদলানো (reconfiguration) এখানে নেই; বেশিরভাগ জায়গায় সেটা হাতে করতে হয়।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">{TOPOLOGY[topology].how}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {NODES.map((name, i) => {
            const isDown = failed.includes(i);
            const hop = r.hops[i];
            const tone = isDown ? 'var(--muted)' : hop === null ? 'var(--error)' : 'var(--ok)';
            const bg = isDown ? 'var(--surface-2)' : hop === null ? 'var(--error-soft)' : 'var(--ok-soft)';
            return (
              <div key={name} className="rounded-lg border p-2 text-sm" style={{ borderColor: tone, background: bg }}>
                <div className="font-semibold">{name}</div>
                <div className="text-xs">
                  {isDown ? 'বন্ধ' : i === origin ? 'লেখা এখানে শুরু' : hop === null ? 'লেখা পৌঁছায়নি' : `${hop} hop-এ পৌঁছাল`}
                </div>
                <div className="text-xs text-muted">পাঠায়: {(graph[i] ?? []).map((j) => NODES[j]).join(', ')}</div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="পৌঁছায়নি" value={String(r.unreached.length)} unit="node" tone={r.unreached.length > 0 ? 'error' : 'ok'} />
          <Readout label="সবচেয়ে দূরের node" value={String(r.maxHops)} unit="hop" tone={r.maxHops > 1 ? 'warn' : 'ok'} />
          <Readout label="পাঠানো message" value={String(r.messages)} />
          <Readout label="মোট link" value={String(linkCount)} />
        </div>
        <p className="text-sm">
          {r.unreached.length > 0
            ? `একটা node বন্ধ, আর ${r.unreached.map((i) => NODES[i]).join(', ')} লেখা পাচ্ছে না, যদিও তারা নিজেরা চালু। পথ হাতে বদলানো পর্যন্ত এরা পিছিয়ে থাকবে।`
            : r.ignored > 0
              ? `সবাই পেয়েছে। ${r.ignored}টা message এমন node-এ গেছে যার কাছে লেখাটা আগেই আছে; লেখার সাথে থাকা node id দেখে সে বাদ দিয়েছে, তাই লেখা অনন্তকাল ঘোরে না।`
              : 'সবাই এক hop-এ পেয়েছে, কোনো node-কে forward করতে হয়নি।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
