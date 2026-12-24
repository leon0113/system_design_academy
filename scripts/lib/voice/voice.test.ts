import { describe, expect, it } from 'vitest';
import { classifyHttpError } from './classify.ts';
import { pickBengaliModel, type ElevenLabsModel } from './elevenlabs.ts';
import { isFreeFishModel } from './fish.ts';
import { charCount, textHash, utf8Bytes } from './hash.ts';
import { parsePending, writePending } from './pending.ts';
import { chooseStartProvider, planScenes, providerOrder } from './plan.ts';
import { applyPronunciation } from './pronunciation.ts';

describe('classifyHttpError', () => {
  it('treats 402 as finished credit', () => {
    expect(classifyHttpError('fish', 402, '{"message":"Insufficient API credit for this model."}')).toBe('exhausted');
  });
  it('treats 429 as a temporary rate limit', () => {
    expect(classifyHttpError('fish', 429, 'concurrency_exceeded')).toBe('rate_limit');
  });
  it('treats an ElevenLabs quota message as finished credit, even with 429', () => {
    expect(classifyHttpError('elevenlabs', 401, '{"detail":{"status":"quota_exceeded"}}')).toBe('exhausted');
    expect(classifyHttpError('elevenlabs', 429, 'quota exceeded')).toBe('exhausted');
  });
  it('treats a wrong key as a setup error', () => {
    expect(classifyHttpError('fish', 401, '{"status":401,"message":"Invalid Token"}')).toBe('setup');
    expect(classifyHttpError('elevenlabs', 401, '{"detail":{"status":"invalid_api_key"}}')).toBe('setup');
  });
  it('treats 5xx as a network error', () => {
    expect(classifyHttpError('elevenlabs', 503, '')).toBe('network');
  });
});

describe('isFreeFishModel', () => {
  it('accepts only -free models', () => {
    expect(isFreeFishModel('s3-pro-free')).toBe(true);
    expect(isFreeFishModel('s2.1-pro-free')).toBe(true);
    expect(isFreeFishModel('s3-pro')).toBe(false);
    expect(isFreeFishModel('s3-pro-free-paid')).toBe(false);
  });
});

describe('pickBengaliModel', () => {
  const models: ElevenLabsModel[] = [
    { model_id: 'eleven_multilingual_v2', can_do_text_to_speech: true, languages: [{ language_id: 'hi', name: 'Hindi' }] },
    { model_id: 'eleven_v3', can_do_text_to_speech: true, languages: [{ language_id: 'bn', name: 'Bengali' }] },
  ];
  it('picks a preferred model that lists Bengali', () => {
    expect(pickBengaliModel(models, undefined)).toBe('eleven_v3');
  });
  it('rejects a configured model without Bengali', () => {
    expect(pickBengaliModel(models, 'eleven_multilingual_v2')).toBeNull();
  });
});

describe('hash and counts', () => {
  it('is stable and changes with text', () => {
    expect(textHash('abc')).toBe(textHash('abc'));
    expect(textHash('abc')).not.toBe(textHash('abd'));
  });
  it('counts Bangla characters and bytes', () => {
    // "সার্ভার" is 7 code points, each 3 bytes in UTF-8.
    expect(charCount('সার্ভার')).toBe(7);
    expect(utf8Bytes('সার্ভার')).toBe(21);
  });
});

describe('applyPronunciation', () => {
  it('replaces whole technical words only', () => {
    expect(applyPronunciation('Redis cache', { Redis: 'রেডিস' })).toBe('রেডিস cache');
    expect(applyPronunciation('RedisLabs', { Redis: 'রেডিস' })).toBe('RedisLabs');
  });
  it('prefers longer keys', () => {
    expect(applyPronunciation('Load Balancer', { Load: 'X', 'Load Balancer': 'লোড ব্যালান্সার' })).toBe('লোড ব্যালান্সার');
  });
});

describe('planScenes', () => {
  const scenes = [
    { id: 'a', spokenText: 'one', hash: 'h1' },
    { id: 'b', spokenText: 'two', hash: 'h2-new' },
    { id: 'c', spokenText: 'three', hash: 'h3' },
  ];
  const manifest = {
    lessonId: 'x',
    scenes: [
      { id: 'a', file: 'a.mp3', textHash: 'h1', provider: 'elevenlabs', voiceId: 'v', model: 'm', durationSeconds: 1, generatedAt: '' },
      { id: 'b', file: 'b.mp3', textHash: 'h2-old', provider: 'fish', voiceId: 'v', model: 'm', durationSeconds: 1, generatedAt: '' },
    ],
  };
  it('reuses unchanged scenes from any provider and regenerates changed or new ones', () => {
    const plan = planScenes(scenes, manifest, () => true, false);
    expect(plan.map((s) => s.action)).toEqual(['reuse', 'generate', 'generate']);
  });
  it('regenerates when the file is missing', () => {
    expect(planScenes(scenes, manifest, () => false, false)[0]?.action).toBe('generate');
  });
  it('regenerates everything with force', () => {
    expect(planScenes(scenes, manifest, () => true, true).every((s) => s.action === 'generate')).toBe(true);
  });
});

describe('provider choice', () => {
  it('defaults to fish first', () => {
    expect(providerOrder(undefined)).toEqual(['fish', 'elevenlabs']);
    expect(providerOrder('elevenlabs')).toEqual(['elevenlabs', 'fish']);
  });
  it('prefers a provider known to finish the lesson', () => {
    expect(chooseStartProvider(['fish', 'elevenlabs'], {
      fish: { remaining: null, needed: 900 },
      elevenlabs: { remaining: 5000, needed: 300 },
    })).toBe('elevenlabs');
  });
  it('falls back to an unknown-credit provider, then to the one with most left', () => {
    expect(chooseStartProvider(['fish', 'elevenlabs'], {
      fish: { remaining: null, needed: 900 },
      elevenlabs: { remaining: 100, needed: 300 },
    })).toBe('fish');
    expect(chooseStartProvider(['fish', 'elevenlabs'], { elevenlabs: { remaining: 100, needed: 300 } })).toBe('elevenlabs');
    expect(chooseStartProvider(['fish', 'elevenlabs'], {})).toBeNull();
  });
});

describe('pending voice section', () => {
  const doc = '# Progress\n\n## Pending voice\n\n- `m01-l02`\n- `m01-l01`\n\n## Decisions\n\n- x\n';
  it('parses ids', () => {
    expect(parsePending(doc)).toEqual(['m01-l02', 'm01-l01']);
  });
  it('rewrites the section and keeps later sections', () => {
    const next = writePending(doc, ['m01-l03', 'm01-l01']);
    expect(parsePending(next)).toEqual(['m01-l01', 'm01-l03']);
    expect(next).toContain('## Decisions');
  });
  it('writes (none) when empty and adds the section if missing', () => {
    const next = writePending('# Progress\n', []);
    expect(next).toContain('## Pending voice');
    expect(next).toContain('- (none)');
    expect(parsePending(next)).toEqual([]);
  });
});
