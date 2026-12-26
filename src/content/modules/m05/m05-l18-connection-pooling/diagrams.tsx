import { useState } from 'react';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { poolModel } from './pool-model';

const fmt = (n: number, digits = 1) => n.toLocaleString('en-US', { maximumFractionDigits: digits });

function Slots({ size, busy, queued }: { size: number; busy: number; queued: number }) {
  const shownQueue = Math.min(queued, 30);
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-1" aria-hidden="true">
        {Array.from({ length: size }, (_, k) => (
          <span
            key={k}
            className="inline-block h-4 w-4 rounded-sm border"
            style={{
              background: k < busy ? 'var(--c-database)' : 'var(--surface)',
              borderColor: k < busy ? 'var(--c-database)' : 'var(--border)',
            }}
          />
        ))}
        {shownQueue > 0 && <span className="mx-1 text-xs text-muted">queue:</span>}
        {Array.from({ length: shownQueue }, (_, k) => (
          <span key={`q${k}`} className="inline-block h-4 w-2 rounded-sm" style={{ background: 'var(--warn)' }} />
        ))}
        {queued > shownQueue && <span className="text-xs" style={{ color: 'var(--warn)' }}>+{fmt(queued - shownQueue, 0)}</span>}
      </div>
      <p className="text-xs text-muted">
        গাঢ় ঘর = ব্যস্ত connection ({fmt(busy, 0)}), ফাঁকা ঘর = অলস, হলুদ দাগ = connection-এর অপেক্ষায় থাকা request।
      </p>
    </div>
  );
}

