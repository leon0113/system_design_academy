import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { emptyProgress, type ProgressData } from '@/lib/progress-file';
import { recordAnswer } from '@/lib/review';

interface ProgressActions {
  markComplete: (id: string, done: boolean) => void;
  visit: (id: string) => void;
  toggleBookmark: (id: string) => void;
  setNote: (id: string, note: string) => void;
  answerQuiz: (lessonId: string, questionId: string, correct: boolean) => void;
  replaceAll: (data: ProgressData) => void;
  resetAll: () => void;
}

export type ProgressState = ProgressData & ProgressActions;

export const PROGRESS_STORAGE_KEY = 'sda-progress';

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      ...emptyProgress(),
      markComplete: (id, done) =>
        set((state) => {
          const completed = { ...state.completed };
          if (done) completed[id] = Date.now();
          else delete completed[id];
          return { completed };
        }),
      visit: (id) => set({ lastVisited: { id, at: Date.now() } }),
      toggleBookmark: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.includes(id) ? state.bookmarks.filter((b) => b !== id) : [...state.bookmarks, id],
        })),
      setNote: (id, note) =>
        set((state) => {
          const notes = { ...state.notes };
          if (note.trim()) notes[id] = note;
          else delete notes[id];
          return { notes };
        }),
      answerQuiz: (lessonId, questionId, correct) =>
        set((state) => {
          const now = Date.now();
          return {
            quiz: { ...state.quiz, [lessonId]: { ...state.quiz[lessonId], [questionId]: { correct, at: now } } },
            review: recordAnswer(state.review, { lessonId, questionId, correct, now }),
          };
        }),
      replaceAll: (data) => set({ ...data }),
      resetAll: () => set({ ...emptyProgress() }),
    }),
    {
      name: PROGRESS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): ProgressData => ({
        completed: state.completed,
        lastVisited: state.lastVisited,
        bookmarks: state.bookmarks,
        notes: state.notes,
        quiz: state.quiz,
        review: state.review,
      }),
    },
  ),
);

/** Current progress data without the actions, for export. */
export function progressSnapshot(state: ProgressState): ProgressData {
  return {
    completed: state.completed,
    lastVisited: state.lastVisited,
    bookmarks: state.bookmarks,
    notes: state.notes,
    quiz: state.quiz,
    review: state.review,
  };
}
