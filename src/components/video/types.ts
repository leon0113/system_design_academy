import type { Timeline } from './timeline';

/** Props every lesson's video.tsx composition receives. */
export interface LessonVideoCompositionProps {
  timeline: Timeline;
  showCaptions: boolean;
  [key: string]: unknown;
}