export function PoolLab() {
  const [servers, setServers] = useState(4);
  const [poolSize, setPoolSize] = useState(10);
  const [rps, setRps] = useState(1600);
  const [holdMs, setHoldMs] = useState(20);
  const [maxConnections, setMaxConnections] = useState<'100' | '200' | '500'>('100');
  const [leakPercent, setLeakPercent] = useState(0);
  const r = poolModel({ servers, poolSize, rps, holdMs, maxConnections: Number(maxConnections), dbCores: 16, leakPercent });
  const busyShown = Math.min(poolSize, Math.round(r.inUse));
  // Mean queue length by Little's law: Lq = λ × Wq
  const queued = r.overloaded ? r.backlogAfter10s : (r.perServerRps * r.avgWaitMs) / 1000;

  let story: string;
  if (r.refused > 0) story = `সব pool ভরে গেলে ${fmt(r.totalConnections, 0)}টা connection লাগবে, কিন্তু database নেবে ${maxConnections}টা। বাকি ${fmt(r.refused, 0)}টা "too many clients" error পাবে, সাধারণত ঠিক ভিড়ের মুহূর্তে।`;
  else if (r.overloaded) story = `প্রতি server-এ গড়ে ${fmt(r.inUse)}টা connection দরকার, আছে ${poolSize}টা। Request যত আসছে তার চেয়ে কম শেষ হচ্ছে, তাই queue প্রতি সেকেন্ডে বাড়ছে: 10 সেকেন্ডে প্রায় ${fmt(r.backlogAfter10s, 0)}টা request দাঁড়িয়ে।`;
  else if (r.waitProbability > 0.3) story = `Pool ${fmt(r.utilization * 100, 0)}% ব্যস্ত। গড় ঠিক আছে, কিন্তু ${fmt(r.waitProbability * 100, 0)}% request-কে connection-এর জন্য অপেক্ষা করতে হয়, আর সামান্য ভিড়েই এটা লাফিয়ে বাড়বে।`;
  else story = `Pool ${fmt(r.utilization * 100, 0)}% ব্যস্ত, অপেক্ষা কম। Hold time বা request বাড়িয়ে দেখো কোথায় ভাঙে।`;

  return (
    <SimulationFrame
      title="Connection pool: কয়টা connection, কত অপেক্ষা"
      instruction="App server-এর সংখ্যা, প্রতিটার pool size, মোট request আর একটা request কতক্ষণ connection ধরে রাখে, তা বদলাও। দেখো pool কতটা ব্যস্ত, request কত অপেক্ষা করে, আর সব server মিলে database-এর সীমা পার হয় কিনা। Leak বাড়িয়ে দেখো pool কত দ্রুত ফুরোয়।"
      controls={
        <div className="space-y-3">
          <Slider label="App server (প্রতিটার নিজের pool)" value={servers} min={1} max={30} onChange={setServers} />
          <Slider label="Pool size, প্রতি server" value={poolSize} min={1} max={50} onChange={setPoolSize} />
          <Slider label="মোট request" value={rps} min={100} max={5000} step={100} unit="/s" onChange={setRps} />
          <Slider label="একটা request connection ধরে রাখে" value={holdMs} min={2} max={200} step={1} unit="ms" onChange={setHoldMs} />
          <Choice
            label="Database-এর max_connections"
            value={maxConnections}
            onChange={setMaxConnections}
            options={[
              { value: '100', label: '100 (PostgreSQL default)' },
              { value: '200', label: '200' },
              { value: '500', label: '500' },
            ]}
          />
          <Slider label="Release ভুলে যাওয়া request" value={leakPercent} min={0} max={5} step={0.5} unit="%" onChange={setLeakPercent} />
        </div>
      }
      simplifications={[
        'Request এলোমেলো সময়ে আসে আর connection ধরে রাখার সময়ও এলোমেলো (Poisson আগমন, exponential সময়), তাই অপেক্ষার হিসাব Erlang C সূত্রে। বাস্তবের ভিড় আরও ঢেউয়ের মতো আসে।',
        'Load সব server-এ সমানভাবে ভাগ হয় ধরা হয়েছে। "সব pool ভরা" মানে প্রতিটা pool তার সর্বোচ্চে, যা ভিড়ের সময় বা deploy-এর সময় ঘটে।',
        'Database-এ CPU core 16 ধরা। Leak-এর হিসাবে শুধু কত সেকেন্ডে pool খালি হয়, তা দেখানো; আসলে তার আগেই অপেক্ষা বাড়তে শুরু করে।',
        'এগুলো শেখার জন্য বানানো সংখ্যা, কোনো আসল benchmark না।',
      ]}
    >
      <div className="space-y-3">
        <div>
          <p className="mb-1 text-sm font-semibold">একটা server-এর pool</p>
          <Slots size={poolSize} busy={busyShown} queued={Math.max(0, Math.round(queued))} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="প্রতি server-এ ব্যস্ত (গড়)" value={`${fmt(r.inUse)} / ${poolSize}`} tone={r.overloaded ? 'error' : r.waitProbability > 0.3 ? 'warn' : 'ok'} />
          {r.overloaded ? (
            <Readout label="10 s পরে queue" value={fmt(r.backlogAfter10s, 0)} unit="request" tone="error" />
          ) : (
            <Readout label="গড় অপেক্ষা" value={fmt(r.avgWaitMs, 2)} unit="ms" tone={r.waitProbability > 0.3 ? 'warn' : 'ok'} />
          )}
          <Readout label="সব pool ভরলে connection" value={`${fmt(r.totalConnections, 0)} / ${maxConnections}`} tone={r.refused > 0 ? 'error' : 'ok'} />
          <Readout
            label="Leak-এ pool খালি হতে"
            value={r.secondsToExhaustion === null ? 'leak নেই' : fmt(r.secondsToExhaustion, 1)}
            unit={r.secondsToExhaustion === null ? undefined : 's'}
            tone={r.secondsToExhaustion === null ? 'ok' : 'error'}
          />
        </div>
        <p className="text-sm">{story}</p>
        {r.dbBusy && !r.overloaded && (
          <p className="text-sm" style={{ color: 'var(--warn)' }}>
            Database-এ একসাথে প্রায় {fmt(r.activeOnDb, 0)}টা কাজ চলছে, 16 core-এর জন্য অনেক। এর বেশি connection দিলে query আরও ধীর হবে, দ্রুত না।
          </p>
        )}
      </div>
    </SimulationFrame>
  );
}
