/**
 * Generates narration audio for one lesson, once, and saves it under public/audio/<lesson-id>/.
 *
 *   npm run voice -- <lesson-id>             generate missing or changed scenes
 *   npm run voice -- <lesson-id> --dry-run   print character and byte counts, no API call
 *   npm run voice -- <lesson-id> --force     regenerate every scene
 *   npm run voice -- --pending               generate lessons listed under "Pending voice" in docs/PROGRESS.md
 *   npm run voice -- --check                 verify keys, voices and models; costs no credit
 *   npm run voice -- --sample                one short mixed Bangla-English sample in .cache/voice-sample/
 *
 * Secrets are read from .env only and never printed.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseBuffer } from 'music-metadata';
import type { AudioManifest, AudioManifestScene, LessonNarration } from '../src/lib/narration-types.ts';
import { readEnv } from './lib/env.ts';
import { ElevenLabsProvider } from './lib/voice/elevenlabs.ts';
import { FishProvider } from './lib/voice/fish.ts';
import { charCount, textHash, utf8Bytes } from './lib/voice/hash.ts';
import { parsePending, writePending } from './lib/voice/pending.ts';
import { chooseStartProvider, planScenes, providerOrder, RETRY_DELAYS_MS } from './lib/voice/plan.ts';
import { applyPronunciation } from './lib/voice/pronunciation.ts';
import { VoiceError, type ProviderName, type VoiceProvider } from './lib/voice/types.ts';

const ROOT = resolve(import.meta.dirname, '..');
const CONTENT_DIR = join(ROOT, 'src', 'content');
const AUDIO_DIR = join(ROOT, 'public', 'audio');
const PROGRESS_FILE = join(ROOT, 'docs', 'PROGRESS.md');

const args = process.argv.slice(2);
const flags = new Set(args.filter((arg) => arg.startsWith('--')));
const lessonArg = args.find((arg) => !arg.startsWith('--'));

function log(message: string): void {
  console.log(message);
}

function sleep(ms: number): Promise<void> {
  return new Promise((done) => setTimeout(done, ms));
}

function createProvider(name: ProviderName): VoiceProvider {
  if (name === 'fish') {
    return new FishProvider({ apiKey: readEnv('FISH_API_KEY'), voiceId: readEnv('FISH_VOICE_ID'), model: readEnv('FISH_MODEL') });
  }
  return new ElevenLabsProvider({
    apiKey: readEnv('ELEVENLABS_API_KEY'),
    voiceId: readEnv('ELEVENLABS_VOICE_ID'),
    model: readEnv('ELEVENLABS_MODEL'),
  });
}

function findLessonDir(dir: string, lessonId: string): string | null {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (!statSync(full).isDirectory()) continue;
    if (entry === lessonId && existsSync(join(full, 'narration.ts'))) return full;
    const nested = findLessonDir(full, lessonId);
    if (nested) return nested;
  }
  return null;
}

async function loadNarration(lessonId: string): Promise<LessonNarration> {
  const dir = existsSync(CONTENT_DIR) ? findLessonDir(CONTENT_DIR, lessonId) : null;
  if (!dir) throw new Error(`No narration.ts found for lesson "${lessonId}" under src/content/`);
  const module = (await import(pathToFileURL(join(dir, 'narration.ts')).href)) as { narration?: LessonNarration };
  if (!module.narration) throw new Error(`${dir}/narration.ts must export "narration"`);
  if (module.narration.lessonId !== lessonId) {
    throw new Error(`narration.lessonId "${module.narration.lessonId}" does not match "${lessonId}"`);
  }
  return module.narration;
}

function readManifest(lessonId: string): AudioManifest | null {
  const file = join(AUDIO_DIR, lessonId, 'manifest.json');
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as AudioManifest;
}

function writeManifest(manifest: AudioManifest): void {
  const dir = join(AUDIO_DIR, manifest.lessonId);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
}

async function measureSeconds(audio: Uint8Array): Promise<number> {
  const metadata = await parseBuffer(audio, { mimeType: 'audio/mpeg' }, { duration: true });
  const seconds = metadata.format.duration;
  if (!seconds || !Number.isFinite(seconds)) throw new Error('Could not measure audio duration');
  return Math.round(seconds * 100) / 100;
}

function updatePending(lessonId: string, pending: boolean): void {
  if (!existsSync(PROGRESS_FILE)) return;
  const markdown = readFileSync(PROGRESS_FILE, 'utf8');
  const ids = parsePending(markdown).filter((id) => id !== lessonId);
  if (pending) ids.push(lessonId);
  writeFileSync(PROGRESS_FILE, writePending(markdown, ids));
}

/** Synthesizes with retries for temporary errors. Throws VoiceError on exhaustion/setup or after retries. */
async function synthesizeWithRetry(provider: VoiceProvider, text: string) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await provider.synthesize({ text });
    } catch (error) {
      const temporary = error instanceof VoiceError && (error.kind === 'rate_limit' || error.kind === 'network');
      const delay = RETRY_DELAYS_MS[attempt];
      if (!temporary || delay === undefined) throw error;
      log(`  temporary error from ${provider.name}, retry ${attempt + 1}/${RETRY_DELAYS_MS.length} in ${delay / 1000}s`);
      await sleep(delay);
    }
  }
}

