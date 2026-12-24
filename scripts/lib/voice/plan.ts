import type { AudioManifest } from '../../../src/lib/narration-types.ts';
import type { ProviderName } from './types.ts';

export interface PlannedScene {
  id: string;
  spokenText: string;
  hash: string;
  action: 'reuse' | 'generate';
}

/**
 * A scene is reused when the manifest has the same text hash and the audio file exists,
 * whichever provider made it. `force` regenerates everything.
 */
export function planScenes(
  scenes: { id: string; spokenText: string; hash: string }[],
  manifest: AudioManifest | null,
  fileExists: (file: string) => boolean,
  force: boolean,
): PlannedScene[] {
  return scenes.map((scene) => {
    const previous = manifest?.scenes.find((entry) => entry.id === scene.id);
    const reusable = !force && previous !== undefined && previous.textHash === scene.hash && fileExists(previous.file);
    return { ...scene, action: reusable ? 'reuse' : 'generate' };
  });
}

/** Provider order from VOICE_PROVIDER; fish first when unset or unknown. */
export function providerOrder(preferred: string | undefined): ProviderName[] {
  return preferred === 'elevenlabs' ? ['elevenlabs', 'fish'] : ['fish', 'elevenlabs'];
}

/**
 * Picks the first provider (in order) that can finish the whole lesson, so the voice does not change halfway.
 * remaining === null means the provider cannot report it; such a provider is accepted after known-sufficient ones.
 * If none is known to be sufficient, falls back to the first unknown, then the one with most remaining.
 */
export function chooseStartProvider(
  order: ProviderName[],
  status: Partial<Record<ProviderName, { remaining: number | null; needed: number }>>,
): ProviderName | null {
  const usable = order.filter((name) => status[name] !== undefined);
  const sufficient = usable.find((name) => {
    const entry = status[name];
    return entry !== undefined && entry.remaining !== null && entry.remaining >= entry.needed;
  });
  if (sufficient) return sufficient;
  const unknown = usable.find((name) => status[name]?.remaining === null);
  if (unknown) return unknown;
  const withAny = usable
    .filter((name) => (status[name]?.remaining ?? 0) > 0)
    .sort((a, b) => (status[b]?.remaining ?? 0) - (status[a]?.remaining ?? 0));
  return withAny[0] ?? null;
}

/** Backoff delays for temporary errors: three retries before switching. */
export const RETRY_DELAYS_MS = [2_000, 5_000, 12_000] as const;
