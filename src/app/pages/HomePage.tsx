import { useState } from 'react';
import { Link } from 'react-router';
import { Icon } from '@/components/ui/Icon';
import { allLessons, modules } from '@/content/curriculum';
import { findLesson, writtenLessons, writtenModules } from '@/content/registry';
import { dueItems } from '@/lib/review';
import { useProgress } from '@/store/progress';
import { PageTitle } from './common';

export function HomePage() {
  const completed = useProgress((s) => s.completed);
  const lastVisited = useProgress((s) => s.lastVisited);
  const review = useProgress((s) => s.review);
  const continueLesson = lastVisited ? findLesson(lastVisited.id) : undefined;
  const nextLesson = writtenLessons.find((l) => !completed[l.id]);
  const doneCount = writtenLessons.filter((l) => completed[l.id]).length;
  const [now] = useState(() => Date.now());
  const due = dueItems(review, now).length;

  return (
    <div className="max-w-4xl">
      <PageTitle
        title="System Design শেখা, শূন্য থেকে"
        subtitle={
          <>
            একটা ছোট e-commerce app ধাপে ধাপে বড় হবে: এক server থেকে load balancer, cache, queue, sharding, multi-region, শেষে AI shopping assistant। প্রতিটা ধাপে আগে সমস্যা দেখবে, তারপর সমাধান।
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {continueLesson && (
          <Link to={`/lessons/${continueLesson.id}`} className="rounded-xl border border-line bg-surface p-4 hover:border-accent">
            <p className="text-sm font-semibold text-muted">যেখানে থেমেছিলে</p>
            <p className="mt-1 text-lg font-semibold">{continueLesson.title}</p>
            <p className="mt-2 flex items-center gap-1 text-accent">
              আবার শুরু করো <Icon name="arrowRight" size={18} />
            </p>
          </Link>
        )}
        {nextLesson && nextLesson.id !== continueLesson?.id && (
          <Link to={`/lessons/${nextLesson.id}`} className="rounded-xl border border-line bg-surface p-4 hover:border-accent">
            <p className="text-sm font-semibold text-muted">পরের suggested lesson</p>
            <p className="mt-1 text-lg font-semibold">{nextLesson.title}</p>
            <p className="mt-2 flex items-center gap-1 text-accent">
              শুরু করো <Icon name="arrowRight" size={18} />
            </p>
          </Link>
        )}
        {due > 0 && (
          <Link to="/progress#review" className="rounded-xl border border-line bg-surface p-4 hover:border-accent">
            <p className="text-sm font-semibold text-muted">Review</p>
            <p className="mt-1 text-lg font-semibold">আজ {due}টা প্রশ্ন আবার দেখার সময়</p>
            <p className="mt-2 flex items-center gap-1 text-accent">
              Review করো <Icon name="arrowRight" size={18} />
            </p>
          </Link>
        )}
      </div>

      <section className="mt-10" aria-labelledby="modules-heading">
        <h2 id="modules-heading" className="text-xl font-bold">Module</h2>
        <p className="mt-1 text-muted">
          {writtenLessons.length}টা lesson পড়া যায়, তুমি শেষ করেছ {doneCount}টা। পুরো course-এ {modules.length}টা module আর {allLessons.length}টা lesson হবে। Suggested order দেখানো আছে, তবে কোনো lesson lock করা নেই।
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {writtenModules.map((module) => {
            const done = module.lessons.filter((l) => completed[l.id]).length;
            return (
              <li key={module.id}>
                <Link to={`/modules/${module.id}`} className="block rounded-xl border border-line bg-surface p-4 hover:border-accent">
                  <p className="text-sm font-semibold text-muted">{module.id.toUpperCase()}</p>
                  <p className="text-lg font-semibold">{module.titleBn}</p>
                  <p className="mt-1 text-sm text-muted">
                    {module.lessons.length}টা lesson · {done}টা শেষ
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={module.lessons.length} aria-valuenow={done} aria-label={`${module.titleBn} progress`}>
                    <div className="h-full bg-ok" style={{ width: `${(done / module.lessons.length) * 100}%` }} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