interface RunSummary {
  lessonId: string;
  providersUsed: Set<ProviderName>;
  made: number;
  reused: number;
  pending: number;
}

async function runLesson(lessonId: string, options: { dryRun: boolean; force: boolean }): Promise<RunSummary> {
  const narration = await loadNarration(lessonId);
  const manifest = readManifest(lessonId);
  const lessonAudioDir = join(AUDIO_DIR, lessonId);
  const prepared = narration.scenes.map((scene) => {
    const spokenText = applyPronunciation(scene.text);
    return { id: scene.id, spokenText, hash: textHash(spokenText) };
  });
  const plan = planScenes(prepared, manifest, (file) => existsSync(join(lessonAudioDir, file)), options.force);
  const toGenerate = plan.filter((scene) => scene.action === 'generate');
  const summary: RunSummary = { lessonId, providersUsed: new Set(), made: 0, reused: plan.length - toGenerate.length, pending: 0 };

  if (options.dryRun) {
    log(`Lesson ${lessonId}: ${plan.length} scenes, ${toGenerate.length} to generate, ${summary.reused} reused`);
    let chars = 0;
    let bytes = 0;
    for (const scene of plan) {
      const c = charCount(scene.spokenText);
      const b = utf8Bytes(scene.spokenText);
      if (scene.action === 'generate') {
        chars += c;
        bytes += b;
      }
      log(`  ${scene.id.padEnd(24)} ${scene.action.padEnd(8)} ${String(c).padStart(5)} chars ${String(b).padStart(6)} bytes`);
    }
    log(`  total to generate: ${chars} characters (ElevenLabs), ${bytes} UTF-8 bytes (Fish Audio)`);
    summary.pending = toGenerate.length;
    return summary;
  }

  const nextManifest: AudioManifest = { lessonId, scenes: manifest?.scenes.filter((s) => plan.some((p) => p.id === s.id)) ?? [] };
  if (toGenerate.length === 0) {
    writeManifest(nextManifest);
    updatePending(lessonId, false);
    return summary;
  }

  // Decide the starting provider: the first that can finish the whole lesson.
  const order = providerOrder(readEnv('VOICE_PROVIDER'));
  const providers = new Map<ProviderName, VoiceProvider>();
  const status: Partial<Record<ProviderName, { remaining: number | null; needed: number }>> = {};
  for (const name of order) {
    try {
      const provider = createProvider(name);
      const credit = await provider.credits();
      const needed = toGenerate.reduce((sum, scene) => sum + provider.cost(scene.spokenText), 0);
      providers.set(name, provider);
      status[name] = { remaining: credit.remaining, needed };
      log(`${name}: ${credit.note}; this lesson needs ${needed} ${credit.unit}`);
    } catch (error) {
      if (error instanceof VoiceError && error.kind === 'exhausted') {
        log(`${name}: unavailable (${error.message})`);
        continue;
      }
      throw error; // setup errors are reported, never hidden by switching
    }
  }

  const unavailable = new Set<ProviderName>();
  let current = chooseStartProvider(order, status);

  for (const scene of toGenerate) {
    let done = false;
    while (!done && current) {
      const provider = providers.get(current);
      if (!provider) break;
      // ElevenLabs: never go past the remaining quota, so no overage can be billed.
      const remaining = status[current]?.remaining;
      if (remaining !== null && remaining !== undefined && provider.cost(scene.spokenText) > remaining) {
        log(`${current}: not enough credit left for scene ${scene.id}, switching`);
        unavailable.add(current);
        current = order.find((name) => !unavailable.has(name) && providers.has(name)) ?? null;
        continue;
      }
      try {
        const result = await synthesizeWithRetry(provider, scene.spokenText);
        const file = `${scene.id}.${result.extension}`;
        mkdirSync(lessonAudioDir, { recursive: true });
        writeFileSync(join(lessonAudioDir, file), result.audio);
        const entry: AudioManifestScene = {
          id: scene.id,
          file,
          textHash: scene.hash,
          provider: provider.name,
          voiceId: result.voiceId,
          model: result.model,
          durationSeconds: await measureSeconds(result.audio),
          generatedAt: new Date().toISOString(),
        };
        nextManifest.scenes = [...nextManifest.scenes.filter((s) => s.id !== scene.id), entry];
        writeManifest(nextManifest); // save after every scene so finished scenes are kept
        const statusEntry = status[current];
        if (statusEntry && statusEntry.remaining !== null) statusEntry.remaining -= provider.cost(scene.spokenText);
        summary.providersUsed.add(provider.name);
        summary.made += 1;
        log(`  made ${scene.id} with ${provider.name} (${entry.durationSeconds}s)`);
        done = true;
      } catch (error) {
        if (!(error instanceof VoiceError)) throw error;
        if (error.kind === 'setup') throw error;
        log(`${current}: marked unavailable (${error.message})`);
        unavailable.add(current);
        current = order.find((name) => !unavailable.has(name) && providers.has(name)) ?? null;
      }
    }
    if (!done) summary.pending += 1;
  }

  // Keep manifest scene order equal to narration order.
  nextManifest.scenes.sort((a, b) => plan.findIndex((p) => p.id === a.id) - plan.findIndex((p) => p.id === b.id));
  writeManifest(nextManifest);
  updatePending(lessonId, summary.pending > 0);
  if (summary.pending > 0) log('Both providers are unavailable. Added to "Pending voice" in docs/PROGRESS.md. Video works with captions.');
  return summary;
}

