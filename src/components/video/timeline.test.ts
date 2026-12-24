import { describe, expect, it } from 'vitest';
import type { AudioManifest, LessonNarration } from '@/lib/narration-types';
import { buildTimeline, captionAtFrame, captionChunks, sceneAtFrame, type TimelineScene } from './timeline.ts';

const narration: LessonNarration = {
  lessonId: 'm01-l11-x',
  language: 'bn',
  scenes: [
    { id: 'intro', text: 'এক', fallbackSeconds: 4 },
    { id: 'break', text: 'দুই', fallbackSeconds: 6 },
  ],
};

describe('buildTimeline', () => {
  it('uses fallback seconds when there is no audio', () => {
    const t = buildTimeline(narration, null, 30);
    expect(t.scenes.map((s) => [s.from, s.durationInFrames])).toEqual([[0, 120], [120, 180]]);
    expect(t.durationInFrames).toBe(300);
    expect(t.hasAudio).toBe(false);
  });

  it('uses measured audio plus padding when available', () => {
    const manifest: AudioManifest = {
      lessonId: 'm01-l11-x',
      scenes: [{ id: 'intro', file: 'intro.mp3', textHash: 'h', provider: 'fish', voiceId: 'v', model: 'm', durationSeconds: 3.5, generatedAt: '' }],
    };
    const t = buildTimeline(narration, manifest, 30);
    // intro: (3.5 + 0.5) * 30 = 120 frames; break has no audio: 6 * 30 = 180
    expect(t.scenes[0]).toMatchObject({ from: 0, durationInFrames: 120, audioSrc: '/audio/m01-l11-x/intro.mp3' });
    expect(t.scenes[1]).toMatchObject({ from: 120, durationInFrames: 180, audioSrc: null });
    expect(t.hasAudio).toBe(true);
  });

  it('finds the scene at a frame', () => {
    const t = buildTimeline(narration, null, 30);
    expect(sceneAtFrame(t, 0)?.id).toBe('intro');
    expect(sceneAtFrame(t, 119)?.id).toBe('intro');
    expect(sceneAtFrame(t, 120)?.id).toBe('break');
    expect(sceneAtFrame(t, 999)?.id).toBe('break');
  });
});

describe('captions', () => {
  it('splits by sentence and joins very short pieces', () => {
    expect(captionChunks('প্রথম রাস্তা: একই server-কে বড় করো। বেশি CPU, বেশি RAM। এর নাম vertical scaling।')).toEqual([
      'প্রথম রাস্তা: একই server-কে বড় করো।',
      'বেশি CPU, বেশি RAM। এর নাম vertical scaling।',
    ]);
    expect(captionChunks('ছোট।')).toEqual(['ছোট।']);
  });
  it('shows chunks in order across the spoken part of the scene', () => {
    const scene: TimelineScene = { id: 's', caption: `${'a'.repeat(30)}. ${'b'.repeat(30)}.`, from: 100, durationInFrames: 75, audioSrc: '/x.mp3' };
    // 75 frames minus 15 frames padding = 60 speech frames, split 31 / 31 characters.
    expect(captionAtFrame(scene, 100)).toMatch(/^a/);
    expect(captionAtFrame(scene, 129)).toMatch(/^a/);
    expect(captionAtFrame(scene, 131)).toMatch(/^b/);
    expect(captionAtFrame(scene, 174)).toMatch(/^b/);
  });
});
