import { describe, expect, it } from 'vitest';
import { emptyProgress, parseProgressFile, toProgressFile } from './progress-file.ts';

describe('progress file', () => {
  it('round-trips exported data', () => {
    const data = emptyProgress();
    data.completed['m01-l01-x'] = 5;
    data.bookmarks = ['m01-l01-x'];
    data.notes['m01-l01-x'] = 'নোট';
    data.quiz['m01-l01-x'] = { q1: { correct: false, at: 1 } };
    data.review['m01-l01-x:q1'] = { key: 'm01-l01-x:q1', lessonId: 'm01-l01-x', questionId: 'q1', stage: 0, dueAt: 9 };
    data.lastVisited = { id: 'm01-l01-x', at: 3 };
    const text = JSON.stringify(toProgressFile(data, new Date(0)));
    expect(parseProgressFile(text)).toEqual({ ok: true, data });
  });

  it('rejects non-JSON, other apps and newer versions', () => {
    expect(parseProgressFile('not json').ok).toBe(false);
    expect(parseProgressFile('{"app":"other"}').ok).toBe(false);
    expect(parseProgressFile('{"app":"system-design-academy","version":99,"data":{}}').ok).toBe(false);
  });

  it('drops malformed fields instead of failing', () => {
    const text = JSON.stringify({
      app: 'system-design-academy', version: 1,
      data: { completed: { a: 'x', b: 2 }, bookmarks: ['a', 3], notes: { a: 1 } },
    });
    const result = parseProgressFile(text);
    expect(result.ok && result.data.completed).toEqual({ b: 2 });
    expect(result.ok && result.data.bookmarks).toEqual(['a']);
    expect(result.ok && result.data.notes).toEqual({});
  });
});
