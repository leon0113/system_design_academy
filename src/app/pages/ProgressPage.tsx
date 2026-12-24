import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { QuizItem } from '@/components/quiz/Quiz';
import { Icon } from '@/components/ui/Icon';
import { findLesson, loadQuizzes, writtenLessons, writtenModules } from '@/content/registry';
import { parseProgressFile, toProgressFile } from '@/lib/progress-file';
import { dueItems, REVIEW_INTERVAL_DAYS } from '@/lib/review';
import { useAsync } from '@/lib/use-async';
import { progressSnapshot, useProgress } from '@/store/progress';
import { PageTitle } from './common';

export function ProgressPage() {
  const completed = useProgress((s) => s.completed);
  const bookmarks = useProgress((s) => s.bookmarks);
  const doneCount = writtenLessons.filter((l) => completed[l.id]).length;

  return (
    <div className="max-w-3xl space-y-10">
      <PageTitle title="Progress" subtitle={`${writtenLessons.length}টা lesson-এর মধ্যে ${doneCount}টা শেষ।`} />

      <section aria-labelledby="by-module">
        <h2 id="by-module" className="text-xl font-bold">Module অনুযায়ী</h2>
        {writtenModules.length === 0 && <p className="mt-2 text-muted">এখনো কোনো lesson খোলা হয়নি। প্রথম lesson তৈরি হলে এখানে module-এর হিসাব দেখাবে।</p>}
        <ul className="mt-3 space-y-2">
          {writtenModules.map((m) => {
            const done = m.lessons.filter((l) => completed[l.id]).length;
            return (
              <li key={m.id} className="rounded-lg border border-line bg-surface px-4 py-2">
                <div className="flex justify-between gap-2">
                  <Link to={`/modules/${m.id}`} className="font-semibold hover:text-accent">{m.id.toUpperCase()} · {m.titleBn}</Link>
                  <span className="tabular-nums text-muted">{done}/{m.lessons.length}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={m.lessons.length} aria-valuenow={done} aria-label={`${m.titleBn} progress`}>
                  <div className="h-full bg-ok" style={{ width: `${(done / m.lessons.length) * 100}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <ReviewSection />

      <section aria-labelledby="bookmarks">
        <h2 id="bookmarks" className="text-xl font-bold">Bookmark</h2>
        {bookmarks.length === 0 ? (
          <p className="mt-2 text-muted">Lesson-এর উপরের Bookmark button চাপলে এখানে দেখাবে।</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {bookmarks.map((id) => {
              const lesson = findLesson(id);
              return lesson ? (
                <li key={id}>
                  <Link to={`/lessons/${id}`} className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 hover:border-accent">
                    <Icon name="bookmark" size={16} className="text-accent" /> {lesson.title}
                  </Link>
                </li>
              ) : null;
            })}
          </ul>
        )}
      </section>

      <BackupSection />
    </div>
  );
}

function ReviewSection() {
  const review = useProgress((s) => s.review);
  const answerQuiz = useProgress((s) => s.answerQuiz);
  const [now] = useState(() => Date.now());
  const due = dueItems(review, now);
  const lessonIds = [...new Set(due.map((d) => d.lessonId))];
  const quizzes = useAsync(lessonIds.join(','), () => loadQuizzes(lessonIds));
  const upcoming = Object.values(review).length - due.length;

  return (
    <section aria-labelledby="review" id="review" className="scroll-mt-20">
      <h2 id="review" className="text-xl font-bold">Review</h2>
      <p className="mt-1 text-muted">
        Quiz-এ ভুল করা প্রশ্ন {REVIEW_INTERVAL_DAYS.join(', ')} দিন পরে আবার আসে। ঠিক উত্তর দিলে পরের ধাপে যায়, ভুল করলে আবার 1 দিন থেকে শুরু হয়।
      </p>
      {due.length === 0 && <p className="mt-3">আজ review করার কিছু নেই।{upcoming > 0 && ` সামনে ${upcoming}টা প্রশ্ন আসবে।`}</p>}
      {due.length > 0 && quizzes.status === 'ready' && (
        <div className="mt-4 space-y-4">
          {due.map((item, i) => {
            const question = quizzes.value.get(item.lessonId)?.find((q) => q.id === item.questionId);
            const lesson = findLesson(item.lessonId);
            if (!question) return null;
            return (
              <div key={item.key}>
                <p className="mb-1 text-sm text-muted">{lesson?.title}</p>
                <QuizItem number={i + 1} question={question} checked={undefined} onCheck={(index) => answerQuiz(item.lessonId, item.questionId, Boolean(question.options[index]?.correct))} />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function BackupSection() {
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceAll = useProgress((s) => s.replaceAll);
  const resetAll = useProgress((s) => s.resetAll);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  const exportFile = () => {
    const file = toProgressFile(progressSnapshot(useProgress.getState()), new Date());
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-design-progress-${file.exportedAt.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ tone: 'ok', text: 'Progress file download হয়েছে। নিরাপদ কোথাও রেখে দাও।' });
  };

  const importFile = async (file: File) => {
    const result = parseProgressFile(await file.text());
    if (!result.ok) {
      setMessage({ tone: 'error', text: result.error });
      return;
    }
    if (!window.confirm('এখনকার progress মুছে file-এর progress বসানো হবে। চালিয়ে যাবে?')) return;
    replaceAll(result.data);
    setMessage({ tone: 'ok', text: 'Progress import হয়েছে।' });
  };

  return (
    <section aria-labelledby="backup">
      <h2 id="backup" className="text-xl font-bold">Backup</h2>
      <p className="mt-1 text-muted">Progress এই browser-এ থাকে। Browser data মুছলে হারিয়ে যাবে, তাই মাঝে মাঝে export করে রাখো।</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={exportFile} className="flex items-center gap-2 rounded-md bg-accent px-3 py-2 font-semibold text-surface">
          <Icon name="download" size={18} /> Export (JSON)
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 font-semibold">
          <Icon name="upload" size={18} /> Import
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Progress file বেছে নাও"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void importFile(file);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => {
            if (window.confirm('সব progress, bookmark আর note মুছে যাবে। আগে export করে রাখো। সত্যিই মুছবে?')) {
              resetAll();
              setMessage({ tone: 'ok', text: 'সব progress মুছে ফেলা হয়েছে।' });
            }
          }}
          className="rounded-md border border-line px-3 py-2 font-semibold text-error"
        >
          সব মুছে দাও
        </button>
      </div>
      {message && (
        <p className="mt-2" role="status" style={{ color: message.tone === 'ok' ? 'var(--ok)' : 'var(--error)' }}>
          {message.text}
        </p>
      )}
    </section>
  );
}
