/** Export and import of the learner's progress as a JSON file. */
import type { ReviewItem } from './review.ts';

export const PROGRESS_FILE_APP = 'system-design-academy';
export const PROGRESS_FILE_VERSION = 1;

export interface ProgressData {
  completed: Record<string, number>;
  lastVisited: { id: string; at: number } | null;
  bookmarks: string[];
  notes: Record<string, string>;
  quiz: Record<string, Record<string, { correct: boolean; at: number }>>;
  review: Record<string, ReviewItem>;
}

export const emptyProgress = (): ProgressData => ({
  completed: {},
  lastVisited: null,
  bookmarks: [],
  notes: {},
  quiz: {},
  review: {},
});

export interface ProgressFile {
  app: typeof PROGRESS_FILE_APP;
  version: number;
  exportedAt: string;
  data: ProgressData;
}

export function toProgressFile(data: ProgressData, now: Date): ProgressFile {
  return { app: PROGRESS_FILE_APP, version: PROGRESS_FILE_VERSION, exportedAt: now.toISOString(), data };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export type ParseResult = { ok: true; data: ProgressData } | { ok: false; error: string };

/** Validates an imported file. Error messages are shown to the learner, so they are in Bangla. */
export function parseProgressFile(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'File-টা JSON না। Export করা file-টাই বেছে নাও।' };
  }
  if (!isRecord(raw) || raw.app !== PROGRESS_FILE_APP) {
    return { ok: false, error: 'এই file-টা System Design Academy-র progress file না।' };
  }
  if (typeof raw.version !== 'number' || raw.version > PROGRESS_FILE_VERSION) {
    return { ok: false, error: 'File-টা app-এর নতুন version থেকে export করা। App update করে আবার চেষ্টা করো।' };
  }
  const data = raw.data;
  if (!isRecord(data)) return { ok: false, error: 'File-এর ভেতরে progress data নেই।' };
  const result = emptyProgress();
  if (isRecord(data.completed)) {
    for (const [id, at] of Object.entries(data.completed)) if (typeof at === 'number') result.completed[id] = at;
  }
  if (isRecord(data.lastVisited) && typeof data.lastVisited.id === 'string' && typeof data.lastVisited.at === 'number') {
    result.lastVisited = { id: data.lastVisited.id, at: data.lastVisited.at };
  }
  if (Array.isArray(data.bookmarks)) result.bookmarks = data.bookmarks.filter((b): b is string => typeof b === 'string');
  if (isRecord(data.notes)) {
    for (const [id, note] of Object.entries(data.notes)) if (typeof note === 'string') result.notes[id] = note;
  }
  if (isRecord(data.quiz)) {
    for (const [lessonId, answers] of Object.entries(data.quiz)) {
      if (!isRecord(answers)) continue;
      const clean: Record<string, { correct: boolean; at: number }> = {};
      for (const [qid, answer] of Object.entries(answers)) {
        if (isRecord(answer) && typeof answer.correct === 'boolean' && typeof answer.at === 'number') {
          clean[qid] = { correct: answer.correct, at: answer.at };
        }
      }
      result.quiz[lessonId] = clean;
    }
  }
  if (isRecord(data.review)) {
    for (const [key, item] of Object.entries(data.review)) {
      if (
        isRecord(item) && typeof item.lessonId === 'string' && typeof item.questionId === 'string' &&
        typeof item.stage === 'number' && typeof item.dueAt === 'number'
      ) {
        result.review[key] = { key, lessonId: item.lessonId, questionId: item.questionId, stage: item.stage, dueAt: item.dueAt };
      }
    }
  }
  return { ok: true, data: result };
}
