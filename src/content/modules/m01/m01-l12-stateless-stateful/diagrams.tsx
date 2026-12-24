import { useState } from 'react';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { Choice, Readout, SimButton } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { addServer, addToCart, deployAll, initialState, startServer, stopServer, type Policy, type SessionState } from './session-model';

/* ------------------------------------------------------------------ */
/* Diagram: where the session lives                                      */
/* ------------------------------------------------------------------ */

const serverInfo = (n: number) => ({
  what: `App server ${n}। হুবহু একই Node.js code চলে। Load balancer যে request পাঠায় সেটা নেয়।`,
  why: 'Traffic ভাগ করে নিতে কয়েকটা একই রকম server। কোনটায় কোন request যাবে, আগে থেকে জানা নেই।',
  ifFails:
    'Session এর memory-তে থাকলে এখানকার সব user-এর login আর cart হারায়। Session shared store-এ থাকলে কিছুই হারায় না; load balancer বাকি server-এ পাঠায়।',
});

const nodes: DiagramNode[] = [
  {
    id: 'user', type: 'client', label: 'Customer', x: 0, y: 150,
    info: {
      what: 'Browser। Login-এর পর server একটা cookie দেয় (session id), browser প্রতিটা request-এ সেটা ফেরত পাঠায়।',
      why: 'Cookie-তে শুধু একটা লম্বা এলোমেলো id, আসল cart বা user-এর তথ্য না।',
      ifFails: 'Cookie মুছে ফেললে server আর চেনে না, আবার login করতে হয়।',
    },
  },
  {
    id: 'lb', type: 'loadBalancer', label: 'Load Balancer', x: 230, y: 150,
    info: {
      what: 'আসা request পালা করে server 1, 2, 3-এ পাঠায় (round robin)।',
      why: 'Traffic সমান ভাগ করতে। সাধারণ অবস্থায় সে জানে না কোন user আগে কোন server-এ গিয়েছিল।',
      ifFails: 'কোনো request কোনো server-এ পৌঁছায় না। এটা নিজেও single point of failure; সমাধান M04-এ।',
    },
  },
  { id: 's1', type: 'server', label: 'Server 1', x: 470, y: 20, info: serverInfo(1) },
  { id: 's2', type: 'server', label: 'Server 2', x: 470, y: 150, info: serverInfo(2) },
  { id: 's3', type: 'server', label: 'Server 3', x: 470, y: 280, info: serverInfo(3) },
  {
    id: 'redis', type: 'cache', label: 'Session store (Redis)', x: 730, y: 150,
    info: {
      what: 'সব server-এর ভাগের একটা দ্রুত in-memory store। Key: session id, value: user id আর cart। প্রতিটা key-র মেয়াদ (TTL) থাকে।',
      why: 'যেকোনো server যেকোনো user-এর session পড়তে পারে, তাই load balancer যেখানেই পাঠাক কাজ চলে।',
      ifFails: 'কেউ login অবস্থা পড়তে পারে না, সবাইকে আবার login করতে হয়। তাই এটারও copy রাখা হয় (M06)।',
    },
  },
];

const edges: DiagramEdge[] = [
  { id: 'u-lb', from: 'user', to: 'lb', label: 'cookie: sid' },
  { id: 'lb-s1', from: 'lb', to: 's1' },
  { id: 'lb-s2', from: 'lb', to: 's2' },
  { id: 'lb-s3', from: 'lb', to: 's3' },
  { id: 's1-r', from: 's1', to: 'redis' },
  { id: 's2-r', from: 's2', to: 'redis' },
  { id: 's3-r', from: 's3', to: 'redis' },
];

const NO_STORE = { hiddenNodes: ['redis'], hiddenEdges: ['s1-r', 's2-r', 's3-r'] };

