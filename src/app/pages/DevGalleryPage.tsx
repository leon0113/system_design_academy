import { lazy, Suspense, useState } from 'react';
import { Calc } from '@/components/lesson/Calc';
import { Callout } from '@/components/lesson/Callout';
import { CodeSample } from '@/components/lesson/CodeSample';
import { Recap } from '@/components/lesson/Recap';
import { Term } from '@/components/lesson/Term';
import { TradeoffTable } from '@/components/lesson/TradeoffTable';
import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import type { DiagramEdge, DiagramNode, DiagramStep } from '@/components/diagram/types';
import { InterviewList } from '@/components/quiz/InterviewList';
import { Quiz } from '@/components/quiz/Quiz';
import { Readout, Slider, Toggle } from '@/components/simulation/controls';
import { LazyLineChart } from '@/components/simulation/LazyLineChart';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { buildTimeline } from '@/components/video/timeline';
import { useSettings } from '@/store/settings';
import { capacityModel } from './dev/capacity-demo';
import DemoVideoScenes from './dev/DemoVideoScenes';

const VideoPlayer = lazy(() => import('@/components/video/VideoPlayer'));

const nodes: DiagramNode[] = [
  { id: 'browser', type: 'client', label: 'Browser', x: 0, y: 120, info: { what: 'User-এর browser, এখান থেকে request যায়।', why: 'User এখান দিয়েই app ব্যবহার করে।', ifFails: 'শুধু ওই user-এর সমস্যা, বাকিরা ঠিক থাকে।' } },
  { id: 'lb', type: 'loadBalancer', label: 'Load Balancer', x: 230, y: 120, info: { what: 'আসা request-গুলো server-দের মধ্যে ভাগ করে দেয়।', why: 'এক server-এ সব চাপ পড়া ঠেকায়।', ifFails: 'কোনো request server-এ পৌঁছায় না, যদি না দ্বিতীয় load balancer থাকে।' } },
  { id: 'a', type: 'server', label: 'Server A', x: 470, y: 40, info: { what: 'Node.js app চালায়, request-এর উত্তর বানায়।', why: 'একাধিক server থাকলে বেশি request সামলানো যায়।', ifFails: 'Load balancer বাকি server-এ request পাঠায়।' } },
  { id: 'b', type: 'server', label: 'Server B', x: 470, y: 200, info: { what: 'Server A-র মতোই একই app চালায়।', why: 'Load ভাগ করে আর A বন্ধ হলে ব্যাকআপ দেয়।', ifFails: 'Server A একা সব load নেয়, ধীর হতে পারে।' } },
  { id: 'db', type: 'database', label: 'Database', x: 710, y: 120, info: { what: 'Product আর order-এর data রাখে।', why: 'সব server একই data দেখে।', ifFails: 'নতুন order নেওয়া যায় না, পুরো app প্রায় অচল।' } },
];
const edges: DiagramEdge[] = [
  { id: 'e1', from: 'browser', to: 'lb', label: 'HTTPS' },
  { id: 'e2', from: 'lb', to: 'a', toSide: 'left' },
  { id: 'e3', from: 'lb', to: 'b', toSide: 'left' },
  { id: 'e4', from: 'a', to: 'db' },
  { id: 'e5', from: 'b', to: 'db' },
];
const steps: DiagramStep[] = [
  { text: 'User browser থেকে product page চাইল।', activeNodes: ['browser'], activeEdges: ['e1'] },
  { text: 'Load balancer দেখল Server A এখন কম ব্যস্ত, তাই request সেখানে পাঠাল।', activeNodes: ['lb'], activeEdges: ['e2'] },
  { text: 'Server A database থেকে product-এর তথ্য পড়ল।', activeNodes: ['a', 'db'], activeEdges: ['e4'] },
  { text: 'Server A বন্ধ হয়ে গেল। Load balancer এখন সব request Server B-তে পাঠাচ্ছে।', activeNodes: ['lb', 'b'], activeEdges: ['e3', 'e5'], states: { a: 'down', b: 'busy' } },
];

