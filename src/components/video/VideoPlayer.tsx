import { Player } from '@remotion/player';
import { useMemo, type ComponentType } from 'react';
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH, type Timeline } from './timeline';
import type { LessonVideoCompositionProps } from './types';
import { VideoRoot } from './VideoRoot';

interface VideoPlayerProps {
  Scenes: ComponentType<LessonVideoCompositionProps>;
  timeline: Timeline;
  showCaptions: boolean;
  title: string;
}

/** Remotion Player for a lesson video. Loaded lazily, so Remotion is not in the main bundle. */
export default function VideoPlayer({ Scenes, timeline, showCaptions, title }: VideoPlayerProps) {
  const Root = useMemo(() => {
    function Composition(props: LessonVideoCompositionProps) {
      return <VideoRoot {...props} Scenes={Scenes} />;
    }
    return Composition;
  }, [Scenes]);

  return (
    <Player
      component={Root}
      inputProps={{ timeline, showCaptions }}
      durationInFrames={timeline.durationInFrames}
      fps={VIDEO_FPS}
      compositionWidth={VIDEO_WIDTH}
      compositionHeight={VIDEO_HEIGHT}
      controls
      allowFullscreen
      clickToPlay
      spaceKeyToPlayOrPause
      showVolumeControls={timeline.hasAudio}
      acknowledgeRemotionLicense
      style={{ width: '100%', aspectRatio: '16 / 9' }}
      aria-label={title}
    />
  );
}
