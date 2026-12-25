import { useState } from 'react';
import { Choice, Readout, Slider } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { CHANGES, LATEST, callsAfter, forVersion, latestProduct, weeksToSunset, type Verdict } from './versioning-model';

const VERDICT: Record<Verdict, { word: string; tone: 'ok' | 'warn' | 'error' }> = {
  safe: { word: 'নিরাপদ', tone: 'ok' },
  risk: { word: 'ঝুঁকি', tone: 'warn' },
  breaking: { word: 'Breaking', tone: 'error' },
};

/* ------------------------------------------------------------------ */
/* Lab: is this change breaking?                                        */
/* ------------------------------------------------------------------ */

export function ChangeCheckerLab() {
  const [id, setId] = useState('rename');
  const c = CHANGES.find((x) => x.id === id)!;
  return (
    <SimulationFrame
      title="Change checker: এই বদল কি পুরোনো client ভাঙবে?"
      instruction="একটা একটা বদল বেছে দেখো। কোনগুলো সরাসরি করা যায়? কোনগুলোতে format একই থাকলেও আচরণ বদলায়? ভাঙা বদলের বদলে কী করা যায়?"
      controls={<Choice label="বদল" value={id} onChange={setId} options={CHANGES.map((x) => ({ value: x.id, label: x.label }))} />}
      simplifications={['ধরা হয়েছে client অচেনা field উপেক্ষা করে। Strict client-এ নতুন field-ও ভাঙতে পারে।']}
    >
      <div className="space-y-3" aria-live="polite">
        <Readout label="ফল" value={VERDICT[c.verdict].word} tone={VERDICT[c.verdict].tone} />
        <div>
          <p className="text-sm font-semibold">কেন</p>
          <p className="text-sm">{c.why}</p>
        </div>
        <div>
          <p className="text-sm font-semibold">তাহলে কী করবে</p>
          <p className="text-sm">{c.instead}</p>
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: how one request picks its version                               */
/* ------------------------------------------------------------------ */

type Strategy = 'url' | 'header' | 'pinned';
type ClientId = 'oldApp' | 'web' | 'partner' | 'partnerTry' | 'noVersion';

const STRATEGIES: { value: Strategy; label: string }[] = [
  { value: 'url', label: 'URL-এ: /v1/, /v2/' },
  { value: 'header', label: 'Header-এ: API-Version' },
  { value: 'pinned', label: 'API key-তে বাঁধা তারিখ' },
];

const CLIENTS: { value: ClientId; label: string }[] = [
  { value: 'oldApp', label: 'পুরোনো mobile app (2025-এর শুরুর)' },
  { value: 'web', label: 'নতুন website' },
  { value: 'partner', label: 'Partner (2025-01-15-এ key বানিয়েছে)' },
  { value: 'partnerTry', label: 'Partner নতুন version চেষ্টা করছে' },
  { value: 'noVersion', label: 'কোনো version বলেনি এমন client' },
];

// Map the dated versions to the major versions a URL or header would use
const MAJOR: Record<string, string> = { '2025-01-15': 'v1', '2025-06-01': 'v2', '2026-03-10': 'v3' };
const DATE_OF = { v1: '2025-01-15', v2: '2025-06-01', v3: '2026-03-10' } as const;
type Major = keyof typeof DATE_OF;

function request(strategy: Strategy, client: ClientId): { lines: string[]; date: string; note: string } {
  const wants: Record<ClientId, Major | null> = { oldApp: 'v1', web: 'v3', partner: 'v1', partnerTry: 'v3', noVersion: null };
  const w = wants[client];
  if (strategy === 'url') {
    const v = w ?? 'v1';
    return { lines: [`GET /${v}/products/42`], date: DATE_OF[v], note: w ? 'URL দেখেই version।' : 'URL-এ version ছাড়া এখানে কোনো পথ নেই; client-কে বেছে নিতে হয়। ধরা হলো v1।' };
  }
  if (strategy === 'header') {
    const lines = ['GET /products/42', ...(w ? [`API-Version: ${w.slice(1)}`] : [])];
    return { lines, date: DATE_OF[w ?? 'v1'], note: w ? 'Header দেখে version; response-এ Vary: API-Version।' : 'Header নেই, তাই সবচেয়ে পুরোনো version, যাতে পুরোনো client না ভাঙে।' };
  }
  const pinnedDate: Record<ClientId, string> = { oldApp: '2025-01-15', web: '2026-03-10', partner: '2025-01-15', partnerTry: '2025-01-15', noVersion: '2025-06-01' };
  const lines = ['GET /products/42', `Authorization: Bearer key_${client}`, ...(client === 'partnerTry' ? ['Shop-Version: 2026-03-10'] : [])];
  if (client === 'partnerTry') return { lines, date: '2026-03-10', note: 'Key 2025-01-15-এ বাঁধা, কিন্তু header দিয়ে নতুনটা চেষ্টা করছে; ঠিক থাকলে dashboard-এ key-এর version বদলাবে।' };
  return { lines, date: pinnedDate[client], note: 'Server key দেখে তার বাঁধা তারিখ খোঁজে; client-কে কিছু পাঠাতে হয় না।' };
}

export function VersionRouteLab() {
  const [strategy, setStrategy] = useState<Strategy>('pinned');
  const [client, setClient] = useState<ClientId>('partner');
  const r = request(strategy, client);
  const out = forVersion(latestProduct(), r.date);

  return (
    <SimulationFrame
      title="Version router: একটা request কোন version পায়"
      instruction="একটা উপায় আর একটা client বেছে নাও। Request-এ কী যায়, server কোন version ঠিক করে, আর core code-এর সর্বশেষ উত্তর থেকে কোন ধাপ ফিরিয়ে client-এর আকারে আসে, দেখো।"
      controls={
        <>
          <Choice label="Version বোঝানোর উপায়" value={strategy} onChange={setStrategy} options={STRATEGIES} />
          <Choice label="Client" value={client} onChange={setClient} options={CLIENTS} />
        </>
      }
      simplifications={['তিনটা version: 2025-01-15 (v1), 2025-06-01 (v2), 2026-03-10 (v3)। Core code শুধু v3 জানে; পুরোনোগুলো ধাপে ধাপে ফেরানো।']}
    >
      <div className="space-y-3" aria-live="polite">
        <pre className="whitespace-pre-wrap break-all rounded-md p-2 text-xs" style={{ background: 'var(--surface-2)' }}>{r.lines.join('\n')}</pre>
        <div className="grid grid-cols-2 gap-2">
          <Readout label="ঠিক হলো" value={`${MAJOR[r.date]} (${r.date})`} tone={r.date === LATEST ? 'ok' : 'neutral'} />
          <Readout label="ফেরানো ধাপ" value={String(out.steps.length)} />
        </div>
        <p className="text-sm">{r.note}</p>
        {out.steps.length > 0 && (
          <ol className="list-decimal space-y-1 pl-6 text-sm">
            {out.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        )}
        <pre className="whitespace-pre-wrap break-all rounded-md p-2 text-xs" style={{ background: 'var(--surface-2)' }}>{JSON.stringify(out.body)}</pre>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab: how long until v1 can be turned off                             */
/* ------------------------------------------------------------------ */

export function SunsetLab() {
  const [daily, setDaily] = useState(20_000);
  const [move, setMove] = useState(15);
  const [threshold, setThreshold] = useState(200);
  const weeks = weeksToSunset(daily, move / 100, threshold);
  const quarter = callsAfter(daily, move / 100, 13);

  return (
    <SimulationFrame
      title="Sunset lab: পুরোনো version কবে বন্ধ করা যাবে"
      instruction="v1-এ রোজ কত call, আর প্রতি সপ্তাহে বাকিদের কত শতাংশ v2-তে যায়। কত call-এর নিচে নামলে বন্ধ করবে? সংখ্যাগুলো বদলে দেখো সময় কতটা বদলায়।"
      controls={
        <>
          <Slider label="এখন v1-এ রোজ call" value={daily} min={1_000} max={100_000} step={1_000} onChange={setDaily} />
          <Slider label="প্রতি সপ্তাহে বাকিদের যত অংশ সরে" value={move} min={5} max={50} step={5} unit="%" onChange={setMove} />
          <Slider label="এর নিচে নামলে বন্ধ" value={threshold} min={50} max={1_000} step={50} unit="call/দিন" onChange={setThreshold} />
        </>
      }
      simplifications={['প্রতি সপ্তাহে বাকি client-দের একই অংশ সরে ধরা হয়েছে। বাস্তবে প্রথমে দ্রুত সরে, শেষের কয়েকজন খুব ধীরে; তাদের সাথে আলাদা কথা বলতে হয়।']}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-live="polite">
        <Readout label="বন্ধ করার আগে অপেক্ষা" value={`${weeks} সপ্তাহ`} tone={weeks > 26 ? 'warn' : 'ok'} />
        <Readout label="প্রায় মাসে" value={(weeks / 4.345).toFixed(1)} unit="মাস" />
        <Readout label="13 সপ্তাহ পরে রোজ call" value={quarter.toLocaleString('en-US')} />
      </div>
    </SimulationFrame>
  );
}