export function DevGalleryPage() {
  const [incoming, setIncoming] = useState(2000);
  const [servers, setServers] = useState(1);
  const [showLimit, setShowLimit] = useState(true);
  const captions = useSettings((s) => s.captions);
  const result = capacityModel(incoming, servers, 500);
  const chart = Array.from({ length: 7 }, (_, i) => {
    const load = i * 500;
    return { load, served: capacityModel(load, servers, 500).served, waiting: capacityModel(load, servers, 500).waiting };
  });
  const timeline = buildTimeline(
    {
      lessonId: 'dev-demo',
      language: 'bn',
      scenes: [
        { id: 'one-server', text: 'তোমার server প্রতি সেকেন্ডে 500টা request সামলাতে পারে।', fallbackSeconds: 4 },
        { id: 'overload', text: 'এখন আসছে 2,000টা। বাকি 1,500টা লাইনে দাঁড়িয়ে থাকবে।', fallbackSeconds: 5 },
      ],
    },
    null,
  );

  return (
    <div className="prose-lesson">
      <h1 className="text-3xl font-bold">Component gallery (dev only)</h1>
      <p className="text-muted">এই page শুধু development-এ আছে। Shared component-গুলো এখানে আসল data দিয়ে চালিয়ে দেখা হয়।</p>

      <h2>Callout, Term, Recap</h2>
      <Callout kind="info">একটা <Term name="Load Balancer">যে component আসা request-গুলো কয়েকটা server-এর মধ্যে ভাগ করে দেয়</Term> সামনে বসে।</Callout>
      <Callout kind="warning">Database এখনো একটাই, তাই ওটা single point of failure।</Callout>
      <Callout kind="mistake">শুধু server বাড়ালেই হবে না, session যদি server-এর memory-তে থাকে তাহলে user বারবার logout হবে।</Callout>
      <Recap points={['Vertical scaling মানে একই machine বড় করা।', 'Horizontal scaling মানে আরও machine যোগ করা।', 'Horizontal-এর জন্য app stateless হতে হয়।']} />

      <h2>Diagram step player</h2>
      <FlowDiagram title="Load balancer-এর পেছনে দুটো server" nodes={nodes} edges={edges} steps={steps} />

      <h2>Simulation</h2>
      <SimulationFrame
        title="Server capacity"
        instruction="Request আর server সংখ্যা বদলাও, দেখো কতগুলো request অপেক্ষায় থাকে।"
        simplifications={['প্রতিটা server ঠিক 500 req/s সামলায়, কখনো কম-বেশি না।', 'Load সব server-এ সমানভাবে ভাগ হয়।']}
        controls={
          <>
            <Slider label="প্রতি সেকেন্ডে request" value={incoming} min={0} max={3000} step={100} unit="req/s" onChange={setIncoming} />
            <Slider label="Server সংখ্যা" value={servers} min={1} max={6} onChange={setServers} />
            <Toggle label="Capacity line" checked={showLimit} onChange={setShowLimit} />
          </>
        }
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="মোট capacity" value={result.capacity.toLocaleString('en-US')} unit="req/s" />
          <Readout label="সামলানো যাচ্ছে" value={result.served.toLocaleString('en-US')} unit="req/s" tone="ok" />
          <Readout label="অপেক্ষায়" value={result.waiting.toLocaleString('en-US')} unit="req/s" tone={result.waiting > 0 ? 'error' : 'ok'} />
        </div>
        <LazyLineChart
          data={chart}
          xKey="load"
          xLabel="আসা request (req/s)"
          yLabel="req/s"
          series={[
            { key: 'served', label: 'সামলানো', color: 'var(--ok)' },
            { key: 'waiting', label: 'অপেক্ষায়', color: 'var(--error)', dashed: true },
          ]}
          limit={showLimit ? { value: result.capacity, label: 'Capacity' } : undefined}
        />
      </SimulationFrame>

      <h2>হিসাব আর trade-off</h2>
      <Calc
        title="কতগুলো server লাগবে"
        steps={[
          { label: 'Peak-এ request', result: '2,000 req/s' },
          { label: 'এক server-এর capacity', result: '500 req/s' },
          { label: 'দরকারি server', expression: '2,000 ÷ 500', result: '4টা' },
          { label: 'একটা বন্ধ হলেও চলবে, তাই একটা বাড়তি', expression: '4 + 1', result: '5টা' },
        ]}
      />
      <TradeoffTable
        rows={[
          { option: 'Vertical scaling', benefits: 'Code বদলাতে হয় না', costs: 'একটা সীমার পরে আর বড় machine নেই; একটা machine নষ্ট হলে সব বন্ধ', chooseWhen: 'শুরুর দিকে, load কম থাকলে' },
          { option: 'Horizontal scaling', benefits: 'প্রায় সীমাহীন বাড়ানো যায়; একটা বন্ধ হলেও চলে', costs: 'Load balancer লাগে, app stateless করতে হয়', chooseWhen: 'Load অনেক বা uptime জরুরি হলে' },
        ]}
      />

      <h2>কোড</h2>
      <CodeSample
        title="ছোট একটা health check endpoint"
        code={`import express from 'express';\n\nconst app = express();\n\n// Load balancer calls this to decide if the server can take traffic.\napp.get('/health', (_req, res) => {\n  res.status(200).json({ status: 'ok' });\n});\n\napp.listen(3000);`}
        input="GET /health"
        output={'200 OK\n{ "status": "ok" }'}
      >
        <p>Load balancer কয়েক সেকেন্ড পরপর এই URL-এ request পাঠায়। উত্তর না এলে ওই server-এ আর traffic পাঠায় না।</p>
      </CodeSample>

      <h2>Quiz আর interview</h2>
      <Quiz
        lessonId="dev-demo"
        questions={[
          {
            id: 'q1',
            question: 'তোমার একটা server 500 req/s সামলায়, peak-এ আসে 2,000 req/s। কোনটা horizontal scaling?',
            options: [
              { text: 'আরও 3টা একই রকম server যোগ করে load balancer দিয়ে ভাগ করা', correct: true, explanation: 'একাধিক machine-এ load ভাগ করাই horizontal scaling। 4 × 500 = 2,000 req/s।' },
              { text: 'Server-এর CPU আর RAM চারগুণ করা', correct: false, explanation: 'একই machine বড় করা vertical scaling।' },
              { text: 'Database-এ index যোগ করা', correct: false, explanation: 'এটা query দ্রুত করে, কিন্তু server-এর capacity বাড়ায় না।' },
            ],
          },
        ]}
      />
      <InterviewList
        questions={[
          {
            id: 'i1',
            level: 'beginner',
            question: 'What is the difference between vertical and horizontal scaling?',
            spokenAnswer: 'Vertical scaling means giving one machine more CPU or memory. Horizontal scaling means adding more machines and spreading the load across them, usually behind a load balancer.',
            explanation: 'Vertical দিয়ে কম কাজে শুরু করা যায় কিন্তু সীমা আছে আর একটা machine-এর উপর নির্ভর করে। Horizontal-এ সীমা অনেক দূরে, কিন্তু app-কে stateless করতে হয়।',
            followUp: 'What changes in your application when you move to horizontal scaling?',
          },
        ]}
      />

      <h2>Video (Remotion)</h2>
      <div className="wide not-prose overflow-hidden rounded-xl border border-line">
        <Suspense fallback={<p className="p-4 text-muted">Player load হচ্ছে…</p>}>
          <VideoPlayer Scenes={DemoVideoScenes} timeline={timeline} showCaptions={captions} title="Demo video" />
        </Suspense>
      </div>
    </div>
  );
}
