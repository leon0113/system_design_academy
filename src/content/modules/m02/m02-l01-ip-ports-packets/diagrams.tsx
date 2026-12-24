import { useId, useMemo, useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, SimButton, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { cidr, classifyIPv4, deliver, parseIPv4, splitIntoPackets, toBinary } from './network-model';

/* ------------------------------------------------------------------ */
/* Diagram: one packet's trip from a home in Dhaka to the shop           */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'laptop', type: 'client', label: 'Laptop', x: 0, y: 40,
    info: {
      what: 'Customer-এর laptop। বাসার Wi-Fi থেকে একটা private IP পেয়েছে (192.168.0.105)। Browser একটা এলোমেলো port নেয়, যেমন 52814।',
      why: 'Request শুরু হয় এখান থেকে। Packet-এর header-এ লেখা: from 192.168.0.105:52814, to 203.0.113.10:443।',
      ifFails: 'শুধু এই customer অফলাইন।',
    },
  },
  {
    id: 'router', type: 'router', label: 'বাসার Router', x: 250, y: 40,
    info: {
      what: 'বাসার সব device-এর জন্য ISP থেকে পাওয়া একটা public IP রাখে। বাইরে যাওয়া packet-এর from-ঠিকানা বদলে নিজের public IP বসায়, আর মনে রাখে কোন উত্তর কোন device-এর।',
      why: 'IPv4 ঠিকানা মাত্র প্রায় 430 কোটি, সবার প্রতিটা device-কে আলাদা public IP দেওয়া যায় না। এই কৌশলের নাম NAT।',
      ifFails: 'বাসার সব device-এর internet বন্ধ।',
    },
  },
  {
    id: 'isp', type: 'external', label: 'Internet', x: 500, y: 40,
    info: {
      what: 'ISP-এর router, তারপর অনেক দেশের অনেক router। প্রত্যেকে শুধু packet-এর to-ঠিকানা দেখে, আর পরের ধাপের দিকে পাঠায়।',
      why: 'কেউ পুরো পথ জানে না; প্রত্যেকে শুধু জানে "এই ঠিকানার দিকে যেতে পরের ধাপ কে"। এভাবেই পৃথিবীর এক প্রান্ত থেকে আরেক প্রান্তে packet যায়।',
      ifFails: 'একটা router নষ্ট হলে সাধারণত অন্য পথ দিয়ে যায়। কিছু packet হারাতে পারে।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load Balancer', x: 500, y: 220,
    info: {
      what: 'দোকানের public ঠিকানা 203.0.113.10। Port 443-এ HTTPS request শোনে।',
      why: 'বাইরে থেকে দেখা যায় এমন একমাত্র ঠিকানা। পেছনের server-গুলো private network-এ।',
      ifFails: 'দোকানে কেউ পৌঁছাতে পারে না।',
    },
  },
  {
    id: 'app', type: 'server', label: 'App server', x: 750, y: 220,
    info: {
      what: 'Node.js app, private IP 10.0.1.25, port 3000-এ শোনে। Internet থেকে সরাসরি পৌঁছানো যায় না।',
      why: 'Load balancer request এখানে পাঠায়, private network দিয়ে।',
      ifFails: 'Load balancer অন্য server-এ পাঠায়।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'l-r', from: 'laptop', to: 'router', label: 'Wi-Fi' },
  { id: 'r-i', from: 'router', to: 'isp' },
  { id: 'i-lb', from: 'isp', to: 'lb', fromSide: 'bottom', toSide: 'top' },
  { id: 'lb-app', from: 'lb', to: 'app', label: 'private' },
];

const steps: DiagramStep[] = [
  {
    text: 'Browser 20 KB-এর একটা request পাঠাবে। এত বড় data একবারে যায় না: ভাঙা হয় প্রায় 1,460 byte-এর 14টা packet-এ। প্রতিটার গায়ে header: from 192.168.0.105:52814, to 203.0.113.10:443।',
    activeNodes: ['laptop'],
    states: { laptop: 'active' },
  },
  {
    text: 'Packet গেল বাসার router-এ। 192.168.x.x ঠিকানা internet-এ চলে না, তাই router from-ঠিকানা বদলে নিজের public IP বসাল (ধরো 198.51.100.7:40022), আর টুকে রাখল এটা laptop-এর।',
    activeNodes: ['laptop', 'router'],
    activeEdges: ['l-r'],
    states: { router: 'active' },
  },
  {
    text: 'ISP-এর router থেকে শুরু করে অনেকগুলো router। প্রত্যেকে শুধু to-ঠিকানা (203.0.113.10) দেখে পরের ধাপে দেয়। 14টা packet আলাদা আলাদা পথেও যেতে পারে।',
    activeNodes: ['router', 'isp'],
    activeEdges: ['r-i'],
    states: { isp: 'active' },
  },
  {
    text: 'পথে একটা router ব্যস্ত ছিল, packet 9 ফেলে দিল। আর packet 12 অন্য পথে এসে packet 11-এর আগে পৌঁছাল। IP নিজে এসব ঠিক করে না, শুধু চেষ্টা করে।',
    activeNodes: ['isp'],
    states: { isp: 'busy' },
  },
  {
    text: 'Packet পৌঁছাল load balancer-এ, port 443। Port বলে দেয় machine-এর কোন program এটা পাবে: এখানে HTTPS শোনা program।',
    activeNodes: ['isp', 'lb'],
    activeEdges: ['i-lb'],
    states: { lb: 'active' },
  },
  {
    text: 'Load balancer request পাঠাল app server-এ, private ঠিকানা 10.0.1.25, port 3000। হারানো packet 9 আবার পাঠানো আর ক্রম ঠিক করা কার কাজ? সেটা TCP-র, পরের lesson-গুলোর বিষয়।',
    activeNodes: ['lb', 'app'],
    activeEdges: ['lb-app'],
    states: { app: 'active' },
  },
  {
    text: 'উত্তর একই পথে উল্টো দিকে। Router তার টুকে রাখা তালিকা দেখে বোঝে 198.51.100.7:40022-এ আসা উত্তর আসলে laptop-এর 52814 port-এর, তাই সেখানে পাঠায়।',
    activeNodes: ['app', 'lb', 'isp', 'router', 'laptop'],
    activeEdges: ['lb-app', 'i-lb', 'r-i', 'l-r'],
    states: { laptop: 'active' },
  },
];

export function PacketJourneyDiagram() {
  return <FlowDiagram title="একটা packet-এর যাত্রা: বাসা থেকে দোকানের server" nodes={nodes} edges={edges} steps={steps} height={360} />;
}

/* ------------------------------------------------------------------ */
/* Lab 1: addresses and CIDR                                              */
/* ------------------------------------------------------------------ */

const KIND_TEXT = {
  invalid: { text: 'এটা valid IPv4 না। চারটা সংখ্যা লাগবে, প্রতিটা 0 থেকে 255।', tone: 'error' },
  loopback: { text: 'Loopback: শুধু এই machine নিজের সাথে কথা বলতে ব্যবহার করে (localhost)।', tone: 'neutral' },
  private: { text: 'Private: বাসা, অফিস বা cloud-এর ভেতরের network-এ চলে, internet-এ সরাসরি না।', tone: 'ok' },
  public: { text: 'Public: internet-এ যেকোনো জায়গা থেকে পৌঁছানো যায় (firewall অনুমতি দিলে)।', tone: 'warn' },
} as const;

export function AddressLab() {
  const [ip, setIp] = useState('10.0.1.25');
  const [prefix, setPrefix] = useState(24);
  const inputId = useId();
  const kind = classifyIPv4(ip);
  const octets = parseIPv4(ip);
  const range = octets ? cidr(ip, prefix) : null;

  return (
    <SimulationFrame
      title="Address lab: IP, private আর /24"
      instruction="IP বদলে দেখো: 10.0.1.25, 192.168.0.105, 172.32.0.1, 127.0.0.1, 8.8.8.8। তারপর prefix slider সরিয়ে দেখো firewall-এর একটা নিয়ম কতগুলো ঠিকানা ধরে।"
      controls={
        <>
          <div>
            <label htmlFor={inputId} className="block text-sm font-semibold">IPv4 address</label>
            <input
              id={inputId}
              value={ip}
              onChange={(e) => setIp(e.target.value)}
              className="mt-1 w-48 rounded-md border border-line bg-surface px-2 py-1.5 font-mono"
              spellCheck={false}
            />
          </div>
          <Slider label="Prefix (/n)" value={prefix} min={8} max={32} unit="" onChange={setPrefix} format={(v) => `/${v}`} />
        </>
      }
      simplifications={[
        'শুধু IPv4। IPv6 আরও লম্বা (128 bit) আর লেখা হয় hex-এ, যেমন 2001:db8::1।',
        'Cloud provider প্রতিটা subnet-এর কয়েকটা ঠিকানা নিজের কাজে রাখে, তাই ব্যবহারযোগ্য সংখ্যা একটু কম।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <p className="rounded-lg px-3 py-2 text-sm" style={{ background: `var(--${KIND_TEXT[kind].tone === 'neutral' ? 'info' : KIND_TEXT[kind].tone}-soft)` }}>
          {KIND_TEXT[kind].text}
        </p>
        {octets && (
          <>
            <div className="overflow-x-auto">
              <table className="font-mono text-sm">
                <tbody>
                  <tr>
                    {octets.map((o, i) => (
                      <td key={i} className="px-2 text-center">{o}</td>
                    ))}
                  </tr>
                  <tr>
                    {toBinary(octets).map((b, i) => (
                      <td key={i} className="px-2 text-center text-xs text-muted">{b}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm">প্রতিটা সংখ্যা 8 bit, মোট 32 bit। তাই IPv4-এ সর্বোচ্চ 2³² ≈ 430 কোটি ঠিকানা।</p>
            {range && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Readout label={`${range.first}/${prefix} কতগুলো ঠিকানা`} value={range.addresses.toLocaleString('en-US')} />
                <Readout label="প্রথম" value={range.first} />
                <Readout label="শেষ" value={range.last} />
              </div>
            )}
            <p className="text-sm text-muted">
              /{prefix} মানে প্রথম {prefix} bit স্থির, বাকি {32 - prefix} bit বদলাতে পারে: 2^{32 - prefix} টা ঠিকানা।
            </p>
          </>
        )}
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab 2: an unreliable network                                          */
/* ------------------------------------------------------------------ */

const SIZES = [
  { value: '300', label: '300 B (ছোট JSON)' },
  { value: '20000', label: '20 KB (product list)' },
  { value: '60000', label: '60 KB (ছোট ছবি)' },
];

export function PacketLab() {
  const [size, setSize] = useState('20000');
  const [lossPct, setLossPct] = useState(5);
  const [reorder, setReorder] = useState(true);
  const [seed, setSeed] = useState(1);

  const packets = useMemo(() => splitIntoPackets(Number(size)), [size]);
  const d = useMemo(() => deliver(packets, lossPct / 100, reorder, seed), [packets, lossPct, reorder, seed]);

  return (
    <SimulationFrame
      title="Packet lab: network কোনো কথা দেয় না"
      instruction="Message-এর আকার বাছো, packet হারানোর হার আর ক্রম ওলটপালট চালু-বন্ধ করো। 'আবার পাঠাও' চাপলে নতুন করে পাঠায়। দেখো কতবার পুরো message ঠিক ক্রমে পৌঁছায়।"
      controls={
        <>
          <Choice label="Message" value={size} onChange={setSize} options={SIZES} />
          <Slider label="প্রতিটা packet হারানোর সম্ভাবনা" value={lossPct} min={0} max={20} unit="%" onChange={setLossPct} />
          <Toggle label="পথে ক্রম ওলটপালট হতে পারে" checked={reorder} onChange={setReorder} description="আলাদা packet আলাদা পথে, আলাদা সময়ে পৌঁছায়।" />
          <SimButton variant="primary" onClick={() => setSeed((s) => s + 1)}>আবার পাঠাও</SimButton>
        </>
      }
      simplifications={[
        'আসল internet-এ packet হারানোর হার সাধারণত অনেক কম; ব্যস্ত বা দুর্বল mobile network-এ বেশি। এখানে বোঝার জন্য বড় করে দেখানো।',
        'এখানে কেউ হারানো packet আবার পাঠায় না। সেই কাজ TCP করে, পরের lesson-গুলোতে।',
      ]}
    >
      <div className="space-y-3">
        <p className="text-sm">
          {Number(size).toLocaleString('en-US')} byte ÷ 1,460 byte প্রতি packet = <strong>{packets.length}টা packet</strong>। পৌঁছানোর ক্রমে:
        </p>
        <ol className="flex flex-wrap gap-1" aria-label="Packets in arrival order">
          {d.arrived.map((p, i) => {
            const outOfOrder = i > 0 && p.seq < d.arrived[i - 1]!.seq;
            return (
              <li
                key={p.seq}
                className="min-w-[2.25rem] rounded border px-1 py-0.5 text-center font-mono text-xs"
                style={{ borderColor: outOfOrder ? 'var(--warn)' : 'var(--ok)', background: outOfOrder ? 'var(--warn-soft)' : 'var(--ok-soft)' }}
                title={outOfOrder ? 'ক্রমের বাইরে' : 'ক্রমে'}
              >
                {p.seq}
              </li>
            );
          })}
        </ol>
        {d.lost.length > 0 && (
          <p className="text-sm" style={{ color: 'var(--error)' }}>
            হারিয়েছে: packet {d.lost.join(', ')}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Readout label="পৌঁছেছে" value={`${d.arrived.length} / ${packets.length}`} tone={d.complete ? 'ok' : 'error'} />
          <Readout label="ক্রম" value={d.inOrder ? 'ঠিক আছে' : 'ওলটপালট'} tone={d.inOrder ? 'ok' : 'warn'} />
          <Readout label="Message ব্যবহারযোগ্য?" value={d.complete ? (d.inOrder ? 'হ্যাঁ' : 'সাজালে হ্যাঁ') : 'না'} tone={d.complete ? 'ok' : 'error'} />
        </div>
      </div>
    </SimulationFrame>
  );
}
