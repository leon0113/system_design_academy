import { beforeEach, describe, expect, it } from 'vitest';
import { useProgress } from './progress.ts';

describe('progress store', () => {
  beforeEach(() => {
    localStorage.clear();
    useProgress.getState().resetAll();
  });

  it('marks lessons complete and persists to localStorage', () => {
    useProgress.getState().markComplete('m01-l01-x', true);
    expect(useProgress.getState().completed['m01-l01-x']).toBeTypeOf('number');
    expect(localStorage.getItem('sda-progress')).toContain('m01-l01-x');
    useProgress.getState().markComplete('m01-l01-x', false);
    expect(useProgress.getState().completed).toEqual({});
  });

  it('toggles bookmarks and removes empty notes', () => {
    const s = useProgress.getState();
    s.toggleBookmark('a');
    expect(useProgress.getState().bookmarks).toEqual(['a']);
    s.toggleBookmark('a');
    expect(useProgress.getState().bookmarks).toEqual([]);
    s.setNote('a', 'মনে রাখো');
    expect(useProgress.getState().notes.a).toBe('মনে রাখো');
    s.setNote('a', '   ');
    expect(useProgress.getState().notes).toEqual({});
  });

  it('puts wrong quiz answers into the review list', () => {
    useProgress.getState().answerQuiz('m01-l01-x', 'q1', false);
    const state = useProgress.getState();
    expect(state.quiz['m01-l01-x']?.q1?.correct).toBe(false);
    expect(Object.keys(state.review)).toEqual(['m01-l01-x:q1']);
  });
});