const steps: DiagramStep[] = [
  {
    text: 'Customer login করল। Load balancer request পাঠাল server 1-এ। Server 1 session বানিয়ে নিজের memory-তে রাখল, আর browser-কে দিল একটা cookie: sid=7f3a…',
    activeNodes: ['user', 'lb', 's1'],
    activeEdges: ['u-lb', 'lb-s1'],
    states: { s1: 'active' },
    ...NO_STORE,
  },
  {
    text: 'Customer cart-এ পাঞ্জাবি রাখল। এবার round robin পাঠাল server 2-এ। Server 2-এর memory-তে sid=7f3a নেই। উত্তর: "আবার login করুন"। এটাই stateful server-এর সমস্যা।',
    activeNodes: ['user', 'lb', 's2'],
    activeEdges: ['u-lb', 'lb-s2'],
    states: { s2: 'overloaded' },
    ...NO_STORE,
  },
  {
    text: 'একটা সমাধান: sticky session। Load balancer মনে রাখে এই customer server 1-এর, তাই সব request সেখানে পাঠায়। Cart ঠিক থাকে।',
    activeNodes: ['user', 'lb', 's1'],
    activeEdges: ['u-lb', 'lb-s1'],
    states: { s1: 'active' },
    ...NO_STORE,
  },
  {
    text: 'কিন্তু server 1 বন্ধ হলো (crash বা deploy)। তার memory-র সব session আর cart হারাল। Load balancer customer-কে server 3-এ পাঠাল, সেখানে কিছুই নেই।',
    activeNodes: ['lb', 's3'],
    activeEdges: ['u-lb', 'lb-s3'],
    states: { s1: 'down', s3: 'busy' },
    ...NO_STORE,
  },
  {
    text: 'আসল সমাধান: session server-এর memory থেকে বের করে সবার ভাগের একটা store-এ, যেমন Redis। Server-গুলো এখন stateless: নিজের কাছে user-এর কিছুই রাখে না।',
    activeNodes: ['redis'],
    states: { redis: 'active' },
  },
  {
    text: 'Request গেল server 2-এ। Server 2 cookie থেকে sid পড়ে Redis-এ খুঁজল (একই data center-এ এক millisecond-এরও কম), session পেল, cart-এ পাঞ্জাবি যোগ করল।',
    activeNodes: ['user', 'lb', 's2', 'redis'],
    activeEdges: ['u-lb', 'lb-s2', 's2-r'],
    states: { s2: 'active', redis: 'active' },
  },
  {
    text: 'পরের request server 3-এ। সেও একই Redis থেকে একই session পড়ল। কোন server, তাতে আর কিছু যায় আসে না।',
    activeNodes: ['user', 'lb', 's3', 'redis'],
    activeEdges: ['u-lb', 'lb-s3', 's3-r'],
    states: { s3: 'active', redis: 'active' },
  },
  {
    text: 'Server 1 বন্ধ হলো। কারও login বা cart হারাল না, কারণ server 1-এর কাছে জরুরি কিছু ছিল না। Load balancer শুধু বাকি দুটোয় পাঠায়। নতুন server যোগ করলে সেও সাথে সাথে কাজ নিতে পারে।',
    activeNodes: ['lb', 's2', 's3', 'redis'],
    activeEdges: ['lb-s2', 'lb-s3', 's2-r', 's3-r'],
    states: { s1: 'down', s2: 'active', s3: 'active' },
  },
];

export function SessionFlowDiagram() {
  return <FlowDiagram title="Session কোথায় থাকে: server-এর memory, নাকি সবার ভাগের store" nodes={nodes} edges={edges} steps={steps} height={440} />;
}

/* ------------------------------------------------------------------ */
/* Simulation: break the cart                                            */
/* ------------------------------------------------------------------ */

const USERS = ['A', 'B', 'C'];

const POLICY_OPTIONS: { value: Policy; label: string }[] = [
  { value: 'memory', label: 'Server-এর memory' },
  { value: 'sticky', label: 'Memory + sticky session' },
  { value: 'shared', label: 'Shared store (Redis)' },
];

const POLICY_NOTE: Record<Policy, string> = {
  memory: 'প্রতিটা server নিজের memory-তে cart রাখে, load balancer পালা করে পাঠায়।',
  sticky: 'প্রতিটা server নিজের memory-তে cart রাখে, load balancer একজন user-কে একই server-এ পাঠায়।',
  shared: 'Cart থাকে সবার ভাগের store-এ। Server নিজে কিছু রাখে না।',
};

