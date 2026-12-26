import { useState } from 'react';
import { Choice, Readout } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { ORDERS_PER_MINUTE, simulateShards, type Strategy, type Workload } from './shard-model';

const STRATEGY: Record<Strategy, { label: string; how: string }> = {
  'range-time': { label: 'তারিখের range', how: 'গত 30 দিন সমান ভাগে shard-এ; প্রতিটা shard একটা তারিখ-পরিসরের মালিক।' },
  'range-id': { label: 'Order id-এর range', how: 'id 1 থেকে 10 লাখ সমান ভাগে; নতুন id সবসময় সবচেয়ে বড়।' },
  'hash-order': { label: 'Order id-এর hash', how: 'hash(order_id) দিয়ে shard; পাশাপাশি id দূরে দূরে ছড়ায়।' },
  'hash-seller': { label: 'Seller id-এর hash', how: 'hash(seller_id) দিয়ে shard; এক seller-এর সব order এক shard-এ।' },
};

const CAPACITY = 2000; // orders per minute one shard can take, an assumption for the bars

export function ShardLab() {
  const [strategy, setStrategy] = useState<Strategy>('range-time');
  const [workload, setWorkload] = useState<Workload>('normal');
  const [shards, setShards] = useState(4);
  const r = simulateShards(strategy, workload, shards);
  const overloaded = r.load.filter((x) => x > CAPACITY).length;
  const maxBar = Math.max(CAPACITY, ...r.load);

  const story =
    strategy === 'range-time' || strategy === 'range-id'
      ? 'সব নতুন order শেষ shard-এ, বাকিরা বসে আছে: hot spot। Range-এ "গত এক ঘণ্টা"-র query একটা shard-এ শেষ হয়, এটাই এর লাভ।'
      : strategy === 'hash-order'
        ? 'লেখা প্রায় সমানভাবে ছড়িয়েছে। দাম: এক seller-এর order বা গত এক ঘণ্টার order, দুটো query-ই সব shard ঘুরে আসে।'
        : workload === 'flash'
          ? 'Hash নিখুঁত হলেও seller 42-এর 40% order একই key, তাই একই shard। Hash একই key-কে ভাগ করতে পারে না: celebrity বা hot key সমস্যা।'
          : 'লেখা মোটামুটি ছড়ানো, আর এক seller-এর সব order এক shard-এ, তাই seller dashboard একটা shard-এই চলে। মাত্র 300 seller বলে ভাগ পুরো সমান না।';

  return (
    <SimulationFrame
      title="Orders table ভাগ করো: কোন key দিয়ে, কোন shard-এ কত চাপ"
      instruction={`এক মিনিটে ${ORDERS_PER_MINUTE.toLocaleString('en-US')}টা নতুন order আসে। কীভাবে shard বাছবে, shard কয়টা, আর flash sale চলছে কিনা বদলে দেখো কোন shard-এ কত লেখা যায় আর দুটো সাধারণ query কয়টা shard ছোঁয়।`}
      controls={
        <div className="space-y-3">
          <Choice
            label="Shard বাছাইয়ের নিয়ম"
            value={strategy}
            onChange={setStrategy}
            options={(Object.keys(STRATEGY) as Strategy[]).map((s) => ({ value: s, label: STRATEGY[s].label }))}
          />
          <Choice
            label="Shard সংখ্যা"
            value={String(shards)}
            onChange={(v) => setShards(Number(v))}
            options={[2, 4, 8].map((n) => ({ value: String(n), label: `${n}টা` }))}
          />
          <Choice
            label="Traffic"
            value={workload}
            onChange={setWorkload}
            options={[
              { value: 'normal', label: 'সাধারণ দিন' },
              { value: 'flash', label: 'Flash sale: seller 42-এর 40% order' },
            ]}
          />
        </div>
      }
      simplifications={[
        `প্রতিটা shard মিনিটে ${CAPACITY.toLocaleString('en-US')}টা order নিতে পারে, এটা একটা অনুমান; লাল দাগ সেই সীমা।`,
        'Range-এর shard-গুলো পুরোনো data দিয়ে ভরা ধরা হয়েছে; নতুন order তাই শেষ range-এ পড়ে। বাস্তবে database range ভেঙে নতুন shard বানাতে পারে, পরের lesson-গুলোয়।',
        'প্রতিটা shard-এর replica এখানে দেখানো হয়নি।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">{STRATEGY[strategy].how}</p>
        <div className="space-y-1" role="list" aria-label="প্রতি shard-এ লেখা">
          {r.load.map((x, i) => {
            const over = x > CAPACITY;
            return (
              <div key={i} role="listitem" className="flex items-center gap-2 text-sm">
                <span className="w-16 shrink-0">Shard {i + 1}</span>
                <div className="relative h-5 flex-1 rounded" style={{ background: 'var(--surface-2)' }}>
                  <div
                    className="h-5 rounded"
                    style={{ width: `${(x / maxBar) * 100}%`, background: over ? 'var(--error)' : 'var(--c-database)' }}
                  />
                  <div className="absolute top-0 h-5 border-r-2" style={{ left: `${(CAPACITY / maxBar) * 100}%`, borderColor: 'var(--error)' }} />
                </div>
                <span className="w-20 shrink-0 text-right font-mono tabular-nums">{x.toLocaleString('en-US')}</span>
                <span className="w-14 shrink-0 text-xs" style={{ color: over ? 'var(--error)' : 'var(--muted)' }}>
                  {over ? 'ভারী' : x === 0 ? 'অলস' : 'ঠিক'}
                </span>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="সবচেয়ে ব্যস্ত shard ÷ গড়" value={r.skew.toFixed(2)} unit="×" tone={r.skew > 1.5 ? 'error' : r.skew > 1.2 ? 'warn' : 'ok'} />
          <Readout label="সীমা ছাড়ানো shard" value={String(overloaded)} tone={overloaded > 0 ? 'error' : 'ok'} />
          <Readout label="Seller 42-এর গত ঘণ্টার order" value={`${r.sellerQueryShards}টা shard`} tone={r.sellerQueryShards > 1 ? 'warn' : 'ok'} />
          <Readout label="সব seller-এর গত ঘণ্টার order" value={`${r.recentQueryShards}টা shard`} tone={r.recentQueryShards > 1 ? 'warn' : 'ok'} />
        </div>
        <p className="text-sm">{story}</p>
      </div>
    </SimulationFrame>
  );
}
