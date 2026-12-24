import { describe, expect, it } from 'vitest';
import { parseGlossary } from './glossary.ts';

describe('parseGlossary', () => {
  it('reads table rows and the first lesson id', () => {
    const md = [
      '| Term | এক লাইনে মানে | First taught in |',
      '|---|---|---|',
      '| Server | সবসময় চালু computer | `m01-l01-one-server-app` |',
      '| Cache | দ্রুত জায়গা | Phase 1-এ ঠিক হবে |',
    ].join('\n');
    expect(parseGlossary(md)).toEqual([
      { term: 'Cache', meaning: 'দ্রুত জায়গা', firstTaughtIn: null },
      { term: 'Server', meaning: 'সবসময় চালু computer', firstTaughtIn: 'm01-l01-one-server-app' },
    ]);
  });
});
