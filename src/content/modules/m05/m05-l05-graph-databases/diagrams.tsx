import { useMemo, useState } from 'react';
import { Choice, Readout, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { BAD_ACCOUNT, EDGES, SUPERNODE, SUPERNODE_EDGES, SUPERNODE_EXTRA, VERTICES, buildAdjacency, fanout, traverse } from './graph-model';

/* ------------------------------------------------------------------ */
/* Fraud ring explorer: breadth-first traversal link by link             */
/* ------------------------------------------------------------------ */

const L = 80;
const R = 220;
const POS: Record<string, [number, number]> = {
  A17: [150, 32],
  P1: [L, 95], D1: [R, 95],
  A3: [L, 157], A8: [R, 157],
  C1: [L, 219], H1: [R, 219],
  A21: [L, 281], A30: [R, 281],
  D2: [L, 343], WIFI: [R, 343],
  A42: [L, 405], A60: [R, 405],
  P2: [L, 467], CLUSTER: [R, 467],
  A55: [L, 529],
};

const KIND_TEXT: Record<string, string> = {
  account: 'Account',
  phone: 'Phone নম্বর',
  device: 'Device',
  card: 'Payment card',
  address: 'Delivery ঠিকানা',
};

export function FraudRingExplorer() {
  const [links, setLinks] = useState(2);
  const [wifi, setWifi] = useState(false);
  const [selected, setSelected] = useState<string>(BAD_ACCOUNT);

  const t = useMemo(() => traverse(BAD_ACCOUNT, links, wifi), [links, wifi]);
  const adj = useMemo(() => buildAdjacency(wifi), [wifi]);
  const linkOf = useMemo(() => {
    const m = new Map<string, number>();
    t.byLink.forEach((ids, k) => ids.forEach((id) => m.set(id, k + 1)));
    return m;
  }, [t]);

  const flagged = t.byLink.flat();
  const extraReached = flagged.filter((id) => id.startsWith('B')).length;
  const realRing = flagged.length - extraReached - (linkOf.has('A60') ? 1 : 0);
  const edges = wifi ? [...EDGES, ...SUPERNODE_EDGES] : EDGES;
  const shown = VERTICES.filter((v) => wifi || v.id !== SUPERNODE);

  const vertex = VERTICES.find((v) => v.id === selected);
  const neighbours = (adj.get(selected) ?? []).filter((n) => !n.startsWith('B'));
  const selectedInfo = vertex
    ? vertex.kind === 'account'
      ? `${vertex.label}: একটা account। ${neighbours.length ? `ব্যবহার করেছে ${neighbours.join(', ')}।` : ''} ${
          selected === BAD_ACCOUNT ? 'এটাই ধরা পড়া জালিয়াত, traversal এখান থেকে শুরু।' : linkOf.has(selected) ? `A17 থেকে ${linkOf.get(selected)} link দূরে।` : 'এই depth-এ এখনো পৌঁছায়নি।'
        }`
      : `${vertex.label}: ${KIND_TEXT[vertex.kind]}। একে ব্যবহার করেছে ${neighbours.join(', ')}${selected === SUPERNODE ? ` আর আরও ${SUPERNODE_EXTRA}টা সাধারণ account` : ''}।`
    : '';

  return (
    <SimulationFrame
      title="Fraud ring: link ধরে ধরে খোঁজা"
      instruction="Link-এর সংখ্যা বাড়াও, দেখো traversal কীভাবে ছড়ায়। তারপর Café Wi-Fi চালু করো। কোনো vertex-এ click করলে (বা Tab দিয়ে গিয়ে Enter চাপলে) তার পরিচয় দেখবে।"
      controls={
        <div className="space-y-3">
          <Slider label="A17 থেকে কত link পর্যন্ত" value={links} min={1} max={4} onChange={setLinks} format={(v) => `${v} link (${v * 2}টা edge)`} />
          <Toggle label="Café Wi-Fi যোগ করো" checked={wifi} onChange={setWifi} description="একটা public Wi-Fi, যেটা A30 আর আরও অনেক সাধারণ মানুষ ব্যবহার করেছে।" />
        </div>
      }
      simplifications={[
        'এক link মানে account → phone/device/card/ঠিকানা → account, অর্থাৎ দুটো edge।',
        `Café Wi-Fi-তে আসলে হাজারো account থাকে; এখানে দেখানো ${SUPERNODE_EXTRA}টা।`,
        'আসল fraud system শুধু "যুক্ত কি না" দেখে না; সময়, টাকার পরিমাণ আর কতজন একই জিনিস শেয়ার করে, সেটাও মাপে।',
      ]}
    >
      <div className="space-y-3">
        <div className="mx-auto max-w-[340px]">
          <svg viewBox="0 0 300 575" className="w-full" role="group" aria-label="Account আর তাদের শেয়ার করা phone, device, card আর ঠিকানার graph">
            {edges.map(([a, b]) => {
              const pa = POS[a]!;
              const pb = POS[b]!;
              const on = t.visited.has(a) && t.visited.has(b);
              return <line key={`${a}-${b}`} x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={on ? 'var(--accent)' : 'var(--border)'} strokeWidth={on ? 2.5 : 1.5} />;
            })}
            {wifi && (
              <g>
                <line x1={POS.WIFI![0]} y1={POS.WIFI![1]} x2={POS.CLUSTER![0]} y2={POS.CLUSTER![1]} stroke={extraReached ? 'var(--accent)' : 'var(--border)'} strokeWidth={extraReached ? 2.5 : 1.5} strokeDasharray="5 4" />
                <circle cx={POS.CLUSTER![0]} cy={POS.CLUSTER![1]} r={30} fill={extraReached ? 'var(--warn-soft)' : 'var(--surface-2)'} stroke={extraReached ? 'var(--warn)' : 'var(--border)'} strokeWidth={2} />
                <text x={POS.CLUSTER![0]} y={POS.CLUSTER![1] - 2} textAnchor="middle" fontSize={12} fill="currentColor">+{SUPERNODE_EXTRA}</text>
                <text x={POS.CLUSTER![0]} y={POS.CLUSTER![1] + 12} textAnchor="middle" fontSize={10} fill="currentColor">account</text>
              </g>
            )}
            {shown.map((v) => {
              const [x, y] = POS[v.id]!;
              const isStart = v.id === BAD_ACCOUNT;
              const l = linkOf.get(v.id);
              const reached = t.visited.has(v.id);
              const fill = isStart ? 'var(--error-soft)' : l ? 'var(--warn-soft)' : reached ? 'var(--accent-soft)' : 'var(--surface-2)';
              const stroke = isStart ? 'var(--error)' : l ? 'var(--warn)' : reached ? 'var(--accent)' : 'var(--border)';
              const isSel = selected === v.id;
              const activate = () => setSelected(v.id);
              return (
                <g
                  key={v.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={`${v.label}, ${KIND_TEXT[v.kind]}${isStart ? ', শুরু' : l ? `, ${l} link দূরে` : ''}`}
                  onClick={activate}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      activate();
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {v.kind === 'account' ? (
                    <circle cx={x} cy={y} r={22} fill={fill} stroke={stroke} strokeWidth={isSel ? 4 : 2} />
                  ) : (
                    <rect x={x - 28} y={y - 15} width={56} height={30} rx={6} fill={fill} stroke={stroke} strokeWidth={isSel ? 4 : 2} />
                  )}
                  <text x={x} y={y + 4} textAnchor="middle" fontSize={v.kind === 'account' ? 12 : 10} fill="currentColor">
                    {v.kind === 'account' ? v.label : v.id === SUPERNODE ? 'Wi-Fi' : v.id}
                  </text>
                  {(isStart || l) && (
                    <text x={x < 150 ? x - 30 : x + 30} y={y + 4} textAnchor={x < 150 ? 'end' : 'start'} fontSize={10} fill="currentColor">
                      {isStart ? 'শুরু' : `link ${l}`}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <ul className="flex flex-wrap gap-3 text-xs text-muted" aria-label="রঙের মানে">
          <li><span className="mr-1 inline-block h-3 w-3 rounded-full border-2 border-[var(--error)] bg-[var(--error-soft)] align-middle" />ধরা পড়া account</li>
          <li><span className="mr-1 inline-block h-3 w-3 rounded-full border-2 border-[var(--warn)] bg-[var(--warn-soft)] align-middle" />সন্দেহজনক account</li>
          <li><span className="mr-1 inline-block h-3 w-3 rounded border-2 border-[var(--accent)] bg-[var(--accent-soft)] align-middle" />পথে ছোঁয়া জিনিস</li>
          <li><span className="mr-1 inline-block h-3 w-3 rounded-full border-2 border-[var(--border)] bg-[var(--surface-2)] align-middle" />এখনো পৌঁছায়নি</li>
        </ul>
        <p className="rounded-md bg-[var(--surface-2)] p-2 text-sm" aria-live="polite">{selectedInfo}</p>
        <ol className="space-y-1 text-sm">
          {t.byLink.map((ids, k) => (
            <li key={k}>
              <span className="font-semibold">Link {k + 1}:</span>{' '}
              {ids.length === 0
                ? 'নতুন কেউ নেই'
                : ids.length > 6
                  ? `${ids.filter((id) => id.startsWith('A')).join(', ')} আর ${ids.filter((id) => id.startsWith('B')).length}টা Wi-Fi account`
                  : ids.join(', ')}
            </li>
          ))}
        </ol>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="সন্দেহজনক account" value={String(flagged.length)} tone={extraReached ? 'error' : 'neutral'} />
          <Readout label="আসল ring-এর account" value={String(realRing)} />
          <Readout label="অনুসরণ করা edge" value={String(t.edgesFollowed)} />
        </div>
        {extraReached > 0 && (
          <p className="text-sm" style={{ color: 'var(--warn)' }}>
            একটা Wi-Fi vertex একাই {extraReached + 1}টা নতুন account ঢুকিয়ে দিল, যাদের বেশিরভাগ নির্দোষ। এটাই supernode: অনেক edge-ওয়ালা vertex, যেটা traversal-কে ফুলিয়ে দেয়।
          </p>
        )}
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Fan-out lab: how fast k hops grow                                     */
/* ------------------------------------------------------------------ */

const POPULATIONS = { '1000000': 1_000_000, '10000000': 10_000_000 } as const;
type Pop = keyof typeof POPULATIONS;

const fmt = (n: number) => n.toLocaleString('en-IN');
const fmtPct = (p: number) => (p < 0.01 ? '<0.01' : p.toFixed(p < 10 ? 2 : 1));

export function FanoutLab() {
  const [degree, setDegree] = useState(50);
  const [depth, setDepth] = useState(3);
  const [pop, setPop] = useState<Pop>('10000000');
  const population = POPULATIONS[pop];
  const reach = useMemo(() => fanout(degree, depth, population), [degree, depth, population]);
  const last = reach.at(-1)!;
  const full = last >= population;

  return (
    <SimulationFrame
      title="প্রতিটা hop-এ কতজন যোগ হয়"
      instruction="প্রতি user-এর গড় বন্ধু আর hop-এর সংখ্যা বদলাও। দেখো কোন hop-এ traversal পুরো user base ছুঁয়ে ফেলে।"
      controls={
        <div className="space-y-3">
          <Slider label="গড় বন্ধু (degree)" value={degree} min={5} max={300} step={5} onChange={setDegree} />
          <Slider label="কত hop" value={depth} min={1} max={5} onChange={setDepth} />
          <Choice label="মোট user" value={pop} onChange={setPop} options={[{ value: '1000000', label: '10 লাখ' }, { value: '10000000', label: '1 কোটি' }]} />
        </div>
      }
      simplifications={[
        'ধরে নেওয়া হয়েছে প্রতিটা hop-এ সবাই নতুন মানুষ (1 + d + d² + ...)। আসল graph-এ বন্ধুদের বন্ধু অনেকেই একই মানুষ, তাই বৃদ্ধি একটু ধীর (code sample 3-এ 20 বন্ধুতে hop 3-এ 8,000-এর বদলে 5,134 জন নতুন)।',
        'মোট user-এর বেশি কখনো হয় না, তাই সংখ্যাটা সেখানে থেমে যায়।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-xs text-muted">প্রতিটা hop পর্যন্ত মোট ছোঁয়া user, শুরুর জনসহ</p>
        <ol className="space-y-1.5" aria-label="Hop অনুযায়ী মোট ছোঁয়া user">
          {reach.map((r, k) => {
            const pct = (r / population) * 100;
            return (
              <li key={k} className="text-sm">
                <div className="flex justify-between gap-2">
                  <span>Hop {k + 1}</span>
                  <span className="font-mono">
                    {fmt(r)} ({fmtPct(pct)}%)
                  </span>
                </div>
                <div className="h-2 rounded bg-[var(--surface-2)]" aria-hidden="true">
                  <div className="h-2 rounded" style={{ width: `${Math.max(0.5, pct)}%`, background: r >= population ? 'var(--error)' : 'var(--accent)' }} />
                </div>
              </li>
            );
          })}
        </ol>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label={`${depth} hop-এ মোট`} value={fmt(last)} tone={full ? 'error' : 'neutral'} />
          <Readout label="Fixed SQL-এ self-JOIN" value={`${depth}টা`} />
          <Readout label="WITH RECURSIVE-এ query" value="1টা" />
        </div>
        <p className="text-sm" aria-live="polite">
          {full
            ? 'পুরো user base ছুঁয়ে ফেলেছে। এই অবস্থায় "বন্ধুদের বন্ধু" প্রশ্ন আসলে পুরো database পড়া; depth কমাও, বা প্রতিটা hop-এ filter দাও (যেমন শুধু একই শহর, শুধু গত 30 দিনের order)।'
            : `${depth} hop-এ মোট user-এর ${fmtPct((last / population) * 100)}%। প্রতিটা hop আগেরটার প্রায় ${degree} গুণ, তাই একটা hop বাড়ানো মানে কাজ প্রায় ${degree} গুণ।`}
        </p>
      </div>
    </SimulationFrame>
  );
}
