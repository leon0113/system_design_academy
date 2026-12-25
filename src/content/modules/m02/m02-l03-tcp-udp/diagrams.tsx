import { useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, SimButton, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { INITIAL_WINDOW, MSS, RESEND_AFTER_RTT, SEND_GAP_MS, WARM_WINDOW, simulateTransfer, slowStart, type PacketFate, type Protocol } from './tcp-model';

/* ------------------------------------------------------------------ */
/* Diagram: the life of one TCP connection                              */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'client', type: 'client', label: 'Browser', x: 0, y: 80,
    info: {
      what: 'Customer-এর browser, ঠিকানা 198.51.100.7, OS-এর বেছে দেওয়া port 52814।',
      why: 'Connection সবসময় client খোলে। সে প্রথম byte-এর একটা এলোমেলো ক্রমিক নম্বর বেছে নেয়, যাতে পুরোনো connection-এর পথে আটকে থাকা packet নতুনটার সাথে গুলিয়ে না যায়।',
      ifFails: 'Browser বন্ধ হলে তার OS connection-টা বন্ধ করে দেয় (FIN বা RST)। পুরো laptop বন্ধ হলে server কিছুই জানতে পারে না, যতক্ষণ না কিছু পাঠানোর চেষ্টায় timeout হয়।',
    },
  },
  {
    id: 'server', type: 'loadBalancer', label: 'Load Balancer', x: 420, y: 80,
    info: {
      what: 'দোকানের public ঠিকানা 203.0.113.10, port 443-এ connection-এর অপেক্ষায় (listen)।',
      why: 'প্রতিটা connection-এর জন্য OS আলাদা হিসাব রাখে: কোন byte পর্যন্ত পেয়েছে, কোনটা বাকি, কতটা জায়গা খালি।',
      ifFails: 'Process মারা গেলে OS নতুন connection-কে RST দিয়ে ফিরিয়ে দেয় (connection refused)। পুরো machine বন্ধ হলে কেউ উত্তর দেয় না, client timeout পর্যন্ত অপেক্ষা করে।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'c-s', from: 'client', to: 'server', label: 'client → server' },
  { id: 's-c', from: 'server', to: 'client', label: 'server → client', fromSide: 'top', toSide: 'top', dashed: true },
];

const steps: DiagramStep[] = [
  {
    text: 'SYN: browser বলল "connection খুলতে চাই, আমার byte-গুলোর নম্বর শুরু হবে 1000 থেকে।" এখনো কোনো data যায়নি।',
    activeNodes: ['client'],
    activeEdges: ['c-s'],
    states: { client: 'active' },
  },
  {
    text: 'SYN-ACK: server বলল "পেয়েছি (তোমার 1000 নম্বর মনে রাখলাম), আমার নম্বর শুরু হবে 5000 থেকে।" দুই দিক একে অপরের শুরুর নম্বর জানল।',
    activeNodes: ['server'],
    activeEdges: ['s-c'],
    states: { server: 'active' },
  },
  {
    text: 'ACK: browser বলল "তোমার 5000-ও পেয়েছি।" এই তিন ধাপের নাম handshake। খরচ: data পাঠানোর আগেই পুরো একটা round trip। Dhaka থেকে Singapore-এ প্রায় 70 ms।',
    activeNodes: ['client', 'server'],
    activeEdges: ['c-s'],
    states: { client: 'active', server: 'active' },
  },
  {
    text: 'Browser request পাঠাল। Server উত্তর পাঠাল 4টা segment-এ: byte 5001-6460, 6461-7920, 7921-9380, 9381-10840। প্রতিটার গায়ে তার প্রথম byte-এর নম্বর লেখা।',
    activeNodes: ['client', 'server'],
    activeEdges: ['c-s', 's-c'],
    states: { server: 'busy' },
  },
  {
    text: 'পথে দ্বিতীয় segment (6461 থেকে) হারাল। Browser 1ম, 3য়, 4র্থ পেল। সে 3য়-টা হাতে রেখে দিল, কিন্তু app-কে (browser-এর page) দিল শুধু 1ম-টা, কারণ ক্রম ভাঙা যাবে না।',
    activeNodes: ['client'],
    states: { client: 'busy' },
  },
  {
    text: 'Browser বারবার ACK পাঠাল: "6461 নম্বর থেকে চাই।" একই ACK বারবার আসায় server বুঝল 6461 হারিয়েছে, আর সেটা আবার পাঠাল। এমন সংকেত না এলে নির্দিষ্ট সময় (timeout) পরে পাঠাত, তাতে আরও দেরি।',
    activeNodes: ['client', 'server'],
    activeEdges: ['c-s', 's-c'],
    states: { server: 'active' },
  },
  {
    text: 'হারানো segment পৌঁছাতেই browser হাতে রাখা 3য় আর 4র্থ সহ সবটা ক্রমে app-কে দিল, আর ACK পাঠাল "10841 পর্যন্ত সব পেয়েছি"। App কখনো জানল না কিছু হারিয়েছিল; শুধু একটু দেরি হলো।',
    activeNodes: ['client'],
    activeEdges: ['c-s'],
    states: { client: 'active' },
  },
  {
    text: 'কাজ শেষে এক দিক FIN পাঠায়: "আমার আর পাঠানোর কিছু নেই।" অন্য দিক ACK দেয়, নিজের FIN পাঠায়। কিন্তু keep-alive থাকলে connection খোলাই থাকে, পরের request আবার handshake ছাড়া যায়।',
    activeNodes: ['client', 'server'],
    activeEdges: ['c-s', 's-c'],
    states: { client: 'normal', server: 'normal' },
  },
];

export function TcpConnectionDiagram() {
  return <FlowDiagram title="একটা TCP connection-এর জীবন: handshake, হারানো segment, বন্ধ" nodes={nodes} edges={edges} steps={steps} height={300} />;
}

/* ------------------------------------------------------------------ */
/* Lab 1: the same transfer over TCP and over UDP                       */
/* ------------------------------------------------------------------ */

const PROTOCOLS: { value: Protocol; label: string }[] = [
  { value: 'tcp', label: 'TCP' },
  { value: 'udp', label: 'UDP' },
];

const PACKETS = 20;

function fateStyle(p: PacketFate, protocol: Protocol): { label: string; color: string; soft: string } {
  if (p.deliveredAt === null) {
    return p.arrivedAt === null
      ? { label: 'হারাল', color: 'var(--error)', soft: 'var(--error-soft)' }
      : { label: 'আটকে', color: 'var(--error)', soft: 'var(--error-soft)' };
  }
  if (p.attempts > 1) return { label: `আবার ×${p.attempts - 1}`, color: 'var(--info)', soft: 'var(--info-soft)' };
  if (protocol === 'tcp' && p.arrivedAt !== null && p.deliveredAt - p.arrivedAt > 0) {
    return { label: 'অপেক্ষা', color: 'var(--warn)', soft: 'var(--warn-soft)' };
  }
  return { label: 'ঠিক', color: 'var(--ok)', soft: 'var(--ok-soft)' };
}

export function TransferLab() {
  const [protocol, setProtocol] = useState<Protocol>('tcp');
  const [lossPct, setLossPct] = useState(10);
  const [rttMs, setRttMs] = useState(70);
  const [seed, setSeed] = useState(3);
  const r = useMemo(() => simulateTransfer({ protocol, packets: PACKETS, lossPct, rttMs, seed }), [protocol, lossPct, rttMs, seed]);
  const noLoss = useMemo(() => simulateTransfer({ protocol, packets: PACKETS, lossPct: 0, rttMs, seed }), [protocol, rttMs, seed]);

  return (
    <SimulationFrame
      title="Transfer lab: একই 20টা packet, TCP বনাম UDP"
      instruction="প্রথমে TCP রেখে packet হারানোর হার বাড়াও, 'আবার পাঠাও' চাপো কয়েকবার। দেখো সব পৌঁছায়, কিন্তু কিছু packet আগের হারানোটার জন্য অপেক্ষা করে। তারপর UDP বাছো: কেউ অপেক্ষা করে না, কিন্তু হারানোগুলো চিরতরে হারায়।"
      controls={
        <>
          <Choice label="Protocol" value={protocol} onChange={setProtocol} options={PROTOCOLS} />
          <Slider label="প্রতিটা packet হারানোর সম্ভাবনা" value={lossPct} min={0} max={30} unit="%" onChange={setLossPct} />
          <Slider label="Round trip time" value={rttMs} min={10} max={300} step={10} unit="ms" onChange={setRttMs} />
          <SimButton variant="primary" onClick={() => setSeed((s) => s + 1)}>আবার পাঠাও</SimButton>
        </>
      }
      simplifications={[
        `Packet ${SEND_GAP_MS} ms পর পর রওনা হয়, পৌঁছাতে লাগে RTT-এর অর্ধেক। পথে ক্রম বদলায় না।`,
        `TCP হারানো packet টের পায় প্রায় ${RESEND_AFTER_RTT} RTT পরে, তারপর আবার পাঠায়; আবার পাঠানোটাও হারাতে পারে। আসল TCP-র হিসাব আরও জটিল, আর timeout-এ ধরা পড়লে আরও দেরি হয়।`,
        'Loss বোঝার জন্য বড় করে দেখানো। ভালো network-এ এটা সাধারণত 1%-এর অনেক নিচে।',
      ]}
    >
      <div className="space-y-3">
        <ol className="grid grid-cols-5 gap-1" aria-label="Each packet and what happened to it">
          {r.packets.map((p) => {
            const s = fateStyle(p, protocol);
            return (
              <li key={p.seq} className="rounded border px-1 py-1 text-center" style={{ borderColor: s.color, background: s.soft }}>
                <span className="block font-mono text-xs font-semibold">{p.seq}</span>
                <span className="block text-[11px] leading-tight">{s.label}</span>
              </li>
            );
          })}
        </ol>
        <p className="text-xs text-muted">
          ঠিক = সময়মতো app পেল। অপেক্ষা = পৌঁছেছিল, কিন্তু আগের একটা হারানো packet-এর জন্য app পায়নি। আবার = হারিয়েছিল, TCP আবার পাঠাল। হারাল = কেউ আবার পাঠায়নি।
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-live="polite">
          <Readout label="App পেল" value={`${r.delivered} / ${PACKETS}`} tone={r.delivered === PACKETS ? 'ok' : 'error'} />
          <Readout label="সব হাতে পেতে সময়" value={r.totalMs.toFixed(0)} unit="ms" />
          <Readout label="আবার পাঠানো" value={String(r.resent)} />
          <Readout label="সবচেয়ে বেশি অপেক্ষা" value={r.maxWaitMs.toFixed(0)} unit="ms" />
        </div>
        <p className="text-sm">
          কোনো loss না থাকলে সময় লাগত {noLoss.totalMs.toFixed(0)} ms।{' '}
          {protocol === 'tcp'
            ? 'TCP-তে দাম দিতে হয় সময় দিয়ে: প্রতিটা হারানো packet-এর জন্য অন্তত এক-দেড় round trip।'
            : r.missing.length > 0
              ? `UDP-তে দাম দিতে হয় data দিয়ে: packet ${r.missing.join(', ')} আর কখনো আসবে না। Video call-এ এটা এক মুহূর্তের ঝাপসা ছবি; একটা file-এ এটা নষ্ট file।`
              : 'এবার কোনো packet হারায়নি। Loss বাড়িয়ে আবার পাঠাও।'}
        </p>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab 2: handshake and slow start                                       */
/* ------------------------------------------------------------------ */

export function SlowStartLab() {
  const [sizeKb, setSizeKb] = useState(200);
  const [rttMs, setRttMs] = useState(70);
  const [reuse, setReuse] = useState(false);
  const r = slowStart(sizeKb * 1000, rttMs, reuse);
  const maxWindow = Math.max(...r.rounds.map((x) => x.sentPackets));

  return (
    <SimulationFrame
      title="Slow start lab: নতুন connection কেন ধীরে শুরু করে"
      instruction="Response-এর আকার আর RTT বদলাও। দেখো নতুন connection-এ কতগুলো round trip লাগে। তারপর 'connection আবার ব্যবহার' চালু করে একই response পাঠাও।"
      controls={
        <>
          <Slider label="Response-এর আকার" value={sizeKb} min={1} max={2000} unit="KB" onChange={setSizeKb} format={(v) => v.toLocaleString('en-US')} />
          <Slider label="Round trip time" value={rttMs} min={5} max={300} step={5} unit="ms" onChange={setRttMs} />
          <Toggle
            label="Connection আবার ব্যবহার (keep-alive)"
            checked={reuse}
            onChange={setReuse}
            description="আগের request-এ খোলা connection; handshake লাগে না, আর window আগেই বড় হয়ে আছে।"
          />
        </>
      }
      simplifications={[
        `নতুন connection-এ window শুরু ${INITIAL_WINDOW}টা packet (প্রায় ${((INITIAL_WINDOW * MSS) / 1000).toFixed(1)} KB) থেকে, প্রতি round trip-এ দ্বিগুণ। পথে কোনো loss নেই।`,
        `আবার ব্যবহার করা connection-এর window ধরা হয়েছে ${WARM_WINDOW}টা packet; আসলে সেটা আগের traffic-এর ওপর নির্ভর করে।`,
        'HTTPS-এর TLS handshake আর server-এর কাজের সময় ধরা হয়নি। সেগুলো TLS lesson-এ।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">
          {(sizeKb * 1000).toLocaleString('en-US')} byte ÷ {MSS.toLocaleString('en-US')} = <strong>{r.packets}টা packet</strong>। প্রতি round trip-এ কতগুলো যায়:
        </p>
        <ol className="space-y-1" aria-label="Packets sent in each round trip">
          {r.handshakeRtts > 0 && (
            <li className="flex items-center gap-2 text-sm">
              <span className="w-24 shrink-0 text-muted">Handshake</span>
              <span className="rounded px-2 py-0.5 text-xs" style={{ background: 'var(--warn-soft)', border: '1px solid var(--warn)' }}>
                data নেই, শুধু SYN / SYN-ACK
              </span>
            </li>
          )}
          {r.rounds.slice(0, 8).map((x) => (
            <li key={x.round} className="flex items-center gap-2 text-sm">
              <span className="w-24 shrink-0 text-muted">Round {x.round}</span>
              <span
                className="h-4 rounded"
                style={{ width: `${Math.max(4, (x.sentPackets / maxWindow) * 60)}%`, background: 'var(--c-server)' }}
                aria-hidden="true"
              />
              <span className="font-mono text-xs">
                {x.sentPackets} pkt, মোট {(x.cumulativeBytes / 1000).toFixed(0)} KB
              </span>
            </li>
          ))}
          {r.rounds.length > 8 && <li className="text-sm text-muted">আরও {r.rounds.length - 8}টা round…</li>}
        </ol>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="মোট round trip" value={String(r.totalRtts)} />
          <Readout label="শুধু network-এর সময়" value={r.totalMs.toLocaleString('en-US')} unit="ms" />
          <Readout label="এর মধ্যে handshake" value={String(r.handshakeRtts * rttMs)} unit="ms" />
        </div>
      </div>
    </SimulationFrame>
  );
}
