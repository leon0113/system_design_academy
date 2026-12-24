/**
 * Shared shape of a lesson's narration.ts file.
 * Used by the browser (captions) and by scripts/generate-voice.ts (audio).
 */
export interface NarrationScene {
  /** Stable scene id, used as the audio file name. Lowercase, digits and dashes only. */
  id: string;
  /** Text sent to the voice provider and shown as the caption. */
  text: string;
  /** Minimum scene length in seconds when audio is missing. */
  fallbackSeconds: number;
}

export interface LessonNarration {
  lessonId: string;
  language: 'bn';
  scenes: NarrationScene[];
}

/** One entry in public/audio/<lesson-id>/manifest.json */
export interface AudioManifestScene {
  id: string;
  file: string;
  textHash: string;
  provider: string;
  voiceId: string;
  model: string;
  durationSeconds: number;
  generatedAt: string;
}

export interface AudioManifest {
  lessonId: string;
  scenes: AudioManifestScene[];
}
