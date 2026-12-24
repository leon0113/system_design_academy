import { Icon } from '@/components/ui/Icon';
import type { InterviewQuestion } from '@/lib/content-types';

const LEVEL_LABEL = { beginner: 'Easy', intermediate: 'Medium', advanced: 'Hard' } as const;

/** Interview questions with hidden answers: spoken English answer, Bangla explanation, likely follow-up. */
export function InterviewList({ questions }: { questions: InterviewQuestion[] }) {
  return (
    <div className="space-y-3">
      {questions.map((question, i) => (
        <InterviewCard key={question.id} number={i + 1} question={question} />
      ))}
    </div>
  );
}

export function InterviewCard({ number, question, context }: { number: number; question: InterviewQuestion; context?: string }) {
  return (
    <details className="group rounded-lg border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <Icon name="chevronRight" size={20} className="mt-1 shrink-0 transition-transform group-open:rotate-90" />
        <span className="flex-1">
          <span className="font-semibold">
            {number}. {question.question}
          </span>
          <span className="mt-1 flex flex-wrap gap-2 text-xs text-muted">
            <span className="rounded border border-line px-1.5">{LEVEL_LABEL[question.level]}</span>
            {context && <span>{context}</span>}
            <span className="group-open:hidden">উত্তর দেখতে চাপো</span>
          </span>
        </span>
      </summary>
      <div className="space-y-3 border-t border-line px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-muted">যেভাবে বলবে (English)</p>
          <p lang="en">{question.spokenAnswer}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-muted">ব্যাখ্যা</p>
          <p>{question.explanation}</p>
        </div>
        <div className="rounded-md bg-surface-2 px-3 py-2">
          <p className="text-sm font-semibold text-muted">সম্ভাব্য follow-up</p>
          <p lang="en">{question.followUp}</p>
        </div>
      </div>
    </details>
  );
}