export function SessionLab() {
  const [policy, setPolicy] = useState<Policy>('memory');
  const [state, setState] = useState<SessionState>(() => initialState('memory', 3));
  const [message, setMessage] = useState('');

  const reset = (p: Policy = policy) => {
    setPolicy(p);
    setState(initialState(p, 3));
    setMessage('');
  };

  const click = (user: string) => {
    const next = addToCart(state, user);
    const last = next.last[user];
    if (!next.servers.some((x) => x.up)) setMessage('সব server বন্ধ। কোনো request নেওয়ার কেউ নেই।');
    else if (last) setMessage(last.ok ? `User ${user}: server ${last.server}, cart-এ এখন ${last.shown}টা। ঠিক আছে।` : `User ${user}: server ${last.server} এই user-এর আগের cart চেনে না। Cart দেখাচ্ছে ${last.shown}টা, আগের জিনিস হারিয়েছে!`);
    setState(next);
  };

  const controls = (
    <>
      <Choice label="Cart কোথায় থাকে" value={policy} onChange={(p) => reset(p)} options={POLICY_OPTIONS} />
      <p className="text-sm text-muted">{POLICY_NOTE[policy]}</p>
      <div className="flex flex-wrap gap-2">
        <SimButton onClick={() => setState(stopServer(state, 1))}>Server 1 বন্ধ</SimButton>
        <SimButton onClick={() => setState(startServer(state, 1))}>Server 1 চালু</SimButton>
        <SimButton onClick={() => setState(addServer(state))}>নতুন server যোগ</SimButton>
        <SimButton onClick={() => { setState(deployAll(state)); setMessage('Deploy: সব server একে একে restart হলো।'); }}>নতুন version deploy</SimButton>
        <SimButton onClick={() => reset()}>আবার শুরু</SimButton>
      </div>
    </>
  );

  return (
    <SimulationFrame
      title="Session lab: cart কখন হারায়"
      instruction="তিনজন user-এর বোতাম কয়েকবার চাপো, প্রতিবার cart-এ একটা জিনিস যোগ হয়। তারপর server বন্ধ করো বা deploy করো। তিনটা ব্যবস্থাতেই একই কাজ করে তুলনা করো।"
      controls={controls}
      simplifications={[
        'Load balancer পালা করে (round robin) পাঠায়; বন্ধ server বাদ দেয়। আসল load balancer আরও কয়েক রকম নিয়মে চলে (M04)।',
        'Shared store কখনো বন্ধ হয় না ধরা হয়েছে। আসলে Redis-এরও copy লাগে।',
        'Sticky session-এ নতুন server যোগ করলে শুধু নতুন user সেখানে যায়; পুরনো user আগের server-এই থাকে।',
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {USERS.map((u) => (
            <SimButton key={u} variant="primary" onClick={() => click(u)}>
              User {u}: cart-এ যোগ
            </SimButton>
          ))}
        </div>

        <p className="min-h-[2.5rem] rounded-lg bg-surface-2 px-3 py-2 text-sm" aria-live="polite">
          {message || 'একটা user-এর বোতাম চাপো।'}
        </p>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {state.servers.map((sv) => (
            <div
              key={sv.id}
              className="rounded-lg border p-2 text-sm"
              style={{ borderColor: sv.up ? 'var(--c-server)' : 'var(--error)', background: sv.up ? undefined : 'var(--error-soft)' }}
            >
              <p className="font-semibold">
                Server {sv.id} <span className="font-normal">{sv.up ? '· চালু' : '· বন্ধ'}</span>
              </p>
              <p>Request: {sv.requests}</p>
              {policy !== 'shared' && (
                <p className="text-xs text-muted">
                  Memory-তে cart: {Object.keys(sv.carts).length === 0 ? 'নেই' : Object.entries(sv.carts).map(([u, n]) => `${u}=${n}`).join(', ')}
                </p>
              )}
            </div>
          ))}
        </div>

        {policy === 'shared' && (
          <p className="rounded-lg border px-3 py-2 text-sm" style={{ borderColor: 'var(--c-cache)' }}>
            Session store-এ cart: {Object.keys(state.store).length === 0 ? 'এখনো খালি' : Object.entries(state.store).map(([u, n]) => `${u}=${n}`).join(', ')}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="ঠিকঠাক request" value={String(state.ok)} tone="ok" />
          <Readout label="Cart হারানো request" value={String(state.broken)} tone={state.broken > 0 ? 'error' : 'neutral'} />
          <Readout label="চালু server" value={`${state.servers.filter((x) => x.up).length} / ${state.servers.length}`} />
        </div>
      </div>
    </SimulationFrame>
  );
}
