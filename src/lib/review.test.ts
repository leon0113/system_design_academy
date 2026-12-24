import { describe, expect, it } from 'vitest';
import { dueItems, recordAnswer, reviewKey, type ReviewItem } from './review.ts';

const DAY = 24 * 60 * 60 * 1000;
const base = { lessonId: 'm01-l01-x', questionId: 'q1' };
const key = reviewKey(base.lessonId, base.questionId);

describe('review schedule', () => {
  it('schedules a wrong answer for 1 day later', () => {
    const items = recordAnswer({}, { ...base, correct: false, now: 0 });
    expect(items[key]).toMatchObject({ stage: 0, dueAt: 1 * DAY });
  });

  it('moves through 1, 3, 7 days on correct reviews, then removes the item', () => {
    let items: Record<string, ReviewItem> = recordAnswer({}, { ...base, correct: false, now: 0 });
    items = recordAnswer(items, { ...base, correct: true, now: 1 * DAY });
    expect(items[key]).toMatchObject({ stage: 1, dueAt: 4 * DAY });
    items = recordAnswer(items, { ...base, correct: true, now: 4 * DAY });
    expect(items[key]).toMatchObject({ stage: 2, dueAt: 11 * DAY });
    items = recordAnswer(items, { ...base, correct: true, now: 11 * DAY });
    expect(items[key]).toBeUndefined();
  });

  it('ignores a correct answer before the item is due', () => {
    const items = recordAnswer({}, { ...base, correct: false, now: 0 });
    expect(recordAnswer(items, { ...base, correct: true, now: DAY / 2 })).toBe(items);
  });

  it('restarts at 1 day after a wrong review', () => {
    let items = recordAnswer({}, { ...base, correct: false, now: 0 });
    items = recordAnswer(items, { ...base, correct: true, now: DAY });
    items = recordAnswer(items, { ...base, correct: false, now: 4 * DAY });
    expect(items[key]).toMatchObject({ stage: 0, dueAt: 5 * DAY });
  });

  it('lists due items, oldest first', () => {
    let items = recordAnswer({}, { ...base, correct: false, now: 0 });
    items = recordAnswer(items, { lessonId: 'a', questionId: 'b', correct: false, now: -DAY });
    expect(dueItems(items, DAY).map((i) => i.key)).toEqual(['a:b', key]);
    expect(dueItems(items, 0)).toHaveLength(1);
  });
});
