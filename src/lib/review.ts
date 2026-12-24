/**
 * Spaced review of wrong quiz answers: a wrong answer comes back after 1 day,
 * then 3 days, then 7 days. A correct answer at each review moves it to the next stage;
 * after the 7-day review it is done. A wrong answer at any point restarts at 1 day.
 */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface ReviewItem {
  key: string;
  lessonId: string;
  questionId: string;
  /** Index into REVIEW_INTERVAL_DAYS of the wait that is currently running. */
  stage: number;
  dueAt: number;
}

export function reviewKey(lessonId: string, questionId: string): string {
  return `${lessonId}:${questionId}`;
}

export function recordAnswer(
  items: Record<string, ReviewItem>,
  answer: { lessonId: string; questionId: string; correct: boolean; now: number },
): Record<string, ReviewItem> {
  const key = reviewKey(answer.lessonId, answer.questionId);
  const existing = items[key];
  if (!answer.correct) {
    return {
      ...items,
      [key]: { key, lessonId: answer.lessonId, questionId: answer.questionId, stage: 0, dueAt: answer.now + REVIEW_INTERVAL_DAYS[0] * DAY_MS },
    };
  }
  // A correct answer only counts as a review when the item is due.
  if (!existing || existing.dueAt > answer.now) return items;
  const nextStage = existing.stage + 1;
  const interval = REVIEW_INTERVAL_DAYS[nextStage];
  if (interval === undefined) {
    const rest = { ...items };
    delete rest[key];
    return rest;
  }
  return { ...items, [key]: { ...existing, stage: nextStage, dueAt: answer.now + interval * DAY_MS } };
}

export function dueItems(items: Record<string, ReviewItem>, now: number): ReviewItem[] {
  return Object.values(items)
    .filter((item) => item.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt);
}
