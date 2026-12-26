import { useState } from 'react';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { runQuorum } from './quorum-model';

type ReadOrder = 'stale-first' | 'fresh-first';

export function QuorumLab() {
  const [n, setN] = useState(3);
  const [w, setW] = useState(2);
  const [r, setR] = useState(2);
  const [up, setUp] = useState<boolean[]>([true, true, false, true, true]);
  const [order, setOrder] = useState<ReadOrder>('stale-first');

  const changeN = (next: number) => {
    setN(next);
    setW((x) => Math.min(x, next));
    setR((x) => Math.min(x, next));
  };
  const upNow = up.slice(0, n);
  const q = runQuorum({ n, w, r, upDuringWrite: upNow, readOrder: order });

  const story = !q.writeOk
    ? q.leftoverOnFailure > 0
      ? `Write ব্যর্থ: ${q.acks}টা ack, দরকার ${w}টা। Client error পেল, কিন্তু ${q.leftoverOnFailure}টা replica-তে v7 রয়ে গেছে, rollback হয় না। পরের read v7 দেখাতেও পারে, না-ও পারে।`
      : `Write ব্যর্থ: কোনো replica চালু ছিল না।`
    : !q.readFresh
      ? `Write সফল, কিন্তু read শুধু পুরোনো copy থেকে উত্তর পেল: client v6 দেখল। w + r = ${w + r}, যা n = ${n}-এর বেশি না, তাই write আর read-এর replica মিলবেই, এমন কথা নেই।`
      : q.overlapGuaranteed
        ? `w + r = ${w + r} > n = ${n}: যে r-টা replica-ই উত্তর দিক, অন্তত একটার কাছে v7 আছেই। Read v7 পেল${q.replicas.some((x) => x.repaired) ? ', আর পুরোনো copy-গুলো read repair-এ ঠিক হয়ে গেল' : ''}।`
        : `এবার v7 পাওয়া গেল, কারণ নতুন copy আগে উত্তর দিয়েছে। কিন্তু w + r ≤ n, তাই এটা ভাগ্য: এলোমেলো r-টা replica বাছলে পুরোনো পাওয়ার সম্ভাবনা ${(q.staleProbability * 100).toFixed(0)}%।`;

  return (
    <SimulationFrame
      title="Quorum: কয়টা ack-এ লেখা সফল, কয়টা উত্তরে পড়া"
      instruction="Cart-এর একটা key n-টা replica-তে থাকে, সবার কাছে v6। নতুন লেখা v7 সব replica-তে পাঠানো হয়; যেগুলো তখন বন্ধ, তারা পায় না। তারপর সব replica চালু, আর read প্রথম r-টা উত্তর নেয়। n, w, r আর কোন replica বন্ধ ছিল বদলে দেখো।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Replica সংখ্যা (n)"
            value={String(n)}
            onChange={(v) => changeN(Number(v))}
            options={[
              { value: '3', label: 'n = 3' },
              { value: '5', label: 'n = 5' },
            ]}
          />
          <Slider label="Write quorum (w)" value={w} min={1} max={n} step={1} onChange={setW} />
          <Slider label="Read quorum (r)" value={r} min={1} max={n} step={1} onChange={setR} />
          {upNow.map((isUp, i) => (
            <Toggle
              key={i}
              label={`Replica ${i + 1}, লেখার সময়`}
              checked={isUp}
              onChange={(on) => setUp((u) => u.map((x, j) => (j === i ? on : x)))}
            />
          ))}
          <Choice
            label="Read-এ কারা আগে উত্তর দেয়"
            value={order}
            onChange={setOrder}
            options={[
              { value: 'stale-first', label: 'পুরোনো copy' },
              { value: 'fresh-first', label: 'নতুন copy' },
            ]}
          />
        </div>
      }
      simplifications={[
        'একটা key, একটা লেখা। একসাথে দুটো লেখা হলে কোনটা নতুন তা version নম্বর দিয়ে বলা যায় না; সেটা পরের lesson-এ।',
        'Read-এর সময় সব replica চালু ধরা হয়েছে। "পুরোনো copy আগে উত্তর দেয়" হলো সবচেয়ে খারাপ অবস্থা; বাস্তবে উত্তরের ক্রম network আর load-এর ওপর নির্ভর করে।',
        'Sloppy quorum, hinted handoff আর anti-entropy এখানে নেই; lesson-এর লেখায় আর video-তে আছে।',
      ]}
    >
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {q.replicas.map((x) => {
            const fresh = x.versionAfterRead === 7;
            return (
              <div
                key={x.index}
                className="rounded-lg border p-2 text-sm"
                style={{ borderColor: fresh ? 'var(--ok)' : 'var(--warn)', background: fresh ? 'var(--ok-soft)' : 'var(--warn-soft)' }}
              >
                <div className="font-semibold">Replica {x.index + 1}</div>
                <div className="font-mono text-xs">লেখার পর v{x.versionAfterWrite}</div>
                <div className="text-xs">{x.inRead ? 'read-এ উত্তর দিল' : 'read-এ লাগেনি'}</div>
                {x.repaired && <div className="text-xs font-semibold" style={{ color: 'var(--ok)' }}>read repair: v{x.versionAfterRead}</div>}
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Write" value={`${q.acks} / ${w} ack`} unit={q.writeOk ? 'সফল' : 'ব্যর্থ'} tone={q.writeOk ? 'ok' : 'error'} />
          <Readout label="w + r > n?" value={q.overlapGuaranteed ? 'হ্যাঁ' : 'না'} tone={q.overlapGuaranteed ? 'ok' : 'warn'} />
          <Readout label="Client পড়ল" value={`v${q.readVersion}`} tone={q.readFresh ? 'ok' : 'error'} />
          <Readout label="এলোমেলো read-এ পুরোনো পাওয়ার সম্ভাবনা" value={(q.staleProbability * 100).toFixed(0)} unit="%" tone={q.staleProbability > 0 ? 'warn' : 'ok'} />
        </div>
        <p className="text-sm">{story}</p>
      </div>
    </SimulationFrame>
  );
}
