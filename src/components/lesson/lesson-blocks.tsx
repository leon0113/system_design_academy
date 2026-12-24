import { InterviewList } from '@/components/quiz/InterviewList';
import { Quiz } from '@/components/quiz/Quiz';
import { LessonVideo as LessonVideoBlock } from '@/components/video/LessonVideo';
import { useProgress } from '@/store/progress';
import { useLesson } from './LessonContext';

/** Quiz block of the current lesson (from quiz.ts). Wrong answers go to the review list. */
export function LessonQuiz() {
  const { lessonId, quiz } = useLesson();
  const answerQuiz = useProgress((s) => s.answerQuiz);
  return <Quiz lessonId={lessonId} questions={quiz} onAnswer={(questionId, correct) => answerQuiz(lessonId, questionId, correct)} />;
}

/** Interview questions of the current lesson (from interview.ts). */
export function InterviewQuestions() {
  const { interview } = useLesson();
  return <InterviewList questions={interview} />;
}

/** Motion video of the current lesson (narration.ts + video.tsx). */
export function LessonVideo({ title }: { title?: string }) {
  const lesson = useLesson();
  return <LessonVideoBlock lessonId={lesson.lessonId} title={title ?? `Video: ${lesson.title}`} />;
}
