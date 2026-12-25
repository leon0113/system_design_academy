import { useId, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { QuizQuestion } from '@/lib/content-types';

interface QuizProps {
  lessonId: string;
  questions: QuizQuestion[];
  /** Called once per question, when the learner checks an answer. */
  onAnswer?: (questionId: string, correct: boolean) => void;
}

/** Understanding quiz: pick one option, check it, then every option shows why it is right or wrong. */
export function Quiz({ lessonId, questions, onAnswer }: QuizProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const checkedCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => {
    const chosen = answers[q.id];
    return chosen !== undefined && q.options[chosen]?.correct;
  }).length;

  return (
    <div className="space-y-6" data-lesson={lessonId}>
      {questions.map((question, index) => (
        <QuizItem
          key={question.id}
          number={index + 1}
          question={question}
          checked={answers[question.id]}
          onCheck={(optionIndex) => {
            setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }));
            onAnswer?.(question.id, Boolean(question.options[optionIndex]?.correct));
          }}
        />
      ))}
      <p className="text-muted" aria-live="polite">
        {checkedCount === questions.length
          ? `ফলাফল: ${questions.length}টার মধ্যে ${correctCount}টা ঠিক। ভুলগুলো review list-এ ১, ৩ আর ৭ দিন পরে আবার আসবে।`
          : `${questions.length}টার মধ্যে ${checkedCount}টার উত্তর দেওয়া হয়েছে।`}
      </p>
    </div>
  );
}

interface QuizItemProps {
  number: number;
  question: QuizQuestion;
  checked: number | undefined;
  onCheck: (optionIndex: number) => void;
}

export function QuizItem({ number, question, checked, onCheck }: QuizItemProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const groupId = useId();
  const done = checked !== undefined;

  return (
    <fieldset className="min-w-0 rounded-lg border border-line bg-surface p-4 [overflow-wrap:anywhere]">
      <legend className="sr-only">প্রশ্ন {number}</legend>
      <p className="font-semibold" id={`${groupId}-q`}>
        {number}. {question.question}
      </p>
      <div className="mt-3 space-y-2" role="radiogroup" aria-labelledby={`${groupId}-q`}>
        {question.options.map((option, i) => {
          const isChosen = (done ? checked : selected) === i;
          const tone = done ? (option.correct ? 'ok' : isChosen ? 'error' : 'none') : 'none';
          return (
            <label
              key={option.text}
              className="block cursor-pointer rounded-md border px-3 py-2 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2"
              style={{
                borderColor: tone === 'ok' ? 'var(--ok)' : tone === 'error' ? 'var(--error)' : isChosen ? 'var(--accent)' : 'var(--border)',
                background: tone === 'ok' ? 'var(--ok-soft)' : tone === 'error' ? 'var(--error-soft)' : undefined,
              }}
            >
              <span className="flex items-start gap-2">
                <input
                  type="radio"
                  name={groupId}
                  className="mt-2 accent-[var(--accent)]"
                  checked={isChosen}
                  disabled={done}
                  onChange={() => setSelected(i)}
                />
                <span className="flex-1">
                  {option.text}
                  {done && (
                    <span className="mt-1 flex items-start gap-1.5 text-[0.95rem]">
                      <Icon
                        name={option.correct ? 'check' : 'close'}
                        size={18}
                        className="mt-1 shrink-0"
                        label={option.correct ? 'সঠিক' : 'ভুল'}
                      />
                      <span className="text-muted">{option.explanation}</span>
                    </span>
                  )}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {!done && (
        <button
          type="button"
          className="mt-3 rounded-md bg-accent px-4 py-1.5 font-semibold text-surface disabled:opacity-50"
          disabled={selected === null}
          onClick={() => selected !== null && onCheck(selected)}
        >
          উত্তর মেলাও
        </button>
      )}
      {done && (
        <p className="mt-3 font-semibold" role="status" style={{ color: question.options[checked]?.correct ? 'var(--ok)' : 'var(--error)' }}>
          {question.options[checked]?.correct ? 'ঠিক উত্তর।' : 'এটা ঠিক না। সবুজ option-টা সঠিক, প্রতিটার ব্যাখ্যা পড়ে দেখো।'}
        </p>
      )}
    </fieldset>
  );
}
