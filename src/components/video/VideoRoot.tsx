import type { ComponentType } from 'react';
import { AbsoluteFill, Html5Audio, Sequence, useCurrentFrame } from 'remotion';
import { captionAtFrame, sceneAtFrame } from './timeline';
import type { LessonVideoCompositionProps } from './types';

/** Captions at video scale (1920x1080): one sentence at a time, high contrast, bottom centre. */
function CaptionTrack({ timeline }: Pick<LessonVideoCompositionProps, 'timeline'>) {
  const frame = useCurrentFrame();
  const scene = sceneAtFrame(timeline, frame);
  if (!scene) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 120, pointerEvents: 'none' }}>
      <div
        style={{
          maxWidth: 1600,
          padding: '14px 28px',
          borderRadius: 14,
          background: 'rgba(15, 18, 24, 0.82)',
          color: '#f5f3ee',
          fontSize: 42,
          lineHeight: 1.45,
          textAlign: 'center',
          fontFamily: "'Noto Sans Bengali', system-ui, sans-serif",
        }}
      >
        {captionAtFrame(scene, frame)}
      </div>
    </AbsoluteFill>
  );
}

/**
 * Shared root for every lesson video: the lesson's visuals, one audio clip per scene,
 * and optional captions. Lessons only draw visuals.
 */
export function VideoRoot({ Scenes, ...props }: LessonVideoCompositionProps & { Scenes: ComponentType<LessonVideoCompositionProps> }) {
  return (
    <AbsoluteFill style={{ background: 'var(--bg)', fontFamily: "'Noto Sans Bengali', system-ui, sans-serif" }}>
      <Scenes {...props} />
      {props.timeline.scenes.map((scene) =>
        scene.audioSrc ? (
          <Sequence key={scene.id} from={scene.from} durationInFrames={scene.durationInFrames} name={`audio-${scene.id}`}>
            <Html5Audio src={scene.audioSrc} />
          </Sequence>
        ) : null,
      )}
      {props.showCaptions && <CaptionTrack timeline={props.timeline} />}
    </AbsoluteFill>
  );
}
