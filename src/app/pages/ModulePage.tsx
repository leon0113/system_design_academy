import { Link, useParams } from 'react-router';
import { Icon } from '@/components/ui/Icon';
import { findModule } from '@/content/registry';
import { useProgress } from '@/store/progress';
import { LEVEL_LABEL } from '@/lib/labels';
import { NotFoundBlock, PageTitle } from './common';

export function ModulePage() {
  const { moduleId = '' } = useParams();
  const module = findModule(moduleId);
  const completed = useProgress((s) => s.completed);
  if (!module) return <NotFoundBlock what="Module" />;
  const minutes = module.lessons.reduce((sum, l) => sum + l.minutes, 0);

  return (
    <div className="max-w-3xl">
      <PageTitle eyebrow={`${module.id.toUpperCase()} · ${module.title}`} title={module.titleBn} subtitle={`${module.lessons.length}টা lesson, মোট প্রায় ${minutes} মিনিট।`} />
      <ol className="space-y-3">
        {module.lessons.map((lesson, i) => {
          const done = Boolean(completed[lesson.id]);
          return (
            <li key={lesson.id}>
              <Link to={`/lessons/${lesson.id}`} className="flex gap-4 rounded-xl border border-line bg-surface p-4 hover:border-accent">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line font-mono text-sm">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold">{lesson.title}</span>
                  <span className="block text-muted">{lesson.meta.summary}</span>
                  <span className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted">
                    <span>{LEVEL_LABEL[lesson.level]}</span>
                    <span>{lesson.minutes} মিনিট</span>
                    {lesson.video && <span>Video আছে</span>}
                  </span>
                </span>
                <Icon name={done ? 'check' : 'circle'} className={done ? 'text-ok' : 'text-muted'} label={done ? 'শেষ' : 'বাকি'} />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
