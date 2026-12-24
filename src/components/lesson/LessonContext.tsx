import { createContext, useContext } from 'react';
import type { InterviewQuestion, QuizQuestion } from '@/lib/content-types';

export interface LessonContextValue {
  lessonId: string;
  title: string;
  quiz: QuizQuestion[];
  interview: InterviewQuestion[];
}

export const LessonContext = createContext<LessonContextValue | null>(null);

export function useLesson(): LessonContextValue {
  const value = useContext(LessonContext);
  if (!value) throw new Error('This component must be used inside a lesson page');
  return value;
}
