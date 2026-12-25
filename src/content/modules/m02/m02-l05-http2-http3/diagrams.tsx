import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, SimButton, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { GAP_MS, H1_CONNECTIONS, RESEND_AFTER_RTT, loadPage, type Version } from './protocol-model';

/* ------------------------------------------------------------------ */
/* Lab: the same page over HTTP/1.1, HTTP/2 and HTTP/3                  */
/* ------------------------------------------------------------------ */

const VERSIONS: { value: Version; label: string; color: string }[] = [
  { value: 'h1', label: 'HTTP/1.1', color: 'var(--c-external)' },
  { value: 'h2', label: 'HTTP/2', color: 'var(--c-server)' },
  { value: 'h3', label: 'HTTP/3', color: 'var(--c-lb)' },
];

const SIZES = [
  { value: '1', label: 'ছোট (1 packet)' },
  { value: '4', label: 'মাঝারি (4 packet)' },
  { value: '20', label: 'বড় (20 packet)' },
];

export function ProtocolLab() {
  const [files, setFiles] = useState(60);
  const [ppf, setPpf] = useState('4');
  const [lossPct, setLossPct] = useState(2);
  const [rttMs, setRttMs] = useState(70);
  const [newConnection, setNewConnection] = useState(true);
  const [seed, setSeed] = useState(4);
  const [shown, setShown] = useState<Version>('h2');

  const input = { files, packetsPerFile: Number(ppf), lossPct, rttMs, newConnection, seed };
  const results = useMemo(
    () => Object.fromEntries(VERSIONS.map((v) => [v.value, loadPage(v.value, input)])) as Record<Version, ReturnType<typeof loadPage>>,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [files, ppf, lossPct, rttMs, newConnection, seed],
  );
  const slowest = Math.max(...VERSIONS.map((v) => results[v.value].totalMs));
  const r = results[shown];

  return (
    <SimulationFrame
      title="Protocol lab: একই page, তিন version"
      instruction="প্রথমে loss 0 করে দেখো HTTP/2 কতটা এগিয়ে। তারপর loss 2-5% করো, 'আবার load করো' চাপো কয়েকবার, আর নিচে HTTP/2 আর HTTP/3-এর ঘর তুলনা করো: হলুদ ঘরগুলো অন্যের হারানো packet-এর জন্য দাঁড়িয়ে ছিল।"
      controls={
        <>
          <Slider label="Page-এর file" value={files} min={6} max={100} onChange={setFiles} />
          <Choice label="প্রতিটা file-এর আকার" value={ppf} onChange={setPpf} options={SIZES} />
          <Slider label="Packet হারানোর সম্ভাবনা" value={lossPct} min={0} max={10} step={0.5} unit="%" onChange={setLossPct} />
          <Slider label="Round trip time" value={rttMs} min={10} max={300} step={10} unit="ms" onChange={setRttMs} />
          <Toggle label="নতুন connection" checked={newConnection} onChange={setNewConnection} description="বন্ধ করলে আগের খোলা connection, handshake লাগে না" />
          <SimButton variant="primary" onClick={() => setSeed((s) => s + 1)}>আবার load করো</SimButton>
        </>
      }
      simplifications={[
        `Bandwidth বড় ধরা হয়েছে: একটা response-এর packet ${GAP_MS} ms পর পর আসে। Server-এর কাজের সময় শূন্য।`,
        `তিন version-এ একই packet হারায়। হারানো packet ${RESEND_AFTER_RTT} RTT পরে আবার আসে, দ্বিতীয়বার হারায় না।`,
        `HTTP/1.1: ${H1_CONNECTIONS}টা connection, প্রতিটায় এক সময়ে একটা request। HTTP/2 আর 3: সব request একসাথে, উত্তরের packet পালা করে। TLS 1.3 ধরা হয়েছে।`,
      ]}
    >
      <div className="space-y-4">
        <ol className="space-y-2" aria-label="Time to load the whole page in each version">
          {VERSIONS.map((v) => {
            const res = results[v.value];
            return (
              <li key={v.value} className="flex items-center gap-2 text-sm">
                <span className="w-20 shrink-0 font-semibold">{v.label}</span>
                <span className="h-5 rounded" style={{ width: `${Math.max(3, (res.totalMs / slowest) * 55)}%`, background: v.color }} aria-hidden="true" />
                <span className="whitespace-nowrap font-mono text-xs">{Math.round(res.totalMs).toLocaleString('en-US')} ms</span>
              </li>
            );
          })}
        </ol>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="HTTP/2-এ অন্যের জন্য আটকে থাকা file" value={String(results.h2.blockedByOthers)} />
          <Readout label="HTTP/3-এ" value={String(results.h3.blockedByOthers)} />
          <Readout label="Handshake (HTTP/2 → HTTP/3)" value={`${results.h2.handshakeMs} → ${results.h3.handshakeMs}`} unit="ms" />
        </div>

        <div className="space-y-2">
          <Choice label="নিচে কোন version-এর file দেখাবে" value={shown} onChange={setShown} options={VERSIONS.map(({ value, label }) => ({ value, label }))} />
          <ol className="flex flex-wrap gap-1" aria-label="Each file and what happened to it">
            {r.fileDone.map((t, f) => {
              const own = r.ownLoss[f];
              const blocked = r.blocked[f];
              const style = own
                ? { border: 'var(--error)', bg: 'var(--error-soft)', title: 'নিজের packet হারিয়েছিল' }
                : blocked
                  ? { border: 'var(--warn)', bg: 'var(--warn-soft)', title: 'অন্য file-এর হারানো packet-এর জন্য অপেক্ষা' }
                  : { border: 'var(--ok)', bg: 'var(--ok-soft)', title: 'সময়মতো' };
              return (
                <li
                  key={f}
                  className="min-w-[2.6rem] rounded border px-1 text-center font-mono text-[10px] leading-tight"
                  style={{ borderColor: style.border, background: style.bg }}
                  title={`${style.title}: ${Math.round(t)} ms`}
                >
                  <span className="block font-semibold">{f + 1}</span>
                  <span className="block">{Math.round(t)}</span>
                </li>
              );
            })}
          </ol>
          <p className="text-xs text-muted">
            প্রতিটা ঘর একটা file, নিচের সংখ্যা কত ms-এ পুরো এল। লাল = নিজের packet হারিয়েছিল। হলুদ = নিজের কিছু হারায়নি, তবু অন্যের জন্য অপেক্ষা করেছে। সবুজ = সময়মতো।
          </p>
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Diagram: a phone leaves Wi-Fi in the middle of a page                 */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'phone', type: 'client', label: 'Phone', x: 0, y: 120,
    info: {
      what: 'Phone-এ দোকানের app বা site খোলা, product-এর ছবি load হচ্ছে।',
      why: 'Phone বাসার Wi-Fi আর mobile network-এর মধ্যে বদলায়, আর প্রতিবার তার IP address বদলে যায়।',
      ifFails: 'Network বদলের মুহূর্তে চলতি request-গুলোর কী হবে, তা নির্ভর করে TCP না QUIC তার ওপর।',
    },
  },
  {
    id: 'wifi', type: 'router', label: 'বাসার Wi-Fi', x: 260, y: 20,
    info: {
      what: 'বাসার router; NAT-এর পেছনে phone-এর ঠিকানা 192.168.0.105, বাইরে দেখা যায় router-এর public IP।',
      why: 'বাসায় থাকলে phone এই পথ দিয়েই যায়।',
      ifFails: 'বাসা থেকে বের হলে signal হারায়। এই পথের সব TCP connection অচল।',
    },
  },
  {
    id: 'mobile', type: 'router', label: 'Mobile', x: 260, y: 230,
    info: {
      what: 'Operator-এর network; phone এখানে সম্পূর্ণ আলাদা একটা IP পায়, সাধারণত operator-এর NAT-এর পেছনে।',
      why: 'Wi-Fi না থাকলে phone নিজে থেকে এখানে চলে আসে।',
      ifFails: 'দুর্বল signal-এ packet বেশি হারায়, RTT বাড়ে।',
    },
  },
  {
    id: 'edge', type: 'cdn', label: 'CDN', x: 540, y: 120,
    info: {
      what: 'দোকানের সামনের server, HTTP/2 আর HTTP/3 দুটোই বোঝে।',
      why: 'Connection এখানে শেষ হয়। TCP-তে connection চেনা হয় চারটা সংখ্যায় (দুই দিকের IP আর port); QUIC-এ একটা connection ID দিয়ে।',
      ifFails: 'Client-এর ঠিকানা বদলালে TCP-র হিসাবে সেটা অচেনা কেউ। QUIC connection ID দেখে চিনে নেয়।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'p-w', from: 'phone', to: 'wifi' },
  { id: 'w-e', from: 'wifi', to: 'edge' },
  { id: 'p-m', from: 'phone', to: 'mobile' },
  { id: 'm-e', from: 'mobile', to: 'edge' },
];

const steps: DiagramStep[] = [
  {
    text: 'Customer বাসায়, Wi-Fi-তে। Product page-এর 40টা ছবি আসছে একটা connection দিয়ে। TCP-র কাছে এই connection মানে চারটা সংখ্যা: phone-এর দিকের IP আর port, server-এর IP আর port।',
    activeNodes: ['phone', 'wifi', 'edge'],
    activeEdges: ['p-w', 'w-e'],
    states: { phone: 'active' },
    hiddenEdges: ['p-m', 'm-e'],
  },
  {
    text: 'Customer বাসা থেকে বের হলো। Wi-Fi হারাল, phone mobile network-এ গেল আর নতুন IP পেল। 15টা ছবি তখনো আসার পথে।',
    activeNodes: ['phone', 'mobile'],
    activeEdges: ['p-m'],
    states: { wifi: 'down', phone: 'busy' },
    hiddenEdges: ['w-e'],
  },
  {
    text: 'HTTP/2 (TCP): নতুন IP মানে নতুন চার-সংখ্যা। Server-এর কাছে এটা অচেনা কেউ; পুরোনো connection মৃত। নতুন TCP আর TLS handshake (2 round trip), আবার slow start, আর বাকি 15টা ছবির request আবার পাঠাতে হবে।',
    activeNodes: ['phone', 'mobile', 'edge'],
    activeEdges: ['p-m', 'm-e'],
    states: { wifi: 'down', edge: 'busy' },
    hiddenEdges: ['w-e'],
  },
  {
    text: 'HTTP/3 (QUIC): প্রতিটা packet-এ একটা connection ID। Phone নতুন IP থেকে একই ID দিয়ে পরের packet পাঠাল। Server ID দেখে চিনল, নতুন পথটা যাচাই করল, আর connection চালিয়ে গেল। কোনো নতুন handshake নেই, চলতি stream-গুলো থামে না।',
    activeNodes: ['phone', 'mobile', 'edge'],
    activeEdges: ['p-m', 'm-e'],
    states: { wifi: 'down', edge: 'active', phone: 'active' },
    hiddenEdges: ['w-e'],
  },
  {
    text: 'চলতে চলতে phone-এ এমন বদল দিনে অনেকবার হয়: Wi-Fi থেকে mobile, এক tower থেকে আরেক, operator-এর NAT ঠিকানা বদল। QUIC-এর এই ক্ষমতার নাম connection migration।',
    activeNodes: ['phone', 'edge'],
    states: { phone: 'active' },
  },
];

export function MigrationDiagram() {
  return <FlowDiagram title="Wi-Fi থেকে mobile network: TCP-র connection ভাঙে, QUIC-এরটা টিকে থাকে" nodes={nodes} edges={edges} steps={steps} height={400} />;
}