function printSummary(summary: RunSummary): void {
  const used = summary.providersUsed.size > 0 ? [...summary.providersUsed].join(', ') : 'none';
  log(`\n${summary.lessonId}: provider used: ${used} | scenes made: ${summary.made} | reused: ${summary.reused} | pending: ${summary.pending}`);
}

async function runCheck(): Promise<void> {
  for (const name of providerOrder(readEnv('VOICE_PROVIDER'))) {
    try {
      log(`${name}: ${await createProvider(name).check()}`);
    } catch (error) {
      log(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

async function runSample(): Promise<void> {
  const text = applyPronunciation(
    'তোমার server প্রতি সেকেন্ডে 500টা request সামলাতে পারে। এখন আসছে 2,000টা। তাই আমরা একটা Load Balancer আর Redis cache যোগ করব।',
  );
  for (const name of providerOrder(readEnv('VOICE_PROVIDER'))) {
    try {
      const provider = createProvider(name);
      const result = await synthesizeWithRetry(provider, text);
      const dir = join(ROOT, '.cache', 'voice-sample');
      mkdirSync(dir, { recursive: true });
      const file = join(dir, `sample-${name}.${result.extension}`);
      writeFileSync(file, result.audio);
      log(`Sample saved: ${file} (${name}, model ${result.model}, ${await measureSeconds(result.audio)}s)`);
      return;
    } catch (error) {
      if (error instanceof VoiceError && error.kind === 'exhausted') {
        log(`${name}: unavailable, trying the next provider`);
        continue;
      }
      throw error;
    }
  }
  log('No provider could make the sample.');
}

async function main(): Promise<void> {
  if (flags.has('--check')) return runCheck();
  if (flags.has('--sample')) return runSample();
  const options = { dryRun: flags.has('--dry-run'), force: flags.has('--force') };
  const lessons = flags.has('--pending')
    ? existsSync(PROGRESS_FILE) ? parsePending(readFileSync(PROGRESS_FILE, 'utf8')) : []
    : lessonArg ? [lessonArg] : [];
  if (lessons.length === 0) {
    log(flags.has('--pending') ? 'No pending lessons.' : 'Usage: npm run voice -- <lesson-id> [--dry-run] [--force]');
    return;
  }
  for (const lessonId of lessons) printSummary(await runLesson(lessonId, options));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
