import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { FIELDS, checkCertificate, visibleOnPath, type Client, type Issuer } from './tls-model';

/* ------------------------------------------------------------------ */
/* Diagram: a TLS 1.3 handshake on a café's open Wi-Fi                  */
/* ------------------------------------------------------------------ */

const nodes: DiagramNode[] = [
  {
    id: 'browser', type: 'client', label: 'Browser', x: 0, y: 150,
    info: {
      what: 'Customer café-তে বসে দোকানের site-এ card দিয়ে payment করছে।',
      why: 'TLS-এর সব যাচাই browser করে: certificate কে দিল, নাম মেলে কি না, মেয়াদ আছে কি না।',
      ifFails: 'যাচাই ব্যর্থ হলে browser পুরো পর্দা জুড়ে সতর্কবার্তা দেখায় আর কোনো data পাঠায় না।',
    },
  },
  {
    id: 'wifi', type: 'router', label: 'Café Wi-Fi', x: 280, y: 150,
    info: {
      what: 'খোলা Wi-Fi, password ছাড়া। এর router, আর পাশে বসা যে কেউ, পথের সব packet দেখতে পারে।',
      why: 'Internet-এ packet অনেক অচেনা device-এর ভেতর দিয়ে যায়। TLS ধরে নেয় পথটা শত্রুর হাতে।',
      ifFails: 'কেউ চাইলে নিজেকে দোকানের server সাজিয়ে মাঝখানে বসতে পারে। Certificate যাচাই ঠিক এই আক্রমণ থামায়।',
    },
  },
  {
    id: 'snoop', type: 'security', label: 'পথের কেউ', x: 280, y: 0,
    info: {
      what: 'একজন যে café-র network-এর সব packet পড়ছে, আর চাইলে বদলাতে বা নিজে উত্তর দিতে পারে।',
      why: 'HTTP হলে সে card number, cookie, password সব পড়ত। HTTPS-এ সে দেখে শুধু কোন IP, কোন domain, কত byte, কখন।',
      ifFails: 'সে কোনো byte বদলালে প্রাপকের দিকে integrity যাচাই ব্যর্থ হয়, connection ভেঙে যায়। চুপচাপ বদলানো যায় না।',
    },
  },
  {
    id: 'server', type: 'loadBalancer', label: 'দোকানের server', x: 560, y: 150,
    info: {
      what: 'দোকানের load balancer বা CDN, যেখানে TLS শেষ হয়। এর কাছে shop.example.com-এর certificate আর private key।',
      why: 'Private key কখনো এই machine ছেড়ে যায় না। এটা দিয়ে handshake-এ sign করে প্রমাণ দেয় যে সে-ই আসল মালিক।',
      ifFails: 'Private key চুরি হলে চোর নিজেকে দোকান সাজাতে পারে। তখন certificate বাতিল করে নতুন key লাগে।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'b-w', from: 'browser', to: 'wifi' },
  { id: 'w-s', from: 'wifi', to: 'server' },
  { id: 'w-x', from: 'wifi', to: 'snoop', label: 'সব packet দেখে', dashed: true, fromSide: 'top', toSide: 'bottom' },
];

const steps: DiagramStep[] = [
  {
    text: 'TCP connection খোলা হয়েছে। Browser পাঠাল ClientHello: কোন version আর cipher বোঝে, একটা নতুন এলোমেলো key share (এই connection-এর জন্য বানানো), কোন site চাই (SNI: shop.example.com), আর ALPN-এ h2। এই পুরোটা খোলা লেখা; পথের লোক পড়তে পারে।',
    activeNodes: ['browser', 'wifi', 'snoop'],
    activeEdges: ['b-w', 'w-x'],
    states: { browser: 'active', snoop: 'busy' },
  },
  {
    text: 'Server পাঠাল ServerHello, সাথে নিজের key share। এখন দুই দিক নিজের গোপন অংশ আর অন্যের প্রকাশ্য অংশ মিলিয়ে একই secret হিসাব করল। পথের লোক দুটো প্রকাশ্য অংশই দেখেছে, কিন্তু গোপন অংশ ছাড়া secret বের করতে পারে না।',
    activeNodes: ['server', 'wifi', 'browser'],
    activeEdges: ['w-s', 'b-w'],
    states: { server: 'active' },
  },
  {
    text: 'এখান থেকে সব encrypted। Server পাঠাল তার certificate (shop.example.com-এর public key, একটা CA-র sign সহ), handshake-এর ওপর private key দিয়ে একটা sign, আর Finished। পথের লোক এখন শুধু byte-এর আকার দেখে।',
    activeNodes: ['server', 'wifi', 'browser'],
    activeEdges: ['w-s', 'b-w'],
    states: { server: 'active', snoop: 'normal' },
  },
  {
    text: 'Browser যাচাই করল: certificate-এর chain কি একটা বিশ্বস্ত root CA পর্যন্ত যায়? নামে কি shop.example.com আছে? মেয়াদ আছে? আর sign-টা কি certificate-এর public key দিয়ে মেলে, মানে server-এর কাছে আসলেই private key আছে? পথের লোক নিজের certificate দিলে এখানেই ধরা পড়ত।',
    activeNodes: ['browser'],
    states: { browser: 'busy' },
  },
  {
    text: 'সব ঠিক। Browser পাঠাল নিজের Finished, আর সাথে সাথেই প্রথম HTTP request, encrypted। TCP-র পরে TLS 1.3-এ মাত্র এক round trip লাগল। (TLS 1.2-তে লাগত দুই।)',
    activeNodes: ['browser', 'wifi', 'server'],
    activeEdges: ['b-w', 'w-s'],
    states: { browser: 'active', server: 'active' },
  },
  {
    text: 'এরপর সব data একটা symmetric key দিয়ে encrypted, যা দ্রুত। প্রতিটা record-এর সাথে একটা যাচাই-চিহ্ন: পথের লোক একটা byte বদলালেও প্রাপক ধরে ফেলে আর connection ভেঙে দেয়।',
    activeNodes: ['browser', 'wifi', 'server', 'snoop'],
    activeEdges: ['b-w', 'w-s', 'w-x'],
    states: { snoop: 'down' },
  },
  {
    text: 'পরের visit-এ browser server-এর দেওয়া একটা session ticket দেখিয়ে আগের পরিচয় নবায়ন করে (resumption): certificate আর পাঠাতে হয় না। চাইলে প্রথম request handshake-এর সাথেই যায় (0-RTT), কিন্তু শুধু নিরাপদ request-এ।',
    activeNodes: ['browser', 'server'],
    activeEdges: ['b-w', 'w-s'],
    states: { browser: 'active' },
  },
];

export function HandshakeDiagram() {
  return <FlowDiagram title="Café-র খোলা Wi-Fi-তে TLS 1.3 handshake" nodes={nodes} edges={edges} steps={steps} height={380} />;
}

/* ------------------------------------------------------------------ */
/* Lab 1: will this certificate be accepted?                            */
/* ------------------------------------------------------------------ */

const HOSTS = [
  { value: 'shop.example.com', label: 'shop.example.com' },
  { value: 'www.shop.example.com', label: 'www.shop.example.com' },
  { value: 'api.shop.example.com', label: 'api.shop.example.com' },
  { value: 'pay.example.com', label: 'pay.example.com' },
];

const NAME_SETS = [
  { value: 'pair', label: 'shop + www', names: ['shop.example.com', 'www.shop.example.com'] },
  { value: 'wild', label: '*.shop.example.com', names: ['*.shop.example.com'] },
  { value: 'both', label: 'shop + *.shop', names: ['shop.example.com', '*.shop.example.com'] },
];

const ISSUERS: { value: Issuer; label: string }[] = [
  { value: 'trusted-ca', label: 'বিশ্বস্ত CA' },
  { value: 'self-signed', label: 'Self-signed' },
  { value: 'unknown-ca', label: 'অচেনা CA' },
];

const CLIENTS: { value: Client; label: string }[] = [
  { value: 'browser', label: 'Browser' },
  { value: 'node', label: 'Node.js / curl' },
];

export function CertLab() {
  const [host, setHost] = useState('shop.example.com');
  const [nameSet, setNameSet] = useState('pair');
  const [issuer, setIssuer] = useState<Issuer>('trusted-ca');
  const [expired, setExpired] = useState(false);
  const [intermediateSent, setIntermediateSent] = useState(true);
  const [client, setClient] = useState<Client>('browser');

  const certNames = NAME_SETS.find((n) => n.value === nameSet)?.names ?? [];
  const v = checkCertificate({ host, certNames, issuer, expired, intermediateSent }, client);

  return (
    <SimulationFrame
      title="Certificate lab: browser কি এটা মেনে নেবে?"
      instruction="শুরুতে সব ঠিক। এবার host বদলে api.shop.example.com বা pay.example.com করো, certificate-এর নাম *.shop.example.com করে shop.example.com খোলো, issuer বদলাও, মেয়াদ শেষ করো। শেষে intermediate বন্ধ করে browser আর Node.js-এর ফল তুলনা করো।"
      controls={
        <>
          <Choice label="User কোন site খুলছে" value={host} onChange={setHost} options={HOSTS} />
          <Choice label="Certificate-এ কোন নাম" value={nameSet} onChange={setNameSet} options={NAME_SETS.map(({ value, label }) => ({ value, label }))} />
          <Choice label="কে sign করেছে" value={issuer} onChange={setIssuer} options={ISSUERS} />
          <Toggle label="মেয়াদ শেষ" checked={expired} onChange={setExpired} />
          <Toggle label="Server intermediate certificate পাঠায়" checked={intermediateSent} onChange={setIntermediateSent} description="Nginx-এ fullchain.pem দিলে পাঠায়" />
          <Choice label="Client" value={client} onChange={setClient} options={CLIENTS} />
        </>
      }
      simplifications={[
        'Certificate বাতিল হয়েছে কি না (revocation) যাচাই বাদ রাখা হয়েছে।',
        'কিছু browser হারানো intermediate নিজে খুঁজে আনে, সবাই না; Node.js, Python আর curl আনে না।',
        'Error-এর নাম Chrome আর Node.js-এর মতো; অন্য browser-এ লেখা আলাদা।',
      ]}
    >
      <div className="space-y-3" aria-live="polite">
        <ul className="space-y-2">
          {v.checks.map((c) => (
            <li
              key={c.id}
              className="flex gap-2 rounded-md border px-3 py-2 text-sm"
              style={{ borderColor: c.ok ? 'var(--ok)' : 'var(--error)', background: c.ok ? 'var(--ok-soft)' : 'var(--error-soft)' }}
            >
              <span className="w-12 shrink-0 font-semibold">{c.ok ? 'ঠিক' : 'ব্যর্থ'}</span>
              <span>
                <strong>{c.id === 'chain' ? 'কে কথা দিচ্ছে: ' : c.id === 'name' ? 'নাম: ' : 'মেয়াদ: '}</strong>
                {c.text}
              </span>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Readout label="ফল" value={v.ok ? 'Connection চলবে' : 'থামিয়ে দেবে'} tone={v.ok ? 'ok' : 'error'} />
          <Readout label={client === 'browser' ? 'Browser-এর error' : 'Node.js-এর error code'} value={v.error ?? 'নেই'} />
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Lab 2: what someone on the path can read                              */
/* ------------------------------------------------------------------ */

export function EavesdropLab() {
  const [https, setHttps] = useState(true);
  const [privateDns, setPrivateDns] = useState(false);

  return (
    <SimulationFrame
      title="পথের লোক কী দেখে: HTTP বনাম HTTPS"
      instruction="HTTPS বন্ধ করে দেখো café-র Wi-Fi-তে বসা লোক কী কী পড়তে পারে। তারপর HTTPS চালু করো, আর encrypted DNS + ECH চালু করে দেখো আর কী লুকানো যায়।"
      controls={
        <>
          <Toggle label="HTTPS (TLS)" checked={https} onChange={setHttps} />
          <Toggle label="Encrypted DNS আর ECH" checked={privateDns} onChange={setPrivateDns} description="DNS প্রশ্ন আর SNI-ও encrypted; এখনো সবখানে চালু না" />
        </>
      }
      simplifications={[
        'IP address কখনো লুকানো যায় না: packet-কে পৌঁছাতে হলে router-দের ঠিকানা পড়তেই হয়।',
        'অনেক site একই IP-তে থাকলে (CDN) শুধু IP দেখে domain বোঝা কঠিন; এখানে সেটা আলাদা করে দেখানো হয়নি।',
      ]}
    >
      <ul className="space-y-1.5">
        {FIELDS.map((f) => {
          const visible = visibleOnPath(f.id, https, privateDns);
          return (
            <li
              key={f.id}
              className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-md border px-3 py-1.5 text-sm sm:grid-cols-[12rem_1fr_auto]"
              style={{ borderColor: visible ? 'var(--warn)' : 'var(--ok)', background: visible ? 'var(--warn-soft)' : 'var(--ok-soft)' }}
            >
              <span className="min-w-0">
                <span className="block font-semibold">{f.label}</span>
                <span className="block break-all font-mono text-xs sm:hidden">{visible ? f.example : '•••• encrypted ••••'}</span>
              </span>
              <span className="hidden break-all font-mono text-xs sm:block">{visible ? f.example : '•••• encrypted ••••'}</span>
              <span className="text-xs font-semibold">{visible ? 'দেখা যায়' : 'লুকানো'}</span>
            </li>
          );
        })}
      </ul>
    </SimulationFrame>
  );
}
