import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { Icon } from '@/components/ui/Icon';
import { lessonLoaders } from '@/content/registry';
import type { AudioManifest } from '@/lib/narration-types';
import { useSettings } from '@/store/settings';
import { buildTimeline, type Timeline } from './timeline';
import type { LessonVideoCompositionProps } from './types';

const VideoPlayer = lazy(() => import('./VideoPlayer'));

async function fetchManifest(lessonId: string): Promise<AudioManifest | null> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}audio/${lessonId}/manifest.json`);
    if (!response.ok || !(response.headers.get('content-type') ?? '').includes('json')) return null;
    return (await response.json()) as AudioManifest;
  } catch {
    return null;
  }
}

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; Scenes: ComponentType<LessonVideoCompositionProps>; timeline: Timeline };

/** Motion video block for a lesson: loads narration, measured audio (if generated) and the lesson's scenes. */
export function LessonVideo({ lessonId, title }: { lessonId: string; title: string }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const captions = useSettings((s) => s.captions);
  const setCaptions = useSettings((s) => s.setCaptions);

  const loadNarration = lessonLoaders.narration(lessonId);
  const loadVideo = lessonLoaders.video(lessonId);
  const missingFiles = !loadNarration || !loadVideo;

  useEffect(() => {
    let cancelled = false;
    if (!loadNarration || !loadVideo) return;
    Promise.all([loadNarration(), loadVideo(), fetchManifest(lessonId)])
      .then(([narrationModule, videoModule, manifest]) => {
        if (cancelled) return;
        const timeline = buildTimeline(narrationModule.narration, manifest);
        const base = import.meta.env.BASE_URL;
        timeline.scenes = timeline.scenes.map((scene) => ({
          ...scene,
          audioSrc: scene.audioSrc ? `${base}${scene.audioSrc.replace(/^\//, '')}` : null,
        }));
        setState({ status: 'ready', Scenes: videoModule.default, timeline });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId, loadNarration, loadVideo]);
  const shown: LoadState = missingFiles ? { status: 'error' } : state;

  return (
    <figure className="wide not-prose overflow-hidden rounded-xl border border-line bg-surface" aria-label={title}>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2">
        <span className="font-semibold">{title}</span>
        <button
          type="button"
          onClick={() => setCaptions(!captions)}
          aria-pressed={captions}
          className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-sm"
        >
          <Icon name="captions" size={18} />
          Caption: {captions ? 'চালু' : 'বন্ধ'}
        </button>
      </figcaption>
      <div className="bg-surface-2" style={{ aspectRatio: '16 / 9' }}>
        {shown.status === 'loading' && <p className="flex h-full items-center justify-center text-muted">Video load হচ্ছে…</p>}
        {shown.status === 'error' && <p className="flex h-full items-center justify-center px-4 text-center text-error">Video load করা গেল না। Page reload করে দেখো।</p>}
        {shown.status === 'ready' && (
          <Suspense fallback={<p className="flex h-full items-center justify-center text-muted">Player load হচ্ছে…</p>}>
            <VideoPlayer Scenes={shown.Scenes} timeline={shown.timeline} showCaptions={captions} title={title} />
          </Suspense>
        )}
      </div>
      {shown.status === 'ready' && !shown.timeline.hasAudio && (
        <p className="border-t border-line px-4 py-2 text-sm text-muted">এই video-র audio এখনো তৈরি হয়নি। Caption পড়ে পুরোটা বুঝতে পারবে।</p>
      )}
    </figure>
  );
}
