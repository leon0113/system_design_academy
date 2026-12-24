import { useCurrentFrame } from 'remotion';
import { Packet, SceneFade, VideoBox, VideoTitle } from '@/components/video/scene-kit';
import { getScene, sceneProgress } from '@/components/video/scene-time';
import type { LessonVideoCompositionProps } from '@/components/video/types';

/** Dev gallery demo: two scenes showing the scene kit and caption sync. */
export default function DemoVideoScenes({ timeline }: LessonVideoCompositionProps) {
  const frame = useCurrentFrame();
  const one = getScene(timeline, 'one-server');
  const two = getScene(timeline, 'overload');
  const p = sceneProgress(frame, one, 0.2, 0.6);
  const load = sceneProgress(frame, two, 0, 0.7);
  return (
    <>
      <SceneFade scene={one}>
        <VideoTitle>একটা request-এর যাত্রা</VideoTitle>
        <VideoBox type="client" label="Browser" x={420} y={540} />
        <VideoBox type="server" label="Server" x={1500} y={540} detail="500 req/s" />
        <Packet x1={580} y1={540} x2={1340} y2={540} progress={p} />
      </SceneFade>
      <SceneFade scene={two}>
        <VideoTitle>Request বেড়ে গেলে</VideoTitle>
        <VideoBox type="server" label="Server" x={960} y={540} detail={`${Math.round(500 + 1500 * load)} req/s আসছে`} state={load > 0.4 ? 'overloaded' : 'busy'} />
      </SceneFade>
    </>
  );
}
