import type { AudioManifest, LessonNarration } from '@/lib/narration-types';

export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
/** Silence after each scene's audio so motion can settle before the next scene. */
export const SCENE_PADDING_SECONDS = 0.5;

export interface TimelineScene {
  id: string;
  caption: string;
  from: number;
  durationInFrames: number;
  /** Public URL of the scene audio, or null when the video runs on captions only. */
  audioSrc: string | null;
}

export interface Timeline {
  scenes: TimelineScene[];
  durationInFrames: number;
  hasAudio: boolean;
}

/**
 * Scene length comes from the measured audio duration (manifest.json) plus padding.
 * Scenes without audio use their fallbackSeconds, so the video still works with captions.
 */
export function buildTimeline(narration: LessonNarration, manifest: AudioManifest | null, fps = VIDEO_FPS): Timeline {
  let from = 0;
  let audioCount = 0;
  const scenes = narration.scenes.map((scene) => {
    const audio = manifest?.scenes.find((entry) => entry.id === scene.id);
    const seconds = audio ? Math.max(audio.durationSeconds + SCENE_PADDING_SECONDS, 1) : scene.fallbackSeconds;
    const durationInFrames = Math.max(1, Math.round(seconds * fps));
    if (audio) audioCount += 1;
    const item: TimelineScene = {
      id: scene.id,
      caption: scene.text,
      from,
      durationInFrames,
      audioSrc: audio ? `/audio/${narration.lessonId}/${audio.file}` : null,
    };
    from += durationInFrames;
    return item;
  });
  return { scenes, durationInFrames: Math.max(1, from), hasAudio: audioCount > 0 };
}

/** Which scene is showing at a frame. */
export function sceneAtFrame(timeline: Timeline, frame: number): TimelineScene | undefined {
  return timeline.scenes.find((scene) => frame >= scene.from && frame < scene.from + scene.durationInFrames) ?? timeline.scenes.at(-1);
}

/**
 * Splits a scene caption into sentences so only one or two lines show at a time.
 * Very short pieces are joined to the next so a caption never flashes by.
 */
export function captionChunks(text: string, minChars = 28): string[] {
  const parts = text
    .split(/(?<=[।.?!])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  let pending = '';
  for (const part of parts) {
    pending = pending ? `${pending} ${part}` : part;
    if (pending.length >= minChars) {
      chunks.push(pending);
      pending = '';
    }
  }
  if (pending) {
    if (chunks.length > 0) chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${pending}`;
    else chunks.push(pending);
  }
  return chunks;
}

/**
 * Which caption chunk shows at `frame`. Speech time is shared between chunks by their length,
 * which follows the spoken audio closely enough for captions.
 */
export function captionAtFrame(scene: TimelineScene, frame: number, fps = VIDEO_FPS): string {
  const chunks = captionChunks(scene.caption);
  if (chunks.length <= 1) return chunks[0] ?? '';
  const speechFrames = Math.max(1, scene.durationInFrames - Math.round((scene.audioSrc ? SCENE_PADDING_SECONDS : 0) * fps));
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  let end = scene.from;
  for (const chunk of chunks) {
    end += (chunk.length / total) * speechFrames;
    if (frame < end) return chunk;
  }
  return chunks[chunks.length - 1]!;
}
